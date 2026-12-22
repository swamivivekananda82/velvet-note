import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  X,
  Heart,
  RotateCcw,
  Volume2,
  VolumeX,
  Lock,
  Play,
} from 'lucide-react';
import { CATEGORY_META, type CardTemplate } from '../data/cardTemplates';
import { CardPreview, type CardData } from './CardPreview';
import { playEnvelopeOpenSound } from '../utils/soundEffects';

interface EnvelopeRevealModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: CardTemplate;
  data: CardData;
  standalone?: boolean;
}

function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hrs = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (days > 0) return `${days}d ${hrs}h ${mins}m ${secs}s`;
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function EnvelopeRevealModal({
  isOpen,
  onClose,
  template,
  data,
  standalone = false,
}: EnvelopeRevealModalProps) {
  const [opened, setOpened] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [reaction, setReaction] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [remainingMs, setRemainingMs] = useState<number>(0);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!data.unlockAt) {
      setRemainingMs(0);
      return;
    }
    const update = () => {
      const diff = new Date(data.unlockAt!).getTime() - Date.now();
      setRemainingMs(diff > 0 ? diff : 0);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [data.unlockAt]);

  const isLocked = remainingMs > 0;

  const handleOpenEnvelope = () => {
    if (isLocked) return;
    setOpened(true);
    if (soundEnabled) {
      if (data.voiceNoteUrl) {
        // Play only the recorded voice note so it doesn't clash with music/chime
        handleToggleVoiceNote();
      } else if (data.bgMusicUrl) {
        const bg = new Audio(data.bgMusicUrl);
        bg.loop = true;
        bgAudioRef.current = bg;
        bg.play().catch(() => {});
      } else {
        playEnvelopeOpenSound(data.soundMood ?? 'romantic');
      }
    }
    const colors = CATEGORY_META[template.category].confettiColors;
    confetti({
      particleCount: 95,
      spread: 85,
      origin: { y: 0.6 },
      colors,
    });
  };

  const handleReaction = (label: string) => {
    setReaction(label);
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.75 },
      colors: CATEGORY_META[template.category].confettiColors,
    });
  };

  const handleToggleVoiceNote = () => {
    if (!data.voiceNoteUrl) return;
    if (voiceAudioRef.current) {
      if (!voiceAudioRef.current.paused) {
        voiceAudioRef.current.pause();
        voiceAudioRef.current.currentTime = 0;
        setIsPlayingVoice(false);
        return;
      }
    }
    const audio = new Audio(data.voiceNoteUrl);
    voiceAudioRef.current = audio;
    audio.onended = () => setIsPlayingVoice(false);
    audio.play().catch(() => setIsPlayingVoice(false));
    setIsPlayingVoice(true);
  };

  const handleClose = () => {
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      voiceAudioRef.current = null;
    }
    if (bgAudioRef.current) {
      bgAudioRef.current.pause();
      bgAudioRef.current = null;
    }
    setIsPlayingVoice(false);
    setOpened(false);
    setReaction(null);
    onClose();
  };

  const reactionOptions =
    template.category === 'apology'
      ? ['I forgive you ❤️', 'Buy me dinner first 🍝']
      : ['Love this! 🥰', 'Thank you! 🎉'];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="fixed top-5 left-5 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer z-20"
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            title={soundEnabled ? 'Sound On' : 'Sound Off'}
          >
            {soundEnabled ? (
              <Volume2 className="w-5 h-5" />
            ) : (
              <VolumeX className="w-5 h-5 text-white/50" />
            )}
          </button>

          {!standalone && (
            <button
              onClick={handleClose}
              className="fixed top-5 right-5 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer z-20"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          {!opened ? (
            <motion.div
              key="envelope"
              initial={{ scale: 0.85, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: -30 }}
              className="flex flex-col items-center text-center max-w-md w-full"
            >
              <p className="text-xs sm:text-sm uppercase tracking-[0.28em] text-amber-200/80 mb-7 font-medium">
                A Special Note For {data.recipient || 'You'}
              </p>

              {/* Realistic Luxury Envelope */}
              <motion.button
                onClick={handleOpenEnvelope}
                whileHover={isLocked ? undefined : { scale: 1.03, y: -4 }}
                whileTap={isLocked ? undefined : { scale: 0.98 }}
                className={`relative w-full max-w-[380px] h-60 rounded-xl shadow-[0_30px_70px_rgba(0,0,0,0.85)] group overflow-hidden border border-amber-200/25 ${
                  isLocked ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'
                }`}
                style={{ background: template.bgGradient }}
              >
                <div className="absolute inset-2 rounded-lg border border-amber-200/15 pointer-events-none" />
                <div
                  className="absolute inset-0 opacity-35 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 50%, rgba(0,0,0,0.35) 100%)',
                  }}
                />

                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  viewBox="0 0 380 240"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,240 L190,115 L380,240"
                    fill="rgba(0,0,0,0.18)"
                    stroke="rgba(253,230,138,0.22)"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M0,0 L190,135 L380,0 Z"
                    fill="rgba(255,255,255,0.06)"
                    stroke="rgba(253,230,138,0.35)"
                    strokeWidth="1.5"
                  />
                </svg>

                <div className="relative z-10 flex flex-col items-center justify-center h-full pt-4">
                  <motion.div
                    animate={isLocked ? undefined : { scale: [1, 1.08, 1] }}
                    transition={{ repeat: Infinity, duration: 2.2 }}
                    className="w-16 h-16 rounded-full bg-gradient-to-br from-rose-500 via-rose-600 to-rose-800 shadow-[0_8px_25px_rgba(0,0,0,0.6)] flex items-center justify-center border-2 border-amber-300/70 ring-4 ring-rose-500/20"
                  >
                    {isLocked ? (
                      <Lock className="w-6 h-6 text-amber-100" />
                    ) : (
                      <Heart className="w-7 h-7 text-amber-100 fill-amber-100" />
                    )}
                  </motion.div>

                  <span className="mt-5 text-[11px] uppercase tracking-[0.22em] text-amber-100/90 font-medium">
                    {isLocked
                      ? `Opens in ${formatRemaining(remainingMs)}`
                      : 'Tap Wax Seal to Open'}
                  </span>
                </div>
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="revealed-card"
              initial={{ scale: 0.75, opacity: 0, y: 70 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 180, damping: 18 }}
              className="w-full max-w-[440px] flex flex-col items-center gap-4 my-auto py-8"
            >
              <CardPreview template={template} data={data} interactive />

              {data.voiceNoteUrl && (
                <button
                  onClick={handleToggleVoiceNote}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/20 border border-amber-300/40 text-amber-200 text-xs font-medium hover:bg-amber-500/30 transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {isPlayingVoice ? 'Stop Voice Note' : 'Play Voice Note'}
                </button>
              )}

              {/* Interactive Reaction & Reply to Sender */}
              <div className="w-full space-y-2.5">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {reaction ? (
                    <div className="px-4 py-2 rounded-full bg-rose-500/20 border border-rose-300/40 text-rose-100 text-xs font-medium">
                      Sent reaction: {reaction} ✨
                    </div>
                  ) : (
                    reactionOptions.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => handleReaction(opt)}
                        className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium text-white transition cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Write a reply to ${data.sender || 'sender'}...`}
                    className="flex-1 px-3.5 py-2 rounded-full bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-amber-300"
                  />
                  <button
                    onClick={() => {
                      const msg = replyText.trim() || reaction || 'I loved your VelvetNote! 💌';
                      window.open(
                        `https://wa.me/?text=${encodeURIComponent(msg)}`,
                        '_blank',
                        'noopener,noreferrer'
                      );
                    }}
                    className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition cursor-pointer whitespace-nowrap"
                  >
                    Reply on WhatsApp
                  </button>
                </div>
              </div>

              <button
                onClick={() => {
                  setOpened(false);
                  setReaction(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/15 text-xs font-medium text-white/75 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Replay Envelope
              </button>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
