//! Kirim email OTP lewat Resend dan verifikasinya.
#![allow(unused_imports, dead_code)]
use crate::*;
use crate::kit::*;
use crate::store::*;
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

// ---------------------------------------------------------------- email (Resend)
pub async fn send_mail(to: &str, subject: &str, html: String) -> Result<(), Fail> {
    let key = std::env::var("RESEND_API_KEY").map_err(|_| srv("RESEND_API_KEY belum diatur"))?;
    let from = std::env::var("MAIL_FROM").unwrap_or_else(|_| "ARACHNOID <onboarding@resend.dev>".into());
    let r = http().post(std::env::var("RESEND_URL").unwrap_or_else(|_| "https://api.resend.com/emails".into())).bearer_auth(key).json(&json!({ "from": from, "to": [to], "subject": subject, "html": html })).send().await.map_err(srv)?;
    if !r.status().is_success() {
        return Err(srv(format!("resend {}", r.status())));
    }
    Ok(())
}
pub fn otp_html(code: &str, what: &str) -> String {
    format!(
        "<div style=\"font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;background:#1a0f3a;color:#fff;border-radius:12px\">\
         <h2 style=\"margin:0 0 8px;color:#ffd23f\">ARACHNOID</h2><p>Kode OTP untuk {what}:</p>\
         <p style=\"font-size:34px;letter-spacing:8px;font-weight:bold;background:#2a1a5a;padding:14px;border-radius:8px;text-align:center\">{code}</p>\
         <p style=\"font-size:13px;color:#cbb\">Berlaku 5 menit. Jangan bagikan kode ini kepada siapa pun, termasuk yang mengaku admin. Abaikan email ini jika bukan kamu.</p></div>"
    )
}

// ---------------------------------------------------------------- OTP

/// Simpan OTP (hash HMAC) dengan umur 5 menit dan kirim lewat email. `extra` = data pendaftaran tertunda.
pub async fn otp_issue(purpose: &str, email: &str, extra: Vec<(&str, String)>, what: &str) -> Result<(), Fail> {
    let code = otp_from(rand_bytes::<4>());
    let key = format!("otp:{purpose}:{email}");
    let mut ex = serde_json::Map::new();
    for (k, v) in extra {
        ex.insert(k.to_string(), Value::String(v));
    }
    rpc("ar_otp_put", json!({ "p_key": key, "p_h": mac_hex(&format!("{purpose}|{email}|{code}"))?, "p_extra": Value::Object(ex), "p_secs": OTP_SECS })).await?;
    send_mail(email, &format!("Kode OTP ARACHNOID: {code}"), otp_html(&code, what)).await
}
/// Periksa OTP. Maksimal 5 percobaan; salah terlalu banyak = kode dihanguskan. Berhasil = kode dipakai sekali.
pub async fn otp_check(purpose: &str, email: &str, code: &str) -> Result<HashMap<String, String>, Fail> {
    let key = format!("otp:{purpose}:{email}");
    // satu perintah atomik: naikkan percobaan dan ambil data (null jika tidak ada / kedaluwarsa)
    let cur = rpc("ar_otp_try", json!({ "p_key": &key })).await?;
    if !cur.is_object() {
        return fail(400, "Kode tidak valid atau sudah kedaluwarsa. Minta kode baru.");
    }
    let tries = vi(&cur["tries"]);
    if tries > OTP_TRIES {
        rpc("ar_otp_del", json!({ "p_key": &key })).await?;
        return fail(429, "Terlalu banyak salah memasukkan kode. Minta kode baru.");
    }
    let want = s_of(&cur, "h").to_string();
    let got = mac_hex(&format!("{purpose}|{email}|{}", code.trim()))?;
    if code.trim().len() != 6 || !same(&want, &got) {
        let left = OTP_TRIES - tries;
        return fail(400, &format!("Kode salah. Sisa percobaan: {}.", left.max(0)));
    }
    rpc("ar_otp_del", json!({ "p_key": &key })).await?;
    let mut m = HashMap::new();
    if let Some(o) = cur["extra"].as_object() {
        for (k, v) in o {
            if let Some(x) = v.as_str() {
                m.insert(k.clone(), x.to_string());
            }
        }
    }
    Ok(m)
}
