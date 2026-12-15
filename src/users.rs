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
/// Satu baris pengguna (json) menurut `by` = id | email | google | nick (nick = huruf kecil).
pub async fn user_row(by: &str, val: &str) -> Result<Option<Value>, Fail> {
    let r = rpc("ar_user", json!({ "p_by": by, "p_val": val })).await?;
    Ok(if r.is_object() { Some(r) } else { None })
}
fn field_str(v: &Value) -> Option<String> {
    match v {
        Value::String(s) => Some(s.clone()),
        Value::Number(n) => Some(n.to_string()),
        _ => None,
    }
}
pub async fn user_by_email(email: &str) -> Result<Option<String>, Fail> {
    Ok(user_row("email", email).await?.and_then(|r| vs(&r["id"])))
}
pub async fn user_by_google(sub: &str) -> Result<Option<String>, Fail> {
    Ok(user_row("google", sub).await?.and_then(|r| vs(&r["id"])))
}
pub async fn nick_taken(nick: &str) -> Result<bool, Fail> {
    Ok(user_row("nick", &nick.to_lowercase()).await?.is_some())
}
pub async fn user_get(uid: &str, fields: &[&str]) -> Result<Vec<Option<String>>, Fail> {
    let r = user_row("id", uid).await?;
    Ok(fields.iter().map(|f| r.as_ref().and_then(|o| field_str(&o[*f]))).collect())
}

pub async fn create_user(email: &str, nick: &str, pw: Option<String>, google: Option<&str>, photo: Option<&str>) -> Result<String, Fail> {
    let uid = hex::encode(rand_bytes::<12>());
    let st = rpc("ar_user_create", json!({ "p_id": uid, "p_email": email, "p_nick": nick, "p_nick_lower": nick.to_lowercase(), "p_pw": pw, "p_google": google, "p_photo": photo })).await?;
    match st.as_str() {
        Some("ok") => Ok(uid),
        Some("email") => fail(409, "Email ini sudah terdaftar. Silakan masuk."),
        Some("nick") => fail(409, "Nama sudah dipakai pemain lain."),
        Some("google") => fail(409, "Akun Google ini sudah tertaut ke akun lain."),
        _ => Err(srv(format!("ar_user_create: {st}"))),
    }
}
pub async fn link_google(uid: &str, sub: &str) -> Result<(), Fail> {
    match rpc("ar_user_link_google", json!({ "p_uid": uid, "p_sub": sub })).await?.as_str() {
        Some("ok") => Ok(()),
        _ => fail(409, "Akun Google ini sudah tertaut ke akun lain."),
    }
}
pub async fn set_pw(uid: &str, phc: &str) -> Result<(), Fail> {
    rpc("ar_set_pw", json!({ "p_uid": uid, "p_pw": phc })).await?;
    Ok(())
}

pub async fn session_new(uid: &str) -> Result<String, Fail> {
    let tok = URL_SAFE_NO_PAD.encode(rand_bytes::<32>());
    rpc("ar_session_new", json!({ "p_hash": sha_hex(&tok), "p_uid": uid, "p_secs": SESSION_SECS })).await?;
    Ok(format!("{COOKIE}={tok}; Path=/; Max-Age={SESSION_SECS}; HttpOnly; Secure; SameSite=Strict"))
}
pub async fn session_kill(token: &str) -> Result<(), Fail> {
    rpc("ar_session_kill", json!({ "p_hash": sha_hex(token) })).await?;
    Ok(())
}
pub async fn sessions_kill(uid: &str) -> Result<(), Fail> {
    rpc("ar_sessions_kill_user", json!({ "p_uid": uid })).await?;
    Ok(())
}
pub async fn auth(c: &Ctx) -> Result<String, Fail> {
    let Some(tok) = &c.sid else { return fail(401, "Silakan masuk dulu.") };
    match vs(&rpc("ar_session_uid", json!({ "p_hash": sha_hex(tok) })).await?) {
        Some(u) => Ok(u),
        None => fail(401, "Sesi berakhir. Silakan masuk lagi."),
    }
}
pub fn logged(uid: &str, nick: &str, photo: Option<String>, cookie: String) -> Result<Out, Fail> {
    Ok(Out { body: json!({ "ok": true, "uid": uid, "nick": nick, "photo": photo }), cookie: Some(cookie) })
}
