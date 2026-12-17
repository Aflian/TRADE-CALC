# Design Product Requirements Document (DESIGN.PRD)
**Project Name:** TradeCalc Open  
**Version:** 1.0.0 (Dark-Mode Terminal & SEO-First UI)  
**Architecture:** 100% Client-Side, Zero-Database, Responsive Mobile-First  
**Design Philosophy:** Precision, High-Contrast Readability, Policy-Safe Monetization  

---

## 1. Filosofi Desain & Tujuan Visual
Antarmuka **TradeCalc Open** mengadopsi estetika **Financial Trading Terminal** (terinspirasi dari TradingView dan Bloomberg Terminal) dengan tema gelap (*Dark Mode*) sebagai standar utama untuk mengurangi kelelahan mata *trader* saat memantau grafik pasar.

### Tujuan Utama Desain
1. **Zero-Friction Utility (*Above the Fold*):** Pengunjung dapat langsung melihat dan mengoperasikan kalkulator utama dalam waktu kurang dari 1 detik tanpa *pop-up*, *banner* pendaftaran, maupun gangguan visual.
2. **Hierarki Angka yang Jelas:** Membedakan secara tegas antara kolom input, label parameter, dan hasil akhir (*Standard Lots*, *Liquidation Price*, *Risk Amount*) menggunakan tipografi *monospace* dan kontras warna tinggi.
3. **Kepatuhan Google AdSense (*Policy-Safe Layout*):** Menjamin jarak aman (`margin` minimal `32px`) antara elemen interaktif (tombol hitung, salin, atau input) dengan slot iklan guna mencegah pelanggaran *accidental clicks*.
4. **Struktur Semantik Ramah SEO:** Memanfaatkan elemen HTML5 semantik (`<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<aside>`, `<footer>`) serta memastikan kecepatan muat maksimal (*Cumulative Layout Shift* / CLS $= 0$).

---

## 2. Design System & Token Visual

### A. Palet Warna (Color Tokens — Tailwind CSS)
| Peran Visual | Token Warna | Kode Hex | Penggunaan Utama |
| :--- | :--- | :--- | :--- |
| **Canvas Background** | `slate-950` | `#060A14` | Latar belakang utama halaman (*body*) |
| **Card / Panel Surface** | `slate-900` | `#0B1120` | Wadah kalkulator, kartu artikel, sidebar, dan footer |
| **Input & Inner Box** | `slate-950` | `#060A14` | Kolom input form dan kartu metrik sekunder |
| **Subtle Border** | `slate-800` | `#1E293B` | Garis pemisah kartu, tabel, dan kontainer |
| **Primary Accent (Profit/Action)** | `emerald-500` / `400` | `#10B981` / `#34D399` | Hasil lot utama, tombol aksi primer, indikator sesi pasar aktif |
| **Risk / Loss Indicator** | `rose-400` | `#FB7185` | Label nominal risiko (*Amount at Risk*) dan peringatan likuidasi |
| **Warning / Recovery** | `amber-400` | `#FBBF24` | Persentase pemulihan *drawdown* |
| **Primary Text** | `white` / `slate-200` | `#FFFFFF` / `#E2E8F0` | Judul H1–H3, angka hasil utama, dan teks konten utama |
| **Muted / Secondary Text** | `slate-400` | `#94A3B8` | Subjudul, deskripsi bantuan, dan label formulir |

### B. Tipografi (Typography Scale)
* **UI & Artikel (Sans-Serif):** `'Inter', system-ui, -apple-system, sans-serif`
  * `H1` (Page Title): `24px` (Mobile) / `36px` (Desktop), `font-extrabold`, `tracking-tight`.
  * `H2` (Section Heading): `20px–24px`, `font-bold`.
  * `Body Copy` (Artikel Panduan): `14px–16px`, `leading-relaxed` (`line-height: 1.625`), lebar maksimal `65ch–75ch` agar nyaman dibaca.
* **Angka & Data Finansial (Monospace):** `'JetBrains Mono', ui-monospace, SFMono-Regular, monospace`
  * Digunakan wajib untuk **seluruh input angka, hasil lot, nilai pip, jam sesi pasar, dan rumus matematika** agar digit sejajar sempurna (*tabular figures*) saat berubah secara *real-time*.

---

## 3. Arsitektur Tata Letak (Layout & Grid System)

Tata letak menggunakan kontainer terpusat `max-w-6xl` (`1152px`) dengan sistem grid responsif **12 kolom** pada layar desktop (`lg:grid-cols-12`):

