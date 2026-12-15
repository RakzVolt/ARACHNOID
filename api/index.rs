//! Satu fungsi Rust untuk semua rute /api/* ARACHNOID. Logika ada di src/ (kit, store, mail, users, routes).
//! Rute dipilih lewat ?r= dari rewrite di vercel.json.
#![allow(unused_imports)]
use arachnoid::kit::*;
use arachnoid::routes::account::*;
use arachnoid::routes::auth::*;
use arachnoid::routes::game::*;
use arachnoid::store::*;
use http_body_util::BodyExt;
use serde_json::{json, Value};
use std::collections::HashMap;
use vercel_runtime::{run, service_fn, Error, Request, Response, ResponseBody};

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(service_fn(handler)).await
}

fn query(uri: &str) -> HashMap<String, String> {
    let mut m = HashMap::new();
    if let Some((_, q)) = uri.split_once('?') {
        for kv in q.split('&') {
            let (k, v) = kv.split_once('=').unwrap_or((kv, ""));
            let dec = |s: &str| {
                let b = s.as_bytes();
                let mut o = Vec::new();
                let mut i = 0;
                while i < b.len() {
                    match b[i] {
                        b'+' => o.push(b' '),
                        b'%' if i + 2 < b.len() => {
                            if let Ok(x) = u8::from_str_radix(&s[i + 1..i + 3], 16) {
                                o.push(x);
                                i += 2;
                            }
                        }
                        c => o.push(c),
                    }
                    i += 1;
                }
                String::from_utf8_lossy(&o).to_string()
            };
            m.insert(dec(k), dec(v));
        }
    }
    m
}

async fn route(req: Request) -> Result<Out, Fail> {
    let (parts, body) = req.into_parts();
    let h = |n: &str| parts.headers.get(n).and_then(|v| v.to_str().ok()).unwrap_or("").to_string();
    let uri = parts.uri.to_string();
    let q = query(&uri);
    let method = parts.method.as_str().to_string();
    let path_r = parts.uri.path().trim_start_matches("/api").trim_matches('/').to_string();
    let route = q.get("r").cloned().filter(|s| !s.is_empty()).unwrap_or(path_r);
    if method != "GET" {
        // CSRF: asal harus situs sendiri dan isi harus JSON
        let origin = h("origin");
        let host = { let f = h("x-forwarded-host"); if f.is_empty() { h("host") } else { f } };
        if !origin.is_empty() && origin.trim_start_matches("https://").trim_start_matches("http://") != host {
            return fail(403, "Asal permintaan ditolak.");
        }
        if !h("content-type").starts_with("application/json") {
            return fail(415, "Jenis konten harus JSON.");
        }
    }
    let ip = {
        let r = h("x-real-ip");
        if !r.is_empty() { r } else { h("x-forwarded-for").split(',').next().unwrap_or("0").trim().to_string() }
    };
    let sid = h("cookie").split(';').filter_map(|p| p.trim().strip_prefix(&format!("{COOKIE}="))).map(|s| s.to_string()).next().filter(|s| s.len() >= 40 && s.len() <= 64);
    let bytes = body.collect().await.map_err(srv)?.to_bytes();
    if bytes.len() > MAX_BODY {
        return fail(413, "Permintaan terlalu besar.");
    }
    let c = Ctx { method: method.clone(), q, ip, sid, body: bytes.to_vec() };
    hit(&format!("rl:all:{}", c.ip), 240, 60).await?; // batas umum per IP
    let post = method == "POST";
    match (route.as_str(), method.as_str()) {
        ("config", "GET") => r_config().await,
        ("register", _) if post => r_register(&c).await,
        ("register_verify", _) if post => r_register_verify(&c).await,
        ("login", _) if post => r_login(&c).await,
        ("google", _) if post => r_google(&c).await,
        ("forgot", _) if post => r_forgot(&c).await,
        ("reset_verify", _) if post => r_reset_verify(&c).await,
        ("reset", _) if post => r_reset(&c).await,
        ("logout", _) if post => r_logout(&c).await,
        ("me", "GET") => r_me(&c).await,
        ("rename", _) if post => r_rename(&c).await,
        ("photo", _) if post => r_photo(&c).await,
        ("change_pw", _) if post => r_change_pw(&c).await,
        ("save", "GET") | ("save", "PUT") => r_save(&c).await,
        ("leaderboard", "GET") | ("leaderboard", "POST") => r_leaderboard(&c).await,
        ("wheel", "GET") | ("wheel", "POST") => r_wheel(&c).await,
        ("chat", "GET") | ("chat", "POST") => r_chat(&c).await,
        _ => fail(404, "Rute tidak ada."),
    }
}

async fn handler(req: Request) -> Result<Response<ResponseBody>, Error> {
    let (status, body, cookie, retry) = match route(req).await {
        Ok(o) => (200, o.body, o.cookie, None),
        Err(f) => (f.code, json!({ "ok": false, "error": f.msg }), None, f.retry),
    };
    let mut b = Response::builder()
        .status(status)
        .header("content-type", "application/json; charset=utf-8")
        .header("cache-control", "no-store")
        .header("x-content-type-options", "nosniff");
    if let Some(c) = cookie {
        b = b.header("set-cookie", c);
    }
    if let Some(r) = retry {
        b = b.header("retry-after", r.to_string());
    }
    Ok(b.body(ResponseBody::from(body))?)
}
