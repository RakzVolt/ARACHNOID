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

pub async fn send_mail(to: &str, subject: &str, html: String) -> Result<(), Fail> {
    let key = std::env::var("RESEND_API_KEY").map_err(|_| srv("RESEND_API_KEY belum diatur"))?;
    let from = std::env::var("MAIL_FROM").unwrap_or_else(|_| "ARACHNOID <onboarding@resend.dev>".into());
    let url = std::env::var("RESEND_URL").unwrap_or_else(|_| "https://api.resend.com/emails".into());
    let r = http()
        .post(url)
        .bearer_auth(key.trim())
        .json(&json!({ "from": from, "to": [to], "subject": subject, "html": html }))
        .send()
        .await
        .map_err(|e| srv(format!("resend tidak terjangkau: {e}")))?;
    let status = r.status();
    if !status.is_success() {
        let body = r.text().await.unwrap_or_default();
        eprintln!("resend {status}: {body}");
        return Err(match status.as_u16() {
            401 => Fail { code: 503, msg: "Layanan email belum dikonfigurasi dengan benar (API key ditolak).".into(), retry: None },
            403 | 422 => Fail { code: 503, msg: "Email verifikasi belum bisa dikirim: domain pengirim belum diverifikasi di Resend (atau MAIL_FROM tidak valid).".into(), retry: None },
            429 => Fail { code: 503, msg: "Layanan email sedang sibuk. Coba lagi sebentar.".into(), retry: None },
            _ => Fail { code: 502, msg: "Gagal mengirim email verifikasi. Coba lagi sebentar.".into(), retry: None },
        });
    }
    Ok(())
}
pub fn otp_html(code: &str, what: &str) -> String {
    format!(
        "<!doctype html><html><body style=\"margin:0;padding:0;background:#1e1f22\">\
         <div style=\"display:none;max-height:0;overflow:hidden;opacity:0\">Kode verifikasi ARACHNOID kamu: {code}</div>\
         <table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background:#1e1f22;padding:32px 12px\"><tr><td align=\"center\">\
         <table role=\"presentation\" width=\"480\" cellpadding=\"0\" cellspacing=\"0\" style=\"max-width:480px;width:100%;background:#313338;border-radius:8px;overflow:hidden;font-family:'gg sans','Segoe UI',Helvetica,Arial,sans-serif\">\
         <tr><td style=\"background:#5865f2;padding:6px 0\"></td></tr>\
         <tr><td align=\"center\" style=\"padding:32px 32px 8px\"><span style=\"font-size:22px;font-weight:800;letter-spacing:3px;color:#ffd23f\">ARACHNOID</span></td></tr>\
         <tr><td align=\"center\" style=\"padding:8px 32px 0\"><h1 style=\"margin:0;font-size:24px;line-height:30px;color:#f2f3f5\">Kode verifikasi kamu</h1></td></tr>\
         <tr><td align=\"center\" style=\"padding:12px 40px 0;font-size:15px;line-height:22px;color:#b5bac1\">Masukkan kode ini untuk {what}. Kode berlaku 5 menit.</td></tr>\
         <tr><td align=\"center\" style=\"padding:24px 32px\"><div style=\"display:inline-block;background:#1e1f22;border:1px solid #4e5058;border-radius:8px;padding:16px 28px\">\
         <span style=\"font-family:Consolas,'SF Mono',Menlo,monospace;font-size:38px;line-height:44px;font-weight:700;letter-spacing:6px;color:#ffffff;user-select:all;-webkit-user-select:all\">{code}</span></div>\
         <div style=\"margin-top:10px;font-size:12px;color:#949ba4\">Tekan lama atau ketuk dua kali kode untuk menyalin</div></td></tr>\
         <tr><td style=\"padding:0 32px\"><div style=\"border-top:1px solid #3f4147\"></div></td></tr>\
         <tr><td style=\"padding:20px 32px 28px;font-size:13px;line-height:20px;color:#949ba4\">Jangan bagikan kode ini kepada siapa pun, termasuk yang mengaku admin ARACHNOID. Jika kamu tidak memintanya, abaikan email ini; tidak ada yang bisa melanjutkan tanpa kode ini.</td></tr>\
         </table></td></tr></table></body></html>"
    )
}

pub async fn otp_issue(purpose: &str, email: &str, extra: Vec<(&str, String)>, what: &str) -> Result<(), Fail> {
    let code = otp_from(rand_bytes::<4>());
    let key = format!("otp:{purpose}:{email}");
    let mut cmd = vec![json!("HSET"), json!(key), json!("h"), json!(mac_hex(&format!("{purpose}|{email}|{code}"))?), json!("tries"), json!("0")];
    for (k, v) in extra {
        cmd.push(json!(k));
        cmd.push(json!(v));
    }
    rdp(vec![json!(["DEL", key]), Value::Array(cmd), json!(["EXPIRE", key, OTP_SECS])]).await?;
    if let Err(e) = send_mail(email, &format!("Kode verifikasi ARACHNOID kamu: {code}"), otp_html(&code, what)).await {
        let _ = rdp(vec![json!(["DEL", key]), json!(["DEL", format!("cd:otp:{email}")])]).await;
        return Err(e);
    }
    Ok(())
}

pub async fn otp_check(purpose: &str, email: &str, code: &str) -> Result<HashMap<String, String>, Fail> {
    let key = format!("otp:{purpose}:{email}");
    let cur = rd(json!(["HGETALL", key])).await?;
    let a = cur.as_array().cloned().unwrap_or_default();
    if a.is_empty() {
        return fail(400, "Kode tidak valid atau sudah kedaluwarsa. Minta kode baru.");
    }
    let mut m = HashMap::new();
    for c in a.chunks(2) {
        if let (Some(k), Some(v)) = (vs(&c[0]), c.get(1).and_then(vs)) {
            m.insert(k, v);
        }
    }
    let tries = vi(&rd(json!(["HINCRBY", key, "tries", 1])).await?);
    if tries > OTP_TRIES {
        rd(json!(["DEL", key])).await?;
        return fail(429, "Terlalu banyak salah memasukkan kode. Minta kode baru.");
    }
    let want = m.get("h").cloned().unwrap_or_default();
    let got = mac_hex(&format!("{purpose}|{email}|{}", code.trim()))?;
    if code.trim().len() != 6 || !same(&want, &got) {
        let left = OTP_TRIES - tries;
        return fail(400, &format!("Kode salah. Sisa percobaan: {}.", left.max(0)));
    }
    rd(json!(["DEL", key])).await?;
    Ok(m)
}
