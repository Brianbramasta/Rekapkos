---
title: PRD - RekapKos v1.0
type: prd
status: revised
version: 1.1
created: 2026-12-31
tags:
  - project/rekapkos
  - product/prd
  - stack/react
  - stack/laravel
---

# PRD: RekapKos v1.0

> [!abstract] Ringkasan Eksekutif
> **RekapKos** adalah aplikasi website SaaS sederhana untuk membantu pemilik kos kecil-menengah (**10–20 kamar**) merekap tagihan bulanan dan bukti transfer sewa tanpa mencocokkan foto satu per satu di chat WhatsApp. Penghuni cukup memakai satu link permanen per kamar (`/k/:token_kamar`) tanpa login, dan token otomatis direset saat penghuni keluar.

## 1. Tujuan & Batasan Ruang Lingkup

### Tujuan Utama
- Mengubah alur cek foto bukti transfer di chat WhatsApp menjadi satu papan status kamar yang rapi.
- Mengurangi beban pemilik kos saat menagih dan mencatat kasus nyata seperti cicilan, patungan, titip teman, atau bayar beberapa bulan sekaligus.
- Memvalidasi kemauan bayar pada **3 kos pertama** (skema setup dibantu + langganan ringan) sebelum menambah otomatisasi berbayar.

### Non-Tujuan (Sengaja Tidak Dibangun di v1.0)
- Tidak menampung atau meneruskan dana sewa (uang tetap masuk langsung ke rekening pemilik kos).
- Tidak memakai layanan WhatsApp API berbayar otomatis.
- Tidak mewajibkan penghuni membuat akun atau mengingat password.
- Tidak menyediakan kustomisasi tampilan khusus per kos.

## 2. Peran Pengguna & Hak Akses

| Peran | Cara Akses | Hak Utama |
| :--- | :--- | :--- |
| **Pemilik / Pengelola Kos** | Login dengan sesi jangka panjang di HP/laptop | Kelola kamar & penghuni, buat tagihan bulanan, verifikasi bukti bayar, reset `token_kamar` saat penghuni keluar |
| **Penghuni Kos** | Link permanen `/k/:token_kamar` atau stiker QR pintu (tanpa login) | Lihat tagihan terbaru & rekening resmi pemilik, unggah foto bukti transfer beserta nominal dan catatan |
| **Super Admin** | Login khusus pada `/admin` | Kelola akun pemilik, lokasi kos, status langganan, masa berlaku, dan reset kata sandi |

## 3. Alur End-to-End

```mermaid
flowchart TD
    A[Pemilik buat tagihan bulanan] --> B[Kirim pengingat grup atau link WA]
    B --> C[Penghuni buka /k/:token_kamar]
    C --> D{Ada tagihan aktif?}
    D -- Tidak --> E[Tampil status lunas atau kamar kosong]
    D -- Ya --> F[Kompres foto & unggah bukti bayar]
    F --> G[Status tagihan menjadi menunggu_cek]
    G --> H{Pemilik cek bukti}
    H -- Terima --> I[Status lunas & kirim tanda terima WA]
    H -- Tolak --> J[Kembali belum_bayar dengan alasan]
```

## 4. Fitur Inti (MVP v1.0)

