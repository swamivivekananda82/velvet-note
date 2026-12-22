import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { X, Heart, RotateCcw, Volume2, VolumeX } from 'lucide-react';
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

export function EnvelopeRevealModal({
  isOpen,
  onClose,
  template,
  data,
  standalone = false,
}: EnvelopeRevealModalProps) {
  const [opened, setOpened] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const handleOpenEnvelope = () => {
    setOpened(true);
    if (soundEnabled) {
      playEnvelopeOpenSound(data.soundMood ?? 'romantic');
    }
    const colors = CATEGORY_META[template.category].confettiColors;
    confetti({
      particleCount: 95,
      spread: 85,
      origin: { y: 0.6 },
      colors,
    });
  };

  const handleClose = () => {
    setOpened(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="absolute top-5 left-5 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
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
              className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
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
                whileHover={{ scale: 1.03, y: -4 }}
                whileTap={{ scale: 0.98 }}
                className="relative w-full max-w-[380px] h-60 rounded-xl shadow-[0_30px_70px_rgba(0,0,0,0.85)] cursor-pointer group overflow-hidden border border-amber-200/25"
                style={{ background: template.bgGradient }}
              >
                {/* Inner gold trim */}
                <div className="absolute inset-2 rounded-lg border border-amber-200/15 pointer-events-none" />

                {/* Left & Right Envelope Folds */}
                <div
                  className="absolute inset-0 opacity-35 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 50%, rgba(0,0,0,0.35) 100%)',
                  }}
                />

                {/* Bottom Envelope Flap (V-fold) */}
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  viewBox="0 0 380 240"
                  preserveAspectRatio="none"
                >
                  {/* Side & Bottom Fold Lines */}
                  <path
                    d="M0,240 L190,115 L380,240"
                    fill="rgba(0,0,0,0.18)"
                    stroke="rgba(253,230,138,0.22)"
                    strokeWidth="1.2"
                  />
                  {/* Top Triangular Flap */}
                  <path
                    d="M0,0 L190,135 L380,0 Z"
                    fill="rgba(255,255,255,0.06)"
                    stroke="rgba(253,230,138,0.35)"
                    strokeWidth="1.5"
                  />
                </svg>

                {/* Gold-Rimmed Wax Seal at Flap Tip */}
                <div className="relative z-10 flex flex-col items-center justify-center h-full pt-4">
                  <motion.div
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ repeat: Infinity, duration: 2.2 }}
                    className="w-16 h-16 rounded-full bg-gradient-to-br from-rose-500 via-rose-600 to-rose-800 shadow-[0_8px_25px_rgba(0,0,0,0.6)] flex items-center justify-center border-2 border-amber-300/70 ring-4 ring-rose-500/20"
                  >
                    <Heart className="w-7 h-7 text-amber-100 fill-amber-100" />
                  </motion.div>

                  <span className="mt-5 text-[11px] uppercase tracking-[0.25em] text-amber-100/85 group-hover:text-white transition font-medium">
                    Tap Wax Seal to Open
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
              className="w-full max-w-[440px] flex flex-col items-center gap-4"
            >
              <CardPreview template={template} data={data} interactive />

              <button
                onClick={() => setOpened(false)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-white/90 transition cursor-pointer"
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
