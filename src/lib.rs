//! Aturan murni ARACHNOID (tanpa jaringan) supaya mudah diuji:
//! nama, email, kata sandi, skor, chat, foto, dan data simpanan pemain.
pub mod kit;
pub mod mail;
pub mod routes;
pub mod store;
pub mod users;
use serde::Deserialize;
use serde_json::{json, Value};

/// Hasil satu run yang dikirim pemain.
#[derive(Deserialize, Debug, Clone)]
pub struct Run {
    pub mode: u8,
    pub floor: u32,
    pub kills: u32,
    pub secs: u32,
}

/// Nama tampilan: huruf, angka, spasi, titik, strip, garis bawah. 3 sampai 16 karakter.
pub fn clean_nick(s: &str) -> String {
    let t: String = s
        .chars()
        .filter(|c| c.is_alphanumeric() || matches!(c, ' ' | '.' | '-' | '_'))
        .take(16)
        .collect();
    t.split_whitespace().collect::<Vec<_>>().join(" ")
}

pub fn valid_nick(s: &str) -> Result<String, &'static str> {
    let n = clean_nick(s);
    if n.chars().count() < 3 {
        return Err("Nama minimal 3 karakter (huruf, angka, spasi, titik, strip, garis bawah).");
    }
    if n != s.trim() {
        return Err("Nama hanya boleh huruf, angka, spasi, titik, strip, dan garis bawah (maks 16).");
    }
    Ok(n)
}

/// Email dinormalkan ke huruf kecil. Hanya ASCII, satu '@', domain bertitik.
pub fn norm_email(s: &str) -> Option<String> {
    let e = s.trim().to_ascii_lowercase();
    if e.len() < 6 || e.len() > 254 || !e.is_ascii() {
        return None;
    }
    let (l, d) = e.split_once('@')?;
    let ok_l = !l.is_empty() && l.len() <= 64 && l.chars().all(|c| c.is_ascii_alphanumeric() || "._+-".contains(c)) && !l.starts_with('.') && !l.ends_with('.') && !l.contains("..");
    let ok_d = d.contains('.') && !d.starts_with('.') && !d.ends_with('.') && !d.contains("..") && d.chars().all(|c| c.is_ascii_alphanumeric() || c == '.' || c == '-');
    (ok_l && ok_d).then_some(e)
}

/// Kebijakan kata sandi ketat: 16 sampai 128 karakter, ada huruf besar, huruf kecil, angka, simbol;
/// tidak boleh memuat nama/email, tidak boleh satu karakter berulang 4 kali berturut-turut.
pub fn check_password(pw: &str, email: &str, nick: &str) -> Result<(), &'static str> {
    let n = pw.chars().count();
    if n < 16 {
        return Err("Kata sandi minimal 16 karakter.");
    }
    if n > 128 {
        return Err("Kata sandi maksimal 128 karakter.");
    }
    if !pw.chars().any(|c| c.is_lowercase()) {
        return Err("Kata sandi perlu huruf kecil.");
    }
    if !pw.chars().any(|c| c.is_uppercase()) {
        return Err("Kata sandi perlu huruf besar.");
    }
    if !pw.chars().any(|c| c.is_ascii_digit()) {
        return Err("Kata sandi perlu angka.");
    }
    if !pw.chars().any(|c| !c.is_alphanumeric() && !c.is_whitespace()) {
        return Err("Kata sandi perlu simbol khusus (misalnya ! @ # $ %).");
    }
    let low = pw.to_lowercase();
    let local = email.split('@').next().unwrap_or("").to_lowercase();
    if local.len() >= 4 && low.contains(&local) {
        return Err("Kata sandi tidak boleh memuat bagian email.");
    }
    let nk = nick.to_lowercase().replace(' ', "");
    if nk.len() >= 4 && low.replace(' ', "").contains(&nk) {
        return Err("Kata sandi tidak boleh memuat nama.");
    }
    let cs: Vec<char> = pw.chars().collect();
    if cs.windows(4).any(|w| w.iter().all(|c| *c == w[0])) {
        return Err("Hindari karakter yang sama berulang 4 kali.");
    }
    Ok(())
}

/// Kode OTP 6 digit dari 4 byte acak (bias modulo diabaikan: < 0,0003%).
pub fn otp_from(b: [u8; 4]) -> String {
    format!("{:06}", u32::from_le_bytes(b) % 1_000_000)
}

