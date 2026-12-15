//! Tipe dasar, konstanta, dan alat kripto (hash sandi, HMAC, acak).
#![allow(unused_imports, dead_code)]
use crate::*;
use crate::store::*;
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

pub const COOKIE: &str = "__Host-sid";
pub const SESSION_SECS: i64 = 30 * 24 * 3600;
pub const OTP_SECS: i64 = 300; // OTP kedaluwarsa 5 menit
pub const OTP_TRIES: i64 = 5; // percobaan OTP salah sebelum kode dihanguskan
pub const LOGIN_TRIES: i64 = 5; // percobaan sandi salah per email
pub const LOGIN_LOCK: i64 = 900; // kunci 15 menit
pub const MAX_BODY: usize = 700_000;


// ---------------------------------------------------------------- tipe dasar

pub struct Fail {
    pub code: u16,
    pub msg: String,
    pub retry: Option<i64>,
}
pub fn fail<T>(code: u16, msg: &str) -> Result<T, Fail> {
    Err(Fail { code, msg: msg.to_string(), retry: None })
}
pub fn locked<T>(secs: i64) -> Result<T, Fail> {
    Err(Fail { code: 429, msg: format!("Terlalu banyak percobaan. Coba lagi dalam {} menit.", (secs.max(1) + 59) / 60), retry: Some(secs.max(1)) })
}
pub fn srv<E: std::fmt::Display>(e: E) -> Fail {
    eprintln!("server error: {e}");
    Fail { code: 500, msg: "Terjadi gangguan di server. Coba lagi sebentar.".into(), retry: None }
}

pub struct Out {
    pub body: Value,
    pub cookie: Option<String>,
}
pub fn ok(v: Value) -> Result<Out, Fail> {
    Ok(Out { body: v, cookie: None })
}

pub struct Ctx {
    pub method: String,
    pub q: HashMap<String, String>,
    pub ip: String,
    pub sid: Option<String>,
    pub body: Vec<u8>,
}
impl Ctx {
    pub fn json(&self) -> Result<Value, Fail> {
        serde_json::from_slice(&self.body).or_else(|_| fail(400, "Data tidak valid."))
    }
}
pub fn s_of<'a>(v: &'a Value, k: &str) -> &'a str {
    v.get(k).and_then(|x| x.as_str()).unwrap_or("")
}

// ---------------------------------------------------------------- utilitas

pub fn now() -> i64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs() as i64).unwrap_or(0)
}
pub fn now_ms() -> i64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as i64).unwrap_or(0)
}
pub fn rand_bytes<const N: usize>() -> [u8; N] {
    let mut b = [0u8; N];
    getrandom::getrandom(&mut b).expect("RNG sistem");
    b
}
pub fn sha_hex(s: &str) -> String {
    hex::encode(Sha256::digest(s.as_bytes()))
}
pub fn secret() -> Result<String, Fail> {
    match std::env::var("SERVER_SECRET") {
        Ok(s) if s.len() >= 32 => Ok(s),
        _ => Err(srv("SERVER_SECRET belum diatur (minimal 32 karakter)")),
    }
}
pub fn mac_hex(data: &str) -> Result<String, Fail> {
    let mut m = Hmac::<Sha256>::new_from_slice(secret()?.as_bytes()).map_err(srv)?;
    m.update(data.as_bytes());
    Ok(hex::encode(m.finalize().into_bytes()))
}
pub fn same(a: &str, b: &str) -> bool {
    a.as_bytes().ct_eq(b.as_bytes()).into()
}
pub fn hasher() -> Argon2<'static> {
    Argon2::new(Algorithm::Argon2id, Version::V0x13, Params::new(19456, 2, 1, None).expect("param argon2"))
}
pub fn hash_pw(pw: &str) -> Result<String, Fail> {
    let salt = SaltString::encode_b64(&rand_bytes::<16>()).map_err(srv)?;
    Ok(hasher().hash_password(pw.as_bytes(), &salt).map_err(srv)?.to_string())
}
pub fn verify_pw(pw: &str, phc: &str) -> bool {
    PasswordHash::new(phc).map(|h| hasher().verify_password(pw.as_bytes(), &h).is_ok()).unwrap_or(false)
}
