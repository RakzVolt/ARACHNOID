//! Leaderboard dan chat.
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

// ---------------------------------------------------------------- rute: peringkat dan chat
pub async fn r_leaderboard(c: &Ctx) -> Result<Out, Fail> {
    if c.method == "POST" {
        let uid = auth(c).await?;
        hit(&format!("rl:lb:{uid}"), 20, 60).await?;
        let run: Run = serde_json::from_slice(&c.body).or_else(|_| fail(400, "Data tidak valid."))?;
        validate(&run).or_else(|e| fail(400, e))?;
        rpc("ar_score_submit", json!({ "p_uid": &uid, "p_mode": run.mode, "p_floor": run.floor, "p_kills": run.kills })).await?;
        return ok(json!({ "ok": true }));
    }
    let cat = c.q.get("cat").and_then(|s| s.parse::<u8>().ok()).filter(|n| *n <= 3).unwrap_or(0);
    let board = if cat == 3 { "k".to_string() } else { cat.to_string() };
    let top = rpc("ar_lb_top", json!({ "p_board": &board, "p_n": 20 })).await?;
    let rows: Vec<Value> = top
        .as_array()
        .cloned()
        .unwrap_or_default()
        .iter()
        .map(|x| json!({ "uid": x["uid"], "nick": if x["nick"].is_null() { json!("Robot") } else { x["nick"].clone() }, "photo": x["photo"], "v": vi(&x["v"]) }))
        .collect();
    let mut me = Value::Null;
    if let Ok(uid) = auth(c).await {
        let r = rpc("ar_lb_me", json!({ "p_board": &board, "p_uid": &uid })).await?;
        if r.is_object() {
            me = json!({ "uid": uid, "rank": vi(&r["rank"]), "v": vi(&r["v"]) });
        }
    }
    ok(json!({ "ok": true, "rows": rows, "me": me }))
}

pub async fn r_chat(c: &Ctx) -> Result<Out, Fail> {
    let room = clean_room(c.q.get("room").map(|s| s.as_str()).unwrap_or(""));
    if c.method == "POST" {
        let uid = auth(c).await?;
        let b = c.json()?;
        let m = clean_chat(s_of(&b, "m"));
        if m.is_empty() {
            return fail(400, "Pesan kosong.");
        }
        hit(&format!("rl:ch:{uid}"), 25, 60).await?;
        cooldown(&format!("cd:ch:{uid}"), 1).await?;
        rpc("ar_chat_post", json!({ "p_room": &room, "p_uid": &uid, "p_m": m, "p_t": now_ms() })).await?;
        return ok(json!({ "ok": true }));
    }
    let after = c.q.get("after").and_then(|s| s.parse::<i64>().ok()).unwrap_or(0);
    let list = rpc("ar_chat_list", json!({ "p_room": &room, "p_after": after })).await?;
    let rows: Vec<Value> = list
        .as_array()
        .cloned()
        .unwrap_or_default()
        .iter()
        .map(|e| json!({ "uid": e["uid"], "nick": if e["nick"].is_null() { json!("Robot") } else { e["nick"].clone() }, "photo": e["photo"], "m": e["m"], "t": vi(&e["t"]) }))
        .collect();
    ok(json!({ "ok": true, "rows": rows }))
}

// ---------------------------------------------------------------- Roda Keberuntungan
/// GET: status hari ini. POST: putar (gratis, 1x per hari WIB). Hadiah dipilih server.
pub async fn r_wheel(c: &Ctx) -> Result<Out, Fail> {
    let uid = auth(c).await?;
    let t = now_ms();
    let day = wib_day(t);
    if c.method == "GET" {
        let v = rpc("ar_wheel_get", json!({ "p_uid": &uid, "p_day": day })).await?;
        let got = v.as_i64().map(|i| i as usize).filter(|i| *i < WHEEL.len());
        return ok(json!({ "ok": true, "can": got.is_none(), "idx": got, "prize": got.map(|i| WHEEL[i].0), "next": wib_next_ms(t) }));
    }
    hit(&format!("rl:wh:{uid}"), 10, 60).await?;
    let r: [u8; 4] = rand_bytes();
    let idx = wheel_pick(u32::from_le_bytes(r));
    // satu putaran per hari: kunci utama (uid, hari) menolak putaran kedua, aman terhadap permintaan bersamaan
    let won = rpc("ar_wheel_claim", json!({ "p_uid": &uid, "p_day": day, "p_idx": idx })).await?;
    if won.as_bool() != Some(true) {
        return fail(409, "Roda hari ini sudah diputar. Kembali lagi pukul 00:00 WIB.");
    }
    ok(json!({ "ok": true, "idx": idx, "prize": WHEEL[idx].0, "next": wib_next_ms(t) }))
}
