'use client';

import React, { Suspense, useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { supabase, ClientData } from '@/lib/supabase';
import {
  Star,
  MessageCircle,
  ExternalLink,
  Check,
  Gift,
  Copy,
  RefreshCw,
} from 'lucide-react';
import confetti from 'canvas-confetti';

const ratings = [
  '',
  'Sangat Tidak Puas 😞',
  'Kurang Puas 🙁',
  'Cukup / Biasa Saja 😐',
  'Puas & Bagus! 😊',
  'Luar Biasa Memuaskan! 🌟',
];

const CATEGORY_SUBTITLES: Record<string, string> = {
  fnb: 'Cukup 10 detik, cerita pengalaman makan & pelayanan kami sangat berarti buat kami!',
  service: 'Bantu kami menjaga kualitas layanan terbaik melalui ulasan singkat Anda.',
  retail: 'Cukup 10 detik, ulasan Anda membantu kami terus menyediakan produk terbaik.',
  health: 'Ulasan singkat Anda membantu kami terus meningkatkan kualitas layanan dan kenyamanan.',
  beauty: 'Puas dengan hasilnya? Ceritakan pengalaman Anda dalam 10 detik!',
  automotive: 'Bantu kami menjaga standar pengerjaan terbaik melalui ulasan singkat Anda.',
  hospitality: 'Terima kasih sudah berkunjung! Ceritakan pengalaman berkesan Anda di sini.',
  education: 'Ulasan Anda membantu kami terus memberikan pengalaman belajar yang lebih baik.',
  other: 'Cukup 10 detik, cerita pengalaman Anda sangat berarti buat kami!',
};

const CATEGORY_SNIPPETS: Record<string, string[]> = {
  fnb: [
    'Rasanya enak banget, porsinya pas, dan pelayanannya ramah. Pasti balik lagi!',
    'Tempatnya nyaman, bersih, dan makanannya datang cepat. Recommended!',
    'Menu andalannya juara, harga juga sangat bersahabat di kantong.',
    'Suka banget sama suasana dan rasa makanannya. Cocok buat kumpul bareng teman atau keluarga.',
    'Kualitas rasanya konsisten, penyajian rapi, dan stafnya responsif banget.',
    'Baru pertama coba dan langsung suka! Bumbunya pas dan fresh.',
    'Pelayanan cepat meskipun lagi ramai, rasanya juga tidak mengecewakan.',
    'Pilihan menunya variatif dan semuanya enak. Layak dapat bintang 5!',
  ],
  service: [
    'Pelayanan sangat ramah, responsif, dan hasilnya sesuai ekspektasi. Mantap!',
    'Pengerjaan cepat, rapi, dan komunikasinya jelas dari awal sampai selesai.',
    'Sangat profesional dan terpercaya, harga juga transparan. Recommended!',
    'Puas banget dengan hasilnya, stafnya sabar menjelaskan setiap detail.',
    'Solusi yang diberikan sangat membantu dan eksekusinya tepat waktu.',
    'Pengalaman yang sangat menyenangkan, pasti pakai jasanya lagi lain waktu.',
    'Rapi, cepat, dan ramah. Salah satu layanan terbaik yang pernah saya coba.',
    'Pelayanan juara, worth it banget dengan kualitas yang didapat!',
  ],
  retail: [
    'Barangnya lengkap, kualitas bagus, dan harganya bersaing. Belanja di sini nyaman!',
    'Pelayanan ramah dan sangat membantu saat pilih produk. Recommended!',
    'Produknya original dan kondisi sangat baik, pasti langganan di sini.',
    'Tempatnya rapi, gampang cari barang yang dibutuhkan, proses bayar juga cepat.',
    'Harga jujur, pilihan produk banyak, dan penjualnya sangat ramah.',
    'Puas banget belanja di sini, semua sesuai dengan yang dicari.',
    'Stafnya informatif dan tidak pelit saran. Pengalaman belanja yang oke banget!',
    'Kualitas barang mantap, packing rapi, dan pelayanan memuaskan.',
  ],
  health: [
    'Pelayanan sangat ramah, tempatnya bersih, dan penjelasannya jelas serta menenangkan.',
    'Antrean tertib, staf responsif, dan sangat membantu. Terima kasih!',
    'Sangat puas dengan pelayanannya, profesional dan memperhatikan kenyamanan pasien.',
    'Suasananya bersih dan nyaman, penanganannya juga cepat dan tepat.',
    'Dokter dan stafnya ramah sekali, mau mendengarkan keluhan dengan sabar.',
    'Rekomendasi tempat pelayanan kesehatan yang amanah dan terpercaya.',
    'Proses pendaftaran mudah, pelayanannya sigap dan sangat ramah.',
    'Tempatnya rapi dan higienis, bikin merasa nyaman selama kunjungan.',
  ],
  beauty: [
    'Hasilnya rapi dan memuaskan banget! Stafnya ramah dan tempatnya nyaman.',
    'Suka banget dengan pelayanannya, detail dan sesuai dengan yang diminta.',
    'Tempatnya bersih, wangi, dan bikin rileks. Pasti bakal balik lagi!',
    'Rekomendasi banget! Hasilnya natural dan harganya sangat worth it.',
    'Pelayanan super ramah, pengerjaan telaten, dan tidak buru-buru.',
    'Puas banget sama hasilnya, langsung bikin makin percaya diri!',
    'Stafnya komunikatif dan ngerti banget keinginan pelanggan. Bintang 5!',
    'Pengalaman perawatan yang menyenangkan dari awal sampai selesai.',
  ],
  automotive: [
    'Pengerjaan rapi, mekanik jujur dan ramah, harga juga transparan. Mantap!',
    'Pelayanannya cepat dan tepat, masalah kendaraan langsung beres!',
    'Bengkel langganan yang bisa dipercaya, selalu kasih penjelasan yang jelas.',
    'Sangat puas dengan hasilnya, kendaraan jadi jauh lebih nyaman dipakai.',
    'Tempat tunggu bersih dan nyaman, proses pengerjaan juga tidak bertele-tele.',
    'Mekaniknya teliti dan tidak asal ganti sparepart. Recommended banget!',
    'Harga masuk akal dengan kualitas kerja yang rapi dan profesional.',
    'Responsif, cepat, dan hasilnya memuaskan. Sukses terus!',
  ],
  hospitality: [
    'Tempatnya bersih, nyaman, dan suasananya sangat menyenangkan. Cocok buat liburan!',
    'Pelayanan stafnya ramah dan sangat membantu selama kami berkunjung.',
    'Fasilitas lengkap dan terawat dengan baik, pengalaman yang berkesan!',
    'Lokasinya strategis dan suasananya tenang. Pasti datang lagi lain waktu.',
    'Sangat puas dengan kebersihan dan keramahtamahan di sini. Recommended!',
    'Pengalaman menginap/berkunjung yang luar biasa nyaman untuk keluarga.',
    'Check-in mudah, tempat rapi, dan pelayanannya cepat tanggap.',
    'Suasananya bikin betah, benar-benar sepadan dengan harganya.',
  ],
  education: [
    'Materinya mudah dipahami, penyampaiannya santai tapi tetap berbobot. Keren!',
    'Pengajarnya ramah, sabar, dan sangat menguasai bidangnya. Recommended!',
    'Suasana belajarnya nyaman dan interaktif, bikin makin semangat belajar.',
    'Sangat membantu meningkatkan skill dan wawasan. Worth it banget!',
    'Ilmunya langsung bisa dipraktikkan, pelayanannya juga sangat profesional.',
    'Penjelasan detail dan terbuka untuk diskusi. Pengalaman belajar terbaik!',
    'Fasilitas nyaman dan jadwalnya tertib. Pasti ikut program lainnya nanti.',
    'Bukan cuma teori, tapi juga penuh praktik yang relevan. Mantap!',
  ],
  other: [
    'Pelayanan ramah banget, tempatnya nyaman dan bersih. Recommended!',
    'Pengerjaan cepat, harga transparan, dan hasilnya sangat memuaskan.',
    'Pengalaman yang sangat menyenangkan, pasti bakal langganan lagi!',
    'Sangat profesional dan responsif, layak dapat bintang 5!',
    'Kualitas terjaga dan stafnya sangat membantu. Sukses terus!',
    'Puas banget dengan pelayanan yang diberikan, ramah dan tepat waktu.',
    'Rekomendasi terbaik di sini, tidak mengecewakan sama sekali.',
    'Komunikasi enak, proses mudah, dan hasilnya sesuai harapan.',
  ],
};

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function ReviewContent() {
  const params = useParams();
  const slug = params?.slug as string;

  const [client, setClient] = useState<ClientData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentRating, setCurrentRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);

  const [snippetPool, setSnippetPool] = useState<string[]>([]);
  const [displayedSnippets, setDisplayedSnippets] = useState<string[]>([]);
  const [selectedSnippet, setSelectedSnippet] = useState('');
  const [copied, setCopied] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const pickRandomSnippets = useCallback((pool: string[]) => {
    const shuffled = shuffleArray(pool);
    const picked = shuffled.slice(0, 3);
    setDisplayedSnippets(picked);
    if (picked.length > 0) {
      setSelectedSnippet(picked[0]);
    }
  }, []);

  useEffect(() => {
    async function loadData() {
      if (!slug) return;
      try {
        const { data, error } = await supabase
          .from('clients')
          .select('*')
          .eq('slug', slug)
          .maybeSingle();

        if (!error && data) {
          setClient(data);

          const categoryKey =
            data.business_category && CATEGORY_SNIPPETS[data.business_category]
              ? data.business_category
              : 'other';

          const customSnippets = Array.isArray(data.review_snippets)
            ? data.review_snippets.filter((s: string) => s && s.trim().length > 0)
            : [];

          // Gabungkan template custom admin + bank template kategori, hapus duplikat
          const mergedPool = Array.from(
            new Set([...customSnippets, ...CATEGORY_SNIPPETS[categoryKey]])
          );

          setSnippetPool(mergedPool);
          pickRandomSnippets(mergedPool);
        }
      } catch (err) {
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [slug, pickRandomSnippets]);

  const handleRatingSelect = (score: number) => {
    setCurrentRating(score);
    if (score >= 4) {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
    }
  };

  const handleShuffleSnippets = () => {
    if (snippetPool.length > 0) {
      pickRandomSnippets(snippetPool);
      setCopied(false);
    }
  };

  const handleCopySnippet = (text: string) => {
    setSelectedSnippet(text);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleGoToGoogle = async () => {
    if (selectedSnippet) {
      await navigator.clipboard.writeText(selectedSnippet);
    }
    setRedirecting(true);
    setTimeout(() => {
      if (client?.google_review_url) {
        window.location.href = client.google_review_url;
      }
    }, 1200);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-600"></div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 text-center">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 max-w-sm w-full shadow-sm">
          <p className="text-lg font-bold text-slate-800">Toko Tidak Ditemukan</p>
          <p className="text-sm text-slate-500 mt-2">Pastikan tautan ulasan sudah sesuai.</p>
        </div>
      </div>
    );
  }

  const initialName = client.business_name
    ? client.business_name.substring(0, 2).toUpperCase()
    : 'UP';

  const subtitleText =
    CATEGORY_SUBTITLES[client.business_category || 'other'] || CATEGORY_SUBTITLES.other;

  const waMessage = encodeURIComponent(
    `Halo ${client.business_name}, saya memberikan rating ${currentRating} bintang dengan saran layanan:`
  );

  const activeStarPreview = hoveredRating || currentRating;

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 text-center relative overflow-hidden">
        
        {redirecting && (
          <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4 shadow-sm animate-bounce">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Ulasan Berhasil Disalin!</h3>
            <p className="text-xs text-slate-500 mt-2 max-w-xs leading-relaxed">
              Membuka Google Maps... Silakan <b>Tempel / Paste</b> ulasan di kolom bintang.
            </p>
          </div>
        )}

        {/* Logo Bisnis */}
        <div className="flex justify-center mb-4">
          {client.logo_url ? (
            <div className="w-24 h-24 rounded-full p-1 bg-white border-2 border-slate-200 shadow-md flex items-center justify-center overflow-hidden">
              <img
                src={client.logo_url}
                alt={client.business_name}
                className="w-full h-full object-cover rounded-full"
              />
            </div>
          ) : (
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-sky-600 to-sky-400 text-white font-black text-3xl flex items-center justify-center shadow-md border-2 border-white">
              {initialName}
            </div>
          )}
        </div>

        <span className="inline-block bg-sky-50 text-sky-600 font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider mb-2">
          {client.business_name}
        </span>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
          {client.page_title}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-2 mb-5">
          {subtitleText}
        </p>

        {/* Banner Reward Tampil di Awal sebagai Pendorong Konversi */}
        {client.reward_text && currentRating < 4 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 mb-5 flex items-center gap-2.5 text-left">
            <Gift className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <p className="text-xs font-semibold text-emerald-800 leading-snug">
              {client.reward_text}
            </p>
          </div>
        )}

        {/* Rating Bintang */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-6">
          <div
            className="flex justify-center gap-2 mb-2"
            onMouseLeave={() => setHoveredRating(0)}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoveredRating(star)}
                onClick={() => handleRatingSelect(star)}
                className="transition-transform hover:scale-110 active:scale-125 focus:outline-none"
                aria-label={`Beri ${star} bintang`}
              >
                <Star
                  className={
                    star <= activeStarPreview
                      ? 'w-9 h-9 sm:w-10 sm:h-10 fill-amber-400 text-amber-400 drop-shadow-sm transition-colors'
                      : 'w-9 h-9 sm:w-10 sm:h-10 text-amber-200 fill-amber-50/60 transition-colors'
                  }
                />
              </button>
            ))}
          </div>
          <p className="text-xs font-semibold text-slate-600 min-h-[1.25rem]">
            {ratings[activeStarPreview] || 'Ketuk bintang sesuai penilaian Anda'}
          </p>
          {currentRating === 0 && (
            <div className="flex justify-between text-[10px] text-slate-400 px-3 mt-1.5 font-medium">
              <span>Kurang</span>
              <span>Sangat Puas</span>
            </div>
          )}
        </div>

        {/* Alur Bintang 4 - 5: Google Maps */}
        {currentRating >= 4 && (
          <div className="space-y-4">
            {client.reward_text && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-start gap-2.5 text-left">
                <Gift className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs font-semibold text-emerald-800 leading-relaxed">
                  {client.reward_text}
                </p>
              </div>
            )}

            {displayedSnippets.length > 0 && (
              <div className="text-left bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <p className="text-xs font-bold text-slate-700">
                    💡 Pilih ulasan cepat (acak otomatis):
                  </p>
                  <button
                    type="button"
                    onClick={handleShuffleSnippets}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 hover:text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 px-2.5 py-1 rounded-lg transition active:scale-95 flex-shrink-0"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Acak
                  </button>
                </div>

                <div className="space-y-2">
                  {displayedSnippets.map((snippet, idx) => (
                    <button
                      key={`${idx}-${snippet.slice(0, 10)}`}
                      type="button"
                      onClick={() => handleCopySnippet(snippet)}
                      className={`w-full text-left text-xs p-3 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                        selectedSnippet === snippet
                          ? 'border-sky-500 bg-sky-50 text-sky-900 font-semibold shadow-sm'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="flex-1 leading-relaxed">&ldquo;{snippet}&rdquo;</span>
                      {selectedSnippet === snippet ? (
                        <Check className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                      )}
                    </button>
                  ))}
                </div>

                {copied ? (
                  <p className="text-[11px] font-semibold text-emerald-600 flex items-center justify-center gap-1 mt-2.5">
                    <Check className="w-3.5 h-3.5" /> Teks tersalin! Tinggal tempel di Google Maps.
                  </p>
                ) : (
                  <p className="text-[10px] text-slate-400 text-center mt-2.5">
                    Tips: Anda juga bebas mengedit 1–2 kata di Google Maps sesuai pengalaman asli.
                  </p>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoToGoogle}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all text-sm active:scale-[0.98]"
            >
              Salin & Buka Google Maps
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Alur Bintang 1 - 3: WhatsApp */}
        {currentRating > 0 && currentRating <= 3 && (
          <div className="space-y-3">
            <p className="text-xs text-rose-600 font-medium leading-relaxed bg-rose-50 border border-rose-200 p-3 rounded-xl">
              Mohon maaf atas ketidaknyamanannya. Masukan Anda sangat penting untuk perbaikan langsung pihak pengelola:
            </p>
            <a
              href={`https://wa.me/${client.whatsapp_number}?text=${waMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all text-sm active:scale-[0.98]"
            >
              <MessageCircle className="w-4 h-4" />
              Sampaikan Masukan via WhatsApp
            </a>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-slate-100 flex flex-col items-center justify-center gap-1 text-[11px] text-slate-400">
          <p className="font-medium">
            Powered by <span className="font-bold text-slate-600">UlasPintar</span>
          </p>
          <p className="text-[10px] text-slate-400 tracking-wide">
            Created by <span className="font-bold text-sky-600">Alfaris Solution</span>
          </p>
        </div>

      </div>
    </div>
  );
}

export default function ReviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-600"></div>
        </div>
      }
    >
      <ReviewContent />
    </Suspense>
  );
}