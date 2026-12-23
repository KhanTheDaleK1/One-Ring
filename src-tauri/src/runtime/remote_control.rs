use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpStream;

// ── In-memory state for the remote control server ──────────────────────

/// Generated 6-digit pairing code (None = no code currently active).
type PairingCode = std::sync::Mutex<Option<u32>>;

/// Revocable bearer tokens stored in memory.
type Tokens = Arc<Mutex<Vec<String>>>;

// ── JSON payloads ──────────────────────────────────────────────────────

/// Request body for POST /api/pair.
#[derive(Debug, Serialize, Deserialize)]
pub struct PairRequest {
    /// 6-digit code (0 means "give me a new code").
    pub code: u32,
    /// Name of the connecting device.
    pub device_name: String,
}

/// Response body for POST /api/pair.
#[derive(Debug, Serialize)]
pub struct PairResponse {
    /// Bearer token for authenticated endpoints.
    pub token: String,
}

/// Request body for POST /api/command.
#[derive(Debug, Serialize, Deserialize)]
pub struct CommandReq {
    /// The command to execute.
    pub command: String,
    /// Optional command-specific arguments.
    pub args: Option<serde_json::Value>,
}

/// Simplified app state snapshot returned by the /api/state endpoint.
#[derive(Debug, Serialize)]
pub struct AppStateSnapshot {
    /// Index of the currently active cue (zero-based).
    pub active_cue_index: usize,
    /// Slide state snapshot.
    pub slides: SlideStateSnapshot,
    /// Whether rehearsal mode is active.
    pub rehearsal_mode: bool,
}

/// Simplified slide state for the snapshot.
#[derive(Debug, Serialize)]
pub struct SlideStateSnapshot {
    /// Current slide number (one-based).
    pub current_slide: usize,
    /// Total number of slides.
    pub total_slides: usize,
    /// Whether the slide layer is cleared.
    pub cleared: bool,
}

// ── Server state ────────────────────────────────────────────────────────

/// Shared state between the HTTP handler closures.
pub struct RemoteControlState {
    /// Current 6-digit pairing code (None = no code currently active).
    pairing_code: PairingCode,
    /// Revocable bearer tokens.
    tokens: Tokens,
}

impl RemoteControlState {
    pub fn new() -> Self {
        Self {
            pairing_code: std::sync::Mutex::new(None),
            tokens: Arc::new(Mutex::new(Vec::new())),
        }
    }

    /// Generate a new 6-digit pairing code and store it.
    pub fn generate_code(&self) -> u32 {
        let code = (std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_millis()
            % 1_000_000) as u32;
        let mut guard = self.pairing_code.lock().unwrap();
        *guard = Some(code);
        code
    }

    /// Get the current pairing code, if any.
    pub fn get_code(&self) -> Option<u32> {
        *self.pairing_code.lock().unwrap()
    }

    /// Set a bearer token (add to the list).
    pub fn set_token(&self, token: String) {
        let mut guard = self.tokens.lock().unwrap();
        if !guard.contains(&token) {
            guard.push(token);
        }
    }

    /// Revoke all bearer tokens.
    pub fn revoke_all_tokens(&self) {
        let mut guard = self.tokens.lock().unwrap();
        guard.clear();
    }

    /// Check whether a bearer token is valid.
    pub fn is_token_valid(&self, token: &str) -> bool {
        let guard = self.tokens.lock().unwrap();
        guard.contains(&token.to_string())
    }
}

// ── HTTP helper: write response directly to TcpStream ───────────────────

/// Write an HTTP/1.1 JSON response with CORS headers to a TcpStream.
async fn write_response(
    stream: &mut TcpStream,
    status: &str,
    body: &str,
) -> Result<(), String> {
    let content_length = body.len();
    let response = format!(
        "HTTP/1.1 {}\r\n\
         Content-Type: application/json\r\n\
         Access-Control-Allow-Origin: *\r\n\
         Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS\r\n\
         Access-Control-Allow-Headers: Content-Type, Authorization\r\n\
         Content-Length: {}\r\n\
         Connection: close\r\n\r\n{}",
        status,
        content_length,
        body
    );
    stream.write_all(response.as_bytes()).await.map_err(|e| format!("Write error: {e}"))?;
    Ok(())
}

/// Read an HTTP request (headers + Content-Length body) without hanging keep-alive sockets.
async fn read_request(stream: &mut TcpStream) -> Result<(String, String, String, Vec<u8>), String> {
    const MAX_HEADER: usize = 16 * 1024;
    const MAX_BODY: usize = 64 * 1024;
    let mut buf = Vec::with_capacity(2048);
    let mut tmp = [0u8; 2048];
    let header_end;
    loop {
        let n = stream.read(&mut tmp).await.map_err(|e| format!("Read error: {e}"))?;
        if n == 0 {
            return Err("EOF before headers".into());
        }
        buf.extend_from_slice(&tmp[..n]);
        if let Some(pos) = buf.windows(4).position(|w| w == b"\r\n\r\n") {
            header_end = pos + 4;
            break;
        }
        if buf.len() > MAX_HEADER {
            return Err("Request headers too large".into());
        }
    }

    let headers_text = String::from_utf8_lossy(&buf[..header_end]).to_string();
    let first_line = headers_text.lines().next().unwrap_or("");
    let parts: Vec<&str> = first_line.splitn(3, ' ').collect();
    if parts.len() < 2 {
        return Err("malformed request line".into());
    }
    let method = parts[0].to_string();
    let path = parts[1].to_string();

    let content_len: usize = headers_text
        .lines()
        .find_map(|l| {
            let lower = l.to_ascii_lowercase();
            lower.strip_prefix("content-length:")
                .and_then(|v| v.trim().parse::<usize>().ok())
        })
        .unwrap_or(0)
        .min(MAX_BODY);

    let mut body = buf[header_end..].to_vec();
    while body.len() < content_len {
        let n = stream.read(&mut tmp).await.map_err(|e| format!("Body read error: {e}"))?;
        if n == 0 {
            break;
        }
        body.extend_from_slice(&tmp[..n]);
    }
    body.truncate(content_len);

    Ok((method, path, headers_text, body))
}

fn extract_bearer_token(headers: &str) -> String {
    headers
        .lines()
        .find(|l| l.to_ascii_lowercase().starts_with("authorization:"))
        .and_then(|l| l.splitn(2, ':').nth(1))
        .map(|v| {
            let v = v.trim();
            v.strip_prefix("Bearer ").or_else(|| v.strip_prefix("bearer ")).unwrap_or(v).trim().to_string()
        })
        .unwrap_or_default()
}

// ── Endpoint handlers ──────────────────────────────────────────────────

/// Handle a single HTTP connection for the remote control server.
async fn handle_connection(
    mut stream: TcpStream,
    state: Arc<RemoteControlState>,
) -> Result<(), String> {
    let (method, path, headers, body) = read_request(&mut stream).await?;

    // ── POST /api/pair ──────────────────────────────────────────────
    if method == "POST" && path == "/api/pair" {
        let pair_req: PairRequest = match serde_json::from_slice(&body) {
            Ok(v) => v,
            Err(_) => {
                let _ = write_response(&mut stream, "400", r#"{"error":"invalid JSON"}"#).await;
                return Ok(());
            }
        };

        let expected = state.get_code();
        if expected.is_none() || Some(pair_req.code) != expected {
            let _ = write_response(&mut stream, "401", r#"{"error":"invalid pairing code"}"#).await;
            return Ok(());
        }

        let nanos = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_nanos())
            .unwrap_or(0);
        let token = format!("or_{:016x}_{:08x}", nanos as u64, (nanos >> 64) as u32);
        state.set_token(token.clone());

        let resp = PairResponse { token };
        let json = serde_json::to_string(&resp).unwrap_or_else(|_| "{}".into());
        let _ = write_response(&mut stream, "200", &json).await;
        return Ok(());
    }

    // ── GET /api/state ──────────────────────────────────────────────
    if method == "GET" && path == "/api/state" {
        let provided_token = extract_bearer_token(&headers);
        let valid = !provided_token.is_empty() && state.is_token_valid(&provided_token);

        if !valid {
            let _ = write_response(&mut stream, "401", r#"{"error":"unauthorized"}"#).await;
            return Ok(());
        }

        // Build and send a simplified app state snapshot
        let snapshot = AppStateSnapshot {
            active_cue_index: 0,
            slides: SlideStateSnapshot {
                current_slide: 1,
                total_slides: 10,
                cleared: false,
            },
            rehearsal_mode: false,
        };
        let json = serde_json::to_string(&snapshot).unwrap_or_else(|_| "{}".into());
        let _ = write_response(&mut stream, "200", &json).await;
        return Ok(());
    }

    // ── POST /api/command ───────────────────────────────────────────
    if method == "POST" && path == "/api/command" {
        let cmd_req: CommandReq = match serde_json::from_slice(&body) {
            Ok(v) => v,
            Err(_) => {
                let _ = write_response(&mut stream, "400", r#"{"error":"invalid JSON"}"#).await;
                return Ok(());
            }
        };

        let provided_token = extract_bearer_token(&headers);
        let valid = !provided_token.is_empty() && state.is_token_valid(&provided_token);

        if !valid {
            let _ = write_response(&mut stream, "401", r#"{"error":"unauthorized"}"#).await;
            return Ok(());
        }

        let response = serde_json::json!({
            "command": cmd_req.command,
            "args": cmd_req.args,
        }).to_string();
        let _ = write_response(&mut stream, "200", &response).await;
        return Ok(());
    }

    // ── OPTIONS /api/* ────────────────────────────────────────────────
    // CORS preflight handler — return 204 with appropriate CORS headers.
    if method == "OPTIONS" && path.starts_with("/api/") {
        let _ = write_response(&mut stream, "204", "").await;
        return Ok(());
    }

    // 404 fallback
    let _ = write_response(&mut stream, "404", r#"{"error":"not found"}"#).await;
    Ok(())
}

/// Start the remote control HTTP server on 0.0.0.0:39880.
/// This function blocks and listens for connections indefinitely.
pub async fn start_server(state: Arc<RemoteControlState>) -> Result<(), String> {
    let addr = "0.0.0.0:39880";
    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .map_err(|e| format!("Failed to bind to {addr}: {e}"))?;

    println!("[remote-control] Listening on {addr}");

    loop {
        let (stream, _) = listener.accept().await
            .map_err(|e| format!("Accept error: {e}"))?;

        let state_clone = Arc::clone(&state);
        tokio::spawn(async move {
            let _ = handle_connection(stream, state_clone).await;
        });
    }
}