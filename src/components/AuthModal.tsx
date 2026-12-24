import React, { useState, useEffect } from 'react';
import { AlertCircle, Building2, Loader2, Lock, Store, X } from 'lucide-react';
import { api, setStoredToken, setStoredUser, saveRegisteredAccount } from '../services/api';
import type { User } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  initialTab?: 'login' | 'register';
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialTab = 'login',
  onClose,
  onSuccess,
}) => {
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [role, setRole] = useState<'CLIENT' | 'VENDOR'>('CLIENT');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [namaToko, setNamaToko] = useState('');
  const [alamatToko, setAlamatToko] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setErrorMsg(null);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      if (tab === 'login') {
        const res = await api.login({ email, password, roleHint: role });
        if (res.data) {
          setStoredToken(res.data.token);
          setStoredUser(res.data.user);
          saveRegisteredAccount(res.data.user);
          onSuccess(res.data.user);
          onClose();
        }
      } else {
        const res = await api.register({
          name,
          email,
          password,
          role,
          ...(role === 'VENDOR' ? { namaToko, alamatToko } : {}),
        });
        if (res.data) {
          setStoredToken(res.data.token);
          setStoredUser(res.data.user);
          saveRegisteredAccount(res.data.user);
          onSuccess(res.data.user);
          onClose();
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Terjadi kesalahan. Silakan coba kembali.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="saji-editorial-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#152D18]/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FBF8F1] text-[#152D18] rounded-[28px] max-w-md w-full p-5 sm:p-6 shadow-2xl relative border border-[#152D18]/16 max-h-[94vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup dialog akun"
          className="absolute top-4 right-4 w-11 h-11 rounded-full bg-[#F5F0E3] flex items-center justify-center text-[#152D18] hover:bg-[#C8E29D]/50 transition-colors ed-focus-dark"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        {/* Modal Header */}
        <div className="mb-4 pr-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#152D18] text-[#C8E29D] flex items-center justify-center shrink-0">
            <Lock className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h2 id="auth-modal-title" className="ed-font-display font-black text-2xl text-[#152D18] tracking-tight leading-tight">
              {tab === 'login' ? 'Masuk ke Saji.AI.' : 'Daftar Akun Baru.'}
            </h2>
            <p className="text-[13px] text-[#465445] mt-0.5">
              {tab === 'login'
                ? 'Kelola pesanan acara, tender RFQ, atau katalog dapur.'
                : 'Pilih peran sebagai Penyelenggara atau Mitra Dapur.'}
            </p>
          </div>
        </div>

        {/* Tab Toggle */}
        <div className="grid grid-cols-2 bg-[#F5F0E3] p-1 rounded-full mb-4 border border-[#152D18]/12" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'login'}
            onClick={() => {
              setTab('login');
              setErrorMsg(null);
            }}
            className={`min-h-[40px] text-[13px] font-bold rounded-full transition-colors ed-focus-dark ${
              tab === 'login'
                ? 'bg-[#152D18] text-[#FAF6EC]'
                : 'text-[#465445] hover:text-[#152D18]'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'register'}
            onClick={() => {
              setTab('register');
              setErrorMsg(null);
            }}
            className={`min-h-[40px] text-[13px] font-bold rounded-full transition-colors ed-focus-dark ${
              tab === 'register'
                ? 'bg-[#152D18] text-[#FAF6EC]'
                : 'text-[#465445] hover:text-[#152D18]'
            }`}
          >
            Daftar
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-[14px] bg-[#C8331B]/10 border border-[#C8331B]/30 text-[#991B1B] text-[13px] flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <span className="text-[13px] font-bold text-[#152D18] block mb-1.5">
              {tab === 'login' ? 'Masuk sebagai' : 'Mendaftar sebagai'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('CLIENT')}
                aria-pressed={role === 'CLIENT'}
                className={`min-h-[44px] px-3 rounded-[14px] text-[13px] font-bold border transition-colors flex items-center justify-center gap-2 ed-focus-dark ${
                  role === 'CLIENT'
                    ? 'border-[#152D18] bg-[#C8E29D] text-[#152D18]'
                    : 'border-[#152D18]/15 bg-[#F5F0E3] text-[#465445] hover:text-[#152D18]'
                }`}
              >
                <Building2 className="w-4 h-4" aria-hidden="true" />
                <span>Client PIC</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('VENDOR')}
                aria-pressed={role === 'VENDOR'}
                className={`min-h-[44px] px-3 rounded-[14px] text-[13px] font-bold border transition-colors flex items-center justify-center gap-2 ed-focus-dark ${
                  role === 'VENDOR'
                    ? 'border-[#152D18] bg-[#C8E29D] text-[#152D18]'
                    : 'border-[#152D18]/15 bg-[#F5F0E3] text-[#465445] hover:text-[#152D18]'
                }`}
              >
                <Store className="w-4 h-4" aria-hidden="true" />
                <span>Mitra Dapur</span>
              </button>
            </div>
          </div>

          {tab === 'register' && (
            <>
              <div>
                <label htmlFor="auth-name" className="block text-[13px] font-bold text-[#152D18] mb-1">
                  Nama Lengkap / Penanggung Jawab
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  className="w-full px-3.5 py-2.5 rounded-[14px] border border-[#152D18]/16 text-sm bg-[#F5F0E3] text-[#152D18] placeholder:text-[#465445] ed-focus-dark"
                />
              </div>

              {role === 'VENDOR' && (
                <>
                  <div>
                    <label htmlFor="auth-store-name" className="block text-[13px] font-bold text-[#152D18] mb-1">
                      Nama Toko / Usaha Katering
                    </label>
                    <input
                      id="auth-store-name"
                      type="text"
                      required
                      value={namaToko}
                      onChange={(e) => setNamaToko(e.target.value)}
                      placeholder="Nama dapur atau usaha katering"
                      className="w-full px-3.5 py-2.5 rounded-[14px] border border-[#152D18]/25 text-sm bg-[#F5F0E3] text-[#152D18] placeholder:text-[#465445] ed-focus-dark"
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-store-address" className="block text-[13px] font-bold text-[#152D18] mb-1">
                      Alamat Dapur Operasional
                    </label>
                    <input
                      id="auth-store-address"
                      type="text"
                      value={alamatToko}
                      onChange={(e) => setAlamatToko(e.target.value)}
                      placeholder="Jalan, kelurahan, kota"
                      className="w-full px-3.5 py-2.5 rounded-[14px] border border-[#152D18]/16 text-sm bg-[#F5F0E3] text-[#152D18] placeholder:text-[#465445] ed-focus-dark"
                    />
                  </div>
                </>
              )}
            </>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-[13px] font-bold text-[#152D18] mb-1">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full px-3.5 py-2.5 rounded-[14px] border border-[#152D18]/16 text-sm bg-[#F5F0E3] text-[#152D18] placeholder:text-[#465445] ed-focus-dark"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-[13px] font-bold text-[#152D18] mb-1">
              Kata Sandi
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full px-3.5 py-2.5 rounded-[14px] border border-[#152D18]/16 text-sm bg-[#F5F0E3] text-[#152D18] placeholder:text-[#465445] ed-focus-dark"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[46px] rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] font-bold text-sm transition-colors disabled:opacity-50 mt-2 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{tab === 'login' ? 'Masuk Sekarang' : 'Daftarkan Akun'}</span>
          </button>
        </form>

        <div className="text-center mt-4 text-[13px] text-[#465445]">
          {tab === 'login' ? 'Belum punya akun? ' : 'Sudah punya akun? '}
          <button
            type="button"
            onClick={() => {
              setTab(tab === 'login' ? 'register' : 'login');
              setErrorMsg(null);
            }}
            className="font-bold text-[#152D18] underline ed-focus-dark"
          >
            {tab === 'login' ? 'Daftar di sini' : 'Masuk di sini'}
          </button>
        </div>

        {/* Mode Demo Pengujian */}
        <div className="mt-5 pt-4 border-t border-[#152D18]/12">
          <span className="text-[12px] font-bold text-[#465445] block text-center mb-2.5">
            Mode Demo Pengujian (1-Klik Masuk)
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                const demoClient: User = {
                  id: 'demo-client-1',
                  name: 'Demo Client PIC',
                  email: 'demo.client@saji.ai',
                  role: 'CLIENT',
                };
                setStoredToken('mock-jwt-token-client');
                setStoredUser(demoClient);
                saveRegisteredAccount(demoClient);
                onSuccess(demoClient);
                onClose();
              }}
              className="min-h-[44px] px-3 rounded-[14px] bg-[#F5F0E3] hover:bg-[#C8E29D]/50 text-[13px] font-bold text-[#152D18] flex items-center justify-center gap-1.5 border border-[#152D18]/14 transition-colors ed-focus-dark"
            >
              <Building2 className="w-4 h-4" aria-hidden="true" />
              <span>Demo Client</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const demoVendor: User = {
                  id: 'demo-vendor-1',
                  name: 'Kurnia Boga Mandiri',
                  email: 'demo.vendor@saji.ai',
                  role: 'VENDOR',
                  namaToko: 'Kurnia Boga Mandiri',
                  alamatToko: 'Kebayoran Baru, Jakarta Selatan',
                  vendor: {
                    id: 'v-1',
                    userId: 'demo-vendor-1',
                    namaToko: 'Kurnia Boga Mandiri',
                    alamat: 'Kebayoran Baru, Jakarta Selatan',
                    statusVerifikasi: 'APPROVED',
                    ratingRataRata: 4.95,
                  },
                };
                setStoredToken('mock-jwt-token-vendor');
                setStoredUser(demoVendor);
                saveRegisteredAccount(demoVendor);
                onSuccess(demoVendor);
                onClose();
              }}
              className="min-h-[44px] px-3 rounded-[14px] bg-[#F5F0E3] hover:bg-[#C8E29D]/50 text-[13px] font-bold text-[#152D18] flex items-center justify-center gap-1.5 border border-[#152D18]/14 transition-colors ed-focus-dark"
            >
              <Store className="w-4 h-4" aria-hidden="true" />
              <span>Demo Vendor</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
