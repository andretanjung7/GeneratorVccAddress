# Telegram VCC Generator Bot

Bot Telegram super cepat untuk meng-generate Virtual Credit Card (VCC) dari BIN (Bank Identification Number) sekaligus melakukan validasi status kartu (Live / Die / Unknown) secara real-time. Dibuat menggunakan framework [Grammy](https://grammy.dev/) untuk Node.js.

## Fitur Utama

- **VCC Generator (Luhn Algorithm):** Men-generate 16-digit nomor kartu kredit secara matematis valid beserta masa aktif (bulan/tahun) dan CVV.
- **Real-time Live Checker:** Memeriksa kartu menggunakan multi-gate checker (API Validation) secara concurrent.
- **Clean UI & Progress Tracking:** Mengirim update proses pengecekan kartu langsung di dalam satu pesan chat (tanpa membanjiri chat room).
- **Identity Generator:** Bisa juga men-generate data identitas pendukung (Nama, Alamat Lengkap, Kota, State, Zip, dan Negara) untuk pembuatan billing address VCC.
- **Rate-Limit Handling:** Dibekali sistem retry otomatis agar tetap aman dari API rate limit / block.

## Prasyarat (Requirements)

Pastikan kamu sudah menginstal hal berikut di komputermu:
- [Node.js](https://nodejs.org/) (Versi 18 atau lebih baru)
- NPM (biasanya sudah sepaket dengan Node.js)
- Telegram Bot Token (Bisa didapatkan secara gratis dari [@BotFather](https://t.me/BotFather))

## Instalasi

1. **Clone atau download repositori ini** lalu buka terminal di dalam folder project tersebut.

2. **Instal seluruh dependensi** aplikasi:
   ```bash
   npm install
   ```

3. **Atur Konfigurasi Bot:**
   Buka file `config.json` dan masukkan token bot kamu.

   ```json
   {
     "bot_token": "MASUKKAN_TOKEN_BOT_KAMU_DISINI",
     "allowed_users": [],
     "max_cards_per_request": 50,
     "checker_delay_ms": 100,
     "max_concurrent_checks": 5
   }
   ```
   *Catatan: Jika kamu ingin bot ini hanya bisa dipakai oleh akun tertentu, masukkan ID Telegram pengguna ke dalam list `allowed_users`.*

## Menjalankan Bot

Ketik perintah berikut di terminal:

```bash
npm start
```

Jika berhasil, terminal akan memunculkan tulisan `[SYSTEM] Bot started successfully!`. Sekarang bot kamu sudah aktif dan bisa diakses via Telegram.

## Cara Menggunakan (User Guide)

Kirimkan pesan ke bot kamu di aplikasi Telegram. Tersedia tombol interaktif di bawah layar chat.

1. Kirim perintah `/start` ke dalam chat bot.
2. Akan muncul **Reply Keyboard** dengan 2 pilihan menu:
   - **▤ Start VCC:** Memulai sesi generate VCC. Kamu akan diminta memasukkan 6-16 digit angka BIN beserta target jumlah kartu yang ingin dicari (LIVE cards target). Bot akan berkerja dan menampilkan progress pencarian.
   - **⌂ Start Address:** Memulai sesi pembuatan identitas pendukung VCC. Masukkan kode negara (contoh `US` atau `KR`) atau lewati dengan mengetik `0` jika butuh random alamat acak lengkap dengan kode pos yang sesuai.

## Teknologi (Tech Stack)

- Core Framework: `grammy` + `@grammyjs/conversations`
- HTTP Client: `got-scraping` & `tough-cookie` (Anti-bot evasion)
- Mock Data: `@faker-js/faker` (Sistem generate detail alamat nyata secara acak)
- Task Handling: `p-limit` & `p-retry`

## Disclaimer

Bot ini dibuat dan diperuntukkan murni edukasi dan keperluan *testing* developer pada modul integrasi _payment gateway_. Pengembang perangkat lunak (bot ini) tidak bertanggung jawab atas tindakan pelanggarn hukum maupun kerugian yang diakibatkan oleh penyalahgunaan software ini oleh pihak ketiga. Gunakan secara bijak.
