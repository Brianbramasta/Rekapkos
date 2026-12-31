import { useState } from 'react';
import { EyeCloseIcon, EyeIcon } from '@/icons';
import Label from '@/components/form/Label';
import Input from '@/components/form/input/InputField';
import Checkbox from '@/components/form/input/Checkbox';
import Button from '@/components/ui/button/Button';
import { UseAuth } from '../hooks/UseAuth';

export default function SignInForm() {
  const { login, loading, error } = UseAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [email, setEmail] = useState('pemilik@rekapkos.id');
  const [password, setPassword] = useState('rekapkos123');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login({ email, password });
  };

  return (
    <div className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6">
        <span className="mb-2 inline-flex rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-700">Mode Demo</span>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">Masuk sebagai Pemilik</h1>
        <p className="mt-1 text-sm text-slate-500">Kelola pembayaran dan status kamar kos Anda.</p>
      </div>
      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <Label>Email <span className="text-error-500">*</span></Label>
          <Input
            type="email"
            placeholder="pemilik@rekapkos.id"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <Label>Kata Sandi <span className="text-error-500">*</span></Label>
          <div className="relative">
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="Masukkan kata sandi"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              className="absolute right-4 top-1/2 z-30 -translate-y-1/2"
            >
              {showPassword ? (
                <EyeIcon className="size-5 fill-slate-400" />
              ) : (
                <EyeCloseIcon className="size-5 fill-slate-400" />
              )}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Checkbox checked={isChecked} onChange={setIsChecked} />
          <span className="text-sm text-slate-600">Tetap masuk</span>
        </div>
        <Button type="submit" className="w-full" size="sm" disabled={loading}>
          {loading ? 'Memproses...' : 'Masuk'}
        </Button>
      </form>
      <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-500">
        <span className="font-semibold text-slate-700">Akun demo Pemilik:</span> pemilik@rekapkos.id / rekapkos123
        <br />
        <span className="font-semibold text-slate-700">Akun demo Admin:</span> admin@rekapkos.id / admin123
      </div>
    </div>
  );
}
