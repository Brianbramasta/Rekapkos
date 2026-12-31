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
