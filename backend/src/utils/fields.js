/**
 * Tiny field-validation helper used by the admin content endpoints.
 *
 * A "spec" describes each allowed field:
 *   { title: { type: 'string', required: true, max: 150 }, ... }
 *
 * Supported types:
 *   string | text   trimmed string ('' → null for optional fields)
 *   url             http(s)://… or a local path starting with "/" (files in frontend/public)
 *   boolean         true/false (also accepts "true"/"false")
 *   int             whole number
 *   enum            one of spec.values
 *   date            ISO date string → Date
 *   list            array of strings, or a newline-separated string
 *   pairs           array of { label, value }, or lines "label | value"
 *
 * parseFields(body, spec, { partial })
 *   partial=false (create): required fields must be present
 *   partial=true  (update): only the keys sent are validated & returned
 */
export function parseFields(body = {}, spec, { partial = false } = {}) {
  const data = {};
  const errors = {};

  for (const [key, rule] of Object.entries(spec)) {
    const present = Object.prototype.hasOwnProperty.call(body, key);
    if (partial && !present) continue;

    const raw = body[key];
    const label = rule.label || key;

    switch (rule.type) {
      case 'string':
      case 'text':
      case 'url': {
        const v = raw == null ? '' : String(raw).trim();
        if (!v) {
          if (rule.required) errors[key] = `${label} is required.`;
          else data[key] = null;
          break;
        }
        const max = rule.max ?? (rule.type === 'text' ? 20000 : 300);
        if (v.length > max) {
          errors[key] = `${label} is too long (max ${max} characters).`;
          break;
        }
        if (rule.type === 'url' && !/^(https?:\/\/|\/)\S+$/i.test(v)) {
          errors[key] = `${label} must start with https:// or / (for files in frontend/public).`;
          break;
        }
        data[key] = v;
        break;
      }
      case 'boolean':
        if (raw === undefined && rule.default !== undefined) data[key] = rule.default;
        else data[key] = raw === true || raw === 'true' || raw === 'on' || raw === 1;
        break;
      case 'int': {
        if (raw === '' || raw == null) {
          if (rule.required) errors[key] = `${label} is required.`;
          else data[key] = rule.default ?? 0;
          break;
        }
        const n = Number(raw);
        if (!Number.isInteger(n)) errors[key] = `${label} must be a whole number.`;
        else data[key] = n;
        break;
      }
      case 'enum': {
        const v = String(raw ?? '').toUpperCase() || (rule.default ?? '');
        if (!rule.values.includes(v)) errors[key] = `${label} must be one of: ${rule.values.join(', ')}.`;
        else data[key] = v;
        break;
      }
      case 'date': {
        if (!raw) {
          data[key] = null;
          break;
        }
        const d = new Date(raw);
        if (Number.isNaN(d.getTime())) errors[key] = `${label} is not a valid date.`;
        else data[key] = d;
        break;
      }
      case 'list': {
        const arr = Array.isArray(raw) ? raw : String(raw ?? '').split('\n');
        data[key] = arr.map((x) => String(x).trim()).filter(Boolean).slice(0, 30);
        break;
      }
      case 'pairs': {
        const arr = Array.isArray(raw)
          ? raw
          : String(raw ?? '')
              .split('\n')
              .map((line) => {
                const [label, ...rest] = line.split('|');
                return { label, value: rest.join('|') };
              });
        data[key] = arr
          .map((p) => ({ label: String(p?.label ?? '').trim(), value: String(p?.value ?? '').trim() }))
          .filter((p) => p.label && p.value)
          .slice(0, 12);
        break;
      }
      default:
        throw new Error(`Unknown field type: ${rule.type}`);
    }
  }

  return { data, errors };
}

/** Turns a title into a URL-friendly slug. Keeps Arabic and other letters. */
export function slugify(text) {
  return (
    String(text || '')
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || `item-${Date.now().toString(36)}`
  );
}

/**
 * Returns a slug that is not used yet in the given Prisma model.
 * @param {object} model   e.g. prisma.program
 * @param {string} base    desired slug
 * @param {string} [ignoreId] id of the record being edited
 */
export async function uniqueSlug(model, base, ignoreId) {
  const root = slugify(base);
  let slug = root;
  for (let i = 2; i < 200; i += 1) {
    const existing = await model.findUnique({ where: { slug }, select: { id: true } });
    if (!existing || existing.id === ignoreId) return slug;
    slug = `${root}-${i}`;
  }
  return `${root}-${Date.now().toString(36)}`;
}
