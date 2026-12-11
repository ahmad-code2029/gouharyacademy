import { Fragment } from 'react';
import MediaEmbed, { getVideoEmbed } from './MediaEmbed.jsx';
import { isUploadedMedia, mediaUrl } from '../utils/media.js';

/**
 * Turns simple article text into nicely formatted content — no HTML needed.
 *
 *   Blank line            → new paragraph
 *   ## Heading            → big heading      ### Heading → small heading
 *   - item                → bullet list      1. item     → numbered list
 *   **bold**              → bold text
 *   > quote               → highlighted quote
 *   A line that is only an image link (.jpg .png .webp .gif, /images/… or an uploaded /api/media/…) → picture
 *   A line that is only a YouTube / Vimeo / .mp4 link                    → video
 *   Any other https:// link → clickable link
 *
 * Everything is rendered as React elements, so pasted text can never inject HTML.
 */

const IMAGE_RE = /^(https?:\/\/\S+|\/\S+)\.(jpe?g|png|webp|gif|avif|svg)(\?\S*)?$/i;
const IMAGE_PATH_RE = /^\/images\/\S+$/i;

function inline(text) {
  // Split on **bold** and URLs, keep the delimiters
  const parts = text.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g);
  return parts.map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i} className="font-semibold text-ink-900">{part.slice(2, -2)}</strong>;
    if (/^https?:\/\//.test(part))
      return (
        <a key={i} href={part} target="_blank" rel="noreferrer" className="font-medium text-gold-700 underline underline-offset-4 [overflow-wrap:anywhere] hover:text-gold-600">
          {part}
        </a>
      );
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export default function RichText({ text = '' }) {
  const blocks = String(text).replace(/\r\n/g, '\n').split(/\n\s*\n/);

  return (
    <div className="space-y-5 text-[1.05rem] leading-relaxed text-ink-700">
      {blocks.map((block, bi) => {
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
        if (!lines.length) return null;
        const first = lines[0];

        // Single-line special blocks
        if (lines.length === 1) {
          if (first.startsWith('### ')) return <h3 key={bi} className="pt-2 text-xl font-semibold text-ink-900">{inline(first.slice(4))}</h3>;
          if (first.startsWith('## ')) return <h2 key={bi} className="pt-4 text-2xl font-semibold text-ink-900 sm:text-3xl">{inline(first.slice(3))}</h2>;
          if (getVideoEmbed(first)) return <MediaEmbed key={bi} url={first} />;
          if (IMAGE_RE.test(first) || IMAGE_PATH_RE.test(first) || isUploadedMedia(first))
            return <img key={bi} src={mediaUrl(first)} alt="" loading="lazy" className="w-full rounded-2xl object-cover" />;
        }

        if (lines.every((l) => /^[-*•]\s+/.test(l)))
          return (
            <ul key={bi} className="list-disc space-y-1.5 pl-6 marker:text-gold-500">
              {lines.map((l, i) => <li key={i}>{inline(l.replace(/^[-*•]\s+/, ''))}</li>)}
            </ul>
          );

        if (lines.every((l) => /^\d+[.)]\s+/.test(l)))
          return (
            <ol key={bi} className="list-decimal space-y-1.5 pl-6 marker:font-semibold marker:text-gold-600">
              {lines.map((l, i) => <li key={i}>{inline(l.replace(/^\d+[.)]\s+/, ''))}</li>)}
            </ol>
          );

        if (lines.every((l) => l.startsWith('>')))
          return (
            <blockquote key={bi} className="rounded-r-2xl border-l-4 border-gold-500 bg-gold-100/50 px-5 py-4 font-display text-lg text-ink-900 italic">
              {inline(lines.map((l) => l.replace(/^>\s?/, '')).join(' '))}
            </blockquote>
          );

        // Heading followed by text in the same block
        if (first.startsWith('## ') || first.startsWith('### ')) {
          const H = first.startsWith('## ') ? 'h2' : 'h3';
          return (
            <Fragment key={bi}>
              <H className={H === 'h2' ? 'pt-4 text-2xl font-semibold text-ink-900 sm:text-3xl' : 'pt-2 text-xl font-semibold text-ink-900'}>
                {inline(first.replace(/^#+\s/, ''))}
              </H>
              <p>{inline(lines.slice(1).join(' '))}</p>
            </Fragment>
          );
        }

        return (
          <p key={bi}>
            {lines.map((l, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {inline(l)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
