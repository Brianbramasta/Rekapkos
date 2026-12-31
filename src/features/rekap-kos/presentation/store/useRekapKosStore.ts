import { create } from 'zustand';
import type { Kos, RekapKosState, Room } from '../../domain/entities/RekapKos';
import { rekapKosRepository } from '../../di/RekapKosContainer';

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
  approve: (roomId) => set({ state: rekapKosRepository.approve(roomId) }),
  reject: (roomId, reason) => set({ state: rekapKosRepository.reject(roomId, reason) }),
  submitProof: (roomId, proof) => set({ state: rekapKosRepository.submitProof(roomId, proof) }),
  generateBills: () => set({ state: rekapKosRepository.generateBills() }),
  checkout: (roomId) => set({ state: rekapKosRepository.checkout(roomId) }),
  updateKos: (kos) => set({
    state: rekapKosRepository.updateKos(kos),
  }),
  addRoom: (room) => set({
    state: rekapKosRepository.addRoom(room),
  }),
  updateRoom: (roomId, room) => set({
    state: rekapKosRepository.updateRoom(roomId, () => room),
  }),
  selectKos: (kosId) => set({
    state: rekapKosRepository.selectKos(kosId),
  }),
  reload: () => set({
    state: rekapKosRepository.getState(),
  }),
}));
