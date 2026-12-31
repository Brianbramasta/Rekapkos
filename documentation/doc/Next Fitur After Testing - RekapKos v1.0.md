---
title: Next Fitur After Testing - RekapKos v1.0
type: roadmap
status: planned
version: 1.0
created: 2026-12-31
tags:
  - project/rekapkos
  - product/backlog
  - stack/react
  - stack/laravel
---

# Next Fitur After Testing: RekapKos v1.0

> [!abstract] Syarat Mulai Membangun
> Daftar fitur ini baru dikerjakan **setelah** prototipe `localStorage` dites ke **3–5 pemilik kos pertama** dan minimal **2–3 pemilik** menyatakan cocok untuk mencoba 1 siklus tagihan penuh (1 bulan).

## 1. Alur Tahap Setelah Testing

```mermaid
flowchart LR
    A[Lolos Testing 3-5 Kos] --> B[Login & Database Multi-User]
    B --> C[Upload Bukti Terkompresi]
    C --> D[Kelola Kamar, Kos & Jatuh Tempo]
    D --> E[QR Pintu, CSV & Onboarding Artisan]
```

## 2. Daftar Fitur & Prioritas

### A. Autentikasi & Isolasi Multi-User
- [ ] **Login pemilik dengan sesi jangka panjang:** Akun pemilik disimpan di tabel `users` agar tidak diminta login ulang setiap minggu di HP. (Frontend login demo telah selesai; penyimpanan akun dan sesi backend belum tersedia.)
- [ ] **Isolasi kepemilikan data di backend:** Setiap query dan aksi pemilik wajib memverifikasi `kos.user_id === auth()->id()`.
- [x] **Sembunyikan tombol pindah peran demo:** Hapus tombol `Pemilik | Penghuni` dari header agar penghuni di `/k/:token_kamar` tidak melihat akses ke halaman pemilik.

### B. Database & REST API Laravel (6 Tabel Inti)
- [ ] **`users`:** `id`, `nama`, `email` (unik), `nomor_wa`, `password`, `remember_token`, `is_admin`.
- [ ] **`kos`:** `id`, `user_id`, `nama`, `nama_pemilik`, `slug` (unik), `nomor_wa`, `nama_bank`, `nomor_rekening`, `atas_nama_rekening`, `tanggal_jatuh_tempo_default` (`1–28`).
- [ ] **`kamar`:** `id`, `kos_id`, `nama_kamar`, `tarif_bulanan`, `tanggal_jatuh_tempo` (`1–28`), `token_kamar` (unik, `12–16` karakter acak), `deleted_at` (soft delete).
- [ ] **`penghuni`:** `id`, `kamar_id`, `nama`, `nomor_wa`, `status_aktif` (`aktif` | `keluar`), `tanggal_masuk`, `tanggal_keluar`.
- [ ] **`tagihan`:** `id`, `kamar_id`, `penghuni_id`, `periode_bulan`, `nominal_tagihan`, `status` (`belum_bayar` | `menunggu_cek` | `lunas`), `waktu_lunas`, dengan indeks unik `(kamar_id, penghuni_id, periode_bulan)`.
- [ ] **`pembayaran_bukti`:** `id`, `tagihan_id`, `nominal_transfer`, `catatan`, `url_bukti`, `status_cek` (`menunggu` | `diterima` | `ditolak`), `alasan_tolak`, `waktu_unggah`.

### C. Penyimpanan Foto Bukti Transfer
- [ ] **Kompresi otomatis di sisi browser:** Ubah ukuran foto menjadi lebar maksimal `1000px` dengan format WebP/JPEG ringan sebelum dikirim ke server.
- [ ] **Indikator progres unggah:** Tampilkan status mengompres dan mengunggah yang jelas agar penghuni di sinyal lemah tidak menekan tombol berkali-kali.

### D. Pengelolaan Kamar, Kos & Tanggal Jatuh Tempo
- [x] **Menu `Kelola` terpisah dari papan utama:** Menampung tombol **+ Tambah Kamar** dan **Pengaturan Kos** supaya layar depan tetap bersih. *(Frontend dengan penyimpanan lokal demo.)*
- [x] **Pengaturan Kos:** Ubah `nama`, `nama_pemilik`, `nomor_wa`, rekening bank, dan `tanggal_jatuh_tempo_default` (`1–28`) tanpa mengubah `slug` otomatis. *(Frontend dengan penyimpanan lokal demo.)*
- [x] **Tambah & ubah kamar:** Otomatis membuat `token_kamar` unik saat kamar ditambah, mengisi jatuh tempo dari nilai bawaan kos, dan mengizinkan perubahan khusus per kamar (`1–28`) lewat menu titik tiga (`⋮`) → **Ubah Kamar**. *(Frontend dengan penyimpanan lokal demo.)*
- [x] **Isi dan ubah data penghuni:** Kamar kosong memiliki tombol **+ Isi Penghuni**; form berisi nama, WhatsApp, tanggal masuk, dan jatuh tempo kamar. Menu titik tiga penghuni aktif memiliki **Ubah Data Penghuni** tanpa mengganti `token_kamar`. *(Frontend dengan penyimpanan lokal demo.)*
- [x] **Pemilih lokasi kos untuk pemilik multi-kos:** Judul nama kos menjadi dropdown hanya jika pemilik memiliki lebih dari satu lokasi. *(Frontend dengan penyimpanan lokal demo.)*

> [!info] Kenapa Jatuh Tempo Dibatasi 1–28?
> Membatasi pilihan tanggal bayar di angka **1 sampai 28** mencegah tanggal rusak pada bulan Februari atau bulan dengan 30 hari tanpa logika kalender tambahan.

### E. Operasional & Pendukung Pemilik
- [x] **Cetak stiker QR per kamar:** Buat kode QR dari `/k/:token_kamar` untuk ditempel di balik pintu kamar (ikut berubah saat **Penghuni Keluar & Ganti Link Kamar** dijalankan). *(Frontend dengan pratinjau dan layout cetak 80mm.)*
- [ ] **Ekspor rekap CSV asli:** Unduh rekap tagihan bulanan ke file `.csv` langsung dari data database.
- [ ] **Perintah Artisan onboarding admin:** Buat akun pemilik kos baru, data kos awal, dan penanda status uji coba/langganan lewat CLI tanpa membangun halaman super-admin dulu.

### F. Penyempurnaan Tata Letak Responsif
- [ ] **Grid responsif di halaman pemilik:** Gunakan wadah lebar (`max-w-5xl`) dengan grid `1 kolom` di HP, `2 kolom` di tablet, dan `3 kolom` di laptop.
- [ ] **Kartu ringkasan bisa diklik:** Hubungkan kotak angka **Belum Bayar**, **Perlu Dicek**, dan **Lunas** di bagian atas langsung ke filter daftar kamar.

## 3. Sengaja Ditunda ke Versi Berikutnya (v2.0+)
- Halaman daftar akun mandiri (registrasi terbuka + verifikasi email).
- Akun terpisah untuk penjaga kos (tabel penghubung `kos_user`).
- Integrasi WhatsApp gateway berbayar untuk pengiriman pengingat otomatis tanpa ketuk manual.

## Catatan Terkait
- [[PRD - RekapKos v1.0]]
- [[Inversion Thinking UI/UX - RekapKos v1.0]]
