#![allow(unused_imports, dead_code)]
use crate::*;
use crate::kit::*;
use crate::store::*;
use crate::mail::*;
use crate::routes::*;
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

pub async fn r_config() -> Result<Out, Fail> {
    ok(json!({ "ok": true, "google": std::env::var("GOOGLE_CLIENT_ID").ok().filter(|s| !s.is_empty()) }))
}

pub async fn r_register(c: &Ctx) -> Result<Out, Fail> {
    let b = c.json()?;
    let Some(email) = norm_email(s_of(&b, "email")) else { return fail(400, "Email tidak valid.") };
    let nick = valid_nick(s_of(&b, "nick")).or_else(|e| fail(400, e))?;
    let pw = s_of(&b, "password");
    check_password(pw, &email, &nick).or_else(|e| fail(400, e))?;
    hit(&format!("rl:reg:ip:{}", c.ip), 8, 3600).await?;
    hit(&format!("rl:reg:em:{email}"), 4, 3600).await?;
    if rd(json!(["EXISTS", format!("nick:{}", nick.to_lowercase())])).await?.as_i64() == Some(1) {
        return fail(409, "Nama sudah dipakai pemain lain.");
    }
    cooldown(&format!("cd:otp:{email}"), 60).await?;
    if user_by_email(&email).await?.is_some() {
        if let Err(e) = send_mail(&email, "Akun ARACHNOID sudah ada", "<p>Seseorang mencoba mendaftar dengan email ini, tetapi akunnya sudah ada. Gunakan <b>Masuk</b> atau <b>Lupa sandi</b>. Abaikan jika bukan kamu.</p>".into()).await {
            eprintln!("pemberitahuan akun sudah ada gagal dikirim: {}", e.msg);
        }
    } else {
        otp_issue("reg", &email, vec![("nick", nick), ("pw", hash_pw(pw)?)], "pendaftaran akun").await?;
    }
    ok(json!({ "ok": true, "ttl": OTP_SECS }))
}

pub async fn r_register_verify(c: &Ctx) -> Result<Out, Fail> {
    let b = c.json()?;
    let Some(email) = norm_email(s_of(&b, "email")) else { return fail(400, "Email tidak valid.") };
    hit(&format!("rl:regv:ip:{}", c.ip), 30, 3600).await?;
    let m = otp_check("reg", &email, s_of(&b, "code")).await?;
    let nick = m.get("nick").cloned().unwrap_or_default();
    let uid = create_user(&email, &nick, m.get("pw").cloned(), None, None).await?;
    let ck = session_new(&uid).await?;
    logged(&uid, &nick, None, ck)
}

pub async fn r_login(c: &Ctx) -> Result<Out, Fail> {
    let b = c.json()?;
    let Some(email) = norm_email(s_of(&b, "email")) else { return fail(401, "Email atau kata sandi salah.") };
    let pw = s_of(&b, "password");
    if pw.is_empty() || pw.len() > 512 {
        return fail(401, "Email atau kata sandi salah.");
    }
    let (ke, ki) = (format!("fl:em:{email}"), format!("fl:ip:{}", c.ip));
    is_locked(&ke, LOGIN_TRIES).await?;
    is_locked(&ki, 25).await?;
    let uid = user_by_email(&email).await?;
    let rec = match &uid {
        Some(u) => user_get(u, &["pw", "nick", "photo"]).await?,
        None => vec![None, None, None],
    };
    let good = match rec.first().and_then(|x| x.clone()) {
        Some(h) => verify_pw(pw, &h),
        None => {
            let _ = hash_pw(pw)?;
            false
        }
    };
    if !good {
        add_fail(&ke, LOGIN_LOCK).await?;
        add_fail(&ki, LOGIN_LOCK).await?;
        let left = LOGIN_TRIES - vi(&rd(json!(["GET", &ke])).await?);
        return fail(401, &if left > 0 { format!("Email atau kata sandi salah. Sisa percobaan: {left}.") } else { "Email atau kata sandi salah.".to_string() });
    }
    rd(json!(["DEL", ke])).await?;
    let uid = uid.unwrap_or_default();
    let ck = session_new(&uid).await?;
    logged(&uid, rec[1].as_deref().unwrap_or("Robot"), rec[2].clone(), ck)
}

