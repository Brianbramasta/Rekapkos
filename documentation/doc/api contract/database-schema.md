---
title: Skema Database RekapKos
type: database
status: proposed
version: 1.0
created: 2026-12-31
tags:
  - project/rekapkos
  - database/mysql
  - database/schema
---

# Skema Database RekapKos

Dokumen ini mendeskripsikan skema database untuk implementasi Laravel REST API yang sesuai dengan [OpenAPI contract](./openapi.yaml).

## Ringkasan Tabel

| Tabel | Fungsi |
|---|---|
| `users` | Akun pemilik kos dan super admin |
| `kos` | Lokasi kos milik pemilik |
| `kamar` | Kamar dalam satu lokasi kos |
| `penghuni` | Riwayat penghuni aktif maupun yang sudah keluar |
| `tagihan` | Tagihan per penghuni/kamar/periode |
| `pembayaran_bukti` | Bukti transfer yang dapat lebih dari satu untuk satu tagihan |
| `sessions` | Sesi backend opsional sesuai autentikasi yang dipilih |

## Prinsip Utama

- Satu pemilik dapat memiliki lebih dari satu baris `kos`.
- Data pemilik dan kos dipisahkan melalui `kos.user_id`.
- Riwayat penghuni lama tidak boleh ditimpa oleh penghuni baru.
- Checkout memerlukan transaksi atomik:
  1. ubah penghuni lama menjadi `keluar`,
  2. isi `tanggal_keluar`,
  3. ganti `token_kamar` dengan kode acak unik baru.
- `tagihan` memakai kombinasi unik `(kamar_id, penghuni_id, periode_bulan)`.
- `tagihan.tanggal_jatuh_tempo` menyimpan tanggal snapshot saat tagihan dibuat.
- `penghuni.status_aktif` memakai default `aktif`.
- Jumlah Rupiah memakai `BIGINT UNSIGNED` agar JSON/CSV tidak membawa desimal `.00`.
- Satu tagihan dapat memiliki beberapa baris `pembayaran_bukti`.
- Edit nama, WhatsApp, atau tanggal masuk penghuni aktif tidak boleh mengubah `token_kamar`.
- Periode disimpan dalam format `YYYY-MM`.
- Tanggal jatuh tempo dibatasi `1–28`.

## Perilaku Versi MySQL dan MariaDB

- Unique pada generated column mencegah dua penghuni aktif pada kamar yang sama.
- Pada MySQL lama atau MariaDB yang tidak menegakkan `CHECK`, validasi `1–28` tetap dilakukan di Laravel dan saat membuat record.
- Format `periode_bulan` harus selalu divalidasi oleh Laravel sebagai `YYYY-MM` meskipun database menggunakan `CHAR(7)`.

## Diagram Entitas

```mermaid
erDiagram
    users ||--o{ kos : owns
    kos ||--o{ kamar : has
    kamar ||--o{ penghuni : has
    kamar ||--o{ tagihan : has
    penghuni ||--o{ tagihan : pays
    tagihan ||--o{ pembayaran_bukti : has

    users {
        bigint id PK
        varchar nama
        varchar email UK
        varchar nomor_wa
        varchar password
        boolean is_admin
        timestamp terakhir_login_at
    }

    kos {
        bigint id PK
        bigint user_id FK
        varchar nama
        varchar nama_pemilik
        varchar slug UK
        varchar nomor_wa
        varchar nama_bank
        varchar nomor_rekening
        varchar atas_nama_rekening
        tinyint tanggal_jatuh_tempo_default
        enum status_langganan
        date berlaku_sampai
    }

    kamar {
        bigint id PK
        bigint kos_id FK
        varchar nama_kamar
        bigint tarif_bulanan
        tinyint tanggal_jatuh_tempo
        varchar token_kamar UK
        timestamp deleted_at
    }

    penghuni {
        bigint id PK
        bigint kamar_id FK
        varchar nama
        varchar nomor_wa
        enum status_aktif
        bigint kamar_aktif_id VIRTUAL
        date tanggal_masuk
        date tanggal_keluar
    }

    tagihan {
        bigint id PK
        bigint kamar_id FK
        bigint penghuni_id FK
        char periode_bulan
        date tanggal_jatuh_tempo
        bigint nominal_tagihan
        enum status
        timestamp waktu_lunas
    }

    pembayaran_bukti {
        bigint id PK
        bigint tagihan_id FK
        bigint nominal_transfer
        text catatan
        varchar url_bukti
        enum status_cek
        text alasan_tolak
        timestamp waktu_unggah
    }
```

## Detail Kolom

### `users`

