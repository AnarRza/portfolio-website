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

// SVG uploads (e.g. trusted-company logos) are rendered directly by the browser,
// so <script>, event-handler attributes (onload, onclick, ...) and external
// references (<image href="https://...">, <use href="...">) must be stripped
// before the file ever reaches storage. Tag/attribute names stay case-sensitive
// (viewBox, clipPath) — sanitize-html's htmlparser2 lowercases them by default.
const SVG_ALLOWED_TAGS = [
  'svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon',
  'defs', 'linearGradient', 'radialGradient', 'stop', 'clipPath', 'mask',
  'title', 'desc', 'text', 'tspan',
];

const SVG_ALLOWED_ATTRIBUTES: sanitize.IOptions['allowedAttributes'] = {
  '*': [
    'id', 'class', 'transform', 'fill', 'fill-opacity', 'fill-rule',
    'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin',
    'stroke-dasharray', 'stroke-opacity', 'opacity', 'clip-path', 'mask',
  ],
  svg: ['xmlns', 'width', 'height', 'viewBox', 'preserveAspectRatio', 'role', 'aria-hidden'],
  path: ['d'],
  rect: ['x', 'y', 'width', 'height', 'rx', 'ry'],
  circle: ['cx', 'cy', 'r'],
  ellipse: ['cx', 'cy', 'rx', 'ry'],
  line: ['x1', 'y1', 'x2', 'y2'],
  polyline: ['points'],
  polygon: ['points'],
  linearGradient: ['id', 'x1', 'y1', 'x2', 'y2', 'gradientUnits', 'gradientTransform'],
  radialGradient: ['id', 'cx', 'cy', 'r', 'fx', 'fy', 'gradientUnits', 'gradientTransform'],
  stop: ['offset', 'stop-color', 'stop-opacity'],
  text: ['x', 'y', 'font-size', 'font-family', 'text-anchor'],
  tspan: ['x', 'y'],
};

export function sanitizeSvg(svg: string | undefined | null): string {
  if (!svg) return '';
  return sanitize(svg, {
    allowedTags: SVG_ALLOWED_TAGS,
    allowedAttributes: SVG_ALLOWED_ATTRIBUTES,
    allowedSchemes: [],
    allowVulnerableTags: false,
    parser: {
      lowerCaseTags: false,
      lowerCaseAttributeNames: false,
    },
  });
}
