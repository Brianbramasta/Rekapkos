import apiService from '@/services/api';
import { env } from '@/config/env';
import type { KosLocation, OwnerAccount } from '../../domain/entities/SuperAdmin';

const mockDelay = async () => {
  await new Promise((resolve) => window.setTimeout(resolve, 300));
};

export class SuperAdminApiService {
  isMockup = () => env.mockup;

  async getKos(params?: { status_langganan?: string; search?: string }) {
    if (this.isMockup()) {
      await mockDelay();
      const saved = localStorage.getItem('rekapkos_superadmin_demo');
      if (!saved) return null;
      const parsed = JSON.parse(saved) as { state?: { locations?: KosLocation[] } };
      return parsed.state?.locations ?? [];
    }
    const query = new URLSearchParams();
    if (params?.status_langganan) query.set('status_langganan', params.status_langganan);
    if (params?.search) query.set('search', params.search);
    const suffix = query.size ? `?${query.toString()}` : '';
    const response = await apiService.get<{ kos: KosLocation[] }>(`/admin/kos${suffix}`);
    const payload = response as unknown as KosLocation[] | { data?: KosLocation[]; kos?: KosLocation[] };
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload.kos)) return payload.kos;
    return payload.data ?? [];
  }

  async getOwners(search?: string) {
    if (this.isMockup()) {
      await mockDelay();
      const saved = localStorage.getItem('rekapkos_superadmin_demo');
      if (!saved) return [];
      const parsed = JSON.parse(saved) as { state?: { owners?: OwnerAccount[] } };
      const owners = parsed.state?.owners ?? [];
      if (!search) return owners;
      return owners.filter((owner) =>
        `${owner.nama} ${owner.nomor_wa}`.toLowerCase().includes(search.toLowerCase()),
      );
    }
    const suffix = search ? `?search=${encodeURIComponent(search)}` : '';
    const response = await apiService.get<OwnerAccount[]>(`/admin/pemilik${suffix}`);
    const payload = response as unknown as OwnerAccount[] | { data?: OwnerAccount[] };
    const owners = Array.isArray(payload) ? payload : payload.data ?? [];
    if (!search) return owners;
    return owners.filter((owner) =>
      `${owner.nama} ${owner.nomor_wa}`.toLowerCase().includes(search.toLowerCase()),
    );
  }

  async createOwner(payload: {
    nama: string;
    email: string;
    nomor_wa: string;
    password?: string;
  }) {
    if (this.isMockup()) {
      await mockDelay();
      return null;
    }
    const response = await apiService.post<{ pemilik: OwnerAccount; password_sementara: string }>('/admin/pemilik', payload);
    const payloadResponse = response as unknown as
      | { pemilik: OwnerAccount; password_sementara: string }
      | { data?: { pemilik: OwnerAccount; password_sementara: string } };
    return 'pemilik' in payloadResponse ? payloadResponse : payloadResponse.data ?? null;
  }

  async updateOwner(ownerId: string, payload: Partial<OwnerAccount>) {
    if (this.isMockup()) {
      await mockDelay();
      return null;
    }
    const response = await apiService.patch<OwnerAccount>(`/admin/pemilik/${ownerId}`, payload);
    const payloadResponse = response as unknown as OwnerAccount | { data?: OwnerAccount };
    return 'id' in payloadResponse ? payloadResponse : payloadResponse.data ?? null;
  }

  async resetOwnerPassword(ownerId: string) {
    if (this.isMockup()) {
      await mockDelay();
      return null;
    }
    const response = await apiService.post<{ password_sementara: string }>(`/admin/pemilik/${ownerId}/reset-password`);
    const payloadResponse = response as unknown as { password_sementara: string } | { data?: { password_sementara: string } };
    return 'password_sementara' in payloadResponse ? payloadResponse : payloadResponse.data ?? null;
  }

  async createLocation(payload: {
    user_id: string;
    nama: string;
    nama_bank?: string;
    nomor_rekening?: string;
    atas_nama_rekening?: string;
    tanggal_jatuh_tempo_default: number;
  }) {
    if (this.isMockup()) {
      await mockDelay();
      return null;
    }
    const response = await apiService.post<KosLocation>('/admin/kos', payload);
    const payloadResponse = response as unknown as KosLocation | { data?: KosLocation };
    return 'id' in payloadResponse ? payloadResponse : payloadResponse.data ?? null;
  }

  async extendSubscription(kosId: string, payload: {
    durasi?: '1_bulan' | '6_bulan' | '1_tahun';
    berlaku_sampai?: string;
  }) {
    if (this.isMockup()) {
      await mockDelay();
      return null;
    }
    const response = await apiService.patch<KosLocation>(`/admin/kos/${kosId}/perpanjang`, payload);
    const payloadResponse = response as unknown as KosLocation | { data?: KosLocation };
    return 'id' in payloadResponse ? payloadResponse : payloadResponse.data ?? null;
  }

  async updateSubscriptionStatus(kosId: string, status_langganan: 'aktif' | 'nonaktif') {
    if (this.isMockup()) {
      await mockDelay();
      return null;
    }
    const response = await apiService.patch<KosLocation>(`/admin/kos/${kosId}/status`, { status_langganan });
    const payloadResponse = response as unknown as KosLocation | { data?: KosLocation };
    return 'id' in payloadResponse ? payloadResponse : payloadResponse.data ?? null;
  }
}

export const superAdminApiService = new SuperAdminApiService();