pub async fn r_google(c: &Ctx) -> Result<Out, Fail> {
    let cid = std::env::var("GOOGLE_CLIENT_ID").map_err(|_| srv("GOOGLE_CLIENT_ID belum diatur"))?;
    let b = c.json()?;
    let tok = s_of(&b, "credential");
    if tok.len() < 100 || tok.len() > 4096 || !tok.chars().all(|x| x.is_ascii_alphanumeric() || "-_.".contains(x)) {
        return fail(400, "Token Google tidak valid.");
    }
    hit(&format!("rl:g:ip:{}", c.ip), 30, 3600).await?;
    let r = http().get(std::env::var("GOOGLE_TOKENINFO_URL").unwrap_or_else(|_| "https://oauth2.googleapis.com/tokeninfo".into())).query(&[("id_token", tok)]).send().await.map_err(srv)?;
    if !r.status().is_success() {
        return fail(401, "Token Google ditolak.");
    }
    let t: Value = r.json().await.map_err(srv)?;
    let iss_ok = matches!(s_of(&t, "iss"), "accounts.google.com" | "https://accounts.google.com");
    let exp = t.get("exp").map(vi).unwrap_or(0);
    if s_of(&t, "aud") != cid || !iss_ok || s_of(&t, "email_verified") != "true" || exp < now() {
        return fail(401, "Token Google tidak sah.");
    }
    let sub = s_of(&t, "sub").to_string();
    let Some(email) = norm_email(s_of(&t, "email")) else { return fail(400, "Email Google tidak valid.") };
    if sub.is_empty() || !sub.chars().all(|x| x.is_ascii_digit()) {
        return fail(401, "Token Google tidak sah.");
    }
    let uid = match vs(&rd(json!(["GET", format!("g:{sub}")])).await?) {
        Some(u) => u,
        None => match user_by_email(&email).await? {
            Some(u) => {
                rdp(vec![json!(["HSET", format!("u:{u}"), "google", &sub]), json!(["SET", format!("g:{sub}"), &u])]).await?;
                u
            }
            None => {
                let base = clean_nick(s_of(&t, "given_name"));
                let base = if base.chars().count() >= 3 { base } else { "Robot".to_string() };
                let mut nick = base.chars().take(12).collect::<String>();
                let mut made = None;
                for i in 0..6 {
                    if i > 0 {
                        nick = format!("{}{}", base.chars().take(11).collect::<String>(), u32::from_le_bytes(rand_bytes::<4>()) % 1000);
                    }
                    if rd(json!(["EXISTS", format!("nick:{}", nick.to_lowercase())])).await?.as_i64() == Some(0) {
                        match create_user(&email, &nick, None, Some(&sub), None).await {
                            Ok(u) => {
                                made = Some(u);
                                break;
                            }
                            Err(f) if f.code == 409 => continue,
                            Err(f) => return Err(f),
                        }
                    }
                }
                match made {
                    Some(u) => u,
                    None => return fail(409, "Gagal membuat nama otomatis. Daftar manual dulu."),
                }
            }
        },
    };
    let rec = user_get(&uid, &["nick", "photo"]).await?;
    let ck = session_new(&uid).await?;
    logged(&uid, rec[0].as_deref().unwrap_or("Robot"), rec[1].clone(), ck)
}

pub async fn r_forgot(c: &Ctx) -> Result<Out, Fail> {
    let b = c.json()?;
    let generic = ok(json!({ "ok": true, "ttl": OTP_SECS }));
    let Some(email) = norm_email(s_of(&b, "email")) else { return fail(400, "Email tidak valid.") };
    hit(&format!("rl:fg:ip:{}", c.ip), 8, 3600).await?;
    hit(&format!("rl:fg:em:{email}"), 4, 3600).await?;
    cooldown(&format!("cd:otp:{email}"), 60).await?;
    if user_by_email(&email).await?.is_some() {
        otp_issue("rst", &email, vec![], "reset kata sandi").await?;
    }
    generic
}

pub async fn r_reset_verify(c: &Ctx) -> Result<Out, Fail> {
    let b = c.json()?;
    let Some(email) = norm_email(s_of(&b, "email")) else { return fail(400, "Email tidak valid.") };
    hit(&format!("rl:rstv:ip:{}", c.ip), 30, 3600).await?;
    otp_check("rst", &email, s_of(&b, "code")).await?;
    let tok = URL_SAFE_NO_PAD.encode(rand_bytes::<32>());
    rd(json!(["SET", format!("rt:{}", sha_hex(&tok)), email, "EX", 600])).await?;
    ok(json!({ "ok": true, "token": tok }))
}

pub async fn r_reset(c: &Ctx) -> Result<Out, Fail> {
    let b = c.json()?;
    let tok = s_of(&b, "token");
    hit(&format!("rl:rst:ip:{}", c.ip), 20, 3600).await?;
    let key = format!("rt:{}", sha_hex(tok));
    let Some(email) = vs(&rd(json!(["GET", &key])).await?) else { return fail(400, "Sesi reset berakhir. Ulangi dari awal.") };
    let Some(uid) = user_by_email(&email).await? else { return fail(400, "Akun tidak ditemukan.") };
    let nick = user_get(&uid, &["nick"]).await?.first().cloned().flatten().unwrap_or_default();
    check_password(s_of(&b, "password"), &email, &nick).or_else(|e| fail(400, e))?;
    rd(json!(["HSET", format!("u:{uid}"), "pw", hash_pw(s_of(&b, "password"))?])).await?;
    rd(json!(["DEL", key])).await?;
    rd(json!(["DEL", format!("fl:em:{email}")])).await?;
    sessions_kill(&uid).await?;
    ok(json!({ "ok": true }))
}

pub async fn r_logout(c: &Ctx) -> Result<Out, Fail> {
    if let Some(t) = &c.sid {
        let h = sha_hex(t);
        if let Some(u) = vs(&rd(json!(["GET", format!("s:{h}")])).await?) {
            rdp(vec![json!(["DEL", format!("s:{h}")]), json!(["SREM", format!("us:{u}"), h])]).await?;
        }
    }
    Ok(Out { body: json!({ "ok": true }), cookie: Some(format!("{COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict")) })
}

pub async fn r_me(c: &Ctx) -> Result<Out, Fail> {
    let uid = auth(c).await?;
    let r = user_get(&uid, &["nick", "email", "photo", "pw", "google"]).await?;
    let mask = r[1].as_deref().map(|e| match e.split_once('@') {
        Some((l, d)) => format!("{}***@{}", l.chars().next().unwrap_or('*'), d),
        None => "***".into(),
    });
    ok(json!({ "ok": true, "uid": uid, "nick": r[0], "email": mask, "photo": r[2], "has_pw": r[3].is_some(), "google": r[4].is_some() }))
}
