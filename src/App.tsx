import { useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { motion, AnimatePresence } from 'framer-motion';
import { toPng } from 'html-to-image';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Download,
  MailOpen,
  Sparkles,
  Copy,
  Check,
  Wand2,
  Type,
  HeartHandshake,
  Share2,
  Link2,
  ImagePlus,
  Trash2,
  Music,
  Palette,
  MessageSquareHeart,
  SlidersHorizontal,
  QrCode,
  Mic,
  Square,
  Clock,
  X,
  LogIn,
  LogOut,
} from 'lucide-react';
import { encodeCardLink, decodeCardLink, type SharedCardPayload } from './utils/shareLink';
import { supabase, generateShortId } from './lib/supabase';
import { AuthModal } from './components/AuthModal';
import {
  CARD_TEMPLATES,
  CATEGORY_META,
  QUICK_MESSAGES,
  STICKER_OPTIONS,
  type CardCategory,
  type CardTemplate,
  type FontStyle,
} from './data/cardTemplates';
import type { SoundMood } from './utils/soundEffects';
import { CardPreview, type CardData } from './components/CardPreview';
import { FloatingParticles } from './components/FloatingParticles';
import { EnvelopeRevealModal } from './components/EnvelopeRevealModal';

type StudioTab = 'design' | 'message' | 'media';

