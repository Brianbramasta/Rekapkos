---
title: Task Super Admin - RekapKos v1.0
type: tasks
status: planned
version: 1.0
created: 2026-12-31
tags:
  - project/rekapkos
  - role/super-admin
  - stack/react
  - stack/laravel
---

# Task Super Admin: RekapKos v1.0

> [!abstract] Ruang Lingkup
> Daftar tugas khusus **Super Admin** untuk halaman `/admin` dan grup endpoint `/api/admin/*`. Mencakup middleware `is_admin`, pembuatan akun pemilik, penambahan lokasi kos (termasuk kos ke-2 atau ke-3 pada pemilik yang sama), pengaturan masa berlaku langganan per kos, serta reset kata sandi lewat pesan WhatsApp.

## 1. Backend Laravel (`/api/admin/*`)

- [ ] **Pasang middleware `ensure_admin` pada grup rute `/api/admin/*`:** Cek `auth()->check() && auth()->user()->is_admin === true`, dan langsung kembalikan status `403` untuk akun pemilik kos biasa.
- [ ] **Buat endpoint `GET /api/admin/kos` (ringkasan & daftar lokasi kos):** Kembalikan 3 angka hitungan atas (`uji_coba`, `aktif`, dan `hampir_habis_atau_nonaktif` untuk `berlaku_sampai` kurang dari 7 hari lagi atau `status_langganan = nonaktif`) serta daftar kos berisi `id`, `nama`, `slug`, `status_langganan`, `berlaku_sampai`, `updated_at`, data pemilik (`user_id`, `nama`, `email`, `nomor_wa`, `terakhir_login_at`), dan angka agregat (`jumlah_kamar_aktif`, `jumlah_tagihan_bulan_ini`) tanpa menyertakan `url_bukti` atau data penghuni.
- [ ] **Buat endpoint `GET /api/admin/pemilik` (pencarian pilihan pemilik):** Kembalikan daftar ringkas akun `users` dengan `is_admin = false` (`id`, `nama`, `email`, `nomor_wa`) untuk mengisi dropdown pencarian saat menambah lokasi kos baru.
- [ ] **Buat endpoint `POST /api/admin/pemilik` (tambah akun pemilik baru):** Validasi `nama`, `email` unik, `nomor_wa`, dan `password` sementara (atau buat otomatis jika dikosongkan), simpan dengan `is_admin = false`, lalu kembalikan data akun beserta kata sandi sementara tersebut agar frontend bisa menyusun pesan WhatsApp akses masuk.
- [ ] **Buat endpoint `POST /api/admin/kos` (tambah lokasi kos baru):** Terima `user_id`, `nama`, `nama_bank`, `nomor_rekening`, `atas_nama_rekening`, dan `tanggal_jatuh_tempo_default` (`1–28`); buat `slug` unik otomatis (tambahkan akhiran acak pendek jika nama sama), setel `status_langganan = 'uji_coba'`, dan isi `berlaku_sampai` 30 hari dari hari ini.
- [ ] **Buat endpoint `PATCH /api/admin/kos/{id}/perpanjang` (perpanjang langganan per kos):** Terima pilihan durasi (`1_bulan`, `6_bulan`, `1_tahun`) atau tanggal manual `berlaku_sampai`; hitung tambahan waktu dari tanggal `berlaku_sampai` terakhir jika masih di masa depan (atau dari hari ini jika sudah lewat), lalu ubah `status_langganan = 'aktif'`.
- [ ] **Buat endpoint `PATCH /api/admin/kos/{id}/status` (aktifkan / nonaktifkan kos):** Ubah `status_langganan` antara `aktif` dan `nonaktif` (saat `nonaktif`, kos otomatis masuk mode hanya-baca di sisi pemilik tanpa menghapus kamar atau riwayat CSV).
- [ ] **Buat endpoint `POST /api/admin/pemilik/{id}/reset-password` (reset kata sandi pemilik):** Buat kata sandi sementara acak baru, simpan hasil hash-nya ke `users.password`, cabut sesi lama pemilik tersebut jika perlu, lalu kembalikan kata sandi sementara baru ke frontend untuk dikirim lewat WhatsApp.

## 2. Frontend React (Halaman `/admin`)

- [ ] **Pasang pengarah & penjaga rute untuk `/admin`:** Di halaman `/login` yang sama, arahkan otomatis ke `/admin` jika `user.is_admin === true`; jika akun dengan `is_admin === false` membuka `/admin` secara manual, kembalikan langsung ke papan kos pemilik.
- [ ] **Susun tampilan utama `/admin`:** Tampilkan header **Admin RekapKos** dengan 2 tombol utama (**+ Tambah Pemilik** dan **+ Tambah Lokasi Kos**), 3 kartu angka yang bisa diklik sebagai filter (**Uji Coba**, **Aktif**, **Hampir Habis / Nonaktif**), serta daftar kos responsif (tabel ringkas di laptop, kartu vertikal di HP).
- [x] **Ubah data pemilik kos:** Pada tabel dan kartu lokasi, sediakan aksi **Ubah Pemilik** untuk memperbarui nama, email, dan nomor WhatsApp pemilik. *(Frontend dengan penyimpanan lokal demo.)*
- [ ] **Bangun modal `+ Tambah Pemilik` dan modal `Reset Kata Sandi`:** Sediakan tombol **Acak Kata Sandi** pada form tambah pemilik, lalu setelah sukses (baik tambah baru maupun reset) tampilkan tampilan hasil berisi tombol **Salin Pesan Akses WA** (berisi alamat login, email, dan kata sandi sementara).
- [ ] **Bangun modal `+ Tambah Lokasi Kos`:** Pasang input cari pemilik (`nama` atau `nomor_wa`), form nama kos, data rekening bank, dan `tanggal_jatuh_tempo_default` (`1–28`), lalu muat ulang daftar kos dan angka ringkasan setelah tersimpan.
- [ ] **Bangun modal `Perpanjang Langganan` dan konfirmasi `Nonaktifkan / Aktifkan`:** Sediakan 3 tombol cepat (**+1 Bulan**, **+6 Bulan**, **+1 Tahun**) plus input tanggal manual pada modal perpanjangan, serta satu dialog konfirmasi sebelum menonaktifkan atau mengaktifkan kembali lokasi kos.

## Catatan Terkait

- [[PRD - RekapKos v1.0]]
- [[Next Fitur After Testing - RekapKos v1.0]]