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
      particleCount: 90,
      spread: 80,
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="absolute top-5 left-5 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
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
              className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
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
              <p className="text-sm uppercase tracking-[0.25em] text-rose-200/80 mb-6">
                A Special Note For {data.recipient || 'You'}
              </p>

              {/* Interactive Wax-Sealed Envelope */}
              <motion.button
                onClick={handleOpenEnvelope}
                whileHover={{ scale: 1.03, y: -4 }}
                whileTap={{ scale: 0.97 }}
                className="relative w-full max-w-[360px] h-56 rounded-2xl bg-gradient-to-br from-rose-950 via-rose-900 to-stone-900 border border-rose-400/30 shadow-2xl flex flex-col items-center justify-center cursor-pointer group overflow-hidden"
              >
                {/* Envelope flap lines */}
                <div className="absolute inset-x-0 top-0 h-28 border-b border-rose-300/20 bg-gradient-to-b from-white/5 to-transparent rounded-b-[100%]" />

                {/* Wax Seal */}
                <motion.div
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ repeat: Infinity, duration: 2.2 }}
                  className="relative z-10 w-16 h-16 rounded-full bg-gradient-to-br from-rose-500 to-rose-700 shadow-lg shadow-rose-950/80 flex items-center justify-center border-2 border-rose-300/50"
                >
                  <Heart className="w-7 h-7 text-white fill-white" />
                </motion.div>

                <span className="relative z-10 mt-4 text-xs uppercase tracking-[0.2em] text-rose-200/90 group-hover:text-white transition">
                  Tap Seal to Open
                </span>
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="revealed-card"
              initial={{ scale: 0.75, opacity: 0, y: 60 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 180, damping: 18 }}
              className="w-full max-w-[440px] flex flex-col items-center gap-4"
            >
              <CardPreview template={template} data={data} interactive />

              <button
                onClick={() => setOpened(false)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-white/90 transition"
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
