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

fn upstash() -> Option<(String, String)> {
    let u = std::env::var("UPSTASH_REDIS_REST_URL").ok().filter(|s| !s.trim().is_empty())?;
    let t = std::env::var("UPSTASH_REDIS_REST_TOKEN").ok().filter(|s| !s.trim().is_empty())?;
    Some((u.trim().trim_end_matches('/').to_string(), t.trim().to_string()))
}

async fn up(path: &str, body: Value) -> Result<Value, Fail> {
    let (url, tok) = upstash().ok_or_else(|| srv("Upstash belum diatur"))?;
    let res = http()
        .post(format!("{url}{path}"))
        .bearer_auth(tok)
        .json(&body)
        .send()
        .await
        .map_err(|e| srv(format!("upstash tidak terjangkau: {e}")))?;
    res.json::<Value>().await.map_err(|e| srv(format!("balasan upstash tidak valid: {e}")))
}

pub async fn gd(cmd: Value) -> Result<Value, Fail> {
    if upstash().is_none() {
        return rd(cmd).await;
    }
    let v = up("", cmd).await?;
    Ok(v.get("result").cloned().unwrap_or(Value::Null))
}

pub async fn gdp(cmds: Vec<Value>) -> Result<Vec<Value>, Fail> {
    if upstash().is_none() {
        return rdp(cmds).await;
    }
    let v = up("/pipeline", Value::Array(cmds)).await?;
    Ok(v.as_array().cloned().unwrap_or_default().into_iter().map(|x| x.get("result").cloned().unwrap_or(Value::Null)).collect())
}

pub async fn names(uids: &[String]) -> Result<HashMap<String, (String, Option<String>)>, Fail> {
    let mut m = HashMap::new();
    if uids.is_empty() {
        return Ok(m);
    }
    let r = rdp(uids.iter().map(|u| json!(["HMGET", format!("u:{u}"), "nick", "photo"])).collect()).await?;
    for (u, v) in uids.iter().zip(r) {
        let a = v.as_array().cloned().unwrap_or_default();
        m.insert(u.clone(), (a.first().and_then(vs).unwrap_or_else(|| "Robot".into()), a.get(1).and_then(vs)));
    }
    Ok(m)
}

pub async fn skins(uids: &[String]) -> Result<HashMap<String, i64>, Fail> {
    let mut m = HashMap::new();
    if uids.is_empty() {
        return Ok(m);
    }
    // kv_exec hanya mendukung HMGET (bukan HGET); balasannya larik berisi satu nilai
    let r = rdp(uids.iter().map(|u| json!(["HMGET", format!("u:{u}"), "sk"])).collect()).await?;
    for (u, v) in uids.iter().zip(r) {
        let n = v.as_array().and_then(|a| a.first()).and_then(|x| vs(x)).and_then(|s| s.parse::<i64>().ok()).unwrap_or(-1);
        m.insert(u.clone(), n);
    }
    Ok(m)
}

pub async fn r_leaderboard(c: &Ctx) -> Result<Out, Fail> {
    if c.method == "POST" {
        let uid = auth(c).await?;
        hit(&format!("rl:lb:{uid}"), 20, 60).await?;
        let run: Run = serde_json::from_slice(&c.body).or_else(|_| fail(400, "Data tidak valid."))?;
        validate(&run).or_else(|e| fail(400, e))?;
        gdp(vec![json!(["ZADD", format!("lb:{}", run.mode), "GT", run.floor, &uid]), json!(["ZADD", "lb:k", "GT", run.kills, &uid])]).await?;
        return ok(json!({ "ok": true }));
    }
    let cat = c.q.get("cat").and_then(|s| s.parse::<u8>().ok()).filter(|n| *n <= 3).unwrap_or(0);
    let key = if cat == 3 { "lb:k".to_string() } else { format!("lb:{cat}") };
    let top = gd(json!(["ZREVRANGE", &key, 0, 19, "WITHSCORES"])).await?;
    let flat = top.as_array().cloned().unwrap_or_default();
    let ids: Vec<String> = flat.chunks(2).filter_map(|x| vs(&x[0])).collect();
    let nm = names(&ids).await?;
    let sk = skins(&ids).await?;
    let rows: Vec<Value> = flat
        .chunks(2)
        .filter_map(|x| {
            let u = vs(&x[0])?;
            let (n, p) = nm.get(&u).cloned().unwrap_or(("Robot".into(), None));
            let skv = sk.get(&u).copied().unwrap_or(-1);
            Some(json!({ "uid": u, "nick": n, "photo": p, "sk": skv, "v": x.get(1).map(vi).unwrap_or(0) }))
        })
        .collect();
    let mut me = Value::Null;
    if let Ok(uid) = auth(c).await {
        let r = gdp(vec![json!(["ZREVRANK", &key, &uid]), json!(["ZSCORE", &key, &uid])]).await?;
        if !r[0].is_null() {
            me = json!({ "uid": uid, "rank": vi(&r[0]) + 1, "v": vi(&r[1]) });
        }
    }
    ok(json!({ "ok": true, "rows": rows, "me": me }))
}