export function App() {
  const [cloudCard, setCloudCard] = useState<SharedCardPayload | null>(null);
  const [loadingCloudCard, setLoadingCloudCard] = useState(() =>
    new URLSearchParams(window.location.search).has('id')
  );

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('id');
    if (!id || !supabase) {
      setLoadingCloudCard(false);
      return;
    }
    supabase
      .from('cards')
      .select('template_id, data')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        if (data) {
          setCloudCard({
            templateId: data.template_id,
            data: data.data as CardData,
          });
        }
        setLoadingCloudCard(false);
      });
  }, []);

  const sharedPayload = cloudCard ?? decodeCardLink(window.location.search);
  const sharedTemplate = sharedPayload
    ? CARD_TEMPLATES.find((t) => t.id === sharedPayload.templateId) ??
      CARD_TEMPLATES[0]
    : null;

  if (loadingCloudCard) {
    return (
      <div className="min-h-screen bg-[#120b14] text-amber-200 flex items-center justify-center text-sm">
        Opening your VelvetNote...
      </div>
    );
  }

  if (sharedPayload && sharedTemplate) {
    return (
      <div className="relative min-h-screen bg-[#120b14] text-[#fdf8f5]">
        <FloatingParticles category={sharedTemplate.category} />
        <EnvelopeRevealModal
          isOpen={true}
          onClose={() => {}}
          template={sharedTemplate}
          data={sharedPayload.data}
          standalone={true}
        />
      </div>
    );
  }

  const [category, setCategory] = useState<CardCategory>('apology');
  const [activeTab, setActiveTab] = useState<StudioTab>('design');
  const categoryTemplates = CARD_TEMPLATES.filter((t) => t.category === category);
  const [selectedTemplate, setSelectedTemplate] = useState<CardTemplate>(
    CARD_TEMPLATES[0]
  );

  const [cardData, setCardData] = useState<CardData>({
    recipient: 'My Love',
    sender: 'Yours Always',
    title: CARD_TEMPLATES[0].defaultTitle,
    message: CARD_TEMPLATES[0].defaultMessage,
    promise: CARD_TEMPLATES[0].defaultPromise ?? '',
    fontStyle: 'serif',
    showBadge: true,
    photoUrl: undefined,
    photoOpacity: 50,
    sticker: '💌',
    soundMood: 'romantic',
  });

  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleCategoryChange = (nextCategory: CardCategory) => {
    setCategory(nextCategory);
    const firstTemplate = CARD_TEMPLATES.find((t) => t.category === nextCategory)!;
    setSelectedTemplate(firstTemplate);
    setCardData((prev) => ({
      ...prev,
      title: firstTemplate.defaultTitle,
      message: firstTemplate.defaultMessage,
      promise: firstTemplate.defaultPromise ?? '',
    }));
  };

  const handleTemplateSelect = (template: CardTemplate) => {
    setSelectedTemplate(template);
    setCardData((prev) => ({
      ...prev,
      title: template.defaultTitle,
      message: template.defaultMessage,
      promise: template.defaultPromise ?? '',
    }));
  };

  const handleDownloadPng = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement('a');
      link.download = `velvetnote-${selectedTemplate.id}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export card:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyText = async () => {
    const text = `${cardData.title}\n\n${cardData.message}${
      cardData.promise ? `\n\n🕊️ ${cardData.promise}` : ''
    }\n\n— ${cardData.sender}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const uploadBlobToStorage = async (
    blobUrl: string,
    prefix: string
  ): Promise<string | undefined> => {
    if (!supabase || !user || !blobUrl.startsWith('blob:')) return blobUrl;
    try {
      const res = await fetch(blobUrl);
      const blob = await res.blob();
      const ext = blob.type.includes('webm')
        ? 'webm'
        : blob.type.includes('mp3') || blob.type.includes('mpeg')
          ? 'mp3'
          : 'wav';
      const path = `${user.id}/${prefix}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from('card-media')
        .upload(path, blob, { upsert: true });
      if (error) return undefined;
      const { data } = supabase.storage.from('card-media').getPublicUrl(path);
      return data.publicUrl;
    } catch {
      return undefined;
    }
  };

  const getShareableUrl = async (): Promise<string> => {
    if (supabase && user) {
      const shortId = generateShortId(6);
      const cloudData: CardData = { ...cardData };
      if (cloudData.voiceNoteUrl?.startsWith('blob:')) {
        cloudData.voiceNoteUrl = await uploadBlobToStorage(
          cloudData.voiceNoteUrl,
          'voice'
        );
      }
      if (cloudData.bgMusicUrl?.startsWith('blob:')) {
        cloudData.bgMusicUrl = await uploadBlobToStorage(
          cloudData.bgMusicUrl,
          'music'
        );
      }
      const { error } = await supabase.from('cards').insert({
        id: shortId,
        user_id: user.id,
        template_id: selectedTemplate.id,
        data: cloudData,
      });
      if (!error) {
        const url = new URL(window.location.href);
        url.search = '';
        url.hash = '';
        url.searchParams.set('id', shortId);
        return url.toString();
      }
    }
    return encodeCardLink({
      templateId: selectedTemplate.id,
      data: cardData,
    });
  };

  const handleShareWhatsApp = async () => {
    const shareUrl = await getShareableUrl();
    const intro = `I made a special card for you${
      cardData.recipient ? `, ${cardData.recipient}` : ''
    } 💌 Open it here:\n`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(intro + shareUrl)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyShareLink = async () => {
    const shareUrl = await getShareableUrl();
    await navigator.clipboard.writeText(shareUrl);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCardData((prev) => ({
          ...prev,
          photoUrl: reader.result as string,
          photoOpacity: prev.photoOpacity ?? 50,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleBgMusicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCardData((prev) => ({ ...prev, bgMusicUrl: url }));
  };

  const handleToggleRecording = async () => {
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setCardData((prev) => ({ ...prev, voiceNoteUrl: url }));
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      alert('Microphone permission is required to record a voice note.');
    }
  };

  const handleDownloadQr = () => {
    const canvas = document.getElementById('velvet-qr-canvas') as HTMLCanvasElement | null;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `velvetnote-qr-${selectedTemplate.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const meta = CATEGORY_META[category];

  if (supabase && !user) {
    return (
      <div className="relative min-h-screen bg-[#120b14] text-[#fdf8f5]">
        <FloatingParticles category="apology" />
        <AuthModal isOpen={true} onClose={() => {}} requiredGate={true} />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#120b14] text-[#fdf8f5] selection:bg-rose-500/30">
      {/* Warm Champagne & Plum Ambient Orbs */}
      <div
        className="pointer-events-none fixed inset-0 transition-colors duration-700"
        style={{
          background: `radial-gradient(circle at 15% 15%, ${meta.glowColor}, transparent 45%), radial-gradient(circle at 85% 80%, rgba(245, 208, 169, 0.14), transparent 50%)`,
        }}
      />

      <FloatingParticles category={category} />

      {/* Top Brand Bar */}
      <header className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 via-pink-500 to-amber-400 flex items-center justify-center shadow-lg shadow-rose-500/25">
            <HeartHandshake className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-serif-display text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-rose-100 to-amber-200 bg-clip-text text-transparent">
              VelvetNote
            </h1>
            <p className="text-[11px] uppercase tracking-[0.2em] text-amber-200/60">
              Luxury Card Atelier
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {user ? (
            <button
              onClick={() => supabase?.auth.signOut()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white transition cursor-pointer"
              title={user.email ?? 'Signed in'}
            >
              <LogOut className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          ) : (
            <button
              onClick={() => setIsAuthOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-amber-300" />
              <span>Sign In</span>
            </button>
          )}

          <button
            onClick={() => setIsEnvelopeOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-rose-500/25 hover:opacity-95 transition cursor-pointer"
          >
            <MailOpen className="w-4 h-4" />
            <span>Preview Envelope</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Category Selector Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          {(Object.keys(CATEGORY_META) as CardCategory[]).map((cat) => {
            const active = cat === category;
            const info = CATEGORY_META[cat];
            return (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`relative text-left p-4 rounded-2xl border transition-all cursor-pointer overflow-hidden ${
                  active
                    ? 'border-amber-300/50 bg-white/[0.09] shadow-xl shadow-black/40'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{info.emoji}</span>
                  <div>
                    <p className="font-semibold text-sm text-white">
                      {info.label}
                    </p>
                    <p className="text-xs text-white/55 line-clamp-1">
                      {info.subtitle}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Tabbed Design Studio */}
          <section className="lg:col-span-7 bg-white/[0.04] border border-amber-200/15 rounded-3xl p-5 sm:p-6 backdrop-blur-2xl shadow-2xl shadow-black/50">
            {/* Studio Tabs */}
            <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-black/40 border border-white/10 mb-6">
              {[
                { id: 'design', label: '1. Design & Style', icon: Palette },
                { id: 'message', label: '2. Message', icon: MessageSquareHeart },
                { id: 'media', label: '3. Photo & Sound', icon: SlidersHorizontal },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as StudioTab)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-rose-500/90 to-amber-500/90 text-white shadow-md'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.label.split(' ')[1]}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              {activeTab === 'design' && (
                <motion.div
                  key="tab-design"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-6"
                >
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-amber-200/70 flex items-center gap-1.5 mb-3">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      Choose a Card Theme ({categoryTemplates.length} styles)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {categoryTemplates.map((tpl) => {
                        const isSelected = tpl.id === selectedTemplate.id;
                        return (
                          <button
                            key={tpl.id}
                            onClick={() => handleTemplateSelect(tpl)}
                            className={`text-left p-3 rounded-2xl border transition cursor-pointer ${
                              isSelected
                                ? 'border-amber-300 bg-white/15 shadow-lg'
                                : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.07]'
                            }`}
                          >
                            <div
                              className="h-3 w-full rounded-full mb-2"
                              style={{ background: tpl.borderGradient }}
                            />
                            <p className="text-xs sm:text-sm font-semibold">
                              {tpl.name}
                            </p>
                            <p className="text-[11px] text-white/50 mt-0.5 line-clamp-1">
                              {tpl.tagline}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sticker & Typography */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10">
                    <div>
                      <label className="block text-xs font-medium text-white/70 mb-2">
                        Card Sticker Stamp
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {STICKER_OPTIONS.map((st) => {
                          const active = (cardData.sticker ?? '') === st.emoji;
                          return (
                            <button
                              key={st.id}
                              onClick={() =>
                                setCardData({ ...cardData, sticker: st.emoji })
                              }
                              title={st.label}
                              className={`px-2.5 py-1.5 rounded-lg text-sm border transition cursor-pointer ${
                                active
                                  ? 'bg-rose-500/25 border-rose-400 text-white'
                                  : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                              }`}
                            >
                              {st.emoji || 'None'}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-white/70 mb-2 flex items-center gap-1.5">
                        <Type className="w-3.5 h-3.5 text-amber-300" />
                        Typography Style
                      </label>
                      <div className="flex gap-2">
                        {(['serif', 'script', 'sans'] as FontStyle[]).map((f) => (
                          <button
                            key={f}
                            onClick={() =>
                              setCardData({ ...cardData, fontStyle: f })
                            }
                            className={`flex-1 py-2 rounded-xl text-xs capitalize border transition cursor-pointer ${
                              cardData.fontStyle === f
                                ? 'bg-rose-500 border-rose-400 text-white font-medium'
                                : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                            }`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'message' && (
                <motion.div
                  key="tab-message"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-white/70">
                          To (Recipient)
                        </label>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setCardData({
                                ...cardData,
                                recipientBold: !(cardData.recipientBold !== false),
                              })
                            }
                            className={`px-1.5 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                              cardData.recipientBold !== false
                                ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                                : 'bg-white/5 border-white/10 text-white/50'
                            }`}
                          >
                            B
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setCardData({
                                ...cardData,
                                recipientItalic: !cardData.recipientItalic,
                              })
                            }
                            className={`px-1.5 py-0.5 rounded text-[11px] italic border cursor-pointer ${
                              cardData.recipientItalic
                                ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                                : 'bg-white/5 border-white/10 text-white/50'
                            }`}
                          >
                            I
                          </button>
                          <input
                            type="color"
                            title="Recipient text color"
                            value={cardData.recipientColor || selectedTemplate.accentColor}
                            onChange={(e) =>
                              setCardData({ ...cardData, recipientColor: e.target.value })
                            }
                            className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                          />
                        </div>
                      </div>
                      <input
                        type="text"
                        value={cardData.recipient}
                        onChange={(e) =>
                          setCardData({ ...cardData, recipient: e.target.value })
                        }
                        placeholder="e.g. Sarah, My Love"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none focus:border-amber-300 transition"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-white/70">
                          From (Your Name)
                        </label>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setCardData({
                                ...cardData,
                                senderBold: !cardData.senderBold,
                              })
                            }
                            className={`px-1.5 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                              cardData.senderBold
                                ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                                : 'bg-white/5 border-white/10 text-white/50'
                            }`}
                          >
                            B
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setCardData({
                                ...cardData,
                                senderItalic: !cardData.senderItalic,
                              })
                            }
                            className={`px-1.5 py-0.5 rounded text-[11px] italic border cursor-pointer ${
                              cardData.senderItalic
                                ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                                : 'bg-white/5 border-white/10 text-white/50'
                            }`}
                          >
                            I
                          </button>
                          <input
                            type="color"
                            title="Sender text color"
                            value={cardData.senderColor || selectedTemplate.accentColor}
                            onChange={(e) =>
                              setCardData({ ...cardData, senderColor: e.target.value })
                            }
                            className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                          />
                        </div>
                      </div>
                      <input
                        type="text"
                        value={cardData.sender}
                        onChange={(e) =>
                          setCardData({ ...cardData, sender: e.target.value })
                        }
                        placeholder="e.g. Alex"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none focus:border-amber-300 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-white/70">
                        Card Headline
                      </label>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setCardData({
                              ...cardData,
                              titleBold: !(cardData.titleBold !== false),
                            })
                          }
                          className={`px-1.5 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                            cardData.titleBold !== false
                              ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                              : 'bg-white/5 border-white/10 text-white/50'
                          }`}
                        >
                          B
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCardData({
                              ...cardData,
                              titleItalic: !cardData.titleItalic,
                            })
                          }
                          className={`px-1.5 py-0.5 rounded text-[11px] italic border cursor-pointer ${
                            cardData.titleItalic
                              ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                              : 'bg-white/5 border-white/10 text-white/50'
                          }`}
                        >
                          I
                        </button>
                        <input
                          type="color"
                          title="Headline text color"
                          value={cardData.titleColor || selectedTemplate.textColor}
                          onChange={(e) =>
                            setCardData({ ...cardData, titleColor: e.target.value })
                          }
                          className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                        />
                      </div>
                    </div>
                    <input
                      type="text"
                      value={cardData.title}
                      onChange={(e) =>
                        setCardData({ ...cardData, title: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none focus:border-amber-300 transition"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-white/70">
                        Your Heartfelt Message
                      </label>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-white/40 mr-1">
                          {cardData.message.length} chars
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCardData({
                              ...cardData,
                              messageBold: !cardData.messageBold,
                            })
                          }
                          className={`px-1.5 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                            cardData.messageBold
                              ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                              : 'bg-white/5 border-white/10 text-white/50'
                          }`}
                        >
                          B
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCardData({
                              ...cardData,
                              messageItalic: !cardData.messageItalic,
                            })
                          }
                          className={`px-1.5 py-0.5 rounded text-[11px] italic border cursor-pointer ${
                            cardData.messageItalic
                              ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                              : 'bg-white/5 border-white/10 text-white/50'
                          }`}
                        >
                          I
                        </button>
                        <input
                          type="color"
                          title="Message text color"
                          value={cardData.messageColor || selectedTemplate.textColor}
                          onChange={(e) =>
                            setCardData({ ...cardData, messageColor: e.target.value })
                          }
                          className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                        />
                      </div>
                    </div>
                    <textarea
                      rows={4}
                      value={cardData.message}
                      onChange={(e) =>
                        setCardData({ ...cardData, message: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm leading-relaxed focus:outline-none focus:border-amber-300 transition resize-none"
                    />

                    <div className="mt-2.5">
                      <p className="text-[11px] text-white/50 flex items-center gap-1 mb-2">
                        <Wand2 className="w-3 h-3 text-amber-300" />
                        Tap a quick starter:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {QUICK_MESSAGES[category].map((msg, idx) => (
                          <button
                            key={idx}
                            onClick={() =>
                              setCardData({ ...cardData, message: msg })
                            }
                            className="text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-white/80 transition cursor-pointer"
                          >
                            Starter #{idx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-white/70">
                        Special Promise / Note (Optional)
                      </label>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setCardData({
                              ...cardData,
                              promiseBold: !(cardData.promiseBold !== false),
                            })
                          }
                          className={`px-1.5 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                            cardData.promiseBold !== false
                              ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                              : 'bg-white/5 border-white/10 text-white/50'
                          }`}
                        >
                          B
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCardData({
                              ...cardData,
                              promiseItalic: !cardData.promiseItalic,
                            })
                          }
                          className={`px-1.5 py-0.5 rounded text-[11px] italic border cursor-pointer ${
                            cardData.promiseItalic
                              ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                              : 'bg-white/5 border-white/10 text-white/50'
                          }`}
                        >
                          I
                        </button>
                        <input
                          type="color"
                          title="Promise text color"
                          value={cardData.promiseColor || selectedTemplate.accentColor}
                          onChange={(e) =>
                            setCardData({ ...cardData, promiseColor: e.target.value })
                          }
                          className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                        />
                      </div>
                    </div>
                    <input
                      type="text"
                      value={cardData.promise}
                      onChange={(e) =>
                        setCardData({ ...cardData, promise: e.target.value })
                      }
                      placeholder="e.g. Dinner & your favorite dessert on me tonight"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none focus:border-amber-300 transition"
                    />
                  </div>
                </motion.div>
              )}

              {activeTab === 'media' && (
                <motion.div
                  key="tab-media"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-6"
                >
                  {/* Photo Upload */}
                  <div className="p-4 rounded-2xl bg-black/35 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase tracking-wider text-white/70 flex items-center gap-1.5">
                        <ImagePlus className="w-3.5 h-3.5 text-rose-400" />
                        Background Photo (PNG / JPG)
                      </label>
                      {cardData.photoUrl && (
                        <button
                          onClick={() =>
                            setCardData({ ...cardData, photoUrl: undefined })
                          }
                          className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium cursor-pointer transition">
                        <ImagePlus className="w-4 h-4" />
                        <span>
                          {cardData.photoUrl ? 'Change Photo' : 'Upload Photo'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                      </label>

                      {cardData.photoUrl && (
                        <div className="flex-1 min-w-[180px] flex items-center gap-3">
                          <span className="text-xs text-white/60 whitespace-nowrap">
                            Opacity: {cardData.photoOpacity ?? 50}%
                          </span>
                          <input
                            type="range"
                            min={10}
                            max={90}
                            value={cardData.photoOpacity ?? 50}
                            onChange={(e) =>
                              setCardData({
                                ...cardData,
                                photoOpacity: Number(e.target.value),
                              })
                            }
                            className="w-full accent-rose-500 cursor-pointer"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Sound Mood */}
                  <div className="p-4 rounded-2xl bg-black/35 border border-white/10 space-y-3">
                    <label className="text-xs font-semibold uppercase tracking-wider text-white/70 flex items-center gap-1.5">
                      <Music className="w-3.5 h-3.5 text-amber-300" />
                      Envelope Reveal Sound Mood
                    </label>
                    <div className="flex gap-2">
                      {(['romantic', 'celebration', 'calm'] as SoundMood[]).map(
                        (mood) => (
                          <button
                            key={mood}
                            onClick={() =>
                              setCardData({ ...cardData, soundMood: mood })
                            }
                            className={`flex-1 py-2.5 px-3 rounded-xl text-xs capitalize border transition cursor-pointer ${
                              (cardData.soundMood ?? 'romantic') === mood
                                ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-medium'
                                : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                            }`}
                          >
                            {mood}
                          </button>
                        )
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white cursor-pointer transition">
                        <Music className="w-3.5 h-3.5 text-amber-300" />
                        <span>
                          {cardData.bgMusicUrl ? 'Change Song' : 'Upload Song (MP3/WAV)'}
                        </span>
                        <input
                          type="file"
                          accept="audio/*"
                          onChange={handleBgMusicUpload}
                          className="hidden"
                        />
                      </label>
                      {cardData.bgMusicUrl && (
                        <button
                          onClick={() =>
                            setCardData({ ...cardData, bgMusicUrl: undefined })
                          }
                          className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove Song
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Voice Note Recorder */}
                  <div className="p-4 rounded-2xl bg-black/35 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase tracking-wider text-white/70 flex items-center gap-1.5">
                        <Mic className="w-3.5 h-3.5 text-rose-400" />
                        Voice Note Greeting (Local Preview)
                      </label>
                      {cardData.voiceNoteUrl && (
                        <button
                          onClick={() =>
                            setCardData({ ...cardData, voiceNoteUrl: undefined })
                          }
                          className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        onClick={handleToggleRecording}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
                          isRecording
                            ? 'bg-rose-600 border-rose-400 text-white animate-pulse'
                            : 'bg-white/10 hover:bg-white/15 border-white/15 text-white'
                        }`}
                      >
                        {isRecording ? (
                          <>
                            <Square className="w-3.5 h-3.5 fill-current" />
                            <span>Stop Recording</span>
                          </>
                        ) : (
                          <>
                            <Mic className="w-3.5 h-3.5" />
                            <span>
                              {cardData.voiceNoteUrl ? 'Re-record' : 'Record Voice'}
                            </span>
                          </>
                        )}
                      </button>

                      {cardData.voiceNoteUrl && (
                        <audio
                          controls
                          src={cardData.voiceNoteUrl}
                          className="h-8 max-w-[200px]"
                        />
                      )}
                    </div>
                  </div>

                  {/* Scheduled Countdown Unlock */}
                  <div className="p-4 rounded-2xl bg-black/35 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase tracking-wider text-white/70 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-300" />
                        Schedule Envelope Unlock (Optional)
                      </label>
                      {cardData.unlockAt && (
                        <button
                          onClick={() =>
                            setCardData({ ...cardData, unlockAt: undefined })
                          }
                          className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <input
                      type="datetime-local"
                      value={cardData.unlockAt ?? ''}
                      onChange={(e) =>
                        setCardData({
                          ...cardData,
                          unlockAt: e.target.value || undefined,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none focus:border-amber-300"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 text-xs text-white/75 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cardData.showBadge}
                      onChange={(e) =>
                        setCardData({
                          ...cardData,
                          showBadge: e.target.checked,
                        })
                      }
                      className="rounded accent-rose-500"
                    />
                    Show theme badge on card
                  </label>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Right: Live 3D Card Preview & Share Actions */}
          <section className="lg:col-span-5 flex flex-col items-center gap-4 lg:sticky lg:top-8">
            <CardPreview ref={cardRef} template={selectedTemplate} data={cardData} />

            <div className="w-full max-w-[440px] grid grid-cols-2 gap-3">
              <button
                onClick={handleShareWhatsApp}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-lg shadow-emerald-600/25 transition cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                WhatsApp
              </button>

              <button
                onClick={handleCopyShareLink}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-semibold transition cursor-pointer"
              >
                {linkCopied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-4 h-4" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>

            <div className="w-full max-w-[440px] grid grid-cols-3 gap-2.5">
              <button
                onClick={handleDownloadPng}
                disabled={isExporting}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 text-white/90 text-xs font-medium transition cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                {isExporting ? '...' : 'PNG'}
              </button>

              <button
                onClick={() => setIsQrOpen(true)}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 text-white/90 text-xs font-medium transition cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                QR Code
              </button>

              <button
                onClick={handleCopyText}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 text-white/90 text-xs font-medium transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      </main>

      <EnvelopeRevealModal
        isOpen={isEnvelopeOpen}
        onClose={() => setIsEnvelopeOpen(false)}
        template={selectedTemplate}
        data={cardData}
      />

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      {/* Printable QR Code Modal */}
      {isQrOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative bg-[#1b111e] border border-amber-200/20 rounded-3xl p-6 max-w-xs w-full text-center space-y-4 shadow-2xl">
            <button
              onClick={() => setIsQrOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-serif-display text-lg font-bold">
              Printable Card QR
            </h3>
            <p className="text-xs text-white/60">
              Scan to open the animated envelope reveal
            </p>
            <div className="inline-block p-3 bg-white rounded-2xl">
              <QRCodeCanvas
                id="velvet-qr-canvas"
                value={encodeCardLink({
                  templateId: selectedTemplate.id,
                  data: cardData,
                })}
                size={180}
                level="M"
              />
            </div>
            <button
              onClick={handleDownloadQr}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white text-xs font-semibold cursor-pointer hover:opacity-95 transition"
            >
              Download QR PNG
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
