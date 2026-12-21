import type { CardData } from '../components/CardPreview';

export interface SharedCardPayload {
  templateId: string;
  data: CardData;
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
  const json = JSON.stringify(payload);
  const encoded = toBase64Url(json);
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('card', encoded);
  return url.toString();
}

export function decodeCardLink(search: string): SharedCardPayload | null {
  try {
    const params = new URLSearchParams(search);
    const raw = params.get('card');
    if (!raw) return null;
    const json = fromBase64Url(raw);
    const parsed = JSON.parse(json) as SharedCardPayload;
    if (!parsed?.templateId || !parsed?.data) return null;
    return parsed;
  } catch {
    return null;
  }
}
