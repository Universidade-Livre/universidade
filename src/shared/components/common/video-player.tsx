"use client";

import type { SyntheticEvent } from "react";

const ALLOWED_YOUTUBE_ORIGINS = new Set([
  "https://www.youtube.com",
  "https://www.youtube-nocookie.com",
]);

const YOUTUBE_EMBED_PATH_RE = /^\/embed\/([A-Za-z0-9_-]{11}|videoseries)\/?$/;

const YOUTUBE_PAUSE_MESSAGE = JSON.stringify({
  event: "command",
  func: "pauseVideo",
  args: [],
});

interface ParsedYoutubeEmbed {
  src: string;
  origin: string;
}

const parseSafeYoutubeEmbedUrl = (url: string): ParsedYoutubeEmbed | null => {
  try {
    const parsed = new URL(url.trim());

    if (
      !ALLOWED_YOUTUBE_ORIGINS.has(parsed.origin) ||
      parsed.username ||
      parsed.password
    ) {
      return null;
    }

    const match = YOUTUBE_EMBED_PATH_RE.exec(parsed.pathname);
    if (!match) return null;

    if (match[1] === "videoseries" && !parsed.searchParams.get("list")) {
      return null;
    }

    parsed.searchParams.set("enablejsapi", "1");
    return {
      src: parsed.toString(),
      origin: parsed.origin,
    };
  } catch {
    return null;
  }
};

const pauseYoutubeIframe = (iframe: HTMLIFrameElement | null) => {
  if (!iframe?.contentWindow) return;

  const origin = iframe.dataset.origin;
  if (!origin || !ALLOWED_YOUTUBE_ORIGINS.has(origin)) return;

  iframe.contentWindow.postMessage(YOUTUBE_PAUSE_MESSAGE, origin);
};

// No React 19, ref callbacks que retornam cleanup executam esse cleanup com o
// elemento capturado na closure ao ocultar (<Activity>) ou desmontar.
const pauseYoutubeOnHide = (iframe: HTMLIFrameElement | null) => () => {
  pauseYoutubeIframe(iframe);
};

const handleIframeLoad = (event: SyntheticEvent<HTMLIFrameElement>) => {
  const iframe = event.currentTarget;
  // Em <Activity mode="hidden">, o iframe não possui caixas de layout (display: none).
  if (iframe.getClientRects().length === 0) {
    pauseYoutubeIframe(iframe);
  }
};

interface VideoPlayerProps {
  url: string;
  title?: string;
  loading?: "eager" | "lazy";
}

const VideoPlayerError = () => (
  <div
    role="alert"
    className="flex h-full w-full items-center justify-center rounded-xl border border-red-500/30 bg-red-500/5 px-4 text-center text-sm text-red-200"
  >
    Não foi possível carregar o vídeo desta aula.
  </div>
);

interface YoutubeEmbedProps {
  embed: ParsedYoutubeEmbed;
  title: string;
  loading: "eager" | "lazy";
}

const YoutubeEmbed = ({ embed, title, loading }: YoutubeEmbedProps) => (
  <iframe
    ref={pauseYoutubeOnHide}
    src={embed.src}
    data-origin={embed.origin}
    onLoad={handleIframeLoad}
    title={title}
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    loading={loading}
    referrerPolicy="strict-origin-when-cross-origin"
    sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
    allowFullScreen
    className="h-full w-full"
  />
);

export const VideoPlayer = ({
  url,
  title = "Player de vídeo da aula",
  loading = "eager",
}: VideoPlayerProps) => {
  const embed = parseSafeYoutubeEmbedUrl(url);

  if (!embed) {
    return <VideoPlayerError />;
  }

  return (
    <div className="h-full w-full overflow-hidden rounded-xl border border-white/10 bg-black">
      <YoutubeEmbed
        key={embed.src}
        embed={embed}
        title={title}
        loading={loading}
      />
    </div>
  );
};