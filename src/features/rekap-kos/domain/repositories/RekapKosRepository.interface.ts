import type { Kos, RekapKosState, Room } from '../entities/RekapKos';

export interface IRekapKosRepository {
  getState(): RekapKosState;
  saveState(state: RekapKosState): void;
  approve(roomId: string): RekapKosState;
  reject(roomId: string, reason: string): RekapKosState;
  submitProof(roomId: string, proof: { nominal: number; catatan: string; url: string }): RekapKosState;
  generateBills(): RekapKosState;
  checkout(roomId: string): RekapKosState;
  updateRoom(roomId: string, updater: (room: Room) => Room): RekapKosState;
  updateKos(kos: Kos): RekapKosState;
  addRoom(room: Room): RekapKosState;
  selectKos(kosId: string): RekapKosState;
}
