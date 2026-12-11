interface VideoPlayerProps {
  url: string;
}

export const VideoPlayer = ({ url }: VideoPlayerProps) => {
  const embedUrl: string | null = ((): string | null => {
    try {
      const embedUrl: URL = new URL(url.trim());
      return embedUrl.protocol === "https:" &&
        embedUrl.hostname === "www.youtube.com" &&
        embedUrl.pathname.startsWith("/embed/")
        ? embedUrl.toString()
        : null;
    } catch {
      return null;
    }
  })();

  if (!embedUrl) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-xl border border-red-500/30 bg-red-500/5 px-4 text-center text-sm text-red-200">
        Não foi possível carregar o vídeo desta aula.
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-hidden rounded-xl border border-white/10 bg-black">
      <iframe
        src={embedUrl}
        title="Player de vídeo da aula"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
        allowFullScreen
        className="h-full w-full"
      />
    </div>
  );
};
