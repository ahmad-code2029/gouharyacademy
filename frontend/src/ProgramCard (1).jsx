/**
 * Responsive video player.
 * Accepts:
 *   - YouTube links (watch?v=, youtu.be/, /shorts/, /embed/)
 *   - Vimeo links
 *   - Direct video files (.mp4, .webm, .ogg) — e.g. "/videos/tour.mp4" in frontend/public
 */
export function getVideoEmbed(url) {
  if (!url) return null;
  const u = url.trim();

  const yt = u.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/i,
  );
  if (yt) return { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${yt[1]}` };

  const vimeo = u.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeo) return { kind: 'iframe', src: `https://player.vimeo.com/video/${vimeo[1]}` };

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(u)) return { kind: 'video', src: u };

  return null;
}

export default function MediaEmbed({ url, title = 'Video', className = '' }) {
  const embed = getVideoEmbed(url);
  if (!embed) return null;

  return (
    <div className={`relative aspect-video w-full overflow-hidden rounded-2xl bg-ink-950 ${className}`}>
      {embed.kind === 'iframe' ? (
        <iframe
          src={embed.src}
          title={title}
          className="absolute inset-0 h-full w-full"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <video src={embed.src} controls preload="metadata" className="absolute inset-0 h-full w-full">
          Your browser does not support video playback.
        </video>
      )}
    </div>
  );
}
