#![allow(unused_imports, dead_code)]
use crate::*;
use crate::kit::*;
use crate::mail::*;
use crate::users::*;
use argon2::password_hash::{PasswordHash, PasswordHasher, PasswordVerifier, SaltString};
use argon2::{Algorithm, Argon2, Params, Version};
use base64::engine::general_purpose::{STANDARD, URL_SAFE_NO_PAD};
use base64::Engine;
use hmac::{Hmac, Mac};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::collections::HashMap;
use std::sync::OnceLock;
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use subtle::ConstantTimeEq;
use vercel_runtime::{Request, Response, ResponseBody};

pub fn http() -> &'static reqwest::Client {
    static C: OnceLock<reqwest::Client> = OnceLock::new();
    C.get_or_init(|| reqwest::Client::builder().timeout(Duration::from_secs(9)).build().expect("klien http"))
}
pub fn kv() -> Result<(String, String), Fail> {
    let u = std::env::var("SUPABASE_URL").map_err(|_| srv("SUPABASE_URL belum diatur"))?;
    let t = std::env::var("SUPABASE_SERVICE_ROLE_KEY").map_err(|_| srv("SUPABASE_SERVICE_ROLE_KEY belum diatur"))?;
    Ok((u.trim_end_matches('/').to_string(), t.trim().to_string()))
}
pub async fn rpc(name: &str, body: Value) -> Result<Value, Fail> {
    let (u, t) = kv()?;
    let r = http()
        .post(format!("{u}/rest/v1/rpc/{name}"))
        .header("apikey", &t)
        .bearer_auth(&t)
        .header("content-type", "application/json")
        .json(&body)
        .send()
        .await
        .map_err(|e| srv(format!("supabase tidak terjangkau: {e}")))?;
    let status = r.status();
    // Badan kosong (fungsi void / 204) dianggap null, bukan kesalahan.
    let text = r.text().await.map_err(|e| srv(format!("supabase: gagal baca balasan: {e}")))?;
    let j: Value = if text.trim().is_empty() { Value::Null } else { serde_json::from_str(&text).unwrap_or(Value::String(text.clone())) };
    if !status.is_success() {
        let detail = j.get("message").cloned().unwrap_or(j);
        return Err(srv(format!("supabase rpc {name} gagal ({status}): {detail}")));
    }
    Ok(j)
}
pub async fn rd(cmd: Value) -> Result<Value, Fail> {
    rpc("kv_exec", json!({ "c": cmd })).await
}
pub async fn rdp(cmds: Vec<Value>) -> Result<Vec<Value>, Fail> {
    if cmds.is_empty() {
        return Ok(vec![]);
    }
    let j = rpc("kv_pipe", json!({ "cs": cmds })).await?;
    Ok(j.as_array().cloned().unwrap_or_default())
}
pub fn vs(v: &Value) -> Option<String> {
    v.as_str().map(|s| s.to_string())
}
pub fn vi(v: &Value) -> i64 {
    v.as_i64().or_else(|| v.as_str().and_then(|s| s.parse().ok())).unwrap_or(0)
}

pub async fn hit(key: &str, limit: i64, secs: i64) -> Result<(), Fail> {
    let n = vi(&rd(json!(["INCR", key])).await?);
    if n == 1 {
        rd(json!(["EXPIRE", key, secs])).await?;
    }
    if n > limit {
        let ttl = vi(&rd(json!(["TTL", key])).await?);
        return locked(if ttl > 0 { ttl } else { secs });
    }
    Ok(())
}

pub async fn is_locked(key: &str, limit: i64) -> Result<(), Fail> {
    if vi(&rd(json!(["GET", key])).await?) >= limit {
        let ttl = vi(&rd(json!(["TTL", key])).await?);
        return locked(ttl);
    }
    Ok(())
}
pub async fn add_fail(key: &str, secs: i64) -> Result<(), Fail> {
    let n = vi(&rd(json!(["INCR", key])).await?);
    if n == 1 {
        rd(json!(["EXPIRE", key, secs])).await?;
    }
    Ok(())
}

pub async fn cooldown(key: &str, secs: i64) -> Result<(), Fail> {
    if rd(json!(["SET", key, "1", "NX", "EX", secs])).await?.is_null() {
        let ttl = vi(&rd(json!(["TTL", key])).await?);
        return locked(ttl.max(1));
    }
    Ok(())
}

/// hapus kunci pembatas/penguncian (dipakai setelah ganti sandi berhasil)
pub async fn rl_clear(key: &str) -> Result<(), Fail> {
    rd(json!(["DEL", key])).await?;
    Ok(())
}
