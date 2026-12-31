import { useState, type FormEvent } from 'react';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useRekapKosStore } from '../store/useRekapKosStore';
import { rekapKosApiService } from '../../data/services/RekapKosApiService';

const formatRupiah = (value: number) => `Rp ${value.toLocaleString('id-ID')}`;

export default function TenantPaymentPage() {
  const { token } = useParams();
  const { state, submitProof } = useRekapKosStore();
  const room = state.rooms.find((item) => item.link_kode === token);
  const [amount, setAmount] = useState(room?.tarif ?? 0);
  const [note, setNote] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (token) void rekapKosApiService.getTenantRoom(token);
  }, [token]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2400);
  };

  const compressFile = (file?: File) => {
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = image.width > 1000 ? 1000 / image.width : 1;
        canvas.width = image.width * scale;
        canvas.height = image.height * scale;
        const context = canvas.getContext('2d');
        context?.drawImage(image, 0, 0, canvas.width, canvas.height);
        setProofUrl(canvas.toDataURL('image/jpeg', 0.78));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  if (!room) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] px-4 py-5">
        <main className="mx-auto max-w-md rounded-3xl border border-slate-200/70 bg-white p-8 text-center shadow-sm"><div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">🔒</div><h1 className="text-base font-bold">Link Sudah Tidak Aktif</h1><p className="mt-2 text-xs leading-relaxed text-slate-500">Link kamar ini sudah diperbarui. Jika Anda masih menghuni kamar ini, hubungi pemilik kos untuk mendapatkan link atau QR pintu terbaru.</p></main>
      </div>
    );
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSending(true);
    const form = new FormData();
    form.append('nominal_transfer', String(amount));
    form.append('catatan', note || 'Sudah transfer sesuai nominal.');
    if (proofUrl) {
      const match = /^data:(.+);base64,(.+)$/.exec(proofUrl);
      if (match) {
        const binary = atob(match[2]);
        const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
        form.append('foto', new Blob([bytes], { type: match[1] }), fileName || 'bukti-transfer.jpg');
      }
    }
    if (token) void rekapKosApiService.submitProof(token, form);
    window.setTimeout(() => {
      submitProof(room.id, { nominal: amount, catatan: note || 'Sudah transfer sesuai nominal.', url: proofUrl || room.bukti?.url || '' });
      setSending(false);
      showToast('Bukti berhasil dikirim! Menunggu dicek pemilik.');
    }, 650);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] pb-10 text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-2.5"><div className="flex items-center gap-2.5"><div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white">RK</div><span className="text-sm font-semibold">RekapKos</span></div><span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Halaman Kamar</span></div>
      </header>
      <main className="mx-auto max-w-md space-y-4 px-4 pt-5">
        <div className="space-y-4 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm">
          <div><span className="mb-2 inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">✓ Halaman Resmi Kos</span><h1 className="text-lg font-bold">{state.kos.nama}</h1><p className="text-xs text-slate-500">Pemilik: {state.kos.nama_pemilik} • {room.nama_kamar}</p></div>
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50 p-3.5"><div><span className="block text-[11px] text-slate-500">Rekening Resmi ({state.kos.nama_bank})</span><span className="block text-base font-bold tracking-wide">{state.kos.nomor_rekening}</span><span className="block text-[11px] text-slate-600">a.n. {state.kos.atas_nama_rekening}</span></div><button onClick={() => void navigator.clipboard?.writeText(state.kos.nomor_rekening).then(() => showToast('Nomor rekening disalin!'))} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold shadow-sm">Salin</button></div>
        </div>

        {room.status === 'kosong' && <div className="rounded-3xl border border-slate-200/70 bg-white p-6 text-center shadow-sm"><h2 className="text-sm font-bold">Tidak Ada Tagihan Aktif</h2><p className="mt-1 text-xs text-slate-500">Saat ini kamar belum memiliki tagihan berjalan.</p></div>}
        {room.status === 'lunas' && <div className="rounded-3xl border border-emerald-100 bg-emerald-50/40 p-6 text-center shadow-sm"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-xl text-emerald-600">✓</div><span className="mt-3 block text-xs font-semibold uppercase tracking-wider text-emerald-700">Tanda Terima Lunas</span><h2 className="mt-1 text-xl font-bold">{formatRupiah(room.tarif)}</h2><p className="mt-1 text-xs text-slate-600">Sewa {room.nama_kamar} periode {state.kos.periode} sudah diverifikasi pemilik kos.</p></div>}
        {room.status === 'menunggu_cek' && <div className="rounded-3xl border border-amber-100 bg-amber-50/30 p-6 text-center shadow-sm"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-xl text-amber-600">◷</div><h2 className="mt-3 text-base font-bold">Bukti Sedang Dicek</h2><p className="mt-1 text-xs text-slate-600">Nominal tercatat: <b>{formatRupiah(room.bukti?.nominal ?? room.tarif)}</b>. Mohon tunggu pemilik kos memverifikasi bukti transfer Anda.</p></div>}
        {room.status === 'belum_bayar' && (
          <div className="space-y-4">
            {room.alasan_tolak && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800"><span className="block font-bold">Bukti sebelumnya perlu dikirim ulang:</span>{room.alasan_tolak}</div>}
            <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between"><div><span className="block text-xs text-slate-500">Tagihan {state.kos.periode}</span><span className="text-2xl font-bold">{formatRupiah(room.tarif)}</span></div><span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700">Belum Bayar</span></div>
              <div className="space-y-3.5 border-t border-slate-100 pt-2">
                <div><label className="mb-1.5 block text-xs font-semibold">Foto Bukti Transfer</label><label className="flex h-28 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-center hover:bg-slate-100"><input type="file" accept="image/*" className="hidden" onChange={(event) => compressFile(event.target.files?.[0])} /><span className="text-xl">{fileName ? '✓' : '▧'}</span><span className="mt-1 text-xs font-medium text-slate-600">{fileName || 'Ketuk untuk pilih foto struk'}</span><span className="text-[10px] text-slate-400">Otomatis diringankan agar hemat kuota</span></label></div>
                <div><label className="mb-1 block text-xs font-semibold">Nominal yang Ditransfer</label><input type="number" required value={amount} onChange={(event) => setAmount(Number(event.target.value))} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-slate-200" /></div>
                <div><label className="mb-1 block text-xs font-semibold">Catatan Singkat (Opsional)</label><input type="text" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Contoh: Cicilan pertama / titip teman" className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-200" /></div>
                <button type="submit" disabled={sending} className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white shadow-sm disabled:opacity-70">{sending ? 'Mengirim bukti...' : 'Kirim Bukti Pembayaran'}</button>
              </div>
            </form>
          </div>
        )}
      </main>
      {toast && <div className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl">{toast}</div>}
    </div>
  );
}