1. **Papan Status Kamar (Pemilik):** Daftar kartu kamar dengan nama penghuni aktif, nominal tagihan, tanggal jatuh tempo, filter belum lunas, dan 3 status jelas (`belum_bayar`, `menunggu_cek`, `lunas`).
2. **Buat Tagihan Bulanan Sekali Klik (Pemilik):** Membuat tagihan periode berjalan untuk semua kamar yang memiliki penghuni `aktif` tanpa mengubah `token_kamar`.
3. **Pengingat WhatsApp Tanpa API Berbayar (Pemilik):** Tombol salin pesan pengingat grup kos dan tombol `wa.me` per kamar berisi nama penghuni, nominal, dan link `/k/:token_kamar`.
4. **Halaman Bayar Kamar Tanpa Login (Penghuni):** Menampilkan nama kos, nama pemilik, bank/nomor rekening (tombol salin), nominal tagihan terbaru, dan status saat ini sebagai penanda keaslian agar penghuni yakin bukan link phishing.
5. **Unggah Bukti Fleksibel (Penghuni):** Kompres foto otomatis di browser (maksimal lebar `1000px`, WebP/JPEG ringan) ditambah input **nominal transfer** dan **catatan singkat** untuk cicilan, patungan, titip teman, atau bayar beberapa bulan.
6. **Verifikasi Bukti & Balasan WA (Pemilik):** Pemilik meninjau foto bukti lalu memilih **Terima** (status menjadi `lunas` + tombol kirim tanda terima ke WA) atau **Tolak** (status kembali `belum_bayar` + alasan singkat).
7. **Penghuni Keluar & Reset Token Otomatis (Pemilik):** Dalam satu transaksi database, ubah `status_aktif` penghuni lama menjadi `keluar`, isi `tanggal_keluar`, dan ganti `token_kamar` dengan kode acak baru (`12–16` karakter).
8. **Ekspor Rekap CSV (Pemilik):** Unduh rekap bulanan sederhana ke file CSV sebagai cadangan data pemilik kos.
9. **Riwayat Tagihan Bulanan (Pemilik):** Pemilih periode panah kiri-kanan memuat ringkasan dan kartu untuk 12 bulan sebelumnya. Bulan lama bersifat hanya-baca; bukti lama dan pengingat tunggakan tetap dapat dibuka.
10. **Riwayat Bayar per Kamar (Pemilik):** Menu `⋮` menampilkan maksimal 12 bulan khusus untuk penghuni aktif kamar tersebut, tanpa mencampur riwayat penghuni lama.
11. **Kelola Kos dan Kamar (Pemilik):** Menu terpisah `Kelola` menyediakan pengaturan kos, tambah kamar, ubah kamar, dan tanggal jatuh tempo `1–28`.
12. **Isi dan Ubah Penghuni (Pemilik):** Kamar kosong memiliki `+ Isi Penghuni` dengan nama, WhatsApp, tanggal masuk, tanggal jatuh tempo, dan pilihan buat tagihan bulan berjalan. Menu `⋮` pada penghuni aktif menyediakan `Ubah Data Penghuni` tanpa mengubah `token_kamar`.
13. **Stiker QR Pintu (Pemilik):** Modal QR dapat dicetak pada format `80mm x 80mm`. QR selalu memakai `token_kamar` terbaru.
14. **Pemilih Lokasi Kos (Pemilik):** Judul nama kos menjadi dropdown hanya jika pemilik memiliki lebih dari satu lokasi kos miliknya.
15. **Admin RekapKos (Super Admin):** Halaman `/admin` mengelola pemilik, lokasi kos, status langganan, masa berlaku, perpanjangan, aktif/nonaktif, dan reset kata sandi.

## 5. Skema Data Inti (Multi-Kos)

> [!info] Pemisahan Bukti Transfer
> Tabel `pembayaran_bukti` dipisah dari `tagihan` supaya satu tagihan bisa menyimpan lebih dari satu foto transfer saat penghuni mencicil atau mengirim ulang foto buram.

- **`users`**: `id`, `nama`, `email`, `nomor_wa`, `password`, `remember_token`, `is_admin`, `terakhir_login_at`
- **`kos`**: `id`, `user_id`, `nama`, `nama_pemilik`, `slug`, `nomor_wa`, `nama_bank`, `nomor_rekening`, `atas_nama_rekening`, `tanggal_jatuh_tempo_default`, `status_langganan`, `berlaku_sampai`
- **`kamar`**: `id`, `kos_id`, `nama_kamar`, `tarif_bulanan`, `tanggal_jatuh_tempo`, `token_kamar` (unik, 12–16 karakter acak), `deleted_at`
- **`penghuni`**: `id`, `kamar_id`, `nama`, `nomor_wa`, `status_aktif` (`aktif` | `keluar`), `tanggal_masuk`, `tanggal_keluar`
- **`tagihan`**: `id`, `kamar_id`, `penghuni_id`, `periode_bulan` (`YYYY-MM`), `tanggal_jatuh_tempo` (snapshot tanggal saat tagihan dibuat), `nominal_tagihan` (`BIGINT UNSIGNED`), `status` (`belum_bayar` | `menunggu_cek` | `lunas`), `waktu_lunas`
- **`pembayaran_bukti`**: `id`, `tagihan_id`, `nominal_transfer`, `catatan`, `url_bukti`, `status_cek` (`menunggu` | `diterima` | `ditolak`), `alasan_tolak`, `waktu_unggah`