```text
+-----------------------------------------------------------------------+
| TOP UTILITY BAR: Live Local Clock | SYD • TYO • LDN • NYC Sessions    |
+-----------------------------------------------------------------------+
| STICKY HEADER: Brand Logo | Tool Links | [EN/ID Toggle] | [GitHub]    |
+-----------------------------------------------------------------------+
| BREADCRUMB: Home / Risk Tools / XAUUSD & Forex Position Size Calc     |
| H1 TITLE & SEO SUBHEADLINE                                            |
+-------------------------------------------+---------------------------+
| LEFT COLUMN (8 Cols - Main Workspace)     | RIGHT COLUMN (4 Cols)     |
|                                           |                           |
| [1. INTERACTIVE CALCULATOR CARD]          | [A. DRAWDOWN RECOVERY]    |
|  - Inputs (2-Column Grid)                 |  - Quick Loss % Input     |
|  - Preset Chips (5K, 10K, 50K, 100K)      |  - Break-Even Gain Output |
|  - Highlighted Output Cards (3 Cols)      |                           |
|  - Copy Summary & Share URL Buttons       | [B. ADSENSE SLOT #2]      |
|                                           |  - 300x250 Display Unit   |
| --- Safe Spacing Margin (32px / my-8) --- |  - Min-height reserved    |
|                                           |                           |
| [2. ADSENSE SLOT #1 (Horizontal Banner)]  | [C. INTERNAL TOOL LINKS]  |
|  - Min-height: 110px (Prevents CLS)       |  - XAU/USD Calculator     |
|                                           |  - Crypto Liquidation     |
| [3. LONG-FORM SEO GUIDE (700-1000 Words)] |  - R:R & Win Rate Table   |
|  - Formula Box, Pip Rules, Case Study     |                           |
|                                           |                           |
| [4. ACCORDION FAQ (JSON-LD Matched)]      |                           |
+-------------------------------------------+---------------------------+
| FOOTER: Open Source Info | Tool Sitemap | Privacy, Terms, Disclaimer  |
+-----------------------------------------------------------------------+
```

---

## 4. Spesifikasi Komponen UI (Component Specs)

### C1. Top Market Session Bar
* **Fungsi:** Menampilkan waktu lokal perangkat pengguna dan status aktif 4 sesi pasar global (**SYD, TYO, LDN, NYC**).
* **State Visual:** Sesi yang sedang buka ditandai titik hijau berdenyut (`bg-emerald-400`) dan teks `text-emerald-400`; sesi tutup menggunakan `text-slate-500`.

### C2. Interactive Calculator Card
* **Input Ergonomis:** Tinggi input minimal `44px–48px` (`py-3`) agar mudah disentuh pada layar ponsel (*mobile touch target*).
* **Quick Presets:** Tombol cepat di bawah saldo (`5K`, `10K`, `50K`, `100K`) dan persentase risiko (`0.5%`, `1.0%`, `2.0%`) untuk mempercepat simulasi peserta *Prop Firm*.
* **Kartu Hasil Utama:** Menggunakan aksen `bg-emerald-500/10 border-emerald-500/30` dengan ukuran font hasil `30px` (`text-3xl`) agar langsung menjadi fokus mata pertama.

### C3. AdSense Container (Zero-CLS & Policy-Safe)
* **Anti-Layout Shift:** Setiap wadah iklan wajib memiliki atribut `min-h-[110px]` (untuk banner horizontal) dan `min-h-[260px]` (untuk *sidebar* kotak) agar tata letak halaman tidak bergeser saat skrip iklan Google selesai dimuat.
* **Label Transparan:** Menyertakan label kecil `Advertisement` di atas wadah iklan sesuai pedoman transparansi Google AdSense.

### C4. Accordion FAQ (`<details>` / `<summary>`)
* Menggunakan elemen HTML native `<details>` dan `<summary>` tanpa memerlukan JavaScript tambahan sehingga tetap dapat diindeks penuh oleh mesin pencari dan ringan dijalankan.

---

## 5. Standar Aksesibilitas & Performa (Quality Checklist)
- [ ] **Kontras Warna WCAG AA:** Rasio kontras antara teks utama (`#FFFFFF` / `#E2E8F0`) dan latar belakang (`#060A14` / `#0B1120`) minimal `12:1`.
- [ ] **Zero Cumulative Layout Shift (CLS = 0):** Tidak ada elemen yang melompat saat skrip JS atau unit iklan dimuat.
- [ ] **Keyboard & Screen Reader Friendly:** Seluruh input memiliki tag `<label for="...">` yang terhubung eksplisit dan tombol ikon memiliki atribut `aria-label`.
- [ ] **Mobile-First Responsiveness:** Seluruh grid 2 kolom dan 3 kolom otomatis menyusun ulang menjadi 1 kolom (`grid-cols-1`) pada layar di bawah `640px` tanpa *horizontal scroll*.