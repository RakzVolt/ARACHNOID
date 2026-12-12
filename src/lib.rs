//! Logika pemeriksaan skor ARACHNOID. Dipisah dari handler agar bisa diuji.
use serde::{Deserialize, Serialize};

#[derive(Deserialize, Debug, Clone)]
pub struct Run {
    pub nick: String,
    pub floor: u32,
    pub kills: u32,
    pub secs: u32,
    pub skin: Option<String>,
}

/// Membersihkan nama: hanya huruf, angka, spasi, titik, strip, garis bawah; maksimal 16 karakter.
pub fn clean_nick(s: &str) -> String {
    let t: String = s
        .chars()
        .filter(|c| c.is_alphanumeric() || matches!(c, ' ' | '.' | '-' | '_'))
        .take(16)
        .collect();
    t.trim().to_string()
}

/// Pemeriksaan kewajaran sederhana terhadap data run.
pub fn validate(r: &Run) -> Result<(), &'static str> {
    if clean_nick(&r.nick).is_empty() {
        return Err("nama kosong");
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

/// Satu baris peringkat yang dikirim ke klien.
#[derive(Serialize, Debug, PartialEq)]
pub struct Row {
    pub nick: String,
    pub floor: u32,
}

/// Mengubah jawaban Upstash `ZREVRANGE ... WITHSCORES` (daftar datar nama, skor, nama, skor, ...)
/// menjadi baris peringkat.
pub fn parse_rows(flat: &[serde_json::Value]) -> Vec<Row> {
    flat.chunks(2)
        .filter_map(|c| {
            let nick = c.first()?.as_str()?.to_string();
            let floor = match c.get(1)? {
                serde_json::Value::String(t) => t.parse::<f64>().ok()?,
                serde_json::Value::Number(n) => n.as_f64()?,
                _ => return None,
            };
            Some(Row { nick, floor: floor as u32 })
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    fn run() -> Run {
        Run { nick: "Robot<7>".into(), floor: 12, kills: 80, secs: 300, skin: None }
    }
    #[test]
    fn nick_dibersihkan() {
        assert_eq!(clean_nick("Robot<7>"), "Robot7");
    }
    #[test]
    fn validasi() {
        assert!(validate(&run()).is_ok());
        let mut r = run();
        r.secs = 5;
        assert!(validate(&r).is_err());
        r = run();
        r.floor = 0;
        assert!(validate(&r).is_err());
    }
    #[test]
    fn baca_baris() {
        let v = vec![serde_json::json!("Ani"), serde_json::json!("42"), serde_json::json!("Budi"), serde_json::json!(7)];
        let r = parse_rows(&v);
        assert_eq!(r, vec![Row { nick: "Ani".into(), floor: 42 }, Row { nick: "Budi".into(), floor: 7 }]);
    }
}
