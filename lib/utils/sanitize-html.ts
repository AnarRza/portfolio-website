import sanitize from 'sanitize-html';

const DEFAULT_OPTIONS: sanitize.IOptions = {
  allowedTags: [
    'b', 'i', 'em', 'strong', 'a', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li', 'br', 'span', 'div', 'blockquote', 'code', 'pre', 'hr'
  ],
  allowedAttributes: {
    'a': ['href', 'target', 'rel'],
    'span': ['style', 'class'],
    'p': ['style', 'class'],
    'div': ['style', 'class'],
    'h1': ['style', 'class'],
    'h2': ['style', 'class'],
    'h3': ['style', 'class'],
    'ul': ['class'],
    'ol': ['class'],
    'li': ['class'],
  },
  allowedStyles: {
    '*': {
      'color': [/^#(0x)?[0-9a-f]+$/i, /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/],
      'text-align': [/^left$/, /^right$/, /^center$/, /^justify$/],
      'font-size': [/^\d+(?:px|em|rem|%)$/],
    }
  },
  allowProtocolRelative: false,
};

export function sanitizeHtml(html: string | undefined | null, options?: sanitize.IOptions): string {
  if (!html) return '';
  return sanitize(html, { ...DEFAULT_OPTIONS, ...options });
}
