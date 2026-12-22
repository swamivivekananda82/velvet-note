export type CardCategory = 'apology' | 'birthday' | 'anniversary';

export type FontStyle = 'serif' | 'script' | 'sans';

export interface CardTemplate {
  id: string;
  category: CardCategory;
  name: string;
  tagline: string;
  bgGradient: string;
  borderGradient: string;
  textColor: string;
  accentColor: string;
  badgeBg: string;
  defaultTitle: string;
  defaultMessage: string;
  defaultPromise?: string;
}

export const CATEGORY_META: Record<
  CardCategory,
  {
    label: string;
    subtitle: string;
    emoji: string;
    glowColor: string;
    confettiColors: string[];
  }
> = {
  apology: {
    label: 'Make Up & Apology',
    subtitle: 'Mend the moment with warmth, honesty, and a little charm',
    emoji: '🕊️',
    glowColor: 'rgba(244, 63, 94, 0.25)',
    confettiColors: ['#fb7185', '#fda4af', '#fff1f2', '#fbbf24'],
  },
  birthday: {
    label: 'Birthday Wishes',
    subtitle: 'Celebrate their special day with unforgettable sparkle',
    emoji: '🎂',
    glowColor: 'rgba(245, 158, 11, 0.25)',
    confettiColors: ['#fbbf24', '#f472b6', '#a78bfa', '#34d399'],
  },
  anniversary: {
    label: 'Anniversary Love',
    subtitle: 'Honor every chapter you have written together',
    emoji: '🥂',
    glowColor: 'rgba(168, 85, 247, 0.25)',
    confettiColors: ['#e879f9', '#fb7185', '#fde047', '#ffffff'],
  },
};

