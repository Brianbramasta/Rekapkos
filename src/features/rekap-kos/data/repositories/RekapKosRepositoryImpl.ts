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
    id: 'kos-1',
    nama: 'Kos Melati Malang',
    nama_pemilik: 'H. Bambang Wijaya',
    nomor_wa: '6281234567890',
    nama_bank: 'BCA',
    nomor_rekening: '1234567890',
    atas_nama_rekening: 'Bambang Wijaya',
    periode: 'Desember 2026',
    tanggal_jatuh_tempo_default: 5,
  },
  kos_options: [
    {
      id: 'kos-1',
      nama: 'Kos Melati Malang',
      nama_pemilik: 'H. Bambang Wijaya',
      nomor_wa: '6281234567890',
      nama_bank: 'BCA',
      nomor_rekening: '1234567890',
      atas_nama_rekening: 'Bambang Wijaya',
      periode: 'Desember 2026',
      tanggal_jatuh_tempo_default: 5,
    },
    {
      id: 'kos-2',
      nama: 'Kos Sakura Surabaya',
      nama_pemilik: 'H. Bambang Wijaya',
      nomor_wa: '6281234567890',
      nama_bank: 'Mandiri',
      nomor_rekening: '9876543210',
      atas_nama_rekening: 'Bambang Wijaya',
      periode: 'Desember 2026',
      tanggal_jatuh_tempo_default: 10,
    },
  ],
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
    const state = saved
      ? RekapKosMapper.toEntity(JSON.parse(saved) as RekapKosState)
      : RekapKosMapper.toEntity(defaultState);

    const adminSaved = localStorage.getItem('rekapkos_superadmin_demo');
    if (adminSaved) {
      try {
        const parsed = JSON.parse(adminSaved) as {
          state?: {
            locations?: Array<{
              id: string;
              nama: string;
              slug: string;
              status_langganan: 'uji_coba' | 'aktif' | 'nonaktif';
              pemilik: { nama: string; nomor_wa: string };
            }>;
          };
        };
        const locations = parsed.state?.locations;
        if (locations?.length) {
          state.kos_options = locations.map((location) => ({
            id: location.id,
            nama: location.nama,
            nama_pemilik: location.pemilik.nama,
            nomor_wa: location.pemilik.nomor_wa,
            nama_bank: 'BCA',
            nomor_rekening: '1234567890',
            atas_nama_rekening: location.pemilik.nama,
            periode: 'Desember 2026',
            tanggal_jatuh_tempo_default: 5,
            status_langganan: location.status_langganan,
          }));
          const activeKos = state.kos_options.find((kos) => kos.id === state.kos.id);
          if (activeKos) state.kos = activeKos;
          else state.kos = state.kos_options[0];
        }
      } catch {
        // Pertahankan state owner lokal jika data demo admin rusak.
      }
    }
    return state;
  }

  saveState(state: RekapKosState): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  updateKos(kos: Kos): RekapKosState {
    const state = this.getState();
    state.kos = { ...kos };
    const adminSaved = localStorage.getItem('rekapkos_superadmin_demo');
    if (adminSaved) {
      try {
        const parsed = JSON.parse(adminSaved) as {
          state?: {
            locations?: Array<{ id: string; nama: string; pemilik: { nama: string } }>;
          };
        };
        if (parsed.state?.locations && kos.id) {
          parsed.state.locations = parsed.state.locations.map((location) =>
            location.id === kos.id
              ? {
                  ...location,
                  nama: kos.nama,
                  pemilik: { ...location.pemilik, nama: kos.nama_pemilik },
                }
              : location,
          );
          localStorage.setItem('rekapkos_superadmin_demo', JSON.stringify(parsed));
        }
      } catch {
        // Abaikan sinkronisasi demo jika data admin tidak valid.
      }
    }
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

  selectKos(kosId: string): RekapKosState {
    const state = this.getState();
    const kos = state.kos_options?.find((item) => item.id === kosId);
    if (!kos) return state;
    state.kos = kos;
    if (kosId === 'kos-2') {
      state.rooms = [
        { id: 's1', nama_kamar: 'Kamar S1', tarif: 950000, jatuh_tempo: '10 Des', link_kode: 'sakura1x2y3z', penghuni: { nama: 'Lina Sari', wa: '6281222233344', aktif: true }, status: 'lunas', alasan_tolak: '', bukti: null },
        { id: 's2', nama_kamar: 'Kamar S2', tarif: 950000, jatuh_tempo: '10 Des', link_kode: 'sakura4x5y6z', penghuni: { nama: 'Andika Putra', wa: '6281255566677', aktif: true }, status: 'belum_bayar', alasan_tolak: '', bukti: null },
        { id: 's3', nama_kamar: 'Kamar S3', tarif: 1000000, jatuh_tempo: '15 Des', link_kode: 'sakura7x8y9z', penghuni: null, status: 'kosong', alasan_tolak: '', bukti: null },
      ];
    } else {
      state.rooms = RekapKosMapper.toEntity(defaultState).rooms;
    }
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
