import { create } from 'zustand';
import type { Kos, RekapKosState, Room } from '../../domain/entities/RekapKos';
import { rekapKosRepository } from '../../di/RekapKosContainer';
import { rekapKosApiService } from '../../data/services/RekapKosApiService';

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
  reload: () => void;
}

export const useRekapKosStore = create<RekapKosStateStore>((set) => ({
  state: rekapKosRepository.getState(),
  approve: (roomId) => {
    void rekapKosApiService.approveProof(roomId, 'proof-default');
    set({ state: rekapKosRepository.approve(roomId) });
  },
  reject: (roomId, reason) => {
    void rekapKosApiService.rejectProof(roomId, 'proof-default', reason);
    set({ state: rekapKosRepository.reject(roomId, reason) });
  },
  submitProof: (roomId, proof) => {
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
    const kosId = rekapKosRepository.getState().kos.id ?? '';
    void rekapKosApiService.generateBills(kosId);
    set({ state: rekapKosRepository.generateBills() });
  },
  checkout: (roomId) => {
    const kosId = rekapKosRepository.getState().kos.id ?? '';
    void rekapKosApiService.checkout(kosId, roomId);
    set({ state: rekapKosRepository.checkout(roomId) });
  },
  updateKos: (kos) => {
    void rekapKosApiService.updateKos(kos.id ?? '', kos);
    set({ state: rekapKosRepository.updateKos(kos) });
  },
  addRoom: (room) => {
    const kosId = rekapKosRepository.getState().kos.id ?? '';
    void rekapKosApiService.addRoom(kosId, {
      nama_kamar: room.nama_kamar,
      tarif_bulanan: room.tarif,
      tanggal_jatuh_tempo: Number(room.jatuh_tempo.match(/\d+/)?.[0] ?? 5),
    });
    set({ state: rekapKosRepository.addRoom(room) });
  },
  updateRoom: (roomId, room) => {
    const kosId = rekapKosRepository.getState().kos.id ?? '';
    void rekapKosApiService.updateRoom(kosId, roomId, room);
    set({ state: rekapKosRepository.updateRoom(roomId, () => room) });
  },
  selectKos: (kosId) => set({
    state: rekapKosRepository.selectKos(kosId),
  }),
  reload: () => set({
    state: rekapKosRepository.getState(),
  }),
}));