/// Pemeriksaan kewajaran satu run.
pub fn validate(r: &Run) -> Result<(), &'static str> {
    if r.mode > 2 {
        return Err("mode tidak dikenal");
    }
    if r.floor == 0 || r.floor > 9999 {
        return Err("lantai di luar batas");
    }
    if r.kills > r.floor.saturating_mul(400) {
        return Err("jumlah kill tidak wajar");
    }
    if r.secs < r.floor.saturating_mul(3) {
        return Err("waktu terlalu cepat");
    }
    if r.secs > 60 * 60 * 24 {
        return Err("waktu terlalu lama");
    }
    Ok(())
}

/// Pesan chat: tanpa karakter kontrol, maksimal 60 karakter.
pub fn clean_chat(s: &str) -> String {
    let t: String = s.chars().filter(|c| !c.is_control()).take(60).collect();
    t.trim().to_string()
}

/// Nama ruang: huruf kecil, angka, strip, garis bawah; maksimal 24.
pub fn clean_room(s: &str) -> String {
    let t: String = s.to_ascii_lowercase().chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-' || *c == '_').take(24).collect();
    if t.is_empty() { "main".into() } else { t }
}

/// Jenis gambar dari byte awal (jpeg, png, webp). Selain itu ditolak.
pub fn image_kind(b: &[u8]) -> Option<&'static str> {
    if b.len() > 12 && b[0] == 0xFF && b[1] == 0xD8 && b[2] == 0xFF {
        Some("jpeg")
    } else if b.len() > 12 && b.starts_with(&[0x89, b'P', b'N', b'G', 0x0D, 0x0A, 0x1A, 0x0A]) {
        Some("png")
    } else if b.len() > 12 && &b[0..4] == b"RIFF" && &b[8..12] == b"WEBP" {
        Some("webp")
    } else {
        None
    }
}

fn small_int(v: &Value, max: i64) -> Option<i64> {
    let n = v.as_i64().or_else(|| v.as_f64().map(|f| f as i64))?;
    (0..=max).contains(&n).then_some(n)
}
fn int_list(v: &Value, len: usize, max: i64) -> Option<Value> {
    let a = v.as_array()?;
    if a.len() > len {
        return None;
    }
    let out: Option<Vec<i64>> = a.iter().map(|x| small_int(x, max)).collect();
    Some(json!(out?))
}

/// Menyaring data simpanan: hanya kunci yang dikenal dengan tipe dan rentang yang wajar.
pub fn clean_save(v: &Value) -> Result<Value, &'static str> {
    let o = v.as_object().ok_or("data simpanan tidak valid")?;
    let mut out = serde_json::Map::new();
    for (k, x) in o {
        let ok = match k.as_str() {
            "coins" => small_int(x, 1_000_000_000).map(|n| json!(n)),
            "eq" | "best" => small_int(x, 9999).map(|n| json!(n)),
            "mu" => small_int(x, 1).map(|n| json!(n)),
            "own" => int_list(x, 128, 9999),
            "sl" | "q" => int_list(x, 3, 9999),
            "os" => {
                let a = x.as_array().filter(|a| a.len() <= 3);
                a.and_then(|a| a.iter().map(|y| int_list(y, 128, 9999)).collect::<Option<Vec<_>>>()).map(|l| json!(l))
            }
            "lb" => {
                let f = x.get("f").and_then(|f| int_list(f, 3, 9999));
                let kk = x.get("k").and_then(|k| small_int(k, 100_000_000));
                f.zip(kk).map(|(f, k)| json!({ "f": f, "k": k }))
            }
            _ => continue,
        };
        out.insert(k.clone(), ok.ok_or("data simpanan di luar batas")?);
    }
    if out.is_empty() {
        return Err("data simpanan kosong");
    }
    Ok(Value::Object(out))
}

/// Hadiah Roda Keberuntungan: (koin, bobot per 1000). Urutan = urutan irisan di roda.
pub const WHEEL: [(u32, u32); 12] = [(50, 240), (100, 200), (0, 60), (200, 120), (300, 100), (0, 30), (500, 80), (0, 50), (800, 60), (1500, 30), (2500, 20), (10000, 10)];

