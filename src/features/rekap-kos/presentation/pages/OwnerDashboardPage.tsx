import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRekapKosStore } from '../store/useRekapKosStore';
import { rekapKosApiService } from '../../data/services/RekapKosApiService';
import { UseAuth } from '@/features/auth/presentation/hooks/UseAuth';
import type { Kos, PaymentStatus, Room } from '../../domain/entities/RekapKos';

const formatRupiah = (value: number) => `Rp ${value.toLocaleString('id-ID')}`;

function Icon({ name, className = 'h-4 w-4' }: { name: 'download' | 'copy' | 'plus' | 'eye' | 'dots' | 'close'; className?: string }) {
  const paths = {
    download: <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 10l5 5 5-5M12 15V3" />,
    copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    eye: <><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7Z" /><circle cx="12" cy="12" r="3" /></>,
    dots: <><circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" /></>,
    close: <path d="M6 18 18 6M6 6l12 12" />,
  };
  return <svg className={className} fill={name === 'dots' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">{paths[name]}</svg>;
}

export default function OwnerDashboardPage() {
  const navigate = useNavigate();
  const { logout } = UseAuth();
  const { state, approve, reject, generateBills, checkout, updateKos, addRoom, updateRoom, selectKos, reload } = useRekapKosStore();
  const [filter, setFilter] = useState<'semua' | PaymentStatus>('semua');
  const [verifyRoomId, setVerifyRoomId] = useState<string | null>(null);
  const [menuRoomId, setMenuRoomId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [toast, setToast] = useState('');
  const [qrRoomId, setQrRoomId] = useState<string | null>(null);
  const [periodOffset, setPeriodOffset] = useState(0);
  const [historyRoomId, setHistoryRoomId] = useState<string | null>(null);
  const [manageModal, setManageModal] = useState<'menu' | 'kos' | 'room' | null>(null);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [kosDraft, setKosDraft] = useState<Kos | null>(null);
  const [roomName, setRoomName] = useState('');
  const [roomTariff, setRoomTariff] = useState(750000);
  const [roomDueDay, setRoomDueDay] = useState(5);
  const [fillRoomId, setFillRoomId] = useState<string | null>(null);
  const [tenantName, setTenantName] = useState('');
  const [tenantWa, setTenantWa] = useState('');
  const [tenantEntryDate, setTenantEntryDate] = useState('2026-12-31');
  const [tenantDueDay, setTenantDueDay] = useState(5);
  const [createBillWithTenant, setCreateBillWithTenant] = useState(true);
  const [fillSuccessRoomId, setFillSuccessRoomId] = useState<string | null>(null);
  const [editTenantRoomId, setEditTenantRoomId] = useState<string | null>(null);

  useEffect(() => {
    reload();
  }, [reload]);

  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const basePeriod = new Date(2026, 11, 1);
  const selectedPeriodDate = new Date(basePeriod.getFullYear(), basePeriod.getMonth() + periodOffset, 1);
  const selectedPeriodLabel = `${monthNames[selectedPeriodDate.getMonth()]} ${selectedPeriodDate.getFullYear()}`;
  const isCurrentPeriod = periodOffset === 0;

  const statusForPeriod = (room: Room) => {
    if (periodOffset === 0) return room.status;
    if (room.status === 'kosong') return 'kosong';
    const roomIndex = Number(room.id.replace(/\D/g, '')) || 1;
    const age = Math.abs(periodOffset);
    if (age === 1) return roomIndex === 1 ? 'belum_bayar' : 'lunas';
    if (age === 2) return roomIndex === 2 ? 'belum_bayar' : 'lunas';
    if (age === 3) return roomIndex === 1 ? 'menunggu_cek' : 'lunas';
    return 'lunas';
  };

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2400);
  };

  const counts = useMemo(() => ({
    belum_bayar: state.rooms.filter((room) => statusForPeriod(room) === 'belum_bayar').length,
    menunggu_cek: state.rooms.filter((room) => statusForPeriod(room) === 'menunggu_cek').length,
    lunas: state.rooms.filter((room) => statusForPeriod(room) === 'lunas').length,
  }), [state.rooms, periodOffset]);

  const filteredRooms = filter === 'semua'
    ? state.rooms
    : state.rooms.filter((room) => statusForPeriod(room) === filter);
  const verifyRoom = state.rooms.find((room) => room.id === verifyRoomId) ?? null;
  const menuRoom = state.rooms.find((room) => room.id === menuRoomId) ?? null;
  const qrRoom = state.rooms.find((room) => room.id === qrRoomId) ?? null;
  const historyRoom = state.rooms.find((room) => room.id === historyRoomId) ?? null;

  const copyText = async (text: string, message: string) => {
    await navigator.clipboard?.writeText(text);
    showToast(message);
  };

  const exportCsv = () => {
    const rows = state.rooms.map((room) => [
      room.nama_kamar,
      room.penghuni?.nama ?? 'Kosong',
      room.tarif,
      room.jatuh_tempo,
      room.status,
      `/k/${room.link_kode}`,
    ]);
    const csv = [['Kamar', 'Penghuni', 'Tarif', 'Jatuh Tempo', 'Status', 'Link Kamar'], ...rows].map((row) => row.join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `RekapKos-${state.kos.periode.replace(' ', '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('File CSV berhasil diunduh.');
  };

  const statusBadge = (room: Room) => {
    if (room.status === 'belum_bayar') return 'bg-rose-50 text-rose-700 border-rose-100';
    if (room.status === 'menunggu_cek') return 'bg-amber-100 text-amber-800 border-amber-200';
    if (room.status === 'lunas') return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    return 'bg-slate-100 text-slate-500 border-slate-200';
  };

  const statusLabel = (room: Room) => {
    if (room.status === 'belum_bayar') return 'Belum Bayar';
    if (room.status === 'menunggu_cek') return 'Perlu Dicek';
    if (room.status === 'lunas') return 'Lunas';
    return 'Kamar Kosong';
  };

  const roomAction = (room: Room) => {
    const periodStatus = statusForPeriod(room);
    if (periodStatus === 'kosong') {
      return <button onClick={() => openFillTenant(room)} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition active:scale-[0.98]"><Icon name="plus" />Isi Penghuni</button>;
    }
    if (periodStatus === 'menunggu_cek') {
      return <button onClick={() => setVerifyRoomId(room.id)} className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white shadow-sm ring-2 ring-amber-200 transition active:scale-[0.98]"><Icon name="eye" />Cek Bukti</button>;
    }
    if (periodStatus === 'lunas' && room.penghuni) {
      const text = encodeURIComponent(`Terima kasih ${room.penghuni.nama}, pembayaran sewa ${room.nama_kamar} (${state.kos.nama}) periode ${state.kos.periode} sebesar ${formatRupiah(room.tarif)} sudah kami terima dan berstatus *Lunas*.`);
      return <a href={`https://wa.me/${room.penghuni.wa}?text=${text}`} target="_blank" rel="noreferrer" className="rounded-xl border border-emerald-200/60 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">Tanda Terima</a>;
    }
    if (periodStatus === 'belum_bayar' && room.penghuni) {
      const text = encodeURIComponent(`Halo ${room.penghuni.nama}, pengingat sewa ${room.nama_kamar} (${state.kos.nama}) periode ${state.kos.periode} sebesar ${formatRupiah(room.tarif)}.\n\nSilakan cek & kirim bukti transfer di link resmi kamar:\nhttps://rekapkos.id/k/${room.link_kode}`);
      return <a href={`https://wa.me/${room.penghuni.wa}?text=${text}`} target="_blank" rel="noreferrer" className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white">Kirim WA</a>;
    }
    return null;
  };

  const copyGroupReminder = () => {
    const unpaid = state.rooms.filter((room) => room.status === 'belum_bayar').length;
    const text = `Halo teman-teman ${state.kos.nama}, pengingat pembayaran sewa periode ${state.kos.periode}.\n\nSilakan transfer ke rekening resmi:\n${state.kos.nama_bank} ${state.kos.nomor_rekening} a.n. ${state.kos.atas_nama_rekening}\n\nLalu unggah bukti transfer melalui Link Kamar masing-masing ya (bisa cek di stiker pintu kamar). Total belum bayar saat ini: ${unpaid} kamar. Terima kasih!`;
    void copyText(text, 'Pesan pengingat grup berhasil disalin!');
  };

  const openKosSettings = () => {
    setKosDraft({ ...state.kos });
    setManageModal('kos');
  };

  const openAddRoom = () => {
    setEditingRoomId(null);
    setRoomName('');
    setRoomTariff(750000);
    setRoomDueDay(state.kos.tanggal_jatuh_tempo_default ?? 5);
    setManageModal('room');
  };

  const openEditRoom = (room: Room) => {
    setEditingRoomId(room.id);
    setRoomName(room.nama_kamar);
    setRoomTariff(room.tarif);
    const parsedDueDay = Number(room.jatuh_tempo.match(/\d+/)?.[0]);
    setRoomDueDay(parsedDueDay >= 1 && parsedDueDay <= 28 ? parsedDueDay : state.kos.tanggal_jatuh_tempo_default ?? 5);
    setMenuRoomId(null);
    setManageModal('room');
  };

  const openFillTenant = (room: Room) => {
    setFillRoomId(room.id);
    setTenantName('');
    setTenantWa('');
    setTenantEntryDate('2026-12-31');
    const parsedDueDay = Number(room.jatuh_tempo.match(/\d+/)?.[0]);
    setTenantDueDay(parsedDueDay >= 1 && parsedDueDay <= 28 ? parsedDueDay : state.kos.tanggal_jatuh_tempo_default ?? 5);
    setCreateBillWithTenant(true);
  };

  const openEditTenant = (room: Room) => {
    if (!room.penghuni) return;
    setEditTenantRoomId(room.id);
    setTenantName(room.penghuni.nama);
    setTenantWa(room.penghuni.wa);
    setTenantEntryDate(room.penghuni.tanggal_masuk ?? '2026-12-31');
    const parsedDueDay = Number(room.jatuh_tempo.match(/\d+/)?.[0]);
    setTenantDueDay(parsedDueDay >= 1 && parsedDueDay <= 28 ? parsedDueDay : state.kos.tanggal_jatuh_tempo_default ?? 5);
  };

  const randomToken = () => {
    const chars = 'abcdefghijkmnpqrstuvwxyz23456789';
    return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  };

  const saveRoom = () => {
    const name = roomName.trim();
    if (!name) return;
    const dueDay = Math.min(28, Math.max(1, roomDueDay));
    if (editingRoomId) {
      const current = state.rooms.find((room) => room.id === editingRoomId);
      if (current) {
        updateRoom(editingRoomId, {
          ...current,
          nama_kamar: name,
          tarif: roomTariff,
          jatuh_tempo: `${dueDay} Des`,
        });
        showToast('Data kamar berhasil diperbarui.');
      }
    } else {
      addRoom({
        id: `r${Date.now()}`,
        nama_kamar: name,
        tarif: roomTariff,
        jatuh_tempo: `${dueDay} Des`,
        link_kode: randomToken(),
        penghuni: null,
        status: 'kosong',
        alasan_tolak: '',
        bukti: null,
      });
      showToast('Kamar baru berhasil ditambahkan.');
    }
    setManageModal(null);
  };

  const saveTenant = () => {
    if (!fillRoomId) return;
    const current = state.rooms.find((room) => room.id === fillRoomId);
    if (!current || !tenantName.trim() || !tenantWa.trim()) return;
    const dueDay = Math.min(28, Math.max(1, tenantDueDay));
    void rekapKosApiService.fillTenant(state.kos.id ?? '', fillRoomId, {
      nama: tenantName.trim(),
      nomor_wa: tenantWa.trim(),
      tanggal_masuk: tenantEntryDate,
      tanggal_jatuh_tempo: dueDay,
      buat_tagihan_bulan_ini: createBillWithTenant,
    });
    updateRoom(fillRoomId, {
      ...current,
      penghuni: {
        nama: tenantName.trim(),
        wa: tenantWa.trim(),
        aktif: true,
        tanggal_masuk: tenantEntryDate,
      },
      status: createBillWithTenant ? 'belum_bayar' : 'lunas',
      alasan_tolak: '',
      bukti: null,
      jatuh_tempo: `${dueDay} Des`,
    });
    setFillRoomId(null);
    setFillSuccessRoomId(fillRoomId);
  };

  const saveEditedTenant = () => {
    if (!editTenantRoomId) return;
    const current = state.rooms.find((room) => room.id === editTenantRoomId);
    if (!current?.penghuni || !tenantName.trim() || !tenantWa.trim()) return;
    const dueDay = Math.min(28, Math.max(1, tenantDueDay));
    void rekapKosApiService.updateTenant(state.kos.id ?? '', editTenantRoomId, {
      nama: tenantName.trim(),
      nomor_wa: tenantWa.trim(),
      tanggal_masuk: tenantEntryDate,
      tanggal_jatuh_tempo: dueDay,
    });
    updateRoom(editTenantRoomId, {
      ...current,
      penghuni: {
        ...current.penghuni,
        nama: tenantName.trim(),
        wa: tenantWa.trim(),
        tanggal_masuk: tenantEntryDate,
      },
      jatuh_tempo: `${dueDay} Des`,
    });
    setEditTenantRoomId(null);
    showToast('Data penghuni berhasil diperbarui.');
  };

  const getRoomUrl = (room: Room) => `${window.location.origin}/k/${room.link_kode}`;

  const printQrSticker = () => {
    if (!qrRoom) return;
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] pb-14 text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold tracking-tight text-white">RK</div>
            <div className="flex items-center gap-2"><span className="text-sm font-semibold tracking-tight">RekapKos</span><span className="hidden rounded-md border border-indigo-200/70 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 sm:inline-flex">Mode Demo</span></div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setManageModal('menu')} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">Kelola</button>
            <button onClick={() => void logout()} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 shadow-sm">Keluar</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {(state.kos_options?.length ?? 0) > 1 ? (
              <select
                value={state.kos.id}
                onChange={(event) => selectKos(event.target.value)}
                aria-label="Pilih lokasi kos"
                className="max-w-full cursor-pointer border-0 bg-transparent text-2xl font-bold tracking-tight text-slate-900 outline-none"
              >
                {state.kos_options?.map((kos) => (
                  <option key={kos.id} value={kos.id}>{kos.nama}</option>
                ))}
              </select>
            ) : (
              <h1 className="text-2xl font-bold tracking-tight">{state.kos.nama}</h1>
            )}
            <div className="mt-1 flex items-center gap-2">
              <button aria-label="Bulan sebelumnya" onClick={() => setPeriodOffset((value) => Math.max(value - 1, -11))} className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-sm text-slate-600 shadow-sm">‹</button>
              <span className="min-w-36 text-center text-xs font-semibold text-slate-600">Periode {selectedPeriodLabel}</span>
              <button aria-label="Bulan berikutnya" disabled={isCurrentPeriod} onClick={() => setPeriodOffset((value) => Math.min(value + 1, 0))} className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-sm text-slate-600 shadow-sm disabled:cursor-not-allowed disabled:opacity-40">›</button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-sm"><Icon name="download" />Unduh CSV</button>
            <button onClick={copyGroupReminder} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-sm"><Icon name="copy" />Salin Pengingat Grup</button>
            {isCurrentPeriod && <button onClick={() => { generateBills(); showToast('Tagihan bulan berjalan berhasil dibuat.'); }} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm"><Icon name="plus" />Buat Tagihan Bulan Ini</button>}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {([['belum_bayar', 'Belum Bayar', 'bg-rose-500'], ['menunggu_cek', 'Perlu Dicek', 'bg-amber-500'], ['lunas', 'Lunas', 'bg-emerald-500']] as const).map(([key, label, dot]) => (
            <button key={key} onClick={() => setFilter(key)} className="rounded-2xl border border-slate-200/70 bg-white p-4 text-left shadow-sm transition active:scale-[0.98] sm:p-5">
              <div className="mb-1.5 flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${dot}`} /><span className="text-xs font-medium text-slate-500">{label}</span></div>
              <div className="text-2xl font-bold sm:text-3xl">{counts[key]}</div>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
            {([['semua', 'Semua Kamar'], ['belum_bayar', 'Belum Bayar'], ['menunggu_cek', 'Perlu Dicek'], ['lunas', 'Lunas']] as const).map(([key, label]) => (
              <button key={key} onClick={() => setFilter(key)} className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium ${filter === key ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600'}`}>{label}</button>
            ))}
          </div>
          <span className="hidden whitespace-nowrap text-xs font-medium text-slate-400 sm:inline">Menampilkan {filteredRooms.length} dari {state.rooms.length} kamar</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredRooms.map((room) => {
            const periodStatus = statusForPeriod(room);
            return (
            <div key={room.id} className={`flex min-h-44 flex-col justify-between space-y-3.5 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm ${periodStatus === 'menunggu_cek' ? 'border-l-4 border-l-amber-400 bg-amber-50/20' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-bold">{room.nama_kamar}</h3><span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusBadge({ ...room, status: periodStatus })} ${periodStatus === 'menunggu_cek' ? 'before:h-1.5 before:w-1.5 before:animate-pulse before:rounded-full before:bg-amber-500' : 'before:h-1.5 before:w-1.5 before:rounded-full before:bg-current'}`}>{statusLabel({ ...room, status: periodStatus })}</span></div>
                  <p className="mt-1 text-xs text-slate-500">{room.penghuni ? `${room.penghuni.nama} • Jatuh tempo ${room.jatuh_tempo}` : 'Belum ada penghuni aktif'}</p>
                </div>
                <button onClick={() => setMenuRoomId(room.id)} aria-label="Menu kamar" className="-mr-1.5 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"><span className="text-lg leading-none">•••</span></button>
              </div>
              <div className="flex items-end justify-between border-t border-slate-100 pt-2.5">
                <div><span className="block text-[11px] text-slate-400">Nominal Sewa</span><span className="text-lg font-bold tracking-tight">{formatRupiah(room.tarif)}</span></div>
                {roomAction(room)}
              </div>
            </div>
            );
          })}
        </div>
      </main>

      {verifyRoom?.bukti && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between"><div><h2 className="text-base font-bold">Cek Bukti Transfer</h2><p className="text-xs text-slate-500">{verifyRoom.nama_kamar} • {verifyRoom.penghuni?.nama}</p></div><button onClick={() => setVerifyRoomId(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Icon name="close" /></button></div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"><img src={verifyRoom.bukti.url} alt="Bukti transfer" className="mx-auto max-h-72 w-full object-contain" /></div>
            <div className="space-y-1.5 rounded-2xl bg-slate-50 p-3.5 text-sm"><div className="flex justify-between"><span className="text-slate-500">Tagihan Bulan Ini</span><span className="font-semibold">{formatRupiah(verifyRoom.tarif)}</span></div><div className="flex justify-between"><span className="text-slate-500">Nominal di Bukti</span><span className="font-bold">{formatRupiah(verifyRoom.bukti.nominal)}</span></div><div className="border-t border-slate-200/70 pt-1.5"><span className="block text-xs text-slate-500">Catatan Penghuni:</span><p className="mt-0.5 text-xs font-medium">{verifyRoom.bukti.catatan || '-'}</p></div></div>
            {!isCurrentPeriod && <div className="rounded-xl bg-slate-100 px-3 py-2 text-center text-xs font-medium text-slate-500">Bulan sebelumnya bersifat hanya-baca</div>}
            {isCurrentPeriod && rejectReason && (
              <div className="space-y-2"><label className="block text-xs font-medium text-slate-700">Alasan ditolak</label><input value={rejectReason} onChange={(event) => setRejectReason(event.target.value)} className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none" placeholder="Contoh: Foto buram atau nominal kurang" /><button onClick={() => { reject(verifyRoom.id, rejectReason.trim() || 'Foto bukti kurang jelas, mohon kirim ulang.'); setVerifyRoomId(null); setRejectReason(''); showToast('Bukti ditolak.'); }} className="w-full rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white">Kirim Penolakan</button></div>
            )}
            {isCurrentPeriod && !rejectReason && <div className="grid grid-cols-2 gap-3 pt-1"><button onClick={() => setRejectReason('Foto bukti kurang jelas, mohon kirim ulang.')} className="rounded-xl border border-rose-200/60 bg-rose-50 py-3 text-sm font-semibold text-rose-700">Tolak</button><button onClick={() => { approve(verifyRoom.id); setVerifyRoomId(null); showToast(`${verifyRoom.nama_kamar} ditandai Lunas!`); }} className="rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-sm">Terima & Lunas</button></div>}
          </div>
        </div>
      )}

      {menuRoom && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-md space-y-4 rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between"><div><h3 className="text-base font-bold">{menuRoom.nama_kamar}</h3><p className="text-xs text-slate-500">{menuRoom.penghuni?.nama ?? 'Kamar Kosong'}</p></div><button onClick={() => setMenuRoomId(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Icon name="close" /></button></div>
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50 p-3.5"><div className="min-w-0"><span className="block text-[11px] font-medium text-slate-500">Link Kamar</span><span className="block truncate font-mono text-xs text-slate-800">/k/{menuRoom.link_kode}</span></div><button onClick={() => void copyText(`https://rekapkos.id/k/${menuRoom.link_kode}`, 'Link kamar berhasil disalin.')} className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold">Salin</button></div>
            <div className="space-y-2">
              {menuRoom.penghuni?.aktif && <button onClick={() => { setMenuRoomId(null); setHistoryRoomId(menuRoom.id); }} className="w-full rounded-xl border border-slate-100 p-3 text-left text-sm font-medium hover:bg-slate-50">Riwayat Bayar →</button>}
              {menuRoom.penghuni?.aktif && <button onClick={() => openEditTenant(menuRoom)} className="w-full rounded-xl border border-slate-100 p-3 text-left text-sm font-medium hover:bg-slate-50">Ubah Data Penghuni →</button>}
              <button onClick={() => openEditRoom(menuRoom)} className="w-full rounded-xl border border-slate-100 p-3 text-left text-sm font-medium hover:bg-slate-50">Ubah Kamar →</button>
              <button onClick={() => navigate(`/k/${menuRoom.link_kode}`)} className="w-full rounded-xl border border-slate-100 p-3 text-left text-sm font-medium hover:bg-slate-50">Buka Tampilan Penghuni →</button>
              <button onClick={() => { setMenuRoomId(null); setQrRoomId(menuRoom.id); }} className="w-full rounded-xl border border-slate-100 p-3 text-left text-sm font-medium hover:bg-slate-50">Cetak Stiker QR Pintu →</button>
              {menuRoom.penghuni && <button onClick={() => { if (window.confirm(`Tandai ${menuRoom.penghuni?.nama} keluar dari ${menuRoom.nama_kamar}?`)) { checkout(menuRoom.id); setMenuRoomId(null); showToast('Penghuni keluar & link kamar berhasil diganti.'); } }} className="w-full rounded-xl border border-rose-100 bg-rose-50/70 p-3 text-left text-sm font-semibold text-rose-700">Penghuni Keluar & Ganti Link Kamar</button>}
            </div>
          </div>
        </div>
      )}

      {historyRoom?.penghuni?.aktif && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between">
              <div><h3 className="text-base font-bold">Riwayat Bayar</h3><p className="text-xs text-slate-500">{historyRoom.nama_kamar} • {historyRoom.penghuni.nama}</p></div>
              <button onClick={() => setHistoryRoomId(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Icon name="close" /></button>
            </div>
            <div className="space-y-2">
              {Array.from({ length: 12 }, (_, index) => {
                const age = -index;
                const date = new Date(basePeriod.getFullYear(), basePeriod.getMonth() + age, 1);
                const roomIndex = Number(historyRoom.id.replace(/\D/g, '')) || 1;
                let historyStatus: PaymentStatus = historyRoom.status;
                if (age < 0) {
                  const distance = Math.abs(age);
                  if (historyRoom.status === 'kosong') historyStatus = 'lunas';
                  else if (distance === 1) historyStatus = roomIndex === 1 ? 'belum_bayar' : 'lunas';
                  else if (distance === 2) historyStatus = roomIndex === 2 ? 'belum_bayar' : 'lunas';
                  else if (distance === 3) historyStatus = roomIndex === 1 ? 'menunggu_cek' : 'lunas';
                  else historyStatus = 'lunas';
                }
                const label = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
                const statusStyle = historyStatus === 'lunas'
                  ? 'bg-emerald-50 text-emerald-700'
                  : historyStatus === 'menunggu_cek'
                    ? 'bg-amber-50 text-amber-700'
                    : historyStatus === 'belum_bayar'
                      ? 'bg-rose-50 text-rose-700'
                      : 'bg-slate-100 text-slate-500';
                const statusText = historyStatus === 'lunas' ? 'Lunas' : historyStatus === 'menunggu_cek' ? 'Perlu Dicek' : 'Belum Bayar';
                return (
                  <div key={label} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/60 px-3.5 py-3">
                    <div><p className="text-xs font-semibold text-slate-800">{label}</p><p className="mt-0.5 text-[11px] text-slate-500">{formatRupiah(historyRoom.tarif)}</p></div>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyle}`}>{statusText}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {manageModal === 'menu' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-md space-y-4 rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between">
              <div><h3 className="text-base font-bold">Kelola Kos</h3><p className="text-xs text-slate-500">Pengaturan kamar dan informasi kos</p></div>
              <button onClick={() => setManageModal(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Icon name="close" /></button>
            </div>
            <div className="space-y-2">
              <button onClick={openAddRoom} className="w-full rounded-xl border border-slate-200 p-3 text-left hover:bg-slate-50"><span className="block text-sm font-semibold">+ Tambah Kamar</span><span className="mt-0.5 block text-[11px] text-slate-500">Buat kamar baru dengan tanggal jatuh tempo bawaan</span></button>
              <button onClick={openKosSettings} className="w-full rounded-xl border border-slate-200 p-3 text-left hover:bg-slate-50"><span className="block text-sm font-semibold">Pengaturan Kos</span><span className="mt-0.5 block text-[11px] text-slate-500">Nama, pemilik, WhatsApp, rekening, dan jatuh tempo</span></button>
            </div>
          </div>
        </div>
      )}

      {manageModal === 'kos' && kosDraft && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between"><div><h3 className="text-base font-bold">Pengaturan Kos</h3><p className="text-xs text-slate-500">Perbarui informasi untuk halaman pemilik dan penghuni</p></div><button onClick={() => setManageModal(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Icon name="close" /></button></div>
            <div className="grid gap-3">
              {([
                ['nama', 'Nama Kos'],
                ['nama_pemilik', 'Nama Pemilik'],
                ['nomor_wa', 'Nomor WhatsApp'],
                ['nama_bank', 'Nama Bank'],
                ['nomor_rekening', 'Nomor Rekening'],
                ['atas_nama_rekening', 'Atas Nama Rekening'],
              ] as const).map(([key, label]) => (
                <label key={key} className="text-xs font-semibold text-slate-700">{label}<input value={kosDraft[key]} onChange={(event) => setKosDraft({ ...kosDraft, [key]: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none focus:ring-2 focus:ring-slate-200" /></label>
              ))}
              <label className="text-xs font-semibold text-slate-700">Tanggal Jatuh Tempo Default
                <select value={kosDraft.tanggal_jatuh_tempo_default ?? 5} onChange={(event) => setKosDraft({ ...kosDraft, tanggal_jatuh_tempo_default: Number(event.target.value) })} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none">
                  {Array.from({ length: 28 }, (_, index) => <option key={index + 1} value={index + 1}>Tanggal {index + 1}</option>)}
                </select>
              </label>
            </div>
            <button onClick={() => { updateKos(kosDraft); setManageModal(null); showToast('Pengaturan kos berhasil disimpan.'); }} className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white">Simpan Pengaturan</button>
          </div>
        </div>
      )}

      {manageModal === 'room' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-md space-y-4 rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between"><div><h3 className="text-base font-bold">{editingRoomId ? 'Ubah Kamar' : 'Tambah Kamar'}</h3><p className="text-xs text-slate-500">{editingRoomId ? 'Perbarui data kamar dan jatuh tempo' : 'Kamar baru otomatis mendapat token unik'}</p></div><button onClick={() => setManageModal(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Icon name="close" /></button></div>
            <div className="grid gap-3">
              <label className="text-xs font-semibold text-slate-700">Nama Kamar<input value={roomName} onChange={(event) => setRoomName(event.target.value)} placeholder="Contoh: Kamar C1" className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none focus:ring-2 focus:ring-slate-200" /></label>
              <label className="text-xs font-semibold text-slate-700">Tarif Bulanan<input type="number" min="0" value={roomTariff} onChange={(event) => setRoomTariff(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none focus:ring-2 focus:ring-slate-200" /></label>
              <label className="text-xs font-semibold text-slate-700">Tanggal Jatuh Tempo
                <select value={roomDueDay} onChange={(event) => setRoomDueDay(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none">{Array.from({ length: 28 }, (_, index) => <option key={index + 1} value={index + 1}>Tanggal {index + 1}</option>)}</select>
              </label>
            </div>
            <button onClick={saveRoom} disabled={!roomName.trim()} className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{editingRoomId ? 'Simpan Perubahan' : 'Tambah Kamar'}</button>
          </div>
        </div>
      )}

      {editTenantRoomId && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-md space-y-4 rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between">
              <div><h3 className="text-base font-bold">Ubah Data Penghuni</h3><p className="text-xs text-slate-500">{state.rooms.find((room) => room.id === editTenantRoomId)?.nama_kamar}</p></div>
              <button onClick={() => setEditTenantRoomId(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Icon name="close" /></button>
            </div>
            <div className="grid gap-3">
              <label className="text-xs font-semibold text-slate-700">Nama Penghuni *
                <input value={tenantName} onChange={(event) => setTenantName(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none focus:ring-2 focus:ring-slate-200" />
              </label>
              <label className="text-xs font-semibold text-slate-700">Nomor WhatsApp *
                <input value={tenantWa} onChange={(event) => setTenantWa(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none focus:ring-2 focus:ring-slate-200" />
              </label>
              <label className="text-xs font-semibold text-slate-700">Tanggal Masuk
                <input type="date" value={tenantEntryDate} onChange={(event) => setTenantEntryDate(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none" />
              </label>
              <label className="text-xs font-semibold text-slate-700">Tanggal Jatuh Tempo Kamar
                <select value={tenantDueDay} onChange={(event) => setTenantDueDay(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none">
                  {Array.from({ length: 28 }, (_, index) => <option key={index + 1} value={index + 1}>Tanggal {index + 1}</option>)}
                </select>
              </label>
              <p className="rounded-xl border border-amber-100 bg-amber-50 px-3 py-2.5 text-[11px] leading-relaxed text-amber-800">
                Jika penghuni berganti orang, gunakan menu <strong>Penghuni Keluar &amp; Ganti Link Kamar</strong> agar riwayat tagihan tidak tercampur.
              </p>
            </div>
            <button onClick={saveEditedTenant} disabled={!tenantName.trim() || !tenantWa.trim()} className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">Simpan Perubahan</button>
          </div>
        </div>
      )}

      {fillRoomId && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-md space-y-4 rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between">
              <div><h3 className="text-base font-bold">Isi Penghuni</h3><p className="text-xs text-slate-500">{state.rooms.find((room) => room.id === fillRoomId)?.nama_kamar}</p></div>
              <button onClick={() => setFillRoomId(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Icon name="close" /></button>
            </div>
            <div className="grid gap-3">
              <label className="text-xs font-semibold text-slate-700">Nama Penghuni *
                <input value={tenantName} onChange={(event) => setTenantName(event.target.value)} placeholder="Contoh: Ahmad Fauzi" className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none focus:ring-2 focus:ring-slate-200" />
              </label>
              <label className="text-xs font-semibold text-slate-700">Nomor WhatsApp *
                <input value={tenantWa} onChange={(event) => setTenantWa(event.target.value)} placeholder="Contoh: 6281234567890" className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none focus:ring-2 focus:ring-slate-200" />
              </label>
              <label className="text-xs font-semibold text-slate-700">Tanggal Masuk
                <input type="date" value={tenantEntryDate} onChange={(event) => setTenantEntryDate(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none" />
              </label>
              <label className="text-xs font-semibold text-slate-700">Tanggal Jatuh Tempo Kamar
                <select value={tenantDueDay} onChange={(event) => setTenantDueDay(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none">
                  {Array.from({ length: 28 }, (_, index) => <option key={index + 1} value={index + 1}>Tanggal {index + 1}</option>)}
                </select>
              </label>
              <label className="flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                <input type="checkbox" checked={createBillWithTenant} onChange={(event) => setCreateBillWithTenant(event.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300" />
                <span><span className="block text-xs font-semibold text-slate-800">Sekalian buat tagihan bulan ini</span><span className="mt-0.5 block text-[11px] text-slate-500">Penghuni baru langsung memiliki tagihan berjalan.</span></span>
              </label>
            </div>
            <button onClick={saveTenant} disabled={!tenantName.trim() || !tenantWa.trim()} className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">Simpan Penghuni</button>
          </div>
        </div>
      )}

      {fillSuccessRoomId && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          {(() => {
            const room = state.rooms.find((item) => item.id === fillSuccessRoomId);
            if (!room?.penghuni) return null;
            const welcomeText = encodeURIComponent(`Halo ${room.penghuni.nama}, selamat datang di ${state.kos.nama}. Link kamar ${room.nama_kamar} Anda:\nhttps://rekapkos.id/k/${room.link_kode}\n\nSilakan cek tagihan dan kirim bukti pembayaran melalui link tersebut.`);
            return (
              <div className="w-full max-w-md space-y-4 rounded-t-3xl bg-white p-5 text-center shadow-2xl sm:rounded-3xl">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-xl text-emerald-700">✓</div>
                <div><h3 className="text-base font-bold">Penghuni Berhasil Ditambahkan</h3><p className="mt-1 text-xs text-slate-500">{room.nama_kamar} • {room.penghuni.nama}</p></div>
                <a href={`https://wa.me/${room.penghuni.wa}?text=${welcomeText}`} target="_blank" rel="noreferrer" className="block w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white">Kirim Link Kamar ke WA</a>
                <button onClick={() => setFillSuccessRoomId(null)} className="w-full rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700">Tutup</button>
              </div>
            );
          })()}
        </div>
      )}

      {qrRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xs space-y-4 rounded-3xl bg-white p-6 text-center shadow-2xl">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Stiker QR Pintu</span>
            <h3 className="mt-0.5 text-lg font-bold">{qrRoom.nama_kamar}</h3>
            <p className="text-xs text-slate-500">{state.kos.nama}</p>
            <div className="mx-auto flex h-44 w-44 items-center justify-center rounded-2xl border-2 border-slate-900 bg-white p-3">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(getRoomUrl(qrRoom))}`}
                alt={`QR link ${qrRoom.nama_kamar}`}
                className="h-full w-full"
              />
            </div>
            <p className="break-all text-[10px] leading-relaxed text-slate-400">{getRoomUrl(qrRoom)}</p>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setQrRoomId(null)} className="w-full rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700">Tutup</button>
              <button onClick={printQrSticker} className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white">Cetak Stiker</button>
            </div>
          </div>

          <section id="qr-print-area" className="hidden">
            <div className="qr-sticker">
              <span className="qr-kos">{state.kos.nama}</span>
              <span className="qr-room">{qrRoom.nama_kamar}</span>
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=440x440&data=${encodeURIComponent(getRoomUrl(qrRoom))}`}
                alt={`QR link ${qrRoom.nama_kamar}`}
              />
              <p>Scan untuk melihat tagihan kamar</p>
            </div>
          </section>
        </div>
      )}

      {toast && <div className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl">{toast}</div>}
    </div>
  );
}
