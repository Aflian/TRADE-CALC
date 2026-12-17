# TradeCalc Open 📊

**Free, Open-Source & Privacy-First Multi-Asset Trading Risk Management Suite.**

TradeCalc Open adalah kumpulan kalkulator manajemen risiko dan utilitas sesi pasar untuk *trader* **Forex, Emas (XAU/USD), Indeks, dan Crypto Perpetual Futures**. Dibangun dengan arsitektur **100% Client-Side & Stateless** (tanpa database, tanpa *login*, dan tanpa pelacakan data input pengguna).

---

## ✨ Fitur Utama
* **Forex & Gold (XAU/USD) Position Size Calculator:** Hitung Standard, Mini, dan Micro Lot secara presisi berdasarkan saldo akun dan persentase risiko.
* **Crypto Perpetual Futures Calculator:** Simulasi harga likuidasi (*Long/Short*), ukuran posisi, dan ROE untuk *leverage* $1\text{x} - 125\text{x}$.
* **Risk-to-Reward (R:R) & Break-Even Simulator:** Ketahui batas minimum *win rate* agar strategi tetap impas serta proyeksi pertumbuhan modal 50 *trade*.
* **Real-Time Market Session & ICT Killzone Clock:** Jam sesi pasar global (Sydney, Tokyo, London, New York) yang otomatis menyesuaikan zona waktu perangkat Anda.
* **Stateless Setup Sharing:** Bagikan parameter perhitungan melalui tautan URL tanpa menyimpan data ke server.
* **Bilingual (EN / ID):** Mendukung Bahasa Inggris dan Bahasa Indonesia secara instan.

---

## 🚀 Cara Menjalankan & Deploy

Karena proyek ini murni berupa aset statis (`HTML`, `CSS`, `Vanilla JS`, `JSON`), Anda tidak memerlukan konfigurasi database maupun *environment variables*:

### Menjalankan Secara Lokal
```bash
git clone https://github.com/username-anda/tradecalc-open.git
cd tradecalc-open
# Jalankan menggunakan ekstensi Live Server di VS Code atau server statis ringan:
npx serve .
```

### Deploy ke Cloudflare Pages / Vercel
1. *Push* repositori ini ke GitHub.
2. Hubungkan repositori ke **Cloudflare Pages** atau **Vercel**.
3. Biarkan pengaturan *Build Command* kosong (atau arahkan direktori *output* ke `/`).
4. Klik **Deploy** — aplikasi langsung aktif dengan skor PageSpeed 99–100.

---

## 🤝 Kontribusi & Lisensi
Kontribusi sangat terbuka untuk penambahan instrumen baru di `data/instruments.json`, terjemahan bahasa, maupun peningkatan UI. Silakan baca panduan lengkap di [CONTRIBUTING.md](CONTRIBUTING.md).

Proyek ini dirilis di bawah lisensi **MIT License**.