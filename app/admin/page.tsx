'use client';

import React, { useEffect, useState } from 'react';
import { supabase, ClientData } from '@/lib/supabase';
import QRCode from 'qrcode';
import {
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  Download,
  Store,
  Sparkles,
  Upload,
  Pencil,
  Trash2,
  X,
  Save,
  Lock,
  LogOut,
  Eye,
  EyeOff,
} from 'lucide-react';

const BUSINESS_CATEGORIES = [
  { value: 'service', label: 'Jasa / Service' },
  { value: 'fnb', label: 'Kuliner / F&B (Cafe, Resto, Warung)' },
  { value: 'retail', label: 'Toko / Retail' },
  { value: 'health', label: 'Kesehatan / Klinik / Apotek' },
  { value: 'beauty', label: 'Kecantikan / Barbershop / Salon' },
  { value: 'automotive', label: 'Otomotif / Bengkel' },
  { value: 'hospitality', label: 'Penginapan / Hotel / Wisata' },
  { value: 'education', label: 'Pendidikan / Kursus' },
  { value: 'other', label: 'Lainnya' },
] as const;

const getCategoryLabel = (value?: string) => {
  return BUSINESS_CATEGORIES.find((cat) => cat.value === value)?.label || 'Jasa / Service';
};

const INITIAL_FORM_DATA = {
  business_name: '',
  slug: '',
  logo_url: '',
  business_category: 'service',
  google_review_url: '',
  whatsapp_number: '',
  page_title: 'Bantu Nilai Kualitas Layanan Kami',
  reward_text: '',
  snippet_1: '',
  snippet_2: '',
  snippet_3: '',
};

const ADMIN_SESSION_KEY = 'ulaspintar_admin_unlocked';
const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'alfaris2026';

