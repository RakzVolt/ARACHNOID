//! Ganti nama, foto profil, simpan data pemain.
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

/// Ganti nama: nama baru dipesan dulu, lalu nama lama dihapus dari indeks. Peringkat memakai uid,
/// jadi tidak ada baris dengan nama lama yang tertinggal.
pub async fn r_rename(c: &Ctx) -> Result<Out, Fail> {
    let uid = auth(c).await?;
    let b = c.json()?;
    let nick = valid_nick(s_of(&b, "nick")).or_else(|e| fail(400, e))?;
    hit(&format!("rl:rn:{uid}"), 8, 86400).await?;
    let old = user_get(&uid, &["nick"]).await?.first().cloned().flatten().unwrap_or_default();
    let (ol, nl) = (old.to_lowercase(), nick.to_lowercase());
    if ol != nl && rd(json!(["SET", format!("nick:{nl}"), &uid, "NX"])).await?.is_null() {
        return fail(409, "Nama sudah dipakai pemain lain.");
    }
    rd(json!(["HSET", format!("u:{uid}"), "nick", &nick])).await?;
    if ol != nl {
        rd(json!(["DEL", format!("nick:{ol}")])).await?;
    }
    ok(json!({ "ok": true, "nick": nick }))
}

pub async fn r_photo(c: &Ctx) -> Result<Out, Fail> {
    let uid = auth(c).await?;
    hit(&format!("rl:ph:{uid}"), 6, 3600).await?;
    let b = c.json()?;
    let raw = s_of(&b, "image");
    let raw = raw.split_once(',').map(|x| x.1).unwrap_or(raw);
    let bytes = STANDARD.decode(raw.trim()).or_else(|_| fail(400, "Gambar tidak valid."))?;
    if bytes.len() > 450_000 {
        return fail(413, "Gambar terlalu besar (maks 450 KB setelah dikecilkan).");
    }
    if image_kind(&bytes).is_none() {
        return fail(400, "Hanya JPEG, PNG, atau WebP.");
    }
    let key = std::env::var("IMGBB_API_KEY").map_err(|_| srv("IMGBB_API_KEY belum diatur"))?;
    let r = http().post(std::env::var("IMGBB_URL").unwrap_or_else(|_| "https://api.imgbb.com/1/upload".into())).form(&[("key", key.as_str()), ("image", &STANDARD.encode(&bytes)), ("name", &format!("arachnoid-{uid}"))]).send().await.map_err(srv)?;
    if !r.status().is_success() {
        return fail(502, "Layanan foto sedang bermasalah. Coba lagi nanti.");
    }
    let j: Value = r.json().await.map_err(srv)?;
    let url = j.pointer("/data/url").and_then(|x| x.as_str()).unwrap_or("");
    let del = j.pointer("/data/delete_url").and_then(|x| x.as_str()).unwrap_or("");
    let host_ok = url.strip_prefix("https://").and_then(|u| u.split('/').next()).map(|h| h.ends_with(".ibb.co") || h == "ibb.co").unwrap_or(false);
    if !host_ok {
        return fail(502, "Balasan layanan foto tidak dikenali.");
    }
    let old = user_get(&uid, &["photo_del"]).await?.first().cloned().flatten();
    rd(json!(["HSET", format!("u:{uid}"), "photo", url, "photo_del", del])).await?;
    if let Some(o) = old.filter(|o| o.starts_with("https://ibb.co/")) {
        let _ = http().get(o).send().await; // hapus foto lama (upaya terbaik)
    }
    ok(json!({ "ok": true, "photo": url }))
}

// ---------------------------------------------------------------- rute: data pemain

pub async fn r_save(c: &Ctx) -> Result<Out, Fail> {
    let uid = auth(c).await?;
    if c.method == "GET" {
        let r = user_get(&uid, &["save", "save_ts"]).await?;
        let data: Value = r[0].as_deref().and_then(|s| serde_json::from_str(s).ok()).unwrap_or(Value::Null);
        return ok(json!({ "ok": true, "data": data, "ts": r[1].as_deref().and_then(|s| s.parse::<i64>().ok()).unwrap_or(0) }));
    }
    hit(&format!("rl:sv:{uid}"), 40, 60).await?;
    let b = c.json()?;
    let d = clean_save(b.get("data").unwrap_or(&Value::Null)).or_else(|e| fail(400, e))?;
    let s = d.to_string();
    if s.len() > 4096 {
        return fail(413, "Data simpanan terlalu besar.");
    }
    let ts = now_ms();
    // skin yang sedang dipakai ikut disimpan agar efek nama terlihat di peringkat dan obrolan
    let eq = d.get("eq").and_then(|v| v.as_i64()).unwrap_or(0);
    rd(json!(["HSET", format!("u:{uid}"), "save", s, "save_ts", ts, "sk", eq])).await?;
    ok(json!({ "ok": true, "ts": ts }))
}

/// Ganti kata sandi: wajib sandi sekarang (kecuali akun Google yang belum punya sandi), sandi baru diulang dua kali.
/// Semua sesi lain dicabut lalu sesi ini diberi cookie baru.
pub async fn r_change_pw(c: &Ctx) -> Result<Out, Fail> {
    let uid = auth(c).await?;
    let b = c.json()?;
    let (cur, new, rep) = (s_of(&b, "current"), s_of(&b, "password"), s_of(&b, "repeat"));
    if new.len() > 512 || cur.len() > 512 {
        return fail(400, "Kata sandi terlalu panjang.");
    }
    if new != rep {
        return fail(400, "Pengulangan kata sandi baru tidak sama.");
    }
    let (kf, ki) = (format!("fl:pw:{uid}"), format!("fl:ip:{}", c.ip));
    is_locked(&kf, LOGIN_TRIES).await?;
    is_locked(&ki, 25).await?;
    hit(&format!("rl:cpw:{uid}"), 10, 3600).await?;
    let r = user_get(&uid, &["pw", "email", "nick"]).await?;
    if let Some(h) = r[0].clone() {
        if cur.is_empty() || !verify_pw(cur, &h) {
            add_fail(&kf, LOGIN_LOCK).await?;
            add_fail(&ki, LOGIN_LOCK).await?;
            return fail(401, "Kata sandi sekarang salah.");
        }
        if cur == new {
            return fail(400, "Kata sandi baru harus berbeda dari yang sekarang.");
        }
    }
    check_password(new, r[1].as_deref().unwrap_or(""), r[2].as_deref().unwrap_or("")).or_else(|e| fail(400, e))?;
    rd(json!(["HSET", format!("u:{uid}"), "pw", hash_pw(new)?])).await?;
    rd(json!(["DEL", kf])).await?;
    sessions_kill(&uid).await?;
    let ck = session_new(&uid).await?;
    Ok(Out { body: json!({ "ok": true }), cookie: Some(ck) })
}
