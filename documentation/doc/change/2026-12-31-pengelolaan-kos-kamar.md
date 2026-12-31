---
title: Pengelolaan Kos dan Kamar
type: change
status: implemented
created: 2026-12-31
tags:
  - project/rekapkos
  - feature/pengelolaan-kamar
  - frontend/react
  - local-storage
---

# Perubahan: Pengelolaan Kos dan Kamar

## Ringkasan

Antarmuka pemilik kini memiliki menu **Kelola** yang terpisah dari papan status kamar. Menu ini menyediakan pengaturan kos serta alur tambah dan ubah kamar tanpa mengubah tata letak utama.

Versi ini menggunakan penyimpanan lokal sebagai prototipe frontend dan menyiapkan lapisan data melalui repository/store sesuai arsitektur fitur.

## Fitur

### Menu Kelola

Header pemilik menampilkan tombol **Kelola** yang membuka pilihan:

- **+ Tambah Kamar**
- **Pengaturan Kos**

### Pengaturan Kos

Pemilik dapat mengubah:

- Nama kos
- Nama pemilik
- Nomor WhatsApp
- Nama bank
- Nomor rekening
- Atas nama rekening
- Tanggal jatuh tempo default

Pilihan jatuh tempo dibatasi pada tanggal `1–28`.

### Tambah dan Ubah Kamar

Pemilik dapat menambah kamar baru beserta tarif bulanan dan tanggal jatuh tempo. Kamar baru mendapat token link acak dan berstatus kamar kosong.

Melalui menu titik tiga kartu kamar, pemilik dapat memilih **Ubah Kamar** untuk mengubah:

- Nama kamar
- Tarif bulanan
- Tanggal jatuh tempo khusus kamar

Perubahan tanggal tetap dibatasi pada rentang `1–28`.

## Isi dan Ubah Penghuni

Kartu kamar kosong menampilkan tombol utama **+ Isi Penghuni**.

Form penghuni baru berisi:

- Nama penghuni
- Nomor WhatsApp
- Tanggal masuk
- Tanggal jatuh tempo khusus kamar
- Checkbox **Sekalian buat tagihan bulan ini**

Setelah disimpan, prototipe menampilkan opsi **Kirim Link Kamar ke WA** menggunakan `token_kamar` kamar tersebut.

Untuk koreksi data penghuni aktif, menu titik tiga menyediakan **Ubah Data Penghuni**. Edit ini tidak mengubah `token_kamar`.

Jika penghuni benar-benar berganti, pemilik harus memakai menu **Penghuni Keluar & Ganti Link Kamar** agar riwayat tidak tercampur dengan data penghuni lama.

## Pemilih Lokasi Kos

Judul nama kos di papan pemilik berubah menjadi dropdown hanya jika akun pemilik memiliki lebih dari satu lokasi kos.

Aturan tampilan:

- Satu lokasi: judul tetap berupa teks biasa tanpa tanda panah.
- Dua lokasi atau lebih: judul menampilkan dropdown dengan seluruh nama kos milik pemilik.
- Pemilihan kos memuat kembali nama kos, rekening, dan daftar kamar lokasi yang dipilih.

Data pemilih lokasi dan status langganan disinkronkan sementara melalui `localStorage` bersama tampilan `/admin`. Penambahan atau perubahan lokasi pada superadmin dapat muncul pada dropdown pemilik setelah halaman pemilik dimuat ulang.

## Cetak Stiker QR Pintu

Menu titik tiga kartu kamar menyediakan pilihan **Cetak Stiker QR Pintu**.

Modal menampilkan pratinjau QR berdasarkan URL:

```text
<origin>/k/<token_kamar>
```

Tombol **Cetak Stiker** memanggil dialog cetak browser dengan format khusus `80mm x 80mm`. Area cetak berisi:

- Nama kos
- Nama atau nomor kamar
- QR link kamar
- Teks instruksi untuk penghuni

QR selalu memakai `token_kamar` terbaru pada state kamar. Saat penghuni keluar dan token kamar diganti, stiker berikutnya otomatis memakai token baru.

## Integrasi Data

Tampilan terkoneksi ke Zustand store dan repository lokal:

- `updateKos`
- `addRoom`
- `updateRoom`

Entitas kos kini memiliki `tanggal_jatuh_tempo_default`. Versi backend nantinya dapat menggantikan implementasi repository lokal tanpa mengubah komponen presentasi.

## Batas Implementasi

- Belum ada REST API Laravel untuk menyimpan data kos dan kamar.
- Belum ada validasi server dan isolasi kepemilikan kos.
- Belum ada tenant/penghuni pada form tambah kamar.
- Data disimpan melalui `localStorage`.

## Validasi

Produksi frontend berhasil dibangun dengan `npm run build`. Build hanya menampilkan peringatan CSS bawaan pada dependency, bukan error implementasi.
