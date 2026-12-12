//! GET  /api/leaderboard  -> 20 peringkat teratas
//! POST /api/leaderboard  -> kirim hasil run {nick, floor, kills, secs, skin}
//! Penyimpanan: Upstash Redis / Vercel KV lewat REST (env KV_REST_API_URL dan KV_REST_API_TOKEN).
use arachnoid::{clean_nick, parse_rows, validate, Run};
use http_body_util::BodyExt;
use serde_json::{json, Value};
use vercel_runtime::{run, service_fn, Error, Request};

const KEY: &str = "arachnoid:lb";
const META: &str = "arachnoid:meta";

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(service_fn(handler)).await
}

/// Menjalankan satu perintah Redis lewat REST dan mengembalikan field "result".
async fn redis(cmd: Value) -> Result<Value, String> {
    let url = std::env::var("KV_REST_API_URL").map_err(|_| "KV_REST_API_URL belum diatur")?;
    let tok = std::env::var("KV_REST_API_TOKEN").map_err(|_| "KV_REST_API_TOKEN belum diatur")?;
    let r = reqwest::Client::new()
        .post(url)
        .bearer_auth(tok)
        .json(&cmd)
        .send()
        .await
        .map_err(|e| e.to_string())?;
    let j: Value = r.json().await.map_err(|e| e.to_string())?;
    match j.get("error") {
        Some(e) if !e.is_null() => Err(e.to_string()),
        _ => Ok(j.get("result").cloned().unwrap_or(Value::Null)),
    }
}

async fn handler(req: Request) -> Result<Value, Error> {
    if req.method().as_str() == "POST" {
        let body = req.into_body().collect().await.map_err(|e| Error::from(e.to_string()))?.to_bytes();
        return Ok(submit(&body).await);
    }
    Ok(list().await)
}

async fn list() -> Value {
    match redis(json!(["ZREVRANGE", KEY, 0, 19, "WITHSCORES"])).await {
        Ok(Value::Array(a)) => json!({ "ok": true, "rows": parse_rows(&a) }),
        Ok(_) => json!({ "ok": true, "rows": [] }),
        Err(e) => json!({ "ok": false, "error": e }),
    }
}

async fn submit(body: &[u8]) -> Value {
    let r: Run = match serde_json::from_slice(body) {
        Ok(v) => v,
        Err(_) => return json!({ "ok": false, "error": "data tidak valid" }),
    };
    if let Err(e) = validate(&r) {
        return json!({ "ok": false, "error": e });
    }
    let nick = clean_nick(&r.nick);
    // GT: hanya naik jika lantai baru lebih tinggi; CH: hitung sebagai berubah.
    match redis(json!(["ZADD", KEY, "GT", "CH", r.floor, nick])).await {
        Ok(v) => {
            if v.as_i64().unwrap_or(0) > 0 {
                let meta = json!({ "kills": r.kills, "secs": r.secs, "skin": r.skin.clone().unwrap_or_default() });
                let _ = redis(json!(["HSET", META, nick, meta.to_string()])).await;
            }
            json!({ "ok": true, "nick": nick, "floor": r.floor })
        }
        Err(e) => json!({ "ok": false, "error": e }),
    }
}
