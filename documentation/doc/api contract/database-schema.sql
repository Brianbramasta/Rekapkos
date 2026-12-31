-- RekapKos database schema proposal for Laravel/Mysql
-- Draft: 2026-12-31

CREATE TABLE users (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    nama VARCHAR(150) NOT NULL,
    email VARCHAR(191) NOT NULL UNIQUE,
    nomor_wa VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    remember_token VARCHAR(100) NULL,
    is_admin BOOLEAN NOT NULL DEFAULT FALSE,
    terakhir_login_at TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

CREATE TABLE kos (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    nama VARCHAR(150) NOT NULL,
    nama_pemilik VARCHAR(150) NOT NULL,
    slug VARCHAR(191) NOT NULL UNIQUE,
    nomor_wa VARCHAR(20) NULL,
    nama_bank VARCHAR(100) NULL,
    nomor_rekening VARCHAR(100) NULL,
    atas_nama_rekening VARCHAR(150) NULL,
    tanggal_jatuh_tempo_default TINYINT UNSIGNED NOT NULL,
    status_langganan ENUM('uji_coba', 'aktif', 'nonaktif') NOT NULL DEFAULT 'uji_coba',
    berlaku_sampai DATE NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    CONSTRAINT fk_kos_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT chk_kos_due_date CHECK (tanggal_jatuh_tempo_default BETWEEN 1 AND 28),
    INDEX idx_kos_owner_status (user_id, status_langganan)
);

CREATE TABLE kamar (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    kos_id BIGINT UNSIGNED NOT NULL,
    nama_kamar VARCHAR(100) NOT NULL,
    tarif_bulanan BIGINT UNSIGNED NOT NULL DEFAULT 0,
    tanggal_jatuh_tempo TINYINT UNSIGNED NOT NULL,
    token_kamar VARCHAR(16) NOT NULL UNIQUE,
    deleted_at TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    CONSTRAINT fk_kamar_kos FOREIGN KEY (kos_id) REFERENCES kos(id),
    CONSTRAINT chk_kamar_due_date CHECK (tanggal_jatuh_tempo BETWEEN 1 AND 28),
    INDEX idx_kamar_kos_deleted (kos_id, deleted_at)
);

CREATE TABLE penghuni (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    kamar_id BIGINT UNSIGNED NOT NULL,
    nama VARCHAR(150) NOT NULL,
    nomor_wa VARCHAR(20) NOT NULL,
    status_aktif ENUM('aktif', 'keluar') NOT NULL DEFAULT 'aktif',
    kamar_aktif_id BIGINT UNSIGNED GENERATED ALWAYS AS
        (IF(status_aktif = 'aktif', kamar_id, NULL)) VIRTUAL,
    tanggal_masuk DATE NULL,
    tanggal_keluar DATE NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    CONSTRAINT fk_penghuni_kamar FOREIGN KEY (kamar_id) REFERENCES kamar(id),
    UNIQUE KEY uq_penghuni_satu_aktif_per_kamar (kamar_aktif_id),
    INDEX idx_penghuni_room_status (kamar_id, status_aktif)
);

CREATE TABLE tagihan (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    kamar_id BIGINT UNSIGNED NOT NULL,
    penghuni_id BIGINT UNSIGNED NOT NULL,
    periode_bulan CHAR(7) NOT NULL,
    tanggal_jatuh_tempo DATE NOT NULL,
    nominal_tagihan BIGINT UNSIGNED NOT NULL DEFAULT 0,
    status ENUM('belum_bayar', 'menunggu_cek', 'lunas') NOT NULL DEFAULT 'belum_bayar',
    waktu_lunas TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    CONSTRAINT fk_tagihan_kamar FOREIGN KEY (kamar_id) REFERENCES kamar(id),
    CONSTRAINT fk_tagihan_penghuni FOREIGN KEY (penghuni_id) REFERENCES penghuni(id),
    CONSTRAINT uq_tagihan_periode UNIQUE (kamar_id, penghuni_id, periode_bulan),
    CONSTRAINT chk_tagihan_periode CHECK (
        periode_bulan REGEXP '^[0-9]{4}-(0[1-9]|1[0-2])$'
    ),
    INDEX idx_tagihan_penghuni_periode (penghuni_id, periode_bulan),
    INDEX idx_tagihan_dashboard (kamar_id, periode_bulan, status)
);

CREATE TABLE pembayaran_bukti (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    tagihan_id BIGINT UNSIGNED NOT NULL,
    nominal_transfer BIGINT UNSIGNED NOT NULL,
    catatan TEXT NULL,
    url_bukti VARCHAR(255) NOT NULL,
    status_cek ENUM('menunggu', 'diterima', 'ditolak') NOT NULL DEFAULT 'menunggu',
    alasan_tolak TEXT NULL,
    waktu_unggah TIMESTAMP NOT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    CONSTRAINT fk_bukti_tagihan FOREIGN KEY (tagihan_id) REFERENCES tagihan(id),
    INDEX idx_bukti_tagihan_status (tagihan_id, status_cek)
);
