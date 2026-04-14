export type Change = {
  field: string;
  oldValue: string;
  newValue: string;
};

const MAX_DEPTH = 8;
const MAX_ARRAY = 200;

function serialize(v: unknown): string {
  if (v === undefined) return "(yox)";
  if (typeof v === "string") return v.length > 400 ? `${v.slice(0, 400)}…` : v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (v === null) return "null";
  try {
    return JSON.stringify(v, null, 0) ?? "";
  } catch {
    return String(v);
  }
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

/**
 * Structural diff for JSON-like trees (admin preview summaries).
 */
export function deepDiff(
  original: unknown,
  current: unknown,
  prefix = "",
  depth = 0,
): Change[] {
  if (depth > MAX_DEPTH) return [];

  if (original === current) return [];

  if (
    typeof original !== typeof current &&
    !(original === null || current === null)
  ) {
    return [
      {
        field: prefix || "root",
        oldValue: serialize(original),
        newValue: serialize(current),
      },
    ];
  }

  if (Array.isArray(original) || Array.isArray(current)) {
    if (!Array.isArray(original) || !Array.isArray(current)) {
      return [
        {
          field: prefix || "root",
          oldValue: serialize(original),
          newValue: serialize(current),
        },
      ];
    }
    const out: Change[] = [];
    const len = Math.min(
      Math.max(original.length, current.length),
      MAX_ARRAY,
    );
    for (let i = 0; i < len; i += 1) {
      const p = prefix ? `${prefix}[${i}]` : `[${i}]`;
      const o = original[i];
      const c = current[i];
      if (i >= original.length) {
        out.push({
          field: p,
          oldValue: "(yox)",
          newValue: serialize(c),
        });
        continue;
      }
      if (i >= current.length) {
        out.push({
          field: p,
          oldValue: serialize(o),
          newValue: "(silinib)",
        });
        continue;
      }
      out.push(...deepDiff(o, c, p, depth + 1));
    }
    return out;
  }

  if (isPlainObject(original) && isPlainObject(current)) {
    const keys = new Set([
      ...Object.keys(original),
      ...Object.keys(current),
    ]);
    const out: Change[] = [];
    for (const k of keys) {
      const p = prefix ? `${prefix}.${k}` : k;
      if (!(k in original)) {
        out.push({
          field: p,
          oldValue: "(yox)",
          newValue: serialize(current[k]),
        });
        continue;
      }
      if (!(k in current)) {
        out.push({
          field: p,
          oldValue: serialize(original[k]),
          newValue: "(silinib)",
        });
        continue;
      }
      out.push(
        ...deepDiff(original[k], current[k], p, depth + 1),
      );
    }
    return out;
  }

  return [
    {
      field: prefix || "root",
      oldValue: serialize(original),
      newValue: serialize(current),
    },
  ];
}

/** Map technical paths to Azerbaijani labels for home hero form. */
export function labelFieldAz(path: string): string {
  const map: Record<string, string> = {
    name: "Ad",
    "name.az": "Ad (AZ)",
    "name.en": "Ad (EN)",
    "name.ru": "Ad (RU)",
    bio: "Bio",
    "bio.az": "Bio (AZ)",
    "bio.en": "Bio (EN)",
    "bio.ru": "Bio (RU)",
    photo: "Foto URL",
    roles: "Rollar",
    stats: "Statistikalar",
    availability: "Availability",
    "availability.status": "Availability statusu",
    "availability.text": "Availability mətni",
    cta: "CTA",
    floatingCards: "Üzən kartlar",
  };
  if (map[path]) return map[path];
  const hit = Object.keys(map).find((k) => path.endsWith(`.${k}`) || path.includes(`.${k}.`));
  if (hit && map[hit]) return `${map[hit]} (${path})`;
  return path;
}
