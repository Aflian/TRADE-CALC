# TradeCalc Open 📊

**Free, Open-Source & Privacy-First Multi-Asset Trading Risk Management Suite.**

TradeCalc Open adalah kumpulan kalkulator manajemen risiko dan utilitas sesi pasar untuk *trader* **Forex, Emas (XAU/USD), Indeks, dan Crypto Perpetual Futures**. Dibangun dengan arsitektur **100% Client-Side & Stateless** (tanpa database, tanpa *login*, dan tanpa pelacakan data input pengguna).

---

## ✨ Fitur Utama
* **Forex & Gold (XAU/USD) Position Size Calculator:** Hitung Standard, Mini, dan Micro Lot secara presisi berdasarkan saldo akun dan persentase risiko.
* **Crypto Perpetual Futures Calculator:** Simulasi harga likuidasi (*Long/Short*), ukuran posisi, dan ROE untuk *leverage* 1x – 125x.
* **Risk-to-Reward (R:R) & Break-Even Simulator:** Ketahui batas minimum *win rate* agar strategi tetap impas serta proyeksi pertumbuhan modal 50 *trade*.
* **Real-Time Market Session & ICT Killzone Clock:** Jam sesi pasar global (Sydney, Tokyo, London, New York) yang otomatis menyesuaikan zona waktu perangkat Anda.
* **Stateless Setup Sharing:** Bagikan parameter perhitungan melalui tautan URL tanpa menyimpan data ke server.
* **Bilingual (EN / ID):** Mendukung Bahasa Inggris dan Bahasa Indonesia secara instan.

---

## 🧮 Rumus Inti
Semua perhitungan ada di `assets/js/core-math.js` sebagai fungsi murni (input tidak valid mengembalikan `null`):

* **Position size:** `Standard lots = (Balance × Risk% / 100) / (Stop-loss pips × Pip value per lot)`
* **Liquidation (isolated):** Long `P × (1 − 1/Leverage + MMR)`, Short `P × (1 + 1/Leverage − MMR)`
* **Break-even win rate:** `1 / (1 + Reward ratio) × 100`

---

## 🚀 Cara Menjalankan & Deploy

Proyek ini murni aset statis (`HTML`, `CSS`, `Vanilla JS`, `JSON`) — tanpa *build step*, tanpa database, tanpa *environment variables*.

### Menjalankan Secara Lokal
```bash
git clone https://github.com/Aflian/TRADE-CALC.git
cd TRADE-CALC
# Server statis ringan (fetch data/instruments.json butuh http, bukan file://):
python3 -m http.server 8000 --bind 127.0.0.1
# lalu buka http://127.0.0.1:8000/
```

### Deploy ke Cloudflare Pages / Vercel
1. *Push* repositori ini ke GitHub.
2. Hubungkan repositori ke **Cloudflare Pages** atau **Vercel**.
3. Biarkan *Build Command* kosong (arsitektur statis, *output* = root proyek). Konfigurasi Vercel (`vercel.json`) sudah disertakan: `cleanUrls`, *caching* aset, dan *security headers*.
4. Klik **Deploy** — aplikasi langsung aktif dengan skor PageSpeed 99–100.

---

## 📁 Struktur Proyek
```
index.html, about.html      # Beranda & tentang
tools/                      # 4 kalkulator (1 halaman per alat)
legal/                      # Privacy, terms, risk disclaimer
assets/js/                  # core-math, state-manager, i18n, sessions-clock, app
assets/css/app.css          # Design tokens & gaya (dark, mobile-first)
data/instruments.json       # Konfigurasi instrumen (metals, forex, indices, crypto, energy)
```

---

## 🤝 Kontribusi & Lisensi
Kontribusi sangat terbuka untuk penambahan instrumen baru di `data/instruments.json`, terjemahan bahasa, maupun peningkatan UI. Silakan baca panduan lengkap di [CONTRIBUTING.md](CONTRIBUTING.md).

Proyek ini dirilis di bawah lisensi **MIT License** — lihat [LICENSE](LICENSE).