/// Pilih irisan dari angka acak 0..1000 (bobot).
pub fn wheel_pick(r: u32) -> usize {
    let mut acc = 0;
    for (i, (_, w)) in WHEEL.iter().enumerate() {
        acc += w;
        if r % 1000 < acc {
            return i;
        }
    }
    0
}

/// Nomor hari menurut WIB (UTC+7); berganti tepat pukul 00:00 WIB.
pub fn wib_day(ms: i64) -> i64 {
    (ms + 7 * 3_600_000).div_euclid(86_400_000)
}

/// Milidetik sampai 00:00 WIB berikutnya.
pub fn wib_next_ms(ms: i64) -> i64 {
    86_400_000 - (ms + 7 * 3_600_000).rem_euclid(86_400_000)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn nick() {
        assert!(valid_nick("Robot 7").is_ok());
        assert!(valid_nick("ab").is_err());
        assert!(valid_nick("<script>").is_err());
        assert!(valid_nick("  Andi  ").is_ok());
    }
    #[test]
    fn email() {
        assert_eq!(norm_email(" A.B@Mail.com "), Some("a.b@mail.com".into()));
        assert!(norm_email("a@b").is_none());
        assert!(norm_email("a..b@mail.com").is_none());
        assert!(norm_email("a b@mail.com").is_none());
    }
    #[test]
    fn sandi() {
        let e = "andi.pratama@mail.com";
        assert!(check_password("Short1!", e, "Andi").is_err());
        assert!(check_password("alllowercase1234567!", e, "Zed").is_err());
        assert!(check_password("ALLUPPERCASE1234567!", e, "Zed").is_err());
        assert!(check_password("NoDigitsHereAtAll!!x", e, "Zed").is_err());
        assert!(check_password("NoSymbolsHere123456", e, "Zed").is_err());
        assert!(check_password("Xandi.pratamaX9!kQ2#mz", e, "Zed").is_err());
        assert!(check_password("Aaaaa1!bcdefghijklmno", e, "Zed").is_err());
        assert!(check_password("v7#Kq!Zr2$Lm9&Tx4^Wp", e, "Zed").is_ok());
    }
    #[test]
    fn otp() {
        assert_eq!(otp_from([0, 0, 0, 0]).len(), 6);
        assert_eq!(otp_from([1, 0, 0, 0]), "000001");
    }
    #[test]
    fn run() {
        let r = Run { mode: 1, floor: 12, kills: 80, secs: 300 };
        assert!(validate(&r).is_ok());
        assert!(validate(&Run { secs: 5, ..r.clone() }).is_err());
        assert!(validate(&Run { mode: 3, ..r.clone() }).is_err());
    }
    #[test]
    fn gambar() {
        assert_eq!(image_kind(&[0xFF, 0xD8, 0xFF, 0xE0, 0, 0, 0, 0, 0, 0, 0, 0, 0]), Some("jpeg"));
        assert_eq!(image_kind(b"<html>............"), None);
    }
    #[test]
    fn simpan() {
        let ok = json!({ "coins": 50, "own": [0, 3], "sl": [1, 1, 1], "evil": "x" });
        let c = clean_save(&ok).unwrap();
        assert!(c.get("evil").is_none());
        assert!(clean_save(&json!({ "coins": -5 })).is_err());
        assert!(clean_save(&json!({ "sl": [1, 2, 3, 4] })).is_err());
    }
    #[test]
    fn chat() {
        assert_eq!(clean_chat("hai\u{0007} dunia"), "hai dunia");
        assert_eq!(clean_room("Ruang A!"), "ruanga");
        assert_eq!(clean_room("***"), "main");
    }
    #[test]
    fn wheel() {
        assert_eq!(WHEEL.iter().map(|x| x.1).sum::<u32>(), 1000);
        assert_eq!(wheel_pick(0), 0);
        assert_eq!(wheel_pick(999), 11);
        assert_eq!(wheel_pick(300), 1);
        // 2026-12-13 16:59:59 UTC = 23:59:59 WIB, 1 detik lagi ganti hari
        let t = 1_797_181_199_000i64;
        assert_eq!(wib_next_ms(t), 1000);
        assert_eq!(wib_day(t + 1000), wib_day(t) + 1);
    }
}
