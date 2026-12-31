import { create } from 'zustand';
import type { RekapKosState } from '../../domain/entities/RekapKos';
import { rekapKosRepository } from '../../di/RekapKosContainer';

interface RekapKosStateStore {
  state: RekapKosState;
  approve: (roomId: string) => void;
  reject: (roomId: string, reason: string) => void;
  submitProof: (roomId: string, proof: { nominal: number; catatan: string; url: string }) => void;
  generateBills: () => void;
  checkout: (roomId: string) => void;
}

export const useRekapKosStore = create<RekapKosStateStore>((set) => ({
  state: rekapKosRepository.getState(),
  approve: (roomId) => set({ state: rekapKosRepository.approve(roomId) }),
  reject: (roomId, reason) => set({ state: rekapKosRepository.reject(roomId, reason) }),
  submitProof: (roomId, proof) => set({ state: rekapKosRepository.submitProof(roomId, proof) }),
  generateBills: () => set({ state: rekapKosRepository.generateBills() }),
  checkout: (roomId) => set({ state: rekapKosRepository.checkout(roomId) }),
}));
