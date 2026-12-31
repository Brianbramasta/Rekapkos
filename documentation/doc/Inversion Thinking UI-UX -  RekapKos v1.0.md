---
title: Inversion Thinking UI/UX - RekapKos v1.0
type: concept
status: draft
version: 1.0
created: 2026-12-31
tags:
  - project/rekapkos
  - design/ui-ux
  - method/inversion-thinking
---

# Inversion Thinking UI/UX: RekapKos v1.0

> [!abstract] Inti Masalah
> Cara paling cepat membuat **RekapKos** bikin pengguna langsung bingung sekaligus terasa tidak sebanding dengan harganya (**Rp 75.000/bulan**) adalah meniru dashboard admin kantoran yang penuh tabel kecil, istilah teknis, dan terlalu banyak tombol dalam satu layar HP.

## 1. Cara Membuat Pengguna Auto Bingung di Layar Pertama

1. **Memakai tabel lebar dengan geser kanan-kiri di HP.** Pemilik kos hampir pasti membuka aplikasi dari layar HP; menggeser tabel ke samping hanya untuk melihat siapa yang belum bayar dan menekan **Kirim WA** membuat mereka langsung menutup tab.
2. **Memakai istilah sistem yang asing.** Kata teknis seperti `token_kamar`, `generate billing`, `pending verification`, atau `slug` membuat pengguna merasa ini alat rumit yang bukan untuk mereka.
3. **Menampilkan semua tombol aksi sekaligus di setiap kartu kamar.** Menjajarkan tombol Edit, Hapus, Reset Link, Riwayat, Kirim WA, dan Tandai Keluar dalam satu kartu membuat pemilik kos takut salah pencet.
4. **Menyembunyikan foto bukti transfer di halaman berlapis.** Jika mengecek satu foto struk butuh pindah 3 halaman lalu kembali ke daftar awal, alurnya terasa lebih lambat daripada membuka galeri chat WhatsApp.
5. **Tidak memberi tanda jelas setelah tombol ditekan.** Pada sinyal kamar kos yang lemah, ketiadaan status progres kompresi/unggah membuat penghuni menekan tombol berkali-kali atau langsung pindah ke WhatsApp.

## 2. Cara Membuat Produk Terlihat Tidak Sebanding (Tidak Affordable)

1. **Halaman depan penuh grafik kosong saat baru dipakai.** Grafik dengan angka nol di hari pertama memberi kesan software kantoran yang berat sehingga biaya bulanan terasa berlebihan untuk kos kecil.
2. **Halaman penghuni `/k/:token_kamar` terlihat seperti form putih polos.** Tanpa nama kos, nama pemilik, dan blok nomor rekening yang rapi, halaman terlihat asal-asalan dan rawan dicurigai sebagai link penipuan.
3. **Menaruh banner upgrade atau ikon gembok di layar kerja harian.** Munculnya penawaran paket lanjutan atau batas kuota di papan kamar membuat pemilik kos merasa terus ditagih setiap kali membuka aplikasi.
4. **Huruf terlalu kecil dan warna status saling tabrakan.** Warna mencolok di semua sudut membuat mata cepat lelah saat memeriksa belasan kamar sekaligus.

## 3. Kamus Pengganti Istilah UI

| Istilah Teknis (Hindari di UI) | Label Sederhana (Pakai di UI) |
| :--- | :--- |
| `token_kamar` | **Link Kamar** |
| `generate billing` | **Buat Tagihan Bulan Ini** |
| `belum_bayar` | **Belum Bayar** |
| `menunggu_cek` / `pending` | **Perlu Dicek** |
| `lunas` | **Lunas** |
| `reset token` & `checkout` | **Penghuni Keluar & Ganti Link Kamar** |

## 4. Aturan Aman untuk Prototipe React

> [!tip] Standar Tampilan Mobile-First
> - **Satu fokus per layar:** Di papan pemilik, tampilkan 3 ringkasan angka di atas (**Belum Bayar**, **Perlu Dicek**, **Lunas**) lalu kartu kamar vertikal satu kolom.
> - **Tiga warna status yang tenang:** Merah lembut (**Belum Bayar**), kuning hangat (**Perlu Dicek**), dan hijau tenang (**Lunas**) dengan nominal sewa berukuran besar dan jelas.
> - **Sembunyikan aksi berisiko:** Taruh **Penghuni Keluar & Ganti Link Kamar** di dalam menu titik tiga atau halaman detail kamar dengan konfirmasi satu langkah.
> - **Verifikasi cepat di tempat:** Buka foto bukti transfer langsung di modal/drawer dari papan kamar dengan tombol **Terima** dan **Tolak** yang mudah dijangkau jempol.
> - **Tanda keaslian di halaman penghuni:** Selalu tampilkan nama kos, nama pemilik, bank, nomor rekening (dengan tombol salin), dan nama kamar di bagian paling atas `/k/:token_kamar`.

## Catatan Terkait
- [[PRD - RekapKos v1.0]]
