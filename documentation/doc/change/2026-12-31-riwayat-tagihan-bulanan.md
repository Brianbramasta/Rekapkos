---
title: Riwayat Tagihan Bulanan Pemilik
type: change
status: implemented
created: 2026-12-31
tags:
  - project/rekapkos
  - feature/riwayat-tagihan
  - frontend/react
  - periode-bulanan
---

# Perubahan: Riwayat Tagihan Bulanan Pemilik

## Ringkasan

Papan pemilik diperluas agar dapat meninjau status pembayaran pada bulan sebelumnya tanpa membuat layar menjadi ramai. Perubahan ini mendukung kebutuhan pemilik untuk memeriksa tunggakan lama dan memastikan tanggal atau status pembayaran ketika ada perbedaan ingatan dengan penghuni.

Perubahan mengikuti skema data yang sudah ada pada PRD: riwayat tetap menggunakan data `tagihan.periode_bulan` dan tidak memerlukan tabel baru.

## Perubahan yang Ditambahkan

### 1. Pemilih Periode Bulan

Pemilik dapat memilih periode melalui kontrol panah kiri-kanan di bawah nama kos:

```text
< Desember 2026 >
```

Aturan:

- Tombol panah kiri berpindah ke periode sebelumnya.
- Tombol panah kanan kembali ke periode berikutnya.
- Navigasi dibatasi sampai 12 bulan ke belakang.
- Tombol panah kanan dinonaktifkan saat periode berjalan sudah dipilih.
- Ringkasan angka dan daftar kartu kamar mengikuti periode yang dipilih.

### 2. Mode Hanya-Baca untuk Bulan Lama

Saat pemilik melihat bulan sebelumnya:

- Tombol **Buat Tagihan Bulan Ini** disembunyikan.
- Pemilik tetap dapat membuka kartu dan melihat status kamar.
- Pemilik tetap dapat membuka foto bukti transfer lama.
- Pemilik tetap dapat menekan **Kirim WA** untuk tunggakan bulan lama.
- Verifikasi bukti pada bulan lama tidak menampilkan aksi **Terima** atau **Tolak**.
- Modal bukti menampilkan indikator bahwa periode yang dibuka bersifat hanya-baca.

Batas ini mencegah pemilik membuat atau mengubah tagihan lama secara tidak sengaja.

### 3. Riwayat Bayar per Kamar

Menu titik tiga (`⋮`) pada kartu kamar kini dapat menampilkan pilihan **Riwayat Bayar** untuk kamar yang masih memiliki penghuni aktif.

Riwayat menampilkan daftar 6–12 bulan terakhir dengan informasi:

- Nama periode bulan.
- Nominal tagihan.
- Status `Lunas`, `Perlu Dicek`, atau `Belum Bayar`.

Riwayat tidak mencampurkan data penghuni lama yang sudah keluar. Pilihan riwayat hanya ditampilkan untuk penghuni dengan `status_aktif = aktif`.

## Dampak pada Komponen

Perubahan utama berada pada:

- `src/features/rekap-kos/presentation/pages/OwnerDashboardPage.tsx`
- `src/features/rekap-kos/domain/entities/RekapKos.ts`
- `src/features/rekap-kos/data/mappers/RekapKosMapper.ts`

Tipe entitas kini memiliki dukungan opsional untuk daftar `tagihan`, tetapi implementasi prototipe saat ini tetap memakai status data lokal untuk simulasi periode.

## Keterkaitan PRD

Fitur ini mendukung kebutuhan operasional pada:

- Papan status kamar pemilik.
- Riwayat tagihan berdasarkan `periode_bulan`.
- Verifikasi bukti transfer lama.
- Pengingat tunggakan WhatsApp tanpa API berbayar.

## Catatan Implementasi

Versi prototipe saat ini menggunakan `localStorage` dan data contoh. Untuk integrasi backend, pemilih periode serta riwayat kamar sebaiknya:

- Mengambil data dari tabel `tagihan` dengan filter `periode_bulan`.
- Memfilter riwayat melalui `kamar_id` dan `penghuni_id` aktif.
- Memakai entri bukti lama melalui relasi `pembayaran_bukti.tagihan_id`.
- Tidak mengizinkan pembaruan atau pembuatan tagihan ganda pada bulan lama.
- Menentukan status periode dari data server, bukan menebak status di frontend.

## Hasil yang Diharapkan

- Pemilik dapat memeriksa riwayat pembayaran hingga 12 bulan.
- Status bulan lama tidak mudah berubah tanpa sengaja.
- Riwayat tetap terpisah per penghuni aktif dan kamar.
- Uji coba operasional lebih sesuai dengan catatan pembayaran bulanan nyata.
