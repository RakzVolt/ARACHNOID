//! Akun pengguna dan sesi.
#![allow(unused_imports, dead_code)]
use crate::*;
use crate::kit::*;
use crate::store::*;
use crate::mail::*;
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

// ---------------------------------------------------------------- akun dan sesi
pub async fn user_by_email(email: &str) -> Result<Option<String>, Fail> {
    Ok(vs(&rd(json!(["GET", format!("e:{email}")])).await?))
}
pub async fn user_get(uid: &str, fields: &[&str]) -> Result<Vec<Option<String>>, Fail> {
    let mut c = vec![json!("HMGET"), json!(format!("u:{uid}"))];
    c.extend(fields.iter().map(|f| json!(f)));
    let r = rd(Value::Array(c)).await?;
    Ok(r.as_array().map(|a| a.iter().map(vs).collect()).unwrap_or_default())
}

pub async fn create_user(email: &str, nick: &str, pw: Option<String>, google: Option<&str>, photo: Option<&str>) -> Result<String, Fail> {
    let uid = hex::encode(rand_bytes::<12>());
    if rd(json!(["SET", format!("e:{email}"), uid, "NX"])).await?.is_null() {
        return fail(409, "Email ini sudah terdaftar. Silakan masuk.");
    }
    let nk = format!("nick:{}", nick.to_lowercase());
    if rd(json!(["SET", nk, uid, "NX"])).await?.is_null() {
        rd(json!(["DEL", format!("e:{email}")])).await?;
        return fail(409, "Nama sudah dipakai pemain lain.");
    }
    let mut c = vec![json!("HSET"), json!(format!("u:{uid}")), json!("email"), json!(email), json!("nick"), json!(nick), json!("created"), json!(now())];
    if let Some(p) = pw {
        c.extend([json!("pw"), json!(p)]);
    }
    if let Some(g) = google {
        c.extend([json!("google"), json!(g)]);
        rd(json!(["SET", format!("g:{g}"), uid])).await?;
    }
    if let Some(p) = photo {
        c.extend([json!("photo"), json!(p)]);
    }
    rd(Value::Array(c)).await?;
    Ok(uid)
}

pub async fn session_new(uid: &str) -> Result<String, Fail> {
    let tok = URL_SAFE_NO_PAD.encode(rand_bytes::<32>());
    let h = sha_hex(&tok);
    rdp(vec![json!(["SET", format!("s:{h}"), uid, "EX", SESSION_SECS]), json!(["SADD", format!("us:{uid}"), h]), json!(["EXPIRE", format!("us:{uid}"), SESSION_SECS])]).await?;
    Ok(format!("{COOKIE}={tok}; Path=/; Max-Age={SESSION_SECS}; HttpOnly; Secure; SameSite=Strict"))
}
pub async fn sessions_kill(uid: &str) -> Result<(), Fail> {
    let m = rd(json!(["SMEMBERS", format!("us:{uid}")])).await?;
    let mut c: Vec<Value> = m.as_array().cloned().unwrap_or_default().iter().filter_map(vs).map(|h| json!(["DEL", format!("s:{h}")])).collect();
    c.push(json!(["DEL", format!("us:{uid}")]));
    rdp(c).await?;
    Ok(())
}
pub async fn auth(c: &Ctx) -> Result<String, Fail> {
    let Some(tok) = &c.sid else { return fail(401, "Silakan masuk dulu.") };
    match vs(&rd(json!(["GET", format!("s:{}", sha_hex(tok))])).await?) {
        Some(u) => Ok(u),
        None => fail(401, "Sesi berakhir. Silakan masuk lagi."),
    }
}
pub fn logged(uid: &str, nick: &str, photo: Option<String>, cookie: String) -> Result<Out, Fail> {
    Ok(Out { body: json!({ "ok": true, "uid": uid, "nick": nick, "photo": photo }), cookie: Some(cookie) })
}
