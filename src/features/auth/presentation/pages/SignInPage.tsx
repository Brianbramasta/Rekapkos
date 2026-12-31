import SignInForm from '../components/SignInForm';

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F5F7] px-4 py-10 text-slate-900">
      <main className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-sm font-bold text-white">RK</div>
          <span className="text-lg font-bold tracking-tight">RekapKos</span>
        </div>
        <SignInForm />
      </main>
    </div>
  );
}
