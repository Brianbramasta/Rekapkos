export type PaymentStatus = 'belum_bayar' | 'menunggu_cek' | 'lunas' | 'kosong';

export interface RoomProof {
  nominal: number;
  catatan: string;
  url: string;
  waktu: string;
}

export interface Tenant {
  nama: string;
  wa: string;
  aktif: boolean;
  tanggal_masuk?: string;
}

export interface Room {
  id: string;
  nama_kamar: string;
  tarif: number;
  jatuh_tempo: string;
  link_kode: string;
  penghuni: Tenant | null;
  status: PaymentStatus;
  alasan_tolak: string;
  bukti: RoomProof | null;
}

export interface Kos {
  id?: string;
  status_langganan?: 'uji_coba' | 'aktif' | 'nonaktif';
  nama: string;
  nama_pemilik: string;
  nomor_wa: string;
  nama_bank: string;
  nomor_rekening: string;
  atas_nama_rekening: string;
  periode: string;
  tanggal_jatuh_tempo_default: number;
}

export interface RekapKosState {
  kos: Kos;
  rooms: Room[];
  tagihan?: Tagihan[];
  kos_options?: Kos[];
}

export interface Tagihan {
  id: string;
  kamar_id: string;
  penghuni_id: string;
  periode_bulan: string;
  tanggal_jatuh_tempo: string;
  nominal_tagihan: number;
  status: Exclude<PaymentStatus, 'kosong'>;
  waktu_lunas: string | null;
}
