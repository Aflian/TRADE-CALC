# Panduan Berkontribusi di TradeCalc Open

Terima kasih telah tertarik berkontribusi pada **TradeCalc Open**! Proyek ini bersifat *open-source* di bawah lisensi MIT untuk membantu *trader* di seluruh dunia mengelola risiko secara disiplin, cepat, dan gratis tanpa pelacakan data server.

---

## Prinsip Teknis Proyek
* **Zero-Backend & Zero-Database:** Jangan menambahkan ketergantungan pada API server eksternal berbayar atau database jarak jauh. Seluruh logika wajib berjalan 100% di sisi klien (*browser*).
* **Ultra-Fast Performance:** Hindari *framework* atau *library* JavaScript berukuran besar yang dapat menurunkan skor Google Lighthouse di bawah 95.

---

## Cara Berkontribusi

### 1. Menambahkan Instrumen Trading Baru (Tanpa Kode JS)
1. Buka file `data/instruments.json`.
2. Tambahkan objek instrumen baru mengikuti format yang ada (`symbol`, `name`, `category`, `contractSize`, `pipSize`, `pipValuePerLot`, `decimalPlaces`).
3. Pastikan nilai ukuran *pip* dan *contract size* sesuai dengan standar mayoritas broker global.

### 2. Menambahkan Terjemahan Bahasa
1. Buka file `assets/js/i18n.js`.
2. Tambahkan objek bahasa baru (misalnya `es`, `ar`, `ms`) dengan mempertahankan seluruh kunci (*keys*) yang digunakan pada bahasa Inggris (`en`).

### 3. Menambah Rumus atau Fitur Kalkulator Baru
1. Tulis fungsi perhitungan matematis sebagai *pure function* di dalam `assets/js/core-math.js` tanpa manipulasi DOM secara langsung.
2. Sertakan validasi ketat untuk mencegah keluaran `NaN`, `Infinity`, atau angka negatif pada input ekstrem.
3. Jika membuat halaman kalkulator baru di folder `/tools/`, sertakan bagian artikel panduan edukasi dan skema JSON-LD `FAQPage` agar konsisten dengan standar SEO proyek.

---

## Alur Pull Request
1. *Fork* repositori ini ke akun GitHub Anda.
2. Buat *branch* baru (`git checkout -b feat/nama-fitur-baru`).
3. Uji coba tampilan pada mode *desktop* maupun *mobile* serta pastikan tidak ada *error* di Console browser.
4. Kirimkan *Pull Request* dengan penjelasan ringkas mengenai perubahan yang dilakukan.