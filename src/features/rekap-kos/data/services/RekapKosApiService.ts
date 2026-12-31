import apiService from '@/services/api';
import { env } from '@/config/env';
import type { Kos, RekapKosState, Room } from '../../domain/entities/RekapKos';

const mockDelay = async () => {
  await new Promise((resolve) => window.setTimeout(resolve, 300));
};

export class RekapKosApiService {
  isMockup = () => env.mockup;

  async getKos(): Promise<Kos[]> {
    if (this.isMockup()) {
      await mockDelay();
      const state = JSON.parse(localStorage.getItem('rekapkos_v1_state') || 'null') as RekapKosState | null;
      return state?.kos_options?.length ? state.kos_options : state?.kos ? [state.kos] : [];
    }
    const response = await apiService.get<Kos[]>('/owner/kos');
    const payload = response as unknown as Kos[] | { data?: Kos[] };
    return Array.isArray(payload) ? payload : payload.data ?? [];
  }

  async getDashboard(kosId: string, periodeBulan?: string) {
    if (this.isMockup()) {
      await mockDelay();
      const state = JSON.parse(localStorage.getItem('rekapkos_v1_state') || 'null') as RekapKosState | null;
      return {
        periode_bulan: periodeBulan,
        kos: state?.kos,
        kamar: state?.rooms ?? [],
      };
    }
    const query = periodeBulan ? `?periode_bulan=${encodeURIComponent(periodeBulan)}` : '';
    const response = await apiService.get(`/owner/kos/${kosId}/dashboard${query}`);
    const payload = response as unknown as
      | {
          periode_bulan?: string;
          ringkasan?: Record<string, number>;
          kamar?: unknown[];
        }
      | { data?: { periode_bulan?: string; ringkasan?: Record<string, number>; kamar?: unknown[] } };
    if ('data' in payload && payload.data) return payload.data;
    return payload;
  }

  async updateKos(kosId: string, payload: Partial<Kos>): Promise<Kos> {
    if (this.isMockup()) return { ...(payload as Kos) };
    const response = await apiService.patch<Kos>(`/owner/kos/${kosId}`, payload);
    return response.data;
  }

  async addRoom(kosId: string, payload: {
    nama_kamar: string;
    tarif_bulanan: number;
    tanggal_jatuh_tempo: number;
  }): Promise<Room> {
    if (this.isMockup()) return payload as unknown as Room;
    const response = await apiService.post<Room>(`/owner/kos/${kosId}/rooms`, payload);
    return response.data;
  }

  async updateRoom(kosId: string, roomId: string, payload: Partial<Room>): Promise<Room> {
    if (this.isMockup()) return payload as Room;
    const response = await apiService.patch<Room>(`/owner/kos/${kosId}/rooms/${roomId}`, payload);
    return response.data;
  }

  async fillTenant(kosId: string, roomId: string, payload: {
    nama: string;
    nomor_wa: string;
    tanggal_masuk?: string;
    tanggal_jatuh_tempo?: number;
    buat_tagihan_bulan_ini?: boolean;
  }) {
    if (this.isMockup()) await mockDelay();
    else await apiService.post(`/owner/kos/${kosId}/rooms/${roomId}/tenant`, payload);
  }

  async updateTenant(kosId: string, roomId: string, payload: {
    nama: string;
    nomor_wa: string;
    tanggal_masuk?: string;
    tanggal_jatuh_tempo?: number;
  }) {
    if (this.isMockup()) await mockDelay();
    else await apiService.patch(`/owner/kos/${kosId}/rooms/${roomId}/tenant`, payload);
  }

  async checkout(kosId: string, roomId: string): Promise<Room | null> {
    if (this.isMockup()) {
      await mockDelay();
      return null;
    }
    const response = await apiService.post<Room>(`/owner/kos/${kosId}/rooms/${roomId}/checkout`);
    return response.data;
  }

  async generateBills(kosId: string, periodeBulan?: string) {
    if (this.isMockup()) await mockDelay();
    else await apiService.post(`/owner/kos/${kosId}/bills/generate`, periodeBulan ? { periode_bulan: periodeBulan } : undefined);
  }

  async approveProof(billId: string, proofId: string) {
    if (this.isMockup()) await mockDelay();
    else await apiService.post(`/owner/bills/${billId}/proofs/${proofId}/approve`);
  }

  async rejectProof(billId: string, proofId: string, alasanTolak: string) {
    if (this.isMockup()) await mockDelay();
    else await apiService.post(`/owner/bills/${billId}/proofs/${proofId}/reject`, { alasan_tolak: alasanTolak });
  }

  async submitProof(roomToken: string, payload: FormData) {
    if (this.isMockup()) await mockDelay();
    else await apiService.post(`/k/${roomToken}/proof`, payload);
  }

  async getTenantRoom(roomToken: string) {
    if (this.isMockup()) {
      await mockDelay();
      const state = JSON.parse(localStorage.getItem('rekapkos_v1_state') || 'null') as RekapKosState | null;
      const room = state?.rooms.find((item) => item.link_kode === roomToken);
      return room ? { kos: state?.kos, room } : null;
    }
    const response = await apiService.get(`/k/${roomToken}`);
    return response.data;
  }

  async getHistory(kosId: string, roomId: string, limit = 12) {
    if (this.isMockup()) {
      await mockDelay();
      return [];
    }
    const response = await apiService.get(`/owner/kos/${kosId}/rooms/${roomId}/history?limit=${limit}`);
    return response.data;
  }

  async exportCsv(kosId: string, periodeBulan: string) {
    if (this.isMockup()) return;
    window.open(`${env.apiUrl}${env.apiPrefix}/owner/kos/${kosId}/export.csv?periode_bulan=${encodeURIComponent(periodeBulan)}`, '_blank');
  }
}

export const rekapKosApiService = new RekapKosApiService();
