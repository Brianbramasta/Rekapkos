import type { IRekapKosRepository } from '../../domain/repositories/RekapKosRepository.interface';
import type { Kos, RekapKosState, Room } from '../../domain/entities/RekapKos';
import { RekapKosMapper } from '../mappers/RekapKosMapper';

const STORAGE_KEY = 'rekapkos_v1_state';

const RECEIPT_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="420" height="520" viewBox="0 0 420 520">
  <rect width="420" height="520" fill="#F8FAFC"/>
  <rect x="30" y="30" width="360" height="460" rx="18" fill="#fff" stroke="#E2E8F0" stroke-width="2"/>
  <rect x="30" y="30" width="360" height="84" rx="18" fill="#0F172A"/>
  <text x="210" y="68" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="18" font-weight="bold">BUKTI TRANSFER BERHASIL</text>
  <text x="210" y="92" text-anchor="middle" fill="#94A3B8" font-family="sans-serif" font-size="12">m-Banking • 28 Des 2026 • 19:42 WIB</text>
  <text x="210" y="160" text-anchor="middle" fill="#64748B" font-family="sans-serif" font-size="13">Nominal Transfer</text>
  <text x="210" y="198" text-anchor="middle" fill="#059669" font-family="sans-serif" font-size="30" font-weight="bold">Rp 850.000</text>
  <rect x="60" y="400" width="300" height="52" rx="12" fill="#ECFDF5"/>
  <text x="210" y="431" text-anchor="middle" fill="#047857" font-family="sans-serif" font-size="13" font-weight="bold">Status: Transaksi Berhasil</text>
</svg>`)}`;

const defaultState: RekapKosState = {
  kos: {
    nama: 'Kos Melati Malang',
    nama_pemilik: 'H. Bambang Wijaya',
    nomor_wa: '6281234567890',
    nama_bank: 'BCA',
    nomor_rekening: '1234567890',
    atas_nama_rekening: 'Bambang Wijaya',
    periode: 'Desember 2026',
    tanggal_jatuh_tempo_default: 5,
  },
  rooms: [
    { id: 'r1', nama_kamar: 'Kamar A1', tarif: 850000, jatuh_tempo: '5 Des', link_kode: 'm7x9k2p4q8r1', penghuni: { nama: 'Dimas Pratama', wa: '6281200011122', aktif: true }, status: 'belum_bayar', alasan_tolak: '', bukti: null },
    { id: 'r2', nama_kamar: 'Kamar A2', tarif: 850000, jatuh_tempo: '5 Des', link_kode: 'b3n8v5c1x4z9', penghuni: { nama: 'Rina Kusuma', wa: '6281200033344', aktif: true }, status: 'menunggu_cek', alasan_tolak: '', bukti: { nominal: 850000, catatan: 'Sudah transfer ya Pak, atas nama Rina.', url: RECEIPT_SVG, waktu: 'Hari ini, 10:15' } },
    { id: 'r3', nama_kamar: 'Kamar A3', tarif: 900000, jatuh_tempo: '10 Des', link_kode: 'w2e4r6t8y0u1', penghuni: { nama: 'Fajar Hidayat', wa: '6281200055566', aktif: true }, status: 'lunas', alasan_tolak: '', bukti: { nominal: 900000, catatan: 'Lunas Desember.', url: RECEIPT_SVG, waktu: '26 Des, 14:20' } },
    { id: 'r4', nama_kamar: 'Kamar B1', tarif: 750000, jatuh_tempo: '5 Des', link_kode: 'k9j8h7g6f5d4', penghuni: null, status: 'kosong', alasan_tolak: '', bukti: null },
  ],
};

export class RekapKosRepositoryImpl implements IRekapKosRepository {
  getState(): RekapKosState {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return RekapKosMapper.toEntity(defaultState);
    return RekapKosMapper.toEntity(JSON.parse(saved) as RekapKosState);
  }

  saveState(state: RekapKosState): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  updateKos(kos: Kos): RekapKosState {
    const state = this.getState();
    state.kos = { ...kos };
    this.saveState(state);
    return state;
  }

  addRoom(room: Room): RekapKosState {
    const state = this.getState();
    state.rooms = [...state.rooms, room];
    this.saveState(state);
    return state;
  }

  updateRoom(roomId: string, updater: (room: Room) => Room): RekapKosState {
    const state = this.getState();
    state.rooms = state.rooms.map((room) => (room.id === roomId ? updater(room) : room));
    this.saveState(state);
    return state;
  }

  approve(roomId: string): RekapKosState {
    return this.updateRoom(roomId, (room) => ({ ...room, status: 'lunas', alasan_tolak: '' }));
  }

  reject(roomId: string, reason: string): RekapKosState {
    return this.updateRoom(roomId, (room) => ({ ...room, status: 'belum_bayar', alasan_tolak: reason }));
  }

  submitProof(roomId: string, proof: { nominal: number; catatan: string; url: string }): RekapKosState {
    return this.updateRoom(roomId, (room) => ({
      ...room,
      status: 'menunggu_cek',
      alasan_tolak: '',
      bukti: { ...proof, waktu: 'Baru saja' },
    }));
  }

  generateBills(): RekapKosState {
    const state = this.getState();
    state.rooms = state.rooms.map((room) =>
      room.penghuni?.aktif && room.status === 'lunas'
        ? { ...room, status: 'belum_bayar', bukti: null, alasan_tolak: '' }
        : room,
    );
    this.saveState(state);
    return state;
  }

  checkout(roomId: string): RekapKosState {
    const chars = 'abcdefghijkmnpqrstuvwxyz23456789';
    let token = '';
    for (let i = 0; i < 12; i += 1) token += chars[Math.floor(Math.random() * chars.length)];
    return this.updateRoom(roomId, (room) => ({
      ...room,
      penghuni: null,
      status: 'kosong',
      bukti: null,
      alasan_tolak: '',
      link_kode: token,
    }));
  }
}
