export const YOUTUBE_ORIGIN = "https://www.youtube.com";
export const YOUTUBE_EMBED_ORIGIN = "https://www.youtube-nocookie.com";
export const YOUTUBE_THUMBNAIL_ORIGIN = "https://i.ytimg.com";

const ALLOWED_SOURCE_ORIGINS = new Set([YOUTUBE_ORIGIN, YOUTUBE_EMBED_ORIGIN]);
const VIDEO_ID_RE = /^\/embed\/([A-Za-z0-9_-]{11})(?:\/|$)/;
const PAUSE_COMMAND = JSON.stringify({
  event: "command",
  func: "pauseVideo",
  args: [],
});

export function getYoutubeVideoId(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    if (!ALLOWED_SOURCE_ORIGINS.has(parsed.origin)) return null;
    return VIDEO_ID_RE.exec(parsed.pathname)?.[1] ?? null;
  } catch {
    return null;
  }
}

export function getYoutubeEmbedUrl(
  url: string,
  options?: { autoplay?: boolean },
): string | null {
  try {
    const parsed = new URL(url.trim());
    if (
      !ALLOWED_SOURCE_ORIGINS.has(parsed.origin) ||
      !parsed.pathname.startsWith("/embed/")
    ) {
      return null;
    }

    const embedUrl = new URL(`${YOUTUBE_EMBED_ORIGIN}${parsed.pathname}${parsed.search}`);
    embedUrl.searchParams.set("enablejsapi", "1");
    embedUrl.searchParams.set("rel", "0");
    if (options?.autoplay) {
      embedUrl.searchParams.set("autoplay", "1");
    }
    return embedUrl.toString();
  } catch {
    return null;
  }
}

export function getYoutubeThumbnailUrl(videoId: string): string {
  return `${YOUTUBE_THUMBNAIL_ORIGIN}/vi/${videoId}/hqdefault.jpg`;
}

export function getYoutubeWatchUrl(videoId: string): string {
  return `${YOUTUBE_ORIGIN}/watch?v=${videoId}`;
}

export function pauseYoutubePlayer(iframe: HTMLIFrameElement | null): void {
  if (!iframe || iframe.dataset.loaded !== "true") return;
  iframe.contentWindow?.postMessage(PAUSE_COMMAND, YOUTUBE_EMBED_ORIGIN);
}

export function markYoutubeLoadedAndPauseIfHidden(
  iframe: HTMLIFrameElement,
): void {
  iframe.dataset.loaded = "true";
  // getClientRects() vazio indica ausência de caixa de layout (display: none do <Activity>).
  if (iframe.getClientRects().length === 0) {
    pauseYoutubePlayer(iframe);
  }
}
