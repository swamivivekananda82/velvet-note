import type { CardData } from '../components/CardPreview';
import type { FontStyle } from '../data/cardTemplates';
import type { SoundMood } from './soundEffects';

export interface SharedCardPayload {
  templateId: string;
  data: CardData;
}

interface CompactPayload {
  t: string; // templateId
  r?: string; // recipient
  s?: string; // sender
  h?: string; // title (headline)
  m?: string; // message
  p?: string; // promise
  f?: FontStyle; // fontStyle
  b?: 0 | 1; // showBadge
  k?: string; // sticker
  a?: SoundMood; // soundMood
  u?: string; // unlockAt ISO string
}

function toBase64Url(str: string): string {
  return btoa(unescape(encodeURIComponent(str)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function fromBase64Url(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return decodeURIComponent(escape(atob(base64)));
}

export function encodeCardLink(payload: SharedCardPayload): string {
  // Exclude photoUrl from URL so the shareable link stays short & WhatsApp-friendly
  const compact: CompactPayload = {
    t: payload.templateId,
  };
  if (payload.data.recipient) compact.r = payload.data.recipient;
  if (payload.data.sender) compact.s = payload.data.sender;
  if (payload.data.title) compact.h = payload.data.title;
  if (payload.data.message) compact.m = payload.data.message;
  if (payload.data.promise) compact.p = payload.data.promise;
  if (payload.data.fontStyle !== 'serif') compact.f = payload.data.fontStyle;
  if (!payload.data.showBadge) compact.b = 0;
  if (payload.data.sticker) compact.k = payload.data.sticker;
  if (payload.data.soundMood && payload.data.soundMood !== 'romantic') {
    compact.a = payload.data.soundMood;
  }
  if (payload.data.unlockAt) compact.u = payload.data.unlockAt;

  const encoded = toBase64Url(JSON.stringify(compact));
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('c', encoded);
  return url.toString();
}

export function decodeCardLink(search: string): SharedCardPayload | null {
  try {
    const params = new URLSearchParams(search);
    const raw = params.get('c') || params.get('card');
    if (!raw) return null;
    const parsed = JSON.parse(fromBase64Url(raw));

    // Support both new compact format (?c=) and legacy (?card=)
    if (parsed?.t) {
      const c = parsed as CompactPayload;
      return {
        templateId: c.t,
        data: {
          recipient: c.r ?? 'My Love',
          sender: c.s ?? 'Yours Always',
          title: c.h ?? '',
          message: c.m ?? '',
          promise: c.p ?? '',
          fontStyle: c.f ?? 'serif',
          showBadge: c.b !== 0,
          sticker: c.k ?? '',
          soundMood: c.a ?? 'romantic',
          unlockAt: c.u,
        },
      };
    }

    if (parsed?.templateId && parsed?.data) {
      return parsed as SharedCardPayload;
    }
    return null;
  } catch {
    return null;
  }
}