| Kolom | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | bigint unsigned PK | Ya | Primary key |
| `nama` | varchar(150) | Ya | Nama akun |
| `email` | varchar(191) UNIQUE | Ya | Identitas login |
| `nomor_wa` | varchar(20) | Ya | Format internasional, contoh `6281234567890` |
| `password` | varchar(255) | Ya | Hash kata sandi |
| `remember_token` | varchar(100) nullable | Tidak | Token remember-me |
| `is_admin` | boolean | Ya | `false` untuk pemilik, `true` untuk super admin |
| `terakhir_login_at` | timestamp nullable | Tidak | Untuk ringkasan super admin |
| `created_at`, `updated_at` | timestamps | Ya | Audit perubahan |

### `kos`

| Kolom | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | bigint unsigned PK | Ya | Primary key |
| `user_id` | bigint unsigned FK | Ya | Pemilik; mengarah ke `users.id` |
| `nama` | varchar(150) | Ya | Nama lokasi kos |
| `nama_pemilik` | varchar(150) | Ya | Nama yang ditampilkan kepada penghuni |
| `slug` | varchar(191) UNIQUE | Ya | Identitas publik jika diperlukan |
| `nomor_wa` | varchar(20) nullable | Tidak | WhatsApp pemilik |
| `nama_bank` | varchar(100) nullable | Tidak | Nama bank tujuan |
| `nomor_rekening` | varchar(100) nullable | Tidak | Nomor rekening resmi |
| `atas_nama_rekening` | varchar(150) nullable | Tidak | Nama pemilik rekening |
| `tanggal_jatuh_tempo_default` | tinyint unsigned | Ya | Rentang `1–28` |
| `status_langganan` | enum | Ya | `uji_coba`, `aktif`, atau `nonaktif` |
| `berlaku_sampai` | date nullable | Tidak | Masa berlaku langganan |
| `created_at`, `updated_at` | timestamps | Ya | Audit perubahan |

Index:

- `(user_id, status_langganan)`
- `slug`

### `kamar`

| Kolom | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | bigint unsigned PK | Ya | Primary key |
| `kos_id` | bigint unsigned FK | Ya | Lokasi kos |
| `nama_kamar` | varchar(100) | Ya | Contoh `A1`, `Sakura 2` |
| `tarif_bulanan` | bigint unsigned | Ya | Tarif sewa Rupiah tanpa desimal |
| `tanggal_jatuh_tempo` | tinyint unsigned | Ya | Rentang `1–28` |
| `token_kamar` | varchar(16) UNIQUE | Ya | Panjang acak `12–16` |
| `deleted_at` | timestamp nullable | Tidak | Soft delete |
| `created_at`, `updated_at` | timestamps | Ya | Audit perubahan |

Index:

- `(kos_id, deleted_at)`
- `token_kamar`

### `penghuni`

| Kolom | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | bigint unsigned PK | Ya | Primary key |
| `kamar_id` | bigint unsigned FK | Ya | Kamar tempat penghuni |
| `nama` | varchar(150) | Ya | Nama penghuni aktif atau lama |
| `nomor_wa` | varchar(20) | Ya | Nomor WhatsApp |
| `status_aktif` | enum | Ya | Default `aktif`; nilai `keluar` atau `aktif` |
| `kamar_aktif_id` | bigint unsigned generated virtual | Tidak | Berisi `kamar_id` hanya saat status `aktif`; `UNIQUE` menjamin satu penghuni aktif per kamar |
| `tanggal_masuk` | date nullable | Tidak | Tanggal penghuni masuk |
| `tanggal_keluar` | date nullable | Tidak | Diisi saat checkout |
| `created_at`, `updated_at` | timestamps | Ya | Audit perubahan |

Index:

- `UNIQUE(kamar_aktif_id)`
- `(kamar_id, status_aktif)`

Aturan riwayat:

- Satu kamar seharusnya hanya memiliki satu baris aktif pada waktu bersamaan.
- Riwayat lama tetap tersimpan; jangan menimpa `nama` atau `nomor_wa` orang lama saat penghuni berganti.

### `tagihan`

| Kolom | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | bigint unsigned PK | Ya | Primary key |
| `kamar_id` | bigint unsigned FK | Ya | Kamar terkait |
| `penghuni_id` | bigint unsigned FK | Ya | Pemilik tagihan |
| `periode_bulan` | char(7) | Ya | Format `YYYY-MM`, contoh `2026-12` |
| `tanggal_jatuh_tempo` | date | Ya | Snapshot tanggal jatuh tempo saat tagihan dibuat |
| `nominal_tagihan` | bigint unsigned | Ya | Nominal Rupiah tanpa desimal |
| `status` | enum | Ya | `belum_bayar`, `menunggu_cek`, atau `lunas` |
| `waktu_lunas` | timestamp nullable | Tidak | Waktu status menjadi lunas |
| `created_at`, `updated_at` | timestamps | Ya | Audit perubahan |

Unique:

- `(kamar_id, penghuni_id, periode_bulan)`

Index:

- `(penghuni_id, periode_bulan)`
- `(kamar_id, periode_bulan, status)`

Constraint format periode:

