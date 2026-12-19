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

fn pct_decode(s: &str) -> String {
    let b = s.as_bytes();
    let hexv = |c: u8| (c as char).to_digit(16).map(|d| d as u8);
    let mut o = Vec::with_capacity(b.len());
    let mut i = 0;
    while i < b.len() {
        match b[i] {
            b'+' => o.push(b' '),
            b'%' if i + 2 < b.len() && hexv(b[i + 1]).is_some() && hexv(b[i + 2]).is_some() => {
                o.push(hexv(b[i + 1]).unwrap() * 16 + hexv(b[i + 2]).unwrap());
                i += 2;
            }
            c => o.push(c),
        }
        i += 1;
    }
    String::from_utf8_lossy(&o).to_string()
}

fn query(uri: &str) -> HashMap<String, String> {
    let mut m = HashMap::new();
    if let Some((_, q)) = uri.split_once('?') {
        for kv in q.split('&').filter(|x| !x.is_empty()) {
            let (k, v) = kv.split_once('=').unwrap_or((kv, ""));
            m.insert(pct_decode(k), pct_decode(v));
        }
    }
    m
}

fn origin_ok(origin: &str, host: &str) -> bool {
    let o = origin.trim().trim_end_matches('/').to_ascii_lowercase();
    let o = o.trim_start_matches("https://").trim_start_matches("http://").to_string();
    let host = host.split(',').next().unwrap_or("").trim().to_ascii_lowercase();
    if o == host {
        return true;
    }
    let mut ok: Vec<String> = Vec::new();
    for k in ["VERCEL_URL", "VERCEL_BRANCH_URL", "VERCEL_PROJECT_PRODUCTION_URL"] {
        if let Ok(v) = std::env::var(k) {
            ok.push(v);
        }
    }
    if let Ok(v) = std::env::var("ALLOWED_ORIGINS") {
        ok.extend(v.split(',').map(|x| x.to_string()));
    }
    ok.iter().any(|x| x.trim().trim_end_matches('/').trim_start_matches("https://").trim_start_matches("http://").eq_ignore_ascii_case(&o))
}

async fn r_health() -> Result<Out, Fail> {
    let has = |k: &str| std::env::var(k).map(|v| !v.trim().is_empty()).unwrap_or(false);
    let secret_ok = std::env::var("SERVER_SECRET").map(|v| v.len() >= 32).unwrap_or(false);
    let store = match rd(json!(["PING"])).await {
        Ok(_) => "ok".to_string(),
        Err(f) => format!("gagal ({})", f.code),
    };
    ok(json!({
        "ok": true,
        "env": {
            "SERVER_SECRET (>=32)": secret_ok,
            "SUPABASE_URL": has("SUPABASE_URL"),
            "SUPABASE_SERVICE_ROLE_KEY": has("SUPABASE_SERVICE_ROLE_KEY"),
            "RESEND_API_KEY": has("RESEND_API_KEY"),
            "MAIL_FROM": has("MAIL_FROM"),
            "GOOGLE_CLIENT_ID": has("GOOGLE_CLIENT_ID"),
            "IMGBB_API_KEY": has("IMGBB_API_KEY"),
            "UPSTASH (opsional)": has("UPSTASH_REDIS_REST_URL") && has("UPSTASH_REDIS_REST_TOKEN"),
        },
        "storage": store,
    }))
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
        let origin = h("origin");
        let host = { let f = h("x-forwarded-host"); if f.is_empty() { h("host") } else { f } };
        if !origin.is_empty() && !origin_ok(&origin, &host) {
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
    if route == "health" && method == "GET" {
        return r_health().await;
    }
    hit(&format!("rl:all:{}", c.ip), 240, 60).await?; 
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
    let res = match tokio::spawn(route(req)).await {
        Ok(r) => r,
        Err(e) => {
            eprintln!("panik di rute: {e}");
            Err(srv("panik di rute"))
        }
    };
    let (status, body, cookie, retry) = match res {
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
