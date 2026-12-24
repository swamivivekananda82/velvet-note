import { forwardRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, Gift, Crown } from 'lucide-react';
import type { CardTemplate, FontStyle } from '../data/cardTemplates';
import type { SoundMood } from '../utils/soundEffects';

export interface CardData {
  recipient: string;
  sender: string;
  title: string;
  message: string;
  promise: string;
  fontStyle: FontStyle;
  showBadge: boolean;
  photoUrl?: string;
  photoOpacity?: number;
  sticker?: string;
  soundMood?: SoundMood;
  bgMusicUrl?: string;
  unlockAt?: string;
  voiceNoteUrl?: string;
  recipientColor?: string;
  titleColor?: string;
  messageColor?: string;
  promiseColor?: string;
  senderColor?: string;
  recipientBold?: boolean;
  recipientItalic?: boolean;
  titleBold?: boolean;
  titleItalic?: boolean;
  messageBold?: boolean;
  messageItalic?: boolean;
  promiseBold?: boolean;
  promiseItalic?: boolean;
  senderBold?: boolean;
  senderItalic?: boolean;
}

interface CardPreviewProps {
  template: CardTemplate;
  data: CardData;
  interactive?: boolean;
}

export const CardPreview = forwardRef<HTMLDivElement, CardPreviewProps>(
  ({ template, data, interactive = true }, ref) => {
    const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      if (!interactive) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      setTilt({ rotateX: -y * 10, rotateY: x * 10 });
    };

    const handleMouseLeave = () => {
      if (!interactive) return;
      setTilt({ rotateX: 0, rotateY: 0 });
    };

    const titleFontClass =
      data.fontStyle === 'serif'
        ? 'font-serif-display'
        : data.fontStyle === 'script'
          ? 'font-script text-4xl sm:text-5xl'
          : 'font-sans tracking-tight';

    const CategoryIcon =
      template.category === 'apology'
        ? Heart
        : template.category === 'birthday'
          ? Gift
          : Crown;

    return (
      <motion.div
        className="perspective-[1200px] w-full max-w-[440px] mx-auto"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={{
          rotateX: tilt.rotateX,
          rotateY: tilt.rotateY,
        }}
        transition={{ type: 'spring', stiffness: 220, damping: 20 }}
      >
        {/* Outer gradient border frame */}
        <div
          ref={ref}
          className="relative rounded-3xl p-[2px] shadow-2xl overflow-hidden"
          style={{
            background: template.borderGradient,
            boxShadow: `0 25px 60px -15px rgba(0,0,0,0.75)`,
          }}
        >
          {/* Inner card surface */}
          <div
            className="relative rounded-[22px] p-7 sm:p-9 min-h-[520px] flex flex-col justify-between overflow-hidden"
            style={{
              background: template.bgGradient,
              color: template.textColor,
            }}
          >
            {/* Uploaded Photo Background Layer (with adjustable opacity, default 50%) */}
            {data.photoUrl && (
              <img
                src={data.photoUrl}
                alt="Card background"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover"
                style={{ opacity: (data.photoOpacity ?? 50) / 100 }}
              />
            )}

            {/* Subtle decorative radial glow */}
            <div
              className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl opacity-25"
              style={{ backgroundColor: template.accentColor }}
            />
            <div
              className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full blur-3xl opacity-15"
              style={{ backgroundColor: template.accentColor }}
            />

            {/* Delicate SVG Corner Flourishes */}
            <svg
              className="pointer-events-none absolute top-3 left-3 w-8 h-8 opacity-35"
              viewBox="0 0 32 32"
              fill="none"
            >
              <path
                d="M2 16V4a2 2 0 0 1 2-2h12"
                stroke={template.accentColor}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <svg
              className="pointer-events-none absolute bottom-3 right-3 w-8 h-8 opacity-35"
              viewBox="0 0 32 32"
              fill="none"
            >
              <path
                d="M30 16v12a2 2 0 0 1-2 2H16"
                stroke={template.accentColor}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>

            {/* Top header */}
            <div className="relative z-10 flex items-center justify-between">
              <span
                className={`text-xs uppercase tracking-[0.2em] opacity-80 ${
                  data.recipientBold !== false ? 'font-semibold' : 'font-normal'
                } ${data.recipientItalic ? 'italic' : ''}`}
                style={{ color: data.recipientColor || template.accentColor }}
              >
                {data.recipient ? `To: ${data.recipient}` : 'To: Someone Special'}
              </span>

              {data.showBadge && (
                <div
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md border border-white/10"
                  style={{
                    backgroundColor: template.badgeBg,
                    color: template.accentColor,
                  }}
                >
                  <CategoryIcon className="w-3.5 h-3.5" />
                  <span>{template.name}</span>
                </div>
              )}
            </div>

            {/* Centerpiece */}
            <div className="relative z-10 my-auto py-8 text-center space-y-5">
              <div className="flex justify-center">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center border border-white/15 shadow-inner"
                  style={{ backgroundColor: template.badgeBg }}
                >
                  <Sparkles
                    className="w-5 h-5"
                    style={{ color: template.accentColor }}
                  />
                </div>
              </div>

              <h2
                className={`text-3xl sm:text-4xl leading-tight ${titleFontClass} ${
                  data.titleBold !== false ? 'font-bold' : 'font-normal'
                } ${data.titleItalic ? 'italic' : ''}`}
                style={{ color: data.titleColor || template.textColor }}
              >
                {data.title || template.defaultTitle}
              </h2>

              <div
                className="w-16 h-[2px] mx-auto rounded-full opacity-60"
                style={{ backgroundColor: template.accentColor }}
              />

              <p
                className={`text-sm sm:text-base leading-relaxed opacity-90 whitespace-pre-line max-w-[34ch] mx-auto ${
                  data.messageBold ? 'font-bold' : 'font-normal'
                } ${data.messageItalic ? 'italic' : ''}`}
                style={{ color: data.messageColor || template.textColor }}
              >
                {data.message || template.defaultMessage}
              </p>

              {data.promise && (
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm border border-white/15 mt-2 ${
                    data.promiseBold !== false ? 'font-medium' : 'font-normal'
                  } ${data.promiseItalic ? 'italic' : ''}`}
                  style={{
                    backgroundColor: template.badgeBg,
                    color: data.promiseColor || template.accentColor,
                  }}
                >
                  <span>🕊️</span>
                  <span>{data.promise}</span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="relative z-10 flex items-end justify-between pt-4 border-t border-white/10">
              <div>
                <p className="text-[11px] uppercase tracking-widest opacity-55">
                  With Love
                </p>
                <p
                  className={`font-script text-2xl mt-0.5 ${
                    data.senderBold ? 'font-bold' : ''
                  } ${data.senderItalic ? 'italic' : ''}`}
                  style={{ color: data.senderColor || template.accentColor }}
                >
                  {data.sender || 'Always Yours'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {data.sticker && (
                  <span className="text-2xl drop-shadow-md select-none">
                    {data.sticker}
                  </span>
                )}
                <span className="text-[10px] uppercase tracking-widest opacity-40">
                  VelvetNote
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }
);

CardPreview.displayName = 'CardPreview';
