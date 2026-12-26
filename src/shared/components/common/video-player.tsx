"use client";

import {
  getYoutubeEmbedUrl,
  getYoutubeThumbnailUrl,
  getYoutubeVideoId,
  getYoutubeWatchUrl,
  markYoutubeLoadedAndPauseIfHidden,
  pauseYoutubePlayer,
  YOUTUBE_EMBED_ORIGIN,
  YOUTUBE_THUMBNAIL_ORIGIN,
} from "@/shared/lib/youtube";
import { AlertTriangle, Play } from "lucide-react";
import Image from "next/image";
import {
  memo,
  type SyntheticEvent,
  useCallback,
  useId,
  useLayoutEffect,
  useState,
} from "react";
import { preconnect } from "react-dom";

const IFRAME_ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

const INVALID_VIDEO_FALLBACK = (
  <div
    role="alert"
    className="flex aspect-video w-full items-center justify-center rounded-xl border border-red-500/30 bg-red-500/5 px-4 text-center text-sm text-red-200"
  >
    Não foi possível carregar o vídeo desta aula.
  </div>
);

const pauseOnHideRef = (iframe: HTMLIFrameElement | null) => () => {
  pauseYoutubePlayer(iframe);
};

const handleIframeLoad = (event: SyntheticEvent<HTMLIFrameElement>) => {
  markYoutubeLoadedAndPauseIfHidden(event.currentTarget);
};

const warmYoutubeConnection = () => {
  preconnect(YOUTUBE_EMBED_ORIGIN);
};

const VideoFacade = ({
  videoId,
  onPlay,
}: {
  videoId: string;
  onPlay: () => void;
}) => {
  preconnect(YOUTUBE_THUMBNAIL_ORIGIN);

  return (
    <button
      type="button"
      onClick={onPlay}
      onPointerEnter={warmYoutubeConnection}
      onFocus={warmYoutubeConnection}
      aria-label="Reproduzir vídeo da aula"
      className="group relative h-full w-full cursor-pointer bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
    >
      <Image
        src={getYoutubeThumbnailUrl(videoId)}
        alt=""
        fill
        preload
        unoptimized
        sizes="(max-width: 1024px) 100vw, 1024px"
        className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
      <span className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/15" />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600/95 text-white shadow-xl transition-transform duration-200 group-hover:scale-110">
          <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
        </span>
      </span>
    </button>
  );
};

const YoutubeIframe = ({ src }: { src: string }) => (
  <iframe
    ref={pauseOnHideRef}
    src={src}
    onLoad={handleIframeLoad}
    title="Player de vídeo da aula"
    allow={IFRAME_ALLOW}
    allowFullScreen
    className="h-full w-full"
  />
);

// Estado local isolado: abrir/fechar o aviso não re-renderiza a capa nem o iframe.
const VideoPlayerFallback = ({ videoId }: { videoId: string }) => {
  const [showWarning, setShowWarning] = useState(false);
  const warningId = useId();

  useLayoutEffect(() => () => setShowWarning(false), []);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1">
        <button
          type="button"
          aria-expanded={showWarning}
          aria-controls={warningId}
          onClick={() => setShowWarning((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-amber-400/90 transition-colors hover:text-amber-300"
        >
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Aviso sobre bloqueios</span>
        </button>
        <a
          href={getYoutubeWatchUrl(videoId)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground"
        >
          O vídeo não carregou? Abrir diretamente no YouTube
        </a>
      </div>

      {showWarning && (
        <div
          id={warningId}
          role="note"
          className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-100/90"
        >
          <AlertTriangle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
            aria-hidden="true"
          />
          <p>
            Extensões de privacidade, bloqueadores de anúncios ou antivírus
            (ex.: Kaspersky) podem bloquear ou atrasar players incorporados do
            YouTube. Adicione este site às exceções ou abra a aula diretamente
            pelo link acima.
          </p>
        </div>
      )}
    </div>
  );
};

export const VideoPlayer = memo(({ url }: { url: string }) => {
  const [isActivated, setIsActivated] = useState(false);

  // Reseta para a facade quando o Next.js <Activity> oculta a rota.
  useLayoutEffect(() => () => setIsActivated(false), []);

  const handlePlay = useCallback(() => {
    setIsActivated(true);
  }, []);

  const videoId = getYoutubeVideoId(url);
  const src = getYoutubeEmbedUrl(url, { autoplay: isActivated });

  if (!src) {
    return INVALID_VIDEO_FALLBACK;
  }

  return (
    <div className="w-full space-y-2">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black">
        {videoId && !isActivated ? (
          <VideoFacade videoId={videoId} onPlay={handlePlay} />
        ) : (
          <YoutubeIframe src={src} />
        )}
      </div>

      {videoId ? <VideoPlayerFallback videoId={videoId} /> : null}
    </div>
  );
});