pub async fn r_chat(c: &Ctx) -> Result<Out, Fail> {
    let room = clean_room(c.q.get("room").map(|s| s.as_str()).unwrap_or(""));
    let key = format!("chat:{room}");
    if c.method == "POST" {
        let uid = auth(c).await?;
        let b = c.json()?;
        let m = clean_chat(s_of(&b, "m"));
        if m.is_empty() {
            return fail(400, "Pesan kosong.");
        }
        hit(&format!("rl:ch:{uid}"), 25, 60).await?;
        cooldown(&format!("cd:ch:{uid}"), 1).await?;
        let e = json!({ "u": uid, "m": m, "t": now_ms() }).to_string();
        gdp(vec![json!(["LPUSH", &key, e]), json!(["LTRIM", &key, 0, 99]), json!(["EXPIRE", &key, 7 * 86400])]).await?;
        return ok(json!({ "ok": true }));
    }
    let after = c.q.get("after").and_then(|s| s.parse::<i64>().ok()).unwrap_or(0);
    let list = gd(json!(["LRANGE", &key, 0, 49])).await?;
    let mut ev: Vec<Value> = list.as_array().cloned().unwrap_or_default().iter().filter_map(|x| x.as_str().and_then(|s| serde_json::from_str::<Value>(s).ok())).filter(|e| e.get("t").map(vi).unwrap_or(0) > after).collect();
    ev.reverse();
    let mut ids: Vec<String> = ev.iter().filter_map(|e| vs(&e["u"])).collect();
    ids.sort();
    ids.dedup();
    let nm = names(&ids).await?;
    let sk = skins(&ids).await?;
    let rows: Vec<Value> = ev
        .iter()
        .map(|e| {
            let u = s_of(e, "u").to_string();
            let (n, p) = nm.get(&u).cloned().unwrap_or(("Robot".into(), None));
            let skv = sk.get(&u).copied().unwrap_or(-1);
            json!({ "uid": u, "nick": n, "photo": p, "sk": skv, "m": e["m"], "t": e["t"] })
        })
        .collect();
    ok(json!({ "ok": true, "rows": rows }))
}

pub async fn r_wheel(c: &Ctx) -> Result<Out, Fail> {
    let uid = auth(c).await?;
    let t = now_ms();
    let day = wib_day(t);
    let key = format!("wh:{uid}:{day}");
    if c.method == "GET" {
        let v = gd(json!(["GET", &key])).await?;
        let got = vs(&v).and_then(|s| s.parse::<usize>().ok()).filter(|i| *i < WHEEL.len());
        return ok(json!({ "ok": true, "can": got.is_none(), "idx": got, "prize": got.map(|i| WHEEL[i].0), "next": wib_next_ms(t) }));
    }
    hit(&format!("rl:wh:{uid}"), 10, 60).await?;
    let r: [u8; 4] = rand_bytes();
    let idx = wheel_pick(u32::from_le_bytes(r));
    let set = gd(json!(["SET", &key, idx.to_string(), "NX", "EX", 172800])).await?;
    if set.is_null() {
        return fail(409, "Roda hari ini sudah diputar. Kembali lagi pukul 00:00 WIB.");
    }
    ok(json!({ "ok": true, "idx": idx, "prize": WHEEL[idx].0, "next": wib_next_ms(t) }))
}