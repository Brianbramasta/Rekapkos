export type SubscriptionStatus = 'uji_coba' | 'aktif' | 'nonaktif';

export interface OwnerAccount {
  id: string;
  nama: string;
  email: string;
  nomor_wa: string;
  terakhir_login_at: string;
}

export interface KosLocation {
  id: string;
  nama: string;
  slug: string;
  status_langganan: SubscriptionStatus;
  berlaku_sampai: string;
  updated_at: string;
  pemilik: OwnerAccount;
  jumlah_kamar_aktif: number;
  jumlah_tagihan_bulan_ini: number;
}
