# Product Requirements Document (PRD)

**Project Name:** TradeCalc Open  
**Version:** 1.0.0 (MVP — 100% Stateless & Client-Side)  
**Maintainer:** AFTECT WEB DEV  
**License:** MIT License (Open Source)  
**Deployment Target:** Static Edge Hosting (Cloudflare Pages / Vercel)  

---

## 1. Ringkasan Produk
**TradeCalc Open** adalah rangkaian alat bantu manajemen risiko dan utilitas pasar finansial (*Multi-Asset Trading Risk Suite*) berbasis web yang gratis, sumber terbuka (*open-source*), tanpa registrasi, dan mengutamakan privasi (*privacy-first*).

Seluruh perhitungan matematis dijalankan **100% di browser pengguna (*client-side*)** menggunakan Vanilla JavaScript. Proyek ini **tidak menggunakan database server, API backend, maupun cloud storage**, sehingga biaya operasional server adalah **Rp 0** dan kecepatan muat halaman mencapai skor maksimal.

## 2. Tujuan & Metrik Keberhasilan
* **Utilitas Trader:** Menyediakan kalkulator manajemen risiko yang akurat dan instan untuk Forex, Emas (XAU/USD), Indeks (NAS100/US30), dan Crypto Perpetual Futures.
* **Monetisasi Google AdSense:** Memenuhi standar kualitas konten (*Helpful Content*), *Core Web Vitals*, dan tata letak iklan aman dari klik tidak sengaja (*accidental clicks*) untuk memaksimalkan pendapatan RPM.
* **Kolaborasi Open Source:** Memudahkan komunitas *developer* dan *trader* di GitHub menambahkan pasangan aset baru melalui konfigurasi JSON statis.

## 3. Target Pengguna
1. **Prop Firm Challenger (FTMO, FundedNext, dll.):** Membutuhkan perhitungan ukuran lot presisi agar tidak melanggar batas *Daily Drawdown*.
2. **Retail Gold & Forex Trader:** Membutuhkan kalkulator *lot size* XAU/USD dan konversi jam sesi pasar (London/New York) ke zona waktu lokal secara *real-time*.
3. **Crypto Futures Trader:** Membutuhkan kalkulator harga likuidasi (*Liquidation Price*) dan target ROE sebelum membuka posisi *Long/Short*.

## 4. Fitur Fungsional (MVP Scope)

### F-01: Forex, Gold (XAU/USD) & Indices Position Size Calculator
* **Input:** Mata uang akun (`USD`, `EUR`, `GBP`, `IDR`), Saldo Akun, Persentase Risiko (`%`), Jarak *Stop Loss* (`Pips`/`Points`), dan Instrumen (`data/instruments.json`).
* **Output (Real-Time):** Standard Lots (`1.00`), Mini Lots (`0.10`), Micro Lots (`0.01`), Nominal Risiko dalam mata uang akun, serta Nilai per Pip.

### F-02: Crypto Perpetual Futures Calculator
* **Input:** Arah Posisi (`Long`/`Short`), Harga *Entry*, Margin (`USDT`/`USDC`), *Leverage* (`1x`–`125x`), dan *Maintenance Margin Rate* (`MMR`, default `0.5%`).
* **Output:** Estimasi **Harga Likuidasi**, Total Ukuran Posisi (*Notional Value*), serta proyeksi ROE (`%`).

### F-03: Risk-to-Reward (R:R) & Break-Even Win Rate Simulator
* **Input:** Harga *Entry*, *Stop Loss*, *Take Profit*, dan estimasi *Win Rate* (`%`).
* **Output:** Rasio R:R (contoh `1 : 2.5`), batas minimum *Win Rate* agar impas (*Break-Even*), dan proyeksi pertumbuhan saldo setelah 50 transaksi.

### F-04: Interactive Trading Session & ICT Killzone Clock
* **Fungsionalitas:** Deteksi otomatis zona waktu lokal perangkat pengguna, status buka/tutup pasar (**Sydney, Tokyo, London, New York**), sorotan **London–NY Overlap**, dan penanda **ICT Killzones**.

### F-05: Bilingual Engine (EN / ID) & Stateless Shareable URL
* **Fungsionalitas:** Peralihan bahasa instan (`EN` sebagai default SEO global, `ID` untuk pasar lokal). Fitur salin ringkasan ke *clipboard* dan berbagi tautan berbasis *URL Query Parameters*.

## 5. Persyaratan SEO & Kepatuhan Google AdSense
* **1 Alat = 1 URL Spesifik:** Setiap kalkulator berdiri di halaman HTML terpisah dengan judul, meta deskripsi, dan skema JSON-LD (`SoftwareApplication` & `FAQPage`) tersendiri.
* **Konten Edukasi Mendalam:** Setiap halaman kalkulator wajib menyertakan minimal **700–1.000 kata** artikel panduan, rumus matematika, contoh studi kasus, dan 5 pertanyaan **FAQ** untuk menghindari penolakan *Thin Content*.
* **Jarak Aman Iklan:** Jarak minimal `32px` antara tombol interaktif (*Calculate*, *Copy*, *Reset*) dengan unit iklan AdSense.