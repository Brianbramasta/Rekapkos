import { create } from 'zustand';
import type { Kos, RekapKosState, Room } from '../../domain/entities/RekapKos';
import { rekapKosRepository } from '../../di/RekapKosContainer';
import { rekapKosApiService } from '../../data/services/RekapKosApiService';
import { env } from '@/config/env';

const emptyState: RekapKosState = {
  kos: {
    id: '',
    nama: '',
    nama_pemilik: '',
    nomor_wa: '',
    nama_bank: '',
    nomor_rekening: '',
    atas_nama_rekening: '',
    periode: '',
    tanggal_jatuh_tempo_default: 5,
  },
  kos_options: [],
  rooms: [],
};

interface RekapKosStateStore {
  state: RekapKosState;
  approve: (roomId: string) => void;
  reject: (roomId: string, reason: string) => void;
  submitProof: (roomId: string, proof: { nominal: number; catatan: string; url: string }) => void;
  generateBills: () => void;
  checkout: (roomId: string) => void;
  updateKos: (kos: Kos) => void;
  addRoom: (room: Room) => void;
  updateRoom: (roomId: string, room: Room) => void;
  selectKos: (kosId: string) => void;
  reload: () => Promise<void>;
}

export const useRekapKosStore = create<RekapKosStateStore>((set) => ({
  state: env.mockup ? rekapKosRepository.getState() : emptyState,
  approve: (roomId) => {
    if (!env.mockup) {
      void rekapKosApiService.approveProof(roomId, 'proof-default').finally(async () => {
        await useRekapKosStore.getState().reload();
      });
      return;
    }
    void rekapKosApiService.approveProof(roomId, 'proof-default');
    set({ state: rekapKosRepository.approve(roomId) });
  },
  reject: (roomId, reason) => {
    if (!env.mockup) {
      void rekapKosApiService.rejectProof(roomId, 'proof-default', reason).finally(async () => {
        await useRekapKosStore.getState().reload();
      });
      return;
    }
    void rekapKosApiService.rejectProof(roomId, 'proof-default', reason);
    set({ state: rekapKosRepository.reject(roomId, reason) });
  },
  submitProof: (roomId, proof) => {
    if (!env.mockup) {
      const state = useRekapKosStore.getState().state;
      const room = state.rooms.find((item) => item.id === roomId);
      if (room) {
        const form = new FormData();
        form.append('nominal_transfer', String(proof.nominal));
        form.append('catatan', proof.catatan);
        void rekapKosApiService.submitProof(room.link_kode, form).finally(async () => {
          await useRekapKosStore.getState().reload();
        });
      }
      return;
    }
    const state = rekapKosRepository.getState();
    const room = state.rooms.find((item) => item.id === roomId);
    if (room) {
      const form = new FormData();
      form.append('nominal_transfer', String(proof.nominal));
      form.append('catatan', proof.catatan);
      void rekapKosApiService.submitProof(room.link_kode, form);
    }
    set({ state: rekapKosRepository.submitProof(roomId, proof) });
  },
  generateBills: () => {
    if (!env.mockup) {
      const kosId = useRekapKosStore.getState().state.kos.id ?? '';
      void rekapKosApiService.generateBills(kosId).finally(async () => {
        await useRekapKosStore.getState().reload();
      });
      return;
    }
    const kosId = rekapKosRepository.getState().kos.id ?? '';
    void rekapKosApiService.generateBills(kosId);
    set({ state: rekapKosRepository.generateBills() });
  },
  checkout: (roomId) => {
    if (!env.mockup) {
      const kosId = useRekapKosStore.getState().state.kos.id ?? '';
      void rekapKosApiService.checkout(kosId, roomId).finally(async () => {
        await useRekapKosStore.getState().reload();
      });
      return;
    }
    const kosId = rekapKosRepository.getState().kos.id ?? '';
    void rekapKosApiService.checkout(kosId, roomId);
    set({ state: rekapKosRepository.checkout(roomId) });
  },
  updateKos: (kos) => {
    if (!env.mockup) {
      void rekapKosApiService.updateKos(kos.id ?? '', kos).finally(async () => {
        await useRekapKosStore.getState().reload();
      });
      return;
    }
    void rekapKosApiService.updateKos(kos.id ?? '', kos);
    set({ state: rekapKosRepository.updateKos(kos) });
  },
  addRoom: (room) => {
    if (!env.mockup) {
      const kosId = useRekapKosStore.getState().state.kos.id ?? '';
      void rekapKosApiService.addRoom(kosId, {
        nama_kamar: room.nama_kamar,
        tarif_bulanan: room.tarif,
        tanggal_jatuh_tempo: Number(room.jatuh_tempo.match(/\d+/)?.[0] ?? 5),
      }).finally(async () => {
        await useRekapKosStore.getState().reload();
      });
      return;
    }
    const kosId = rekapKosRepository.getState().kos.id ?? '';
    void rekapKosApiService.addRoom(kosId, {
      nama_kamar: room.nama_kamar,
      tarif_bulanan: room.tarif,
      tanggal_jatuh_tempo: Number(room.jatuh_tempo.match(/\d+/)?.[0] ?? 5),
    });
    set({ state: rekapKosRepository.addRoom(room) });
  },
  updateRoom: (roomId, room) => {
    if (!env.mockup) {
      const kosId = useRekapKosStore.getState().state.kos.id ?? '';
      void rekapKosApiService.updateRoom(kosId, roomId, room).finally(async () => {
        await useRekapKosStore.getState().reload();
      });
      return;
    }
    const kosId = rekapKosRepository.getState().kos.id ?? '';
    void rekapKosApiService.updateRoom(kosId, roomId, room);
    set({ state: rekapKosRepository.updateRoom(roomId, () => room) });
  },
  selectKos: (kosId) => {
    if (!env.mockup) {
      void (async () => {
        const dashboard = await rekapKosApiService.getDashboard(kosId) as {
          periode_bulan?: string;
          kamar?: Array<{
            id: string;
            nama_kamar: string;
            tarif_bulanan: number;
            tanggal_jatuh_tempo: number;
            token_kamar: string;
            status: Room['status'];
            penghuni?: {
              nama: string;
              nomor_wa: string;
              status_aktif: 'aktif' | 'keluar';
              tanggal_masuk?: string;
            };
          }>;
        };
        set((current) => ({
          state: {
            ...current.state,
            kos: current.state.kos_options?.find((kos) => kos.id === kosId) ?? current.state.kos,
            rooms: (dashboard.kamar ?? []).map((room) => ({
              id: room.id,
              nama_kamar: room.nama_kamar,
              tarif: room.tarif_bulanan,
              jatuh_tempo: `${room.tanggal_jatuh_tempo} Des`,
              link_kode: room.token_kamar,
              penghuni: room.penghuni ? {
                nama: room.penghuni.nama,
                wa: room.penghuni.nomor_wa,
                aktif: room.penghuni.status_aktif === 'aktif',
                tanggal_masuk: room.penghuni.tanggal_masuk,
              } : null,
              status: room.status,
              alasan_tolak: '',
              bukti: null,
            })),
          },
        }));
      })();
      return;
    }
    set({ state: rekapKosRepository.selectKos(kosId) });
  },
  reload: async () => {
    if (!env.mockup) {
      const kosList = await rekapKosApiService.getKos();
      const kos = kosList[0];
      if (!kos) {
        set({ state: emptyState });
        return;
      }
      const dashboard = await rekapKosApiService.getDashboard(kos.id ?? '') as {
        periode_bulan?: string;
        kamar?: Array<{
          id: string;
          nama_kamar: string;
          tarif_bulanan: number;
          tanggal_jatuh_tempo: number;
          token_kamar: string;
          status: Room['status'];
          penghuni?: {
            nama: string;
            nomor_wa: string;
            status_aktif: 'aktif' | 'keluar';
            tanggal_masuk?: string;
          };
        }>;
      };
      set({
        state: {
          kos: {
            ...kos,
            periode: dashboard.periode_bulan ?? kos.periode,
          },
          kos_options: kosList,
          rooms: (dashboard.kamar ?? []).map((room) => ({
            id: room.id,
            nama_kamar: room.nama_kamar,
            tarif: room.tarif_bulanan,
            jatuh_tempo: `${room.tanggal_jatuh_tempo} Des`,
            link_kode: room.token_kamar,
            penghuni: room.penghuni ? {
              nama: room.penghuni.nama,
              wa: room.penghuni.nomor_wa,
              aktif: room.penghuni.status_aktif === 'aktif',
              tanggal_masuk: room.penghuni.tanggal_masuk,
            } : null,
            status: room.status,
            alasan_tolak: '',
            bukti: null,
          })),
        },
      });
      return;
    }
    set({ state: rekapKosRepository.getState() });
  },
}));
