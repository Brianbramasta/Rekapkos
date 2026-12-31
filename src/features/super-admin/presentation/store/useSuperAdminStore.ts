import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { KosLocation, OwnerAccount } from '../../domain/entities/SuperAdmin';
import { superAdminApiService } from '../../data/services/SuperAdminApiService';
import { env } from '@/config/env';

interface SuperAdminState {
  locations: KosLocation[];
  owners: OwnerAccount[];
  addOwner: (owner: OwnerAccount) => void;
  updateOwner: (ownerId: string, owner: OwnerAccount) => void;
  addLocation: (location: KosLocation) => void;
  updateLocation: (locationId: string, updater: (location: KosLocation) => KosLocation) => void;
  setLocations: (locations: KosLocation[]) => void;
  setOwners: (owners: OwnerAccount[]) => void;
}

const initialOwners: OwnerAccount[] = [
  { id: 'u1', nama: 'Bambang Wijaya', email: 'bambang@example.com', nomor_wa: '6281234567890', terakhir_login_at: 'Hari ini, 09:12' },
  { id: 'u2', nama: 'Siti Nurhaliza', email: 'siti@example.com', nomor_wa: '6281299988877', terakhir_login_at: 'Kemarin, 18:30' },
];

const initialLocations: KosLocation[] = [
  { id: 'k1', nama: 'Kos Melati Malang', slug: 'kos-melati-malang', status_langganan: 'aktif', berlaku_sampai: '2027-01-31', updated_at: '2026-12-31', pemilik: initialOwners[0], jumlah_kamar_aktif: 12, jumlah_tagihan_bulan_ini: 9 },
  { id: 'k2', nama: 'Kos Sakura Surabaya', slug: 'kos-sakura-surabaya', status_langganan: 'uji_coba', berlaku_sampai: '2027-01-08', updated_at: '2026-12-30', pemilik: initialOwners[1], jumlah_kamar_aktif: 8, jumlah_tagihan_bulan_ini: 5 },
  { id: 'k3', nama: 'Kos Mawar Batu', slug: 'kos-mawar-batu', status_langganan: 'nonaktif', berlaku_sampai: '2026-12-20', updated_at: '2026-12-20', pemilik: initialOwners[0], jumlah_kamar_aktif: 0, jumlah_tagihan_bulan_ini: 0 },
];

export const useSuperAdminStore = create<SuperAdminState>()(
  persist(
    (set) => ({
      locations: env.mockup ? initialLocations : [],
      owners: env.mockup ? initialOwners : [],
      addOwner: (owner) => {
        if (!env.mockup) {
          set((state) => ({ owners: [owner, ...state.owners] }));
          return;
        }
        void superAdminApiService.createOwner({
          nama: owner.nama,
          email: owner.email,
          nomor_wa: owner.nomor_wa,
        });
        set((state) => ({ owners: [owner, ...state.owners] }));
      },
      updateOwner: (ownerId, owner) => {
        void superAdminApiService.updateOwner(ownerId, owner);
        set((state) => ({
          owners: state.owners.map((item) => item.id === ownerId ? owner : item),
          locations: state.locations.map((location) =>
            location.pemilik.id === ownerId ? { ...location, pemilik: owner } : location,
          ),
        }));
      },
      addLocation: (location) => {
        if (!env.mockup) return;
        void superAdminApiService.createLocation({
          user_id: location.pemilik.id,
          nama: location.nama,
          nama_bank: '',
          nomor_rekening: '',
          atas_nama_rekening: location.pemilik.nama,
          tanggal_jatuh_tempo_default: 5,
        });
        set((state) => ({ locations: [location, ...state.locations] }));
      },
      updateLocation: (locationId, updater) => {
        set((state) => {
          const nextLocations = state.locations.map((location) =>
            location.id === locationId ? updater(location) : location,
          );
          const updated = nextLocations.find((location) => location.id === locationId);
          if (updated) {
            if (updated.status_langganan === 'aktif' || updated.status_langganan === 'nonaktif') {
              void superAdminApiService.updateSubscriptionStatus(locationId, updated.status_langganan);
            }
          }
          return { locations: nextLocations };
        });
      },
      setLocations: (locations) => set({ locations }),
      setOwners: (owners) => set({ owners }),
    }),
    {
      name: 'rekapkos_superadmin_demo',
      merge: (persisted, current) => env.mockup
        ? { ...current, ...(persisted as Partial<SuperAdminState>) }
        : current,
    },
  ),
);