export default function AdminPage() {
  // State Auth
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  // State Data & Form
  const [clients, setClients] = useState<ClientData[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [successData, setSuccessData] = useState<{ slug: string; fullUrl: string } | null>(null);
  const [qrImageUrl, setQrImageUrl] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // State indikator "Tersalin!"
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (saved === 'true') {
      setIsAuthenticated(true);
    }
    setAuthChecked(true);
  }, []);

  const fetchClients = async () => {
    setLoadingList(true);
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setClients(data);
    }
    setLoadingList(false);
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchClients();
    }
  }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
      setIsAuthenticated(true);
      setPasswordInput('');
      setAuthError('');
    } else {
      setAuthError('Password salah. Silakan coba lagi.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setIsAuthenticated(false);
    setPasswordInput('');
    setAuthError('');
    setEditingId(null);
    setFormData(INITIAL_FORM_DATA);
    setSuccessData(null);
    setSuccessMessage('');
    setErrorMessage('');
    setCopiedKey(null);
  };

  const handleCopyLink = async (url: string, key: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch (err) {
      console.error('Gagal menyalin tautan:', err);
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    const generatedSlug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');

    setFormData((prev) => ({
      ...prev,
      business_name: name,
      slug: editingId ? prev.slug : generatedSlug,
    }));
  };

  const handleEditClick = (client: ClientData) => {
    const snippets = Array.isArray(client.review_snippets) ? client.review_snippets : [];
    setEditingId(client.id);
    setErrorMessage('');
    setSuccessMessage('');
    setSuccessData(null);

    setFormData({
      business_name: client.business_name || '',
      slug: client.slug || '',
      logo_url: client.logo_url || '',
      business_category: client.business_category || 'service',
      google_review_url: client.google_review_url || '',
      whatsapp_number: client.whatsapp_number || '',
      page_title: client.page_title || 'Bantu Nilai Kualitas Layanan Kami',
      reward_text: client.reward_text || '',
      snippet_1: snippets[0] || '',
      snippet_2: snippets[1] || '',
      snippet_3: snippets[2] || '',
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM_DATA);
    setErrorMessage('');
  };

  const handleDeleteClient = async (client: ClientData) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus klien "${client.business_name}" (/${client.slug})?\n\nTindakan ini tidak dapat dibatalkan dan link QR mereka tidak akan berfungsi lagi.`
    );
    if (!confirmed) return;

    setDeletingId(client.id);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', client.id);

      if (error) throw error;

      if (editingId === client.id) {
        setEditingId(null);
        setFormData(INITIAL_FORM_DATA);
      }

      setSuccessMessage(`Klien "${client.business_name}" berhasil dihapus.`);
      setSuccessData(null);
      fetchClients();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Gagal menghapus klien.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    setErrorMessage('');

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `logos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('logos')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('logos')
        .getPublicUrl(filePath);

      setFormData((prev) => ({ ...prev, logo_url: publicUrlData.publicUrl }));
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Gagal mengunggah logo. Pastikan bucket "logos" sudah dibuat public.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleDownloadQR = async (slug: string) => {
    try {
      const targetUrl = `${window.location.origin}/${slug}`;
      const dataUrl = await QRCode.toDataURL(targetUrl, {
        width: 600,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
      });

      const downloadLink = document.createElement('a');
      downloadLink.href = dataUrl;
      downloadLink.download = `QR-UlasPintar-${slug}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    } catch (err) {
      console.error('Gagal generate QR Code:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage('');
    setSuccessMessage('');
    setSuccessData(null);

    const snippets = [formData.snippet_1, formData.snippet_2, formData.snippet_3].filter(
      (s) => s.trim().length > 0
    );

    let cleanWa = formData.whatsapp_number.replace(/\D/g, '');
    if (cleanWa.startsWith('0')) {
      cleanWa = '62' + cleanWa.slice(1);
    }

    const payload = {
      business_name: formData.business_name,
      slug: formData.slug,
      logo_url: formData.logo_url || null,
      business_category: formData.business_category,
      google_review_url: formData.google_review_url,
      whatsapp_number: cleanWa,
      page_title: formData.page_title,
      reward_text: formData.reward_text,
      review_snippets: snippets,
    };

    try {
      if (editingId) {
        const { error } = await supabase
          .from('clients')
          .update(payload)
          .eq('id', editingId);

        if (error) throw error;

        setSuccessMessage(`Data klien "${formData.business_name}" berhasil diperbarui.`);
        setEditingId(null);
        setFormData(INITIAL_FORM_DATA);
        fetchClients();
      } else {
        const { error } = await supabase.from('clients').insert([payload]);

        if (error) throw error;

        const fullUrl = `${window.location.origin}/${formData.slug}`;
        const qrDataUrl = await QRCode.toDataURL(fullUrl, {
          width: 400,
          margin: 2,
          color: { dark: '#0f172a', light: '#ffffff' },
        });

        setSuccessData({ slug: formData.slug, fullUrl });
        setQrImageUrl(qrDataUrl);
        setFormData(INITIAL_FORM_DATA);
        fetchClients();
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || (editingId ? 'Gagal memperbarui klien.' : 'Gagal menyimpan klien.'));
    } finally {
      setSaving(false);
    }
  };

  // Loading awal cek session
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  // Halaman Login / Kunci Password Admin
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4 text-slate-900">
        <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-sm p-8 space-y-6">
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6 text-sky-600" />
            </div>
            <span className="inline-block bg-sky-50 text-sky-600 font-bold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider mb-2">
              UlasPintar Admin
            </span>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">Akses Terbatas</h1>
            <p className="text-xs text-slate-500 mt-1">
              Masukkan password admin untuk mengelola data klien.
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-rose-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Password Admin
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  placeholder="Masukkan password..."
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                  title={showPassword ? 'Sembunyikan' : 'Tampilkan'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl text-sm shadow-sm transition active:scale-[0.99]"
            >
              Masuk ke Panel Admin
            </button>
          </form>

          <p className="text-center text-[11px] text-slate-400 pt-2 border-t border-slate-100">
            Powered by <span className="font-bold text-sky-600">Alfaris Solution</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4 sm:px-6 lg:px-8 text-slate-900">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <span className="inline-block bg-sky-50 text-sky-600 font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider mb-2">
              UlasPintar Admin
            </span>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Pendaftaran & Data Master Klien</h1>
            <p className="text-xs text-slate-500 mt-1">
              Tambahkan bisnis jejaring Anda, edit data klien, dan unduh QR code siap cetak.
            </p>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs font-semibold text-slate-500 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
              Total Klien: <b className="text-sky-600">{clients.length}</b>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-2 rounded-xl transition"
              title="Kunci Halaman Admin"
            >
              <LogOut className="w-3.5 h-3.5" /> Kunci
            </button>
          </div>
        </div>

        {/* Notifikasi Error */}
        {errorMessage && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-rose-700 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Terjadi Kesalahan</p>
              <p className="text-xs mt-0.5">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Notifikasi Sukses Update / Hapus */}
        {successMessage && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between gap-3 text-emerald-800 text-sm">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <p className="font-bold text-xs sm:text-sm">{successMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => setSuccessMessage('')}
              className="text-emerald-600 hover:text-emerald-800 p-1"
              title="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Notifikasi Sukses Tambah Klien + Preview QR Code Baru */}
        {successData && (
          <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl shadow-sm">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-base mb-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Klien Baru Berhasil Ditambahkan!
            </div>
            <p className="text-xs text-emerald-700 mb-5">
              Halaman ulasan sudah langsung aktif dan QR code siap diunduh.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-6 bg-white p-5 rounded-xl border border-emerald-100 shadow-sm">
              {qrImageUrl && (
                <div className="text-center flex-shrink-0">
                  <img src={qrImageUrl} alt="QR Code" className="w-36 h-36 rounded-lg border border-slate-100 p-1" />
                  <a
                    href={qrImageUrl}
                    download={`QR-UlasPintar-${successData.slug}.png`}
                    className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 hover:text-sky-700 bg-sky-50 px-3 py-1.5 rounded-lg border border-sky-100"
                  >
                    <Download className="w-3.5 h-3.5" /> Unduh QR PNG
                  </a>
                </div>
              )}
              <div className="flex-1 w-full space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Tautan Ulasan Aktif</label>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="text"
                      readOnly
                      value={successData.fullUrl}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-mono text-slate-800 font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => handleCopyLink(successData.fullUrl, 'success-new')}
                      className={`p-2.5 rounded-lg transition ${
                        copiedKey === 'success-new'
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                      title={copiedKey === 'success-new' ? 'Tersalin!' : 'Salin Tautan'}
                    >
                      {copiedKey === 'success-new' ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    <a
                      href={successData.fullUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg transition"
                      title="Buka Halaman"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Form Tambah / Edit Klien */}
        <form
          onSubmit={handleSubmit}
          className={`bg-white rounded-2xl border shadow-sm p-6 sm:p-8 space-y-6 transition ${
            editingId ? 'border-amber-300 ring-2 ring-amber-100' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              {editingId ? (
                <Pencil className="w-4 h-4 text-amber-600" />
              ) : (
                <Store className="w-4 h-4 text-sky-600" />
              )}
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                {editingId ? 'Edit Data Klien' : 'Informasi Bisnis Baru'}
              </h2>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition"
              >
                <X className="w-3.5 h-3.5" /> Batal Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Nama Usaha / Toko</label>
              <input
                type="text"
                required
                placeholder="Contoh: Kedai Kopi Senja"
                value={formData.business_name}
                onChange={handleNameChange}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                {editingId ? 'Slug URL (Hati-hati mengubah)' : 'Slug URL (Otomatis)'}
              </label>
              <div className="flex items-center">
                <span className="text-xs text-slate-500 bg-slate-100 px-3 py-2.5 border border-r-0 border-slate-300 rounded-l-xl font-mono">/</span>
                <input
                  type="text"
                  required
                  placeholder="kedai-kopi-senja"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-r-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 font-mono font-medium"
                />
              </div>
            </div>
          </div>

          {/* Kategori Bisnis */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Kategori Bisnis
            </label>
            <select
              required
              value={formData.business_category}
              onChange={(e) => setFormData({ ...formData, business_category: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-sky-500 font-medium"
            >
              {BUSINESS_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Upload Logo Toko */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Logo Toko (Upload File atau Isi URL)
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <label className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer border border-slate-300 transition">
                <Upload className="w-4 h-4 text-sky-600" />
                <span>{uploadingLogo ? 'Mengunggah...' : 'Pilih Berkas Logo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  disabled={uploadingLogo}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                placeholder="https://... atau otomatis terisi dari tombol upload"
                value={formData.logo_url}
                onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
                className="w-full flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 font-medium"
              />
            </div>
            {formData.logo_url && (
              <div className="mt-2 flex items-center gap-2 text-xs text-emerald-600 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Logo terpasang. Preview:
                <img src={formData.logo_url} alt="Logo" className="w-6 h-6 rounded-full object-cover border border-slate-200 ml-1" />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Link Review Google Maps</label>
              <input
                type="url"
                required
                placeholder="https://g.page/r/.../review"
                value={formData.google_review_url}
                onChange={(e) => setFormData({ ...formData, google_review_url: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Nomor WhatsApp Pengelola</label>
              <input
                type="text"
                required
                placeholder="08123456789 atau 628..."
                value={formData.whatsapp_number}
                onChange={(e) => setFormData({ ...formData, whatsapp_number: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Judul Ajakan di Halaman</label>
              <input
                type="text"
                required
                value={formData.page_title}
                onChange={(e) => setFormData({ ...formData, page_title: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Penawaran Hadiah / Diskon (Opsional)</label>
              <input
                type="text"
                placeholder="Contoh: Tunjukkan bukti ulasan ke kasir untuk bonus es teh manis!"
                value={formData.reward_text}
                onChange={(e) => setFormData({ ...formData, reward_text: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 font-medium"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                3 Template Ulasan Cepat Pelanggan (1-Tap Copy)
              </label>
            </div>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Pilihan 1: Pelayanan ramah banget, tempatnya nyaman dan bersih."
                value={formData.snippet_1}
                onChange={(e) => setFormData({ ...formData, snippet_1: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 font-medium"
              />
              <input
                type="text"
                placeholder="Pilihan 2: Pengerjaan cepat, harga transparan dan hasilnya sangat memuaskan."
                value={formData.snippet_2}
                onChange={(e) => setFormData({ ...formData, snippet_2: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 font-medium"
              />
              <input
                type="text"
                placeholder="Pilihan 3: Rekomendasi terbaik di sini, pasti bakal langganan lagi!"
                value={formData.snippet_3}
                onChange={(e) => setFormData({ ...formData, snippet_3: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 font-medium"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={saving || uploadingLogo}
              className={`w-full font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md transition disabled:opacity-50 text-sm active:scale-[0.99] text-white ${
                editingId ? 'bg-amber-600 hover:bg-amber-700' : 'bg-slate-900 hover:bg-slate-800'
              }`}
            >
              {saving ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : editingId ? (
                <>
                  <Save className="w-4 h-4" /> Simpan Perubahan Klien
                </>
              ) : (
                <>
                  <PlusCircle className="w-4 h-4" /> Simpan Data Klien & Generate QR
                </>
              )}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={saving}
                className="sm:w-40 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 px-4 rounded-xl transition text-sm"
              >
                Batal
              </button>
            )}
          </div>
        </form>

        {/* Tabel Daftar Klien dengan Tombol Unduh QR, Salin Link, Preview, Edit & Hapus */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              Daftar Klien Terdaftar ({clients.length})
            </h3>
          </div>

          {loadingList ? (
            <div className="text-center py-8 text-xs text-slate-400">Memuat daftar klien...</div>
          ) : clients.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">Belum ada klien yang terdaftar.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {clients.map((c) => {
                const clientUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/${c.slug}`;
                const isEditingThis = editingId === c.id;
                const isDeletingThis = deletingId === c.id;
                const isCopied = copiedKey === String(c.id);
                return (
                  <div
                    key={c.id}
                    className={`py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isEditingThis ? 'bg-amber-50/60 -mx-3 px-3 rounded-xl' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {c.logo_url ? (
                        <img src={c.logo_url} alt="" className="w-10 h-10 rounded-full object-cover border border-slate-200 flex-shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-sky-100 text-sky-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                          {c.business_name.substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-900">{c.business_name}</h4>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                            {getCategoryLabel(c.business_category)}
                          </span>
                        </div>
                        <p className="text-xs font-mono text-sky-600 mt-0.5">/{c.slug}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleDownloadQR(c.slug)}
                        className="px-3 py-1.5 bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
                        title="Unduh QR Code Toko Ini"
                      >
                        <Download className="w-3.5 h-3.5" /> Unduh QR
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyLink(clientUrl, String(c.id))}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                          isCopied
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                        title="Salin Tautan"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Tersalin!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Salin Link
                          </>
                        )}
                      </button>
                      <a
                        href={clientUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Preview
                      </a>
                      <button
                        type="button"
                        onClick={() => handleEditClick(c)}
                        className="px-3 py-1.5 bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
                        title="Edit Data Klien"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteClient(c)}
                        disabled={isDeletingThis}
                        className="px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-50"
                        title="Hapus Klien"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> {isDeletingThis ? 'Menghapus...' : 'Hapus'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Admin */}
        <footer className="pt-6 pb-12 text-center text-xs text-slate-400 border-t border-slate-200">
          <p className="font-semibold text-slate-600">UlasPintar Management System</p>
          <p className="text-[11px] mt-1">
            Created with passion by <span className="font-bold text-sky-600">Alfaris Solution</span>
          </p>
        </footer>

      </div>
    </div>
  );
}