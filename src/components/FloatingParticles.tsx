import { motion } from 'framer-motion';
import type { CardCategory } from '../data/cardTemplates';

interface FloatingParticlesProps {
  category: CardCategory;
}

const PARTICLE_COUNT = 14;

export function FloatingParticles({ category }: FloatingParticlesProps) {
  const symbols =
    category === 'apology'
      ? ['♥', '✦', '❀']
      : category === 'birthday'
      ? ['✦', '★', '🎉']
      : ['♥', '✧', '🥂'];

  const colorClass =
    category === 'apology'
      ? 'text-rose-400/20'
      : category === 'birthday'
      ? 'text-amber-300/20'
      : 'text-purple-300/20';

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {Array.from({ length: PARTICLE_COUNT }).map((_, i) => {
        const left = `${(i * 7.3 + 5) % 95}%`;
        const duration = 12 + (i % 5) * 3;
        const delay = (i % 7) * 1.2;
        const size = 12 + (i % 4) * 6;
        const symbol = symbols[i % symbols.length];

        return (
          <motion.span
            key={`${category}-${i}`}
            className={`absolute select-none ${colorClass}`}
            style={{ left, fontSize: size, bottom: '-10%' }}
            animate={{
              y: [0, -1100],
              x: [0, i % 2 === 0 ? 35 : -35, 0],
              rotate: [0, i % 2 === 0 ? 180 : -180],
              opacity: [0, 0.7, 0.7, 0],
            }}
            transition={{
              duration,
              delay,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            {symbol}
          </motion.span>
        );
      })}
    </div>
  );
}
