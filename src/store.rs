//! Penyimpanan Supabase (Postgres lewat PostgREST/RPC) dan pembatas laju (rate limit).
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

// ---------------------------------------------------------------- Supabase (REST + fungsi SQL ar_*)
pub fn http() -> &'static reqwest::Client {
    static C: OnceLock<reqwest::Client> = OnceLock::new();
    C.get_or_init(|| reqwest::Client::builder().timeout(Duration::from_secs(9)).build().expect("klien http"))
}
/// URL proyek dan kunci rahasia server. `SUPABASE_SECRET_KEY` (sb_secret_...) dipakai lebih dulu;
/// `SUPABASE_SERVICE_ROLE_KEY` (kunci lama / dari integrasi Vercel) tetap diterima.
pub fn sb() -> Result<(String, String), Fail> {
    let u = std::env::var("SUPABASE_URL").map_err(|_| srv("SUPABASE_URL belum diatur"))?;
    let k = std::env::var("SUPABASE_SECRET_KEY")
        .ok()
        .filter(|s| !s.is_empty())
        .or_else(|| std::env::var("SUPABASE_SERVICE_ROLE_KEY").ok().filter(|s| !s.is_empty()))
        .ok_or_else(|| srv("SUPABASE_SECRET_KEY belum diatur"))?;
    Ok((u.trim().trim_end_matches('/').to_string(), k.trim().to_string()))
}
/// Panggil fungsi SQL `public.<name>` lewat PostgREST. Hasil skalar/json dikembalikan apa adanya.
/// Kunci baru (sb_secret_...) bukan JWT: kirim hanya di header `apikey`. Kunci lama (JWT, awalan eyJ)
/// juga dikirim sebagai Bearer.
pub async fn rpc(name: &str, args: Value) -> Result<Value, Fail> {
    let (u, k) = sb()?;
    let mut r = http().post(format!("{u}/rest/v1/rpc/{name}")).header("apikey", &k).header("content-type", "application/json");
    if k.starts_with("eyJ") {
        r = r.bearer_auth(&k);
    }
    let resp = r.json(&args).send().await.map_err(srv)?;
    let st = resp.status();
    let txt = resp.text().await.map_err(srv)?;
    if !st.is_success() {
        return Err(srv(format!("supabase {name} {st}: {txt}")));
    }
    if txt.trim().is_empty() {
        return Ok(Value::Null);
    }
    serde_json::from_str(&txt).map_err(srv)
}
pub fn vs(v: &Value) -> Option<String> {
    v.as_str().map(|s| s.to_string())
}
pub fn vi(v: &Value) -> i64 {
    v.as_i64().or_else(|| v.as_str().and_then(|s| s.parse().ok())).unwrap_or(0)
}

/// Batas laju: naikkan penghitung, tolak jika melebihi `limit` dalam `secs` detik.
pub async fn hit(key: &str, limit: i64, secs: i64) -> Result<(), Fail> {
    let left = vi(&rpc("ar_rl_hit", json!({ "p_key": key, "p_limit": limit, "p_secs": secs })).await?);
    if left > 0 {
        return locked(left);
    }
    Ok(())
}
/// Cek kunci tanpa menaikkan penghitung (untuk kegagalan login).
pub async fn is_locked(key: &str, limit: i64) -> Result<(), Fail> {
    let left = vi(&rpc("ar_rl_locked", json!({ "p_key": key, "p_limit": limit })).await?);
    if left > 0 {
        return locked(left);
    }
    Ok(())
}
/// Tambah satu kegagalan (jendela `secs` detik). Mengembalikan jumlah kegagalan sekarang.
pub async fn add_fail(key: &str, secs: i64) -> Result<i64, Fail> {
    Ok(vi(&rpc("ar_rl_add", json!({ "p_key": key, "p_secs": secs })).await?))
}
/// Hapus penghitung (setelah login berhasil atau sandi direset).
pub async fn rl_clear(key: &str) -> Result<(), Fail> {
    rpc("ar_rl_clear", json!({ "p_key": key })).await?;
    Ok(())
}
/// Jeda minimal antar permintaan (cooldown) dalam detik.
pub async fn cooldown(key: &str, secs: i64) -> Result<(), Fail> {
    let left = vi(&rpc("ar_rl_cooldown", json!({ "p_key": key, "p_secs": secs })).await?);
    if left > 0 {
        return locked(left.max(1));
    }
    Ok(())
}