- Database: `periode_bulan` harus tetap `CHAR(7)`.
- Laravel: validasi `regex:/^\d{4}-(0[1-9]|1[0-2])$/`.
- Pengurutan tetap aman menggunakan `ORDER BY periode_bulan ASC/DESC`.

Tanggal jatuh tempo:

- Saat tagihan dibuat, konversikan `periode_bulan` dan `kamar.tanggal_jatuh_tempo` menjadi `tanggal_jatuh_tempo`.
- Jangan menghitung tanggal riwayat dari `kamar.tanggal_jatuh_tempo` pada setiap pembacaan.

### `pembayaran_bukti`

| Kolom | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | bigint unsigned PK | Ya | Primary key |
| `tagihan_id` | bigint unsigned FK | Ya | Tagihan yang menerima bukti |
| `nominal_transfer` | bigint unsigned | Ya | Nominal Rupiah yang ditulis penghuni |
| `catatan` | text nullable | Tidak | Cicilan, patungan, titip teman, dan lain-lain |
| `url_bukti` | varchar(255) | Ya | Lokasi file gambar |
| `status_cek` | enum | Ya | `menunggu`, `diterima`, atau `ditolak` |
| `alasan_tolak` | text nullable | Tidak | Pesan untuk penghuni |
| `waktu_unggah` | timestamp | Ya | Waktu bukti diterima |
| `created_at`, `updated_at` | timestamps | Ya | Audit perubahan |

Index:

- `(tagihan_id, status_cek)`

## Relasi dan Kardinalitas

- `users 1 -> N kos`
- `kos 1 -> N kamar`
- `kamar 1 -> N penghuni`
- `kamar 1 -> N tagihan`
- `penghuni 1 -> N tagihan`
- `tagihan 1 -> N pembayaran_bukti`

## Unique dan Transaction Rules

### Unik

- `users.email`
- `kos.slug`
- `kamar.token_kamar`
- `(kamar_id, penghuni_id, periode_bulan)` pada `tagihan`

### Checkout dan Ganti Penghuni

Checkout wajib dijalankan dalam satu database transaction:

```sql
UPDATE penghuni
SET status_aktif = 'keluar',
    tanggal_keluar = CURRENT_DATE
WHERE kamar_id = :kamar_id
  AND status_aktif = 'aktif';

UPDATE kamar
SET token_kamar = :token_baru
WHERE id = :kamar_id;
```

### Isi Penghuni Baru

Pemilik boleh membuat penghuni aktif baru pada kamar kosong:

- isi `nama`, `nomor_wa`, `tanggal_masuk`,
- pertahankan `token_kamar` lama yang sudah diganti saat checkout sebelumnya,
- checkbox tagihan aktif boleh membuat satu baris `tagihan` periode berjalan.

### Ubah Data Penghuni Aktif

Hanya kolom berikut yang boleh diperbarui oleh form:

- `nama`
- `nomor_wa`
- `tanggal_masuk`

Form tidak boleh mengubah `kamar_id`, `status_aktif`, atau `token_kamar`. Untuk mengganti orang, selalu gunakan checkout.

## Query Penting

### Dashboard Periode

```sql
SELECT
    k.*,
    p.nama AS nama_penghuni,
    t.status,
    t.nominal_tagihan,
    t.waktu_lunas
FROM kamar k
LEFT JOIN penghuni p
    ON p.kamar_id = k.id
   AND p.status_aktif = 'aktif'
LEFT JOIN tagihan t
    ON t.kamar_id = k.id
   AND t.penghuni_id = p.id
   AND t.periode_bulan = :periode_bulan
WHERE k.kos_id = :kos_id
  AND k.deleted_at IS NULL;
```

### Riwayat Penghuni Aktif

```sql
SELECT t.*
FROM tagihan t
JOIN penghuni p ON p.id = t.penghuni_id
WHERE t.kamar_id = :kamar_id
  AND p.status_aktif = 'aktif'
ORDER BY t.periode_bulan DESC
LIMIT 12;
```

### Tagihan Hampir Jatuh Tempo dan Langganan Admin

```sql
SELECT *
FROM kos
WHERE status_langganan = 'aktif'
  AND berlaku_sampai >= CURRENT_DATE
  AND berlaku_sampai < DATE_ADD(CURRENT_DATE, INTERVAL 7 DAY);
```

## Notifikasi dan File

API bukti transfer sebaiknya menyimpan gambar di storage privat atau storage object, sedangkan database hanya menyimpan `url_bukti` atau object key.

Format gambar:

- Maksimal lebar browser `1000px`
- Format WebP/JPEG
- Maksimal satu request aktif per unggah
- Status awal bukti `menunggu`

## Backend yang Tidak Wajib untuk Skema Awal

Tabel berikut dapat ditunda sampai fitur membutuhkan otomatisasi:

- tabel antrian WhatsApp gateway,
- tabel notifikasi,
- tabel audit log,
- tabel penjaga kos atau relasi `kos_user`.