export const CARD_TEMPLATES: CardTemplate[] = [
  // APOLOGY
  {
    id: 'velvet-rose',
    category: 'apology',
    name: 'Velvet Rose',
    tagline: 'Deep, sincere & romantic',
    bgGradient: 'linear-gradient(145deg, #2a0a18 0%, #4c0d24 50%, #1e0812 100%)',
    borderGradient: 'linear-gradient(135deg, #fb7185, #fda4af, #be123c)',
    textColor: '#fff1f2',
    accentColor: '#fda4af',
    badgeBg: 'rgba(251, 113, 133, 0.16)',
    defaultTitle: "I'm Truly Sorry, My Love",
    defaultMessage:
      "I hate that we fought, and I hate even more that I hurt you. You mean the world to me, and no argument is ever worth seeing you upset. Can we hit reset and let me make it up to you?",
    defaultPromise: 'Dinner & your favorite dessert on me tonight',
  },
  {
    id: 'midnight-truce',
    category: 'apology',
    name: 'Midnight Truce',
    tagline: 'Calm, poetic & heartfelt',
    bgGradient: 'linear-gradient(145deg, #0f172a 0%, #1e1b4b 55%, #090d16 100%)',
    borderGradient: 'linear-gradient(135deg, #818cf8, #c084fc, #38bdf8)',
    textColor: '#f8fafc',
    accentColor: '#a5b4fc',
    badgeBg: 'rgba(129, 140, 248, 0.16)',
    defaultTitle: 'Missing Your Smile',
    defaultMessage:
      "The quiet between us feels way too loud. I'm sorry for my part in our fight. I value us more than my pride, and I just want to hold you and talk it out.",
    defaultPromise: '100% listening, 0% ego',
  },
  {
    id: 'warm-olive',
    category: 'apology',
    name: 'Warm Olive Branch',
    tagline: 'Soft, gentle & comforting',
    bgGradient: 'linear-gradient(145deg, #1c1917 0%, #292524 50%, #141210 100%)',
    borderGradient: 'linear-gradient(135deg, #fbbf24, #f59e0b, #d97706)',
    textColor: '#fef3c7',
    accentColor: '#fcd34d',
    badgeBg: 'rgba(251, 191, 36, 0.14)',
    defaultTitle: 'Peace Offering',
    defaultMessage:
      "I messed up, and I'm really sorry. Thank you for being patient with me even when I make it hard. I love you more than words on a card can say.",
    defaultPromise: 'One giant hug waiting for you',
  },

  // BIRTHDAY
  {
    id: 'golden-confetti',
    category: 'birthday',
    name: 'Golden Confetti',
    tagline: 'Festive, warm & radiant',
    bgGradient: 'linear-gradient(145deg, #2e1065 0%, #581c87 50%, #1e1b4b 100%)',
    borderGradient: 'linear-gradient(135deg, #fde047, #f59e0b, #ec4899)',
    textColor: '#fefce8',
    accentColor: '#fde047',
    badgeBg: 'rgba(253, 224, 71, 0.16)',
    defaultTitle: 'Happy Birthday, Superstar!',
    defaultMessage:
      'Wishing you a year overflowing with laughter, wild adventures, and every dream you have been chasing. Thank you for bringing so much light into my life!',
  },
  {
    id: 'starlight-wish',
    category: 'birthday',
    name: 'Starlight Wish',
    tagline: 'Dreamy & celebratory',
    bgGradient: 'linear-gradient(145deg, #090d16 0%, #1e293b 50%, #0f172a 100%)',
    borderGradient: 'linear-gradient(135deg, #38bdf8, #818cf8, #f472b6)',
    textColor: '#f0f9ff',
    accentColor: '#7dd3fc',
    badgeBg: 'rgba(56, 189, 248, 0.15)',
    defaultTitle: 'Make a Big Wish ✨',
    defaultMessage:
      'Another trip around the sun, and you only shine brighter. May today bring you endless joy, cake, and moments you will remember forever.',
  },
  {
    id: 'rosewater-bday',
    category: 'birthday',
    name: 'Rosewater Glow',
    tagline: 'Sweet, chic & joyful',
    bgGradient: 'linear-gradient(145deg, #4a044e 0%, #831843 50%, #3b0764 100%)',
    borderGradient: 'linear-gradient(135deg, #f472b6, #fb7185, #fbbf24)',
    textColor: '#fdf2f8',
    accentColor: '#f9a8d4',
    badgeBg: 'rgba(244, 114, 182, 0.18)',
    defaultTitle: 'Cheers to You Today!',
    defaultMessage:
      "Happy Birthday to someone who makes every ordinary day feel like a celebration. Here's to health, happiness, and unforgettable memories!",
  },

  // ANNIVERSARY
  {
    id: 'eternal-ember',
    category: 'anniversary',
    name: 'Eternal Ember',
    tagline: 'Timeless & deeply romantic',
    bgGradient: 'linear-gradient(145deg, #1f0910 0%, #450a1e 50%, #17060c 100%)',
    borderGradient: 'linear-gradient(135deg, #fb7185, #fbbf24, #f43f5e)',
    textColor: '#fff1f2',
    accentColor: '#fda4af',
    badgeBg: 'rgba(251, 113, 133, 0.16)',
    defaultTitle: 'Happy Anniversary, Forever',
    defaultMessage:
      'Every year with you is my favorite chapter. Thank you for being my safe place, my biggest supporter, and my greatest adventure. Here is to forever.',
  },
  {
    id: 'champagne-silk',
    category: 'anniversary',
    name: 'Champagne & Silk',
    tagline: 'Luxury, classic & warm',
    bgGradient: 'linear-gradient(145deg, #1c1917 0%, #3f2e21 50%, #181310 100%)',
    borderGradient: 'linear-gradient(135deg, #fde68a, #d97706, #fef3c7)',
    textColor: '#fffbeb',
    accentColor: '#fde68a',
    badgeBg: 'rgba(253, 230, 138, 0.15)',
    defaultTitle: 'To Many More Years',
    defaultMessage:
      'From our first hello to today, you have made my life richer in every way. I would choose you in every lifetime, without a second thought.',
  },
  {
    id: 'forever-together',
    category: 'anniversary',
    name: 'Forever Together',
    tagline: 'Modern, vibrant & soulful',
    bgGradient: 'linear-gradient(145deg, #1e1b4b 0%, #4c1d95 50%, #17153b 100%)',
    borderGradient: 'linear-gradient(135deg, #c084fc, #f472b6, #38bdf8)',
    textColor: '#faf5ff',
    accentColor: '#d8b4fe',
    badgeBg: 'rgba(192, 132, 252, 0.18)',
    defaultTitle: 'Still Falling For You',
    defaultMessage:
      'Time flies when I am with you, yet somehow I fall in love with you a little more every single day. Happy Anniversary, my heart.',
  },
];

export const QUICK_MESSAGES: Record<CardCategory, string[]> = {
  apology: [
    "I'm so sorry for how I reacted. You deserve patience and kindness, always. Let's talk when you're ready.",
    "I hate going to sleep knowing you're upset with me. I love you, I'm sorry, and I want to make things right.",
    "My pride isn't worth losing a single smile from you. I'm truly sorry—can I take you out tonight?",
  ],
  birthday: [
    "Happy Birthday! May your day be as bright, kind, and unforgettable as you are to everyone around you.",
    "Wishing you endless joy, good health, and every dream coming true this year. Celebrate big today!",
    "Another year wiser, kinder, and more amazing. So grateful to celebrate you today!",
  ],
  anniversary: [
    "Happy Anniversary! Thank you for every laugh, every hug, and every memory we've built together.",
    "Through every season, you're still my favorite person in the whole world. Here's to many more years!",
    "I didn't know love could feel this warm and steady until you. Happy Anniversary, my love.",
  ],
};

export const STICKER_OPTIONS = [
  { id: 'none', label: 'None', emoji: '' },
  { id: 'love-letter', label: 'Love Letter', emoji: '💌' },
  { id: 'rose', label: 'Rose', emoji: '🌹' },
  { id: 'dove', label: 'Peace Dove', emoji: '🕊️' },
  { id: 'sparkles', label: 'Sparkles', emoji: '✨' },
  { id: 'cake', label: 'Cake', emoji: '🎂' },
  { id: 'champagne', label: 'Cheers', emoji: '🥂' },
  { id: 'heart', label: 'Heart', emoji: '💖' },
];
