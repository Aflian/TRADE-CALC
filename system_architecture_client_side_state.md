# Arsitektur Sistem (Zero-Database & 100% Client-Side)

**TradeCalc Open** dirancang dengan arsitektur **Stateless Static Web**. Tidak ada database server (SQL/NoSQL), tidak ada autentikasi pengguna, dan tidak ada pengiriman data transaksi ke server mana pun.

---

## 1. Struktur Direktori Proyek
```text
tradecalc-open/
├── index.html                          # Portal utama & ringkasan seluruh alat
├── about.html                          # Profil proyek open-source & tautan GitHub
├── sitemap.xml                         # Peta situs untuk Google Search Console
├── robots.txt                          # Konfigurasi indexing mesin pencari
├── ads.txt                             # Verifikasi publisher Google AdSense
├── PRD.md                              # Product Requirements Document
├── ARCHITECTURE.md                     # Dokumentasi arsitektur & rumus matematika
├── CONTRIBUTING.md                     # Panduan kontribusi Open Source
├── README.md                           # Halaman depan repositori GitHub
├── LICENSE                             # Lisensi MIT
├── data/
│   └── instruments.json                # Konfigurasi spesifikasi pip & kontrak aset
├── assets/
│   ├── css/
│   │   └── app.css                     # Custom styling ringan
│   └── js/
│       ├── core-math.js                # Pure functions rumus trading (unit-testable)
│       ├── state-manager.js            # Manajemen localStorage & URL Query Params
│       ├── sessions-clock.js           # Engine jam sesi pasar & Killzones real-time
│       └── i18n.js                     # Kamus terjemahan EN / ID
├── tools/
│   ├── xauusd-forex-lot-calculator.html
│   ├── crypto-liquidation-calculator.html
│   ├── risk-reward-simulator.html
│   └── forex-session-clock.html
└── legal/
    ├── privacy-policy.html
    ├── terms-of-service.html
    └── risk-disclaimer.html
```

---

## 2. Manajemen State Tanpa Database (`state-manager.js`)

Aplikasi mengelola memori pengguna sepenuhnya melalui browser menggunakan tiga mekanisme berikut:

### A. Browser `localStorage` (`tco_v1_state`)
Menyimpan preferensi bahasa, nilai input terakhir, dan maksimal 5 riwayat simulasi terakhir (FIFO) secara lokal di perangkat pengunjung:
```json
{
  "lang": "en",
  "preferences": {
    "currency": "USD",
    "balance": 10000,
    "riskPercent": 1.0
  },
  "history": [
    {
      "timestamp": "2026-12-17T01:17:00Z",
      "symbol": "XAUUSD",
      "balance": 10000,
      "riskPercent": 1.0,
      "stopLossPips": 30,
      "standardLots": 0.33
    }
  ]
}
```

### B. URL Query Parameters (`URLSearchParams`)
Untuk mendukung fitur *"Share Setup"* tanpa menyimpan data di server, nilai input diserialisasi langsung ke URL:
* **Format:** `/tools/xauusd-forex-lot-calculator.html?sym=XAUUSD&bal=5000&risk=1&sl=25`
* **Alur Kerja:** Saat halaman dibuka, skrip membaca parameter URL terlebih dahulu. Jika parameter kosong, aplikasi memuat nilai default dari `localStorage`.

### C. Static Asset Configuration (`data/instruments.json`)
Database referensi instrumen disimpan dalam file JSON statis di repositori:
```json
[
  {
    "symbol": "XAUUSD",
    "name": "Gold Spot / US Dollar",
    "category": "metals",
    "contractSize": 100,
    "pipSize": 0.1,
    "pipValuePerLot": 10.0,
    "decimalPlaces": 2
  },
  {
    "symbol": "EURUSD",
    "name": "Euro vs US Dollar",
    "category": "forex",
    "contractSize": 100000,
    "pipSize": 0.0001,
    "pipValuePerLot": 10.0,
    "decimalPlaces": 5
  },
  {
    "symbol": "NAS100",
    "name": "US Tech 100 Index",
    "category": "indices",
    "contractSize": 1,
    "pipSize": 1.0,
    "pipValuePerLot": 1.0,
    "decimalPlaces": 2
  }
]
```

---

## 3. Rumus Matematika Inti (`core-math.js`)

1. **Position Size (Forex, Emas, Indeks):**
   $$\text{Risk Amount} = \text{Account Balance} \times \left(\frac{\text{Risk Percentage}}{100}\right)$$
   $$\text{Standard Lot} = \frac{\text{Risk Amount}}{\text{Stop Loss (Pips)} \times \text{Pip Value Per Lot}}$$

2. **Crypto Perpetual Futures Liquidation Price (Isolated Margin):**
   * **Long:** $P_{\text{liq}} = P_{\text{entry}} \times \left(1 - \frac{1}{\text{Leverage}} + \text{MMR}\right)$
   * **Short:** $P_{\text{liq}} = P_{\text{entry}} \times \left(1 + \frac{1}{\text{Leverage}} - \text{MMR}\right)$

3. **Break-Even Win Rate:**
   $$\text{Break-Even Win Rate (\%)} = \left(\frac{1}{1 + \text{Reward Ratio}}\right) \times 100$$