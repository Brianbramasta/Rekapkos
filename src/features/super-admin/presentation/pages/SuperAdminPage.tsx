import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/features/auth/presentation/stores/useAuthStore';
import { removeAuthTokens } from '@/services/api';
import type { KosLocation, OwnerAccount, SubscriptionStatus } from '../../domain/entities/SuperAdmin';
import { useSuperAdminStore } from '../store/useSuperAdminStore';
import { superAdminApiService } from '../../data/services/SuperAdminApiService';
import { env } from '@/config/env';

type Filter = 'semua' | SubscriptionStatus | 'hampir_habis';
type Modal = 'owner' | 'edit-owner' | 'location' | 'extend' | 'status' | 'reset' | 'access' | null;

const formatDate = (value?: string | null) => {
  if (!value) return '-';
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T00:00:00`
    : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

const getDaysUntil = (value?: string | null) => {
  if (!value) return Number.POSITIVE_INFINITY;
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T00:00:00`
    : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return Number.POSITIVE_INFINITY;
  return (date.getTime() - Date.now()) / 86400000;
};

const randomPassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  return `RK-${Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')}`;
};

export default function SuperAdminPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  const { locations, owners, addOwner, updateOwner, addLocation, updateLocation, setLocations, setOwners } = useSuperAdminStore();
  const [filter, setFilter] = useState<Filter>('semua');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<Modal>(null);
  const [selectedLocation, setSelectedLocation] = useState<KosLocation | null>(null);
  const [toast, setToast] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerWa, setOwnerWa] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [ownerSearch, setOwnerSearch] = useState('');
  const [selectedOwnerId, setSelectedOwnerId] = useState('');
  const [locationName, setLocationName] = useState('');
  const [locationBank, setLocationBank] = useState('');
  const [locationAccount, setLocationAccount] = useState('');
  const [locationAccountName, setLocationAccountName] = useState('');
  const [dueDay, setDueDay] = useState(5);
  const [manualExpiry, setManualExpiry] = useState('');
  const [accessMessage, setAccessMessage] = useState('');
  const [editingOwner, setEditingOwner] = useState<OwnerAccount | null>(null);

  useEffect(() => {
    if (env.mockup) return;
    void Promise.all([
      superAdminApiService.getKos(),
      superAdminApiService.getOwners(),
    ]).then(([locationData, ownerData]) => {
      if (Array.isArray(locationData)) setLocations(locationData);
      if (Array.isArray(ownerData)) setOwners(ownerData);
    });
  }, [setLocations, setOwners]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2400);
  };

  const counts = useMemo(() => {
    const soon = locations.filter((location) => {
      if (location.status_langganan === 'nonaktif') return true;
      const daysLeft = getDaysUntil(location.berlaku_sampai);
      return daysLeft < 7;
    }).length;
    return {
      uji_coba: locations.filter((location) => location.status_langganan === 'uji_coba').length,
      aktif: locations.filter((location) => location.status_langganan === 'aktif').length,
      hampir_habis: soon,
    };
  }, [locations]);

  const filteredLocations = locations.filter((location) => {
    const matchesSearch =
      location.nama.toLowerCase().includes(search.toLowerCase()) ||
      location.pemilik.nama.toLowerCase().includes(search.toLowerCase()) ||
      location.pemilik.email.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === 'semua') return true;
    if (filter === 'hampir_habis') {
      const daysLeft = getDaysUntil(location.berlaku_sampai);
      return location.status_langganan === 'nonaktif' || daysLeft < 7;
    }
    return location.status_langganan === filter;
  });

  const openOwnerModal = () => {
    setOwnerName('');
    setOwnerEmail('');
    setOwnerWa('');
    setOwnerPassword(randomPassword());
    setModal('owner');
  };

  const openLocationModal = () => {
    setOwnerSearch('');
    setSelectedOwnerId('');
    setLocationName('');
    setLocationBank('');
    setLocationAccount('');
    setLocationAccountName('');
    setDueDay(5);
    setModal('location');
  };

  const saveOwner = async () => {
    if (!ownerName.trim() || !ownerEmail.trim() || !ownerWa.trim()) return;
    if (!env.mockup) {
      const created = await superAdminApiService.createOwner({
        nama: ownerName.trim(),
        email: ownerEmail.trim(),
        nomor_wa: ownerWa.trim(),
        password: ownerPassword,
      });
      if (!created) return;
      addOwner(created.pemilik);
      setAccessMessage(`Akses Masuk RekapKos\n\nAlamat: ${window.location.origin}/signin\nEmail: ${created.pemilik.email}\nKata sandi sementara: ${created.password_sementara}\n\nSegera masuk dan perbarui kata sandi Anda.`);
      setModal('access');
      return;
    }
    const newOwner = {
      id: `u${Date.now()}`,
      nama: ownerName.trim(),
      email: ownerEmail.trim(),
      nomor_wa: ownerWa.trim(),
      terakhir_login_at: 'Belum pernah masuk',
    };
    addOwner(newOwner);
    setAccessMessage(`Akses Masuk RekapKos\n\nAlamat: ${window.location.origin}/signin\nEmail: ${newOwner.email}\nKata sandi sementara: ${ownerPassword}\n\nSegera masuk dan perbarui kata sandi Anda.`);
    setModal('access');
  };

  const openEditOwner = (owner: OwnerAccount) => {
    setEditingOwner(owner);
    setOwnerName(owner.nama);
    setOwnerEmail(owner.email);
    setOwnerWa(owner.nomor_wa);
    setModal('edit-owner');
  };

  const saveEditedOwner = () => {
    if (!editingOwner || !ownerName.trim() || !ownerEmail.trim() || !ownerWa.trim()) return;
    updateOwner(editingOwner.id, {
      ...editingOwner,
      nama: ownerName.trim(),
      email: ownerEmail.trim(),
      nomor_wa: ownerWa.trim(),
    });
    setModal(null);
    showToast('Data pemilik berhasil diperbarui.');
  };

  const saveLocation = async () => {
    const owner = owners.find((item) => item.id === selectedOwnerId);
    if (!owner || !locationName.trim()) return;
    if (!env.mockup) {
      await superAdminApiService.createLocation({
        user_id: owner.id,
        nama: locationName.trim(),
        nama_bank: locationBank,
        nomor_rekening: locationAccount,
        atas_nama_rekening: locationAccountName,
        tanggal_jatuh_tempo_default: dueDay,
      });
      const [locationsData, ownersData] = await Promise.all([
        superAdminApiService.getKos(),
        superAdminApiService.getOwners(),
      ]);
      if (Array.isArray(locationsData)) setLocations(locationsData);
      if (Array.isArray(ownersData)) setOwners(ownersData);
      setModal(null);
      showToast('Lokasi kos berhasil ditambahkan.');
      return;
    }
    const slug = `${locationName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Math.random().toString(36).slice(2, 5)}`;
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 30);
    addLocation({
      id: `k${Date.now()}`,
      nama: locationName.trim(),
      slug,
      status_langganan: 'uji_coba',
      berlaku_sampai: expiry.toISOString().slice(0, 10),
      updated_at: new Date().toISOString().slice(0, 10),
      pemilik: owner,
      jumlah_kamar_aktif: 0,
      jumlah_tagihan_bulan_ini: 0,
    });
    setModal(null);
    showToast('Lokasi kos berhasil ditambahkan.');
  };

  const extendSubscription = (days: number) => {
    if (!selectedLocation) return;
    const expiryValue = selectedLocation.berlaku_sampai;
    const normalizedExpiry = expiryValue && /^\d{4}-\d{2}-\d{2}$/.test(expiryValue)
      ? `${expiryValue}T00:00:00`
      : expiryValue;
    const lastExpiry = normalizedExpiry ? new Date(normalizedExpiry) : new Date();
    const base = Number.isNaN(lastExpiry.getTime()) || lastExpiry.getTime() <= Date.now()
      ? new Date()
      : lastExpiry;
    base.setDate(base.getDate() + days);
    const durasi = days === 30 ? '1_bulan' : days === 180 ? '6_bulan' : '1_tahun';
    void superAdminApiService.extendSubscription(selectedLocation.id, { durasi });
    updateLocation(selectedLocation.id, (location) => ({
      ...location,
      status_langganan: 'aktif',
      berlaku_sampai: base.toISOString().slice(0, 10),
      updated_at: new Date().toISOString().slice(0, 10),
    }));
    setModal(null);
    showToast('Langganan berhasil diperpanjang.');
  };

  const saveManualExpiry = () => {
    if (!selectedLocation || !manualExpiry) return;
    void superAdminApiService.extendSubscription(selectedLocation.id, { berlaku_sampai: manualExpiry });
    updateLocation(selectedLocation.id, (location) => ({
      ...location,
      status_langganan: 'aktif',
      berlaku_sampai: manualExpiry,
      updated_at: new Date().toISOString().slice(0, 10),
    }));
    setModal(null);
    showToast('Tanggal langganan berhasil diperbarui.');
  };

  const toggleStatus = () => {
    if (!selectedLocation) return;
    const nextStatus = selectedLocation.status_langganan === 'nonaktif' ? 'aktif' : 'nonaktif';
    updateLocation(selectedLocation.id, (location) => ({
      ...location,
      status_langganan: nextStatus,
      updated_at: new Date().toISOString().slice(0, 10),
    }));
    setModal(null);
    showToast(nextStatus === 'nonaktif' ? 'Kos dinonaktifkan.' : 'Kos diaktifkan kembali.');
  };

  const resetPassword = async () => {
    if (!selectedLocation) return;
    let password = randomPassword();
    if (!env.mockup) {
      const result = await superAdminApiService.resetOwnerPassword(selectedLocation.pemilik.id);
      if (result?.password_sementara) {
        password = result.password_sementara;
      }
    }
    setAccessMessage(`Reset Kata Sandi RekapKos\n\nAlamat: ${window.location.origin}/signin\nEmail: ${selectedLocation.pemilik.email}\nKata sandi sementara baru: ${password}\n\nSegera masuk dan perbarui kata sandi Anda.`);
    setModal('access');
  };

  const copyAccessMessage = async () => {
    await navigator.clipboard?.writeText(accessMessage);
    showToast('Pesan akses WhatsApp berhasil disalin.');
  };

  const logout = () => {
    removeAuthTokens();
    setUser(null);
    navigate('/signin');
  };

  const statusClass = (status: SubscriptionStatus) => {
    if (status === 'aktif') return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    if (status === 'uji_coba') return 'border-amber-200 bg-amber-50 text-amber-700';
    return 'border-slate-200 bg-slate-100 text-slate-600';
  };

  const statusLabel = (status: SubscriptionStatus) => {
    if (status === 'aktif') return 'Aktif';
    if (status === 'uji_coba') return 'Uji Coba';
    return 'Nonaktif';
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] pb-10 text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white">RK</div>
            <div><p className="text-sm font-bold">Admin RekapKos</p><p className="text-[10px] text-slate-400">Super Admin</p></div>
          </div>
          <button onClick={logout} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">Keluar</button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 pt-6 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div><h1 className="text-xl font-bold tracking-tight">Lokasi & Langganan Kos</h1><p className="mt-0.5 text-xs text-slate-500">Kelola akun pemilik dan masa aktif setiap lokasi.</p></div>
          <div className="flex flex-wrap gap-2">
            <button onClick={openOwnerModal} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-sm">+ Tambah Pemilik</button>
            <button onClick={openLocationModal} className="rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm">+ Tambah Lokasi Kos</button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {([
            ['uji_coba', 'Uji Coba', counts.uji_coba, 'bg-amber-500'],
            ['aktif', 'Aktif', counts.aktif, 'bg-emerald-500'],
            ['hampir_habis', 'Hampir Habis / Nonaktif', counts.hampir_habis, 'bg-rose-500'],
          ] as const).map(([key, label, count, dot]) => (
            <button key={key} onClick={() => setFilter(key)} className={`rounded-2xl border p-3 text-left shadow-sm transition sm:p-4 ${filter === key ? 'border-slate-400 bg-white' : 'border-slate-200/70 bg-white'}`}>
              <div className="mb-1.5 flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${dot}`} /><span className="text-[10px] font-medium text-slate-500 sm:text-xs">{label}</span></div>
              <span className="text-2xl font-bold sm:text-3xl">{count}</span>
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white p-3 shadow-sm">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama kos, pemilik, atau email..." className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-200" />
        </div>

        {filter !== 'semua' && (
          <button onClick={() => setFilter('semua')} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">Hapus Filter</button>
        )}

        <div className="hidden overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm md:block">
          <div className="grid grid-cols-[1.4fr_1fr_1fr_0.8fr_1fr] gap-3 border-b border-slate-100 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <span>Lokasi Kos</span><span>Pemilik</span><span>Status</span><span>Aktivitas</span><span></span>
          </div>
          {filteredLocations.map((location) => (
            <div key={location.id} className="grid grid-cols-[1.4fr_1fr_1fr_0.8fr_1fr] items-center gap-3 border-b border-slate-100 px-4 py-4 last:border-0">
              <div><p className="text-sm font-bold">{location.nama}</p><p className="mt-0.5 text-[11px] text-slate-400">/{location.slug}</p></div>
              <div><p className="text-xs font-semibold">{location.pemilik.nama}</p><p className="mt-0.5 text-[11px] text-slate-500">{location.pemilik.email}</p></div>
              <div><span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusClass(location.status_langganan)}`}>{statusLabel(location.status_langganan)}</span><p className="mt-1 text-[11px] text-slate-500">s.d. {formatDate(location.berlaku_sampai)}</p></div>
              <div><p className="text-xs font-semibold">{location.jumlah_kamar_aktif} kamar</p><p className="mt-0.5 text-[11px] text-slate-500">{location.jumlah_tagihan_bulan_ini} tagihan</p></div>
              <div className="flex justify-end gap-1.5">
                <button onClick={() => openEditOwner(location.pemilik)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold">Ubah Pemilik</button>
                <button onClick={() => { setSelectedLocation(location); setModal('extend'); }} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold">Perpanjang</button>
                <button onClick={() => { setSelectedLocation(location); setModal('reset'); }} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold">Reset</button>
                <button onClick={() => { setSelectedLocation(location); setModal(location.status_langganan === 'nonaktif' ? 'status' : 'status'); }} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold">{location.status_langganan === 'nonaktif' ? 'Aktifkan' : 'Nonaktifkan'}</button>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-3 md:hidden">
          {filteredLocations.map((location) => (
            <article key={location.id} className="space-y-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2"><div><h2 className="text-sm font-bold">{location.nama}</h2><p className="mt-0.5 text-[11px] text-slate-400">/{location.slug}</p></div><span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusClass(location.status_langganan)}`}>{statusLabel(location.status_langganan)}</span></div>
              <div className="grid grid-cols-2 gap-2 text-xs"><div className="rounded-xl bg-slate-50 p-3"><span className="block text-[10px] text-slate-400">Pemilik</span><span className="font-semibold">{location.pemilik.nama}</span></div><div className="rounded-xl bg-slate-50 p-3"><span className="block text-[10px] text-slate-400">Berlaku Sampai</span><span className="font-semibold">{formatDate(location.berlaku_sampai)}</span></div></div>
              <div className="grid grid-cols-2 gap-2"><button onClick={() => { setSelectedLocation(location); setModal('extend'); }} className="rounded-xl border border-slate-200 py-2 text-xs font-semibold">Perpanjang</button><button onClick={() => { setSelectedLocation(location); setModal('status'); }} className="rounded-xl border border-slate-200 py-2 text-xs font-semibold">{location.status_langganan === 'nonaktif' ? 'Aktifkan' : 'Nonaktifkan'}</button></div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => openEditOwner(location.pemilik)} className="rounded-xl bg-slate-50 py-2 text-xs font-semibold text-slate-600">Ubah Pemilik</button>
                <button onClick={() => { setSelectedLocation(location); setModal('reset'); }} className="rounded-xl bg-slate-50 py-2 text-xs font-semibold text-slate-600">Reset Password</button>
              </div>
            </article>
          ))}
        </div>
      </main>

      {modal === 'edit-owner' && editingOwner && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-md space-y-4 rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between">
              <div><h2 className="text-base font-bold">Ubah Pemilik Kos</h2><p className="text-xs text-slate-500">{editingOwner.nama}</p></div>
              <button onClick={() => setModal(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500">×</button>
            </div>
            <div className="grid gap-3">
              <label className="text-xs font-semibold">Nama Pemilik<input value={ownerName} onChange={(event) => setOwnerName(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none" /></label>
              <label className="text-xs font-semibold">Email<input type="email" value={ownerEmail} onChange={(event) => setOwnerEmail(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none" /></label>
              <label className="text-xs font-semibold">Nomor WhatsApp<input value={ownerWa} onChange={(event) => setOwnerWa(event.target.value)} placeholder="628..." className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none" /></label>
            </div>
            <button onClick={saveEditedOwner} disabled={!ownerName.trim() || !ownerEmail.trim() || !ownerWa.trim()} className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white disabled:opacity-50">Simpan Perubahan</button>
          </div>
        </div>
      )}

      {modal === 'owner' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-md space-y-4 rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between"><div><h2 className="text-base font-bold">Tambah Pemilik</h2><p className="text-xs text-slate-500">Buat akun pemilik kos baru</p></div><button onClick={() => setModal(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500">×</button></div>
            <div className="grid gap-3">
              <label className="text-xs font-semibold">Nama Pemilik<input value={ownerName} onChange={(event) => setOwnerName(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none" /></label>
              <label className="text-xs font-semibold">Email<input type="email" value={ownerEmail} onChange={(event) => setOwnerEmail(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none" /></label>
              <label className="text-xs font-semibold">Nomor WhatsApp<input value={ownerWa} onChange={(event) => setOwnerWa(event.target.value)} placeholder="628..." className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none" /></label>
              <div><label className="text-xs font-semibold">Kata Sandi Sementara</label><div className="mt-1 flex gap-2"><input value={ownerPassword} onChange={(event) => setOwnerPassword(event.target.value)} className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono outline-none" /><button onClick={() => setOwnerPassword(randomPassword())} className="shrink-0 rounded-xl border border-slate-200 px-3 text-xs font-semibold">Acak</button></div></div>
            </div>
            <button onClick={saveOwner} disabled={!ownerName.trim() || !ownerEmail.trim() || !ownerWa.trim()} className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white disabled:opacity-50">Simpan Pemilik</button>
          </div>
        </div>
      )}

      {modal === 'location' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between"><div><h2 className="text-base font-bold">Tambah Lokasi Kos</h2><p className="text-xs text-slate-500">Buat lokasi baru untuk pemilik</p></div><button onClick={() => setModal(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500">×</button></div>
            <div className="grid gap-3">
              <label className="text-xs font-semibold">Cari Pemilik<input value={ownerSearch} onChange={(event) => setOwnerSearch(event.target.value)} placeholder="Nama atau nomor WhatsApp" className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none" /></label>
              <div className="max-h-32 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-1.5">
                {owners.filter((owner) => `${owner.nama} ${owner.nomor_wa}`.toLowerCase().includes(ownerSearch.toLowerCase())).map((owner) => (
                  <button key={owner.id} onClick={() => setSelectedOwnerId(owner.id)} className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left ${selectedOwnerId === owner.id ? 'bg-slate-900 text-white' : 'hover:bg-slate-50'}`}><span><span className="block text-xs font-semibold">{owner.nama}</span><span className="block text-[10px] opacity-70">{owner.email}</span></span><span className="text-[10px]">{owner.nomor_wa}</span></button>
                ))}
              </div>
              <label className="text-xs font-semibold">Nama Kos<input value={locationName} onChange={(event) => setLocationName(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none" /></label>
              <label className="text-xs font-semibold">Nama Bank<input value={locationBank} onChange={(event) => setLocationBank(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none" /></label>
              <label className="text-xs font-semibold">Nomor Rekening<input value={locationAccount} onChange={(event) => setLocationAccount(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none" /></label>
              <label className="text-xs font-semibold">Atas Nama Rekening<input value={locationAccountName} onChange={(event) => setLocationAccountName(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none" /></label>
              <label className="text-xs font-semibold">Tanggal Jatuh Tempo Default<select value={dueDay} onChange={(event) => setDueDay(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none">{Array.from({ length: 28 }, (_, index) => <option key={index + 1} value={index + 1}>Tanggal {index + 1}</option>)}</select></label>
            </div>
            <button onClick={saveLocation} disabled={!selectedOwnerId || !locationName.trim()} className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white disabled:opacity-50">Simpan Lokasi Kos</button>
          </div>
        </div>
      )}

      {modal === 'extend' && selectedLocation && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-md space-y-4 rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between"><div><h2 className="text-base font-bold">Perpanjang Langganan</h2><p className="text-xs text-slate-500">{selectedLocation.nama}</p></div><button onClick={() => setModal(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500">×</button></div>
            <div className="grid grid-cols-3 gap-2"><button onClick={() => extendSubscription(30)} className="rounded-xl border border-slate-200 py-3 text-xs font-semibold">+1 Bulan</button><button onClick={() => extendSubscription(180)} className="rounded-xl border border-slate-200 py-3 text-xs font-semibold">+6 Bulan</button><button onClick={() => extendSubscription(365)} className="rounded-xl border border-slate-200 py-3 text-xs font-semibold">+1 Tahun</button></div>
            <label className="block text-xs font-semibold">Atau pilih tanggal manual<input type="date" value={manualExpiry} onChange={(event) => setManualExpiry(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none" /></label>
            <button onClick={saveManualExpiry} disabled={!manualExpiry} className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white disabled:opacity-50">Simpan Tanggal</button>
          </div>
        </div>
      )}

      {modal === 'status' && selectedLocation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-5 text-center shadow-2xl">
            <h2 className="text-base font-bold">{selectedLocation.status_langganan === 'nonaktif' ? 'Aktifkan Kembali Kos?' : 'Nonaktifkan Kos?'}</h2>
            <p className="text-xs leading-relaxed text-slate-500">{selectedLocation.nama} akan {selectedLocation.status_langganan === 'nonaktif' ? 'kembali aktif' : 'berubah menjadi mode hanya-baca'}.</p>
            <div className="grid grid-cols-2 gap-2"><button onClick={() => setModal(null)} className="rounded-xl border border-slate-200 py-2.5 text-xs font-semibold">Batal</button><button onClick={toggleStatus} className={`rounded-xl py-2.5 text-xs font-semibold text-white ${selectedLocation.status_langganan === 'nonaktif' ? 'bg-emerald-600' : 'bg-rose-600'}`}>{selectedLocation.status_langganan === 'nonaktif' ? 'Aktifkan' : 'Nonaktifkan'}</button></div>
          </div>
        </div>
      )}

      {modal === 'reset' && selectedLocation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-5 text-center shadow-2xl">
            <h2 className="text-base font-bold">Reset Kata Sandi Pemilik?</h2>
            <p className="text-xs leading-relaxed text-slate-500">Kata sandi baru akan dibuat untuk <strong>{selectedLocation.pemilik.nama}</strong> dan dapat disalin sebagai pesan WhatsApp.</p>
            <div className="grid grid-cols-2 gap-2"><button onClick={() => setModal(null)} className="rounded-xl border border-slate-200 py-2.5 text-xs font-semibold">Batal</button><button onClick={resetPassword} className="rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white">Reset Password</button></div>
          </div>
        </div>
      )}

      {modal === 'access' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-md space-y-4 rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between"><h2 className="text-base font-bold">Pesan Akses WhatsApp</h2><button onClick={() => setModal(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500">×</button></div>
            <textarea readOnly value={accessMessage} rows={8} className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed outline-none" />
            <button onClick={copyAccessMessage} className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white">Salin Pesan Akses WA</button>
          </div>
        </div>
      )}

      {toast && <div className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl">{toast}</div>}
    </div>
  );
}
