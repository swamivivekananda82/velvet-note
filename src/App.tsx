import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { toPng } from 'html-to-image';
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
} from 'lucide-react';
import { encodeCardLink, decodeCardLink } from './utils/shareLink';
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

export function App() {
  const sharedPayload = decodeCardLink(window.location.search);
  const sharedTemplate = sharedPayload
    ? CARD_TEMPLATES.find((t) => t.id === sharedPayload.templateId) ??
      CARD_TEMPLATES[0]
    : null;

  if (sharedPayload && sharedTemplate) {
    return (
      <div className="relative min-h-screen bg-[#0f0a0e] text-[#fdf8f5]">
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
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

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

  const handleShareWhatsApp = () => {
    const shareUrl = encodeCardLink({
      templateId: selectedTemplate.id,
      data: cardData,
    });
    const intro = `I made a special card for you${
      cardData.recipient ? `, ${cardData.recipient}` : ''
    } 💌 Open it here:\n`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(intro + shareUrl)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyShareLink = async () => {
    const shareUrl = encodeCardLink({
      templateId: selectedTemplate.id,
      data: cardData,
    });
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

  const meta = CATEGORY_META[category];

  return (
    <div className="relative min-h-screen bg-[#0b070a] text-[#fdf8f5] selection:bg-rose-500/30">
      {/* Luxury Editorial Ambient Orbs */}
      <div
        className="pointer-events-none fixed inset-0 transition-colors duration-700"
        style={{
          background: `radial-gradient(circle at 20% 10%, ${meta.glowColor}, transparent 45%), radial-gradient(circle at 85% 80%, rgba(251, 191, 36, 0.12), transparent 50%)`,
        }}
      />

      <FloatingParticles category={category} />

      {/* Floating Glass Header */}
      <header className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="rounded-2xl border border-rose-200/15 bg-white/[0.04] backdrop-blur-2xl px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xl shadow-black/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center shadow-lg shadow-rose-500/20">
              <HeartHandshake className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-serif-display text-xl font-bold tracking-tight">
                VelvetNote
              </h1>
              <p className="text-xs text-white/55">
                Heartfelt Cards &amp; Wishes Studio
              </p>
            </div>
          </div>

          {/* Category Switcher */}
          <nav className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/5 border border-white/10">
            {(Object.keys(CATEGORY_META) as CardCategory[]).map((cat) => {
              const active = cat === category;
              return (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`relative px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active ? 'text-white' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="activeCategoryPill"
                      className="absolute inset-0 rounded-xl bg-white/15 border border-white/15"
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span>{CATEGORY_META[cat].emoji}</span>
                    <span>{CATEGORY_META[cat].label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Studio */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="mb-8 text-center sm:text-left">
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold">
            {meta.emoji} {meta.label}
          </h2>
          <p className="text-sm text-white/60 mt-1">{meta.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Customization Studio */}
          <section className="lg:col-span-7 space-y-6 bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-rose-200/15 rounded-3xl p-5 sm:p-7 backdrop-blur-2xl shadow-2xl shadow-black/50">
            {/* Template Picker */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-white/60 flex items-center gap-1.5 mb-3">
                <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                Choose a Card Design
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {categoryTemplates.map((tpl) => {
                  const isSelected = tpl.id === selectedTemplate.id;
                  return (
                    <button
                      key={tpl.id}
                      onClick={() => handleTemplateSelect(tpl)}
                      className={`text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                        isSelected
                          ? 'border-rose-400 bg-white/10 shadow-lg'
                          : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.06]'
                      }`}
                    >
                      <div
                        className="h-3 w-full rounded-full mb-2.5"
                        style={{ background: tpl.borderGradient }}
                      />
                      <p className="text-sm font-semibold">{tpl.name}</p>
                      <p className="text-xs text-white/50 mt-0.5">{tpl.tagline}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recipient & Sender */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-white/70 mb-1.5">
                  To (Recipient)
                </label>
                <input
                  type="text"
                  value={cardData.recipient}
                  onChange={(e) =>
                    setCardData({ ...cardData, recipient: e.target.value })
                  }
                  placeholder="e.g. Sarah, My Love"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none focus:border-rose-400 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/70 mb-1.5">
                  From (Your Name)
                </label>
                <input
                  type="text"
                  value={cardData.sender}
                  onChange={(e) =>
                    setCardData({ ...cardData, sender: e.target.value })
                  }
                  placeholder="e.g. Alex"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none focus:border-rose-400 transition"
                />
              </div>
            </div>

            {/* Headline */}
            <div>
              <label className="block text-xs font-medium text-white/70 mb-1.5">
                Card Headline
              </label>
              <input
                type="text"
                value={cardData.title}
                onChange={(e) =>
                  setCardData({ ...cardData, title: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none focus:border-rose-400 transition"
              />
            </div>

            {/* Message */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-white/70">
                  Your Heartfelt Message
                </label>
                <span className="text-[11px] text-white/40">
                  {cardData.message.length} chars
                </span>
              </div>
              <textarea
                rows={4}
                value={cardData.message}
                onChange={(e) =>
                  setCardData({ ...cardData, message: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm leading-relaxed focus:outline-none focus:border-rose-400 transition resize-none"
              />

              {/* Quick Message Starters */}
              <div className="mt-2.5">
                <p className="text-[11px] text-white/50 flex items-center gap-1 mb-2">
                  <Wand2 className="w-3 h-3 text-amber-300" />
                  Need inspiration? Tap a quick starter:
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_MESSAGES[category].map((msg, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCardData({ ...cardData, message: msg })}
                      className="text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-white/80 transition cursor-pointer"
                    >
                      Starter #{idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Optional Promise / Peace Offering */}
            <div>
              <label className="block text-xs font-medium text-white/70 mb-1.5">
                Special Promise / Note (Optional)
              </label>
              <input
                type="text"
                value={cardData.promise}
                onChange={(e) =>
                  setCardData({ ...cardData, promise: e.target.value })
                }
                placeholder="e.g. Dinner & your favorite dessert on me tonight"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none focus:border-rose-400 transition"
              />
            </div>

            {/* Photo Upload (PNG/JPG) & Opacity */}
            <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-3">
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
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium cursor-pointer transition">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{cardData.photoUrl ? 'Change Photo' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>

                {cardData.photoUrl && (
                  <div className="flex-1 min-w-[160px] flex items-center gap-3">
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

            {/* Sticker & Sound Mood */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  <Music className="w-3.5 h-3.5 text-amber-300" />
                  Envelope Sound Mood
                </label>
                <div className="flex gap-2">
                  {(['romantic', 'celebration', 'calm'] as SoundMood[]).map(
                    (mood) => (
                      <button
                        key={mood}
                        onClick={() =>
                          setCardData({ ...cardData, soundMood: mood })
                        }
                        className={`flex-1 py-1.5 px-2 rounded-lg text-xs capitalize border transition cursor-pointer ${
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
              </div>
            </div>

            {/* Typography & Badge */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
              <div className="flex items-center gap-2">
                <Type className="w-4 h-4 text-white/50" />
                <span className="text-xs text-white/60">Font:</span>
                {(['serif', 'script', 'sans'] as FontStyle[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setCardData({ ...cardData, fontStyle: f })}
                    className={`px-3 py-1 rounded-lg text-xs capitalize transition cursor-pointer ${
                      cardData.fontStyle === f
                        ? 'bg-rose-500 text-white font-medium'
                        : 'bg-white/5 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2 text-xs text-white/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cardData.showBadge}
                  onChange={(e) =>
                    setCardData({ ...cardData, showBadge: e.target.checked })
                  }
                  className="rounded accent-rose-500"
                />
                Show theme badge
              </label>
            </div>
          </section>

          {/* Right: Live 3D Card Preview & Actions */}
          <section className="lg:col-span-5 flex flex-col items-center gap-5 lg:sticky lg:top-8">
            <CardPreview ref={cardRef} template={selectedTemplate} data={cardData} />

            {/* Action Buttons */}
            <div className="w-full max-w-[440px] grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => setIsEnvelopeOpen(true)}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 text-white text-sm font-semibold shadow-lg shadow-rose-500/25 transition cursor-pointer"
              >
                <MailOpen className="w-4 h-4" />
                Envelope Reveal
              </button>

              <button
                onClick={handleDownloadPng}
                disabled={isExporting}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                {isExporting ? 'Exporting...' : 'Download PNG'}
              </button>
            </div>

            {/* Shareable Envelope Link & WhatsApp */}
            <div className="w-full max-w-[440px] grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={handleShareWhatsApp}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-lg shadow-emerald-600/20 transition cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                Share to WhatsApp
              </button>

              <button
                onClick={handleCopyShareLink}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-semibold transition cursor-pointer"
              >
                {linkCopied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-4 h-4" />
                    <span>Copy Envelope Link</span>
                  </>
                )}
              </button>
            </div>

            <button
              onClick={handleCopyText}
              className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-white transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied message to clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy message text for WhatsApp / SMS</span>
                </>
              )}
            </button>
          </section>
        </div>
      </main>

      <EnvelopeRevealModal
        isOpen={isEnvelopeOpen}
        onClose={() => setIsEnvelopeOpen(false)}
        template={selectedTemplate}
        data={cardData}
      />
    </div>
  );
}

export default App;