Dokumentasi detail tersedia di [skema database](./api%20contract/database-schema.md) dan [SQL proposal](./api%20contract/database-schema.sql). Kontrak REST lengkap tersedia di [OpenAPI contract](./api%20contract/openapi.yaml).

## 6. Mitigasi Risiko & Kondisi Tepi (Edge Cases)

> [!warning] Poin Penting dari Inversion Thinking
> - **Penghuni lupa link:** Sediakan opsi cetak kode QR kecil dari `/k/:token_kamar` untuk ditempel di balik pintu kamar.
> - **Kamar kosong:** Sembunyikan form unggah bukti dan tampilkan status netral bahwa kamar belum memiliki tagihan aktif.
> - **Token lama setelah pindah:** Kembalikan pesan netral bahwa link sudah tidak aktif tanpa membocorkan nama penghuni baru, nomor HP, atau riwayat bulan lain.
> - **Semua tagihan sudah lunas:** Tampilkan tanda terima lunas bulan berjalan dan tutup form unggah sampai tagihan bulan berikutnya dibuat.
> - **Pemilik memiliki banyak kos:** Dropdown lokasi kos hanya ditampilkan saat jumlah lokasi milik pemilik lebih dari satu.
> - **Korupsi riwayat penghuni:** Edit data penghuni aktif tidak boleh mengganti identitas orang lama menjadi orang baru. Ganti orang wajib melalui checkout agar `penghuni` lama dan riwayat tagihan tetap terpisah.
> - **Token kamar lama:** Checkout membuat token baru dalam transaksi dan link lama dikembalikan sebagai link tidak aktif tanpa membocorkan data kamar baru.
> - **Kos nonaktif:** Kos dengan status langganan `nonaktif` hanya berada dalam mode hanya-baca untuk pemilik.
> - **Satu penghuni aktif per kamar:** Database harus memastikan dengan constraint unik bahwa hanya satu baris penghuni berstatus `aktif` per kamar.
> - **Riwayat jatuh tempo stabil:** Tanggal jatuh tempo disalin ke setiap tagihan saat dibuat agar perubahan kamar di bulan berikutnya tidak mengubah riwayat lama.
> - **Format dan validasi periode:** Periode selalu `YYYY-MM`; validasi bulan `01–12` dilakukan di Laravel dan, jika didukung oleh versi database, juga oleh constraint.

## 7. Tahap Eksekusi & Target Validasi

### Checklist Pengerjaan
- [x] **Tahap 1A — Prototipe Pemilik (React + `localStorage`):** Papan kamar, verifikasi bukti, riwayat periode, kelola kos/kamar/penghuni, pemilih lokasi kos, dan cetak QR.
- [x] **Tahap 1B — Prototipe Penghuni (React + `localStorage`):** Halaman publik `/k/:token_kamar`, status tagihan, unggah bukti, dan pesan bukti menunggu.
- [x] **Tahap 1C — Prototipe Super Admin (React + `localStorage`):** Halaman `/admin`, akun pemilik, lokasi kos, status langganan, reset kata sandi, dan sinkronisasi demo dengan pemilik.
- [ ] **Tahap 2 — Database & REST API (Laravel):** Implementasi tabel inti, autentikasi, isolasi kos, upload bukti terkompresi, verifikasi bukti, admin, dan transaksi reset `token_kamar`.
- [ ] **Tahap 3 — Uji Coba 1 Siklus Penuh (3 Kos Pertama):** Bantu input data kamar awal dan jalankan selama 1 bulan penuh.

### Indikator Keberhasilan Uji Coba
- [ ] Minimal **70%** penghuni aktif mengirim bukti lewat `/k/:token_kamar`.
- [ ] Pemilik menyelesaikan verifikasi bukti maksimal dalam **24 jam**.
- [ ] Minimal **2 dari 3** pemilik kos bersedia lanjut berlangganan setelah bulan pertama.
