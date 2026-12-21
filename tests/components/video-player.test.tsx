import { VideoPlayer } from "@/shared/components/common/video-player";
import { YOUTUBE_EMBED_ORIGIN } from "@/shared/lib/youtube";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({
  default: ({
    fill: _fill,
    preload: _preload,
    unoptimized: _unoptimized,
    ...props
  }: React.ImgHTMLAttributes<HTMLImageElement> & {
    fill?: boolean;
    preload?: boolean;
    unoptimized?: boolean;
  }) => createElement("img", { ...props, alt: props.alt ?? "" }),
}));

const LESSON_URL = "https://www.youtube.com/embed/1lsU6RoU9Ko";

describe("VideoPlayer", () => {
  it("renders an alert fallback for invalid or non-YouTube URLs", () => {
    render(<VideoPlayer url="https://example.com/video" />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Não foi possível carregar o vídeo desta aula.",
    );
    expect(screen.queryByTitle("Player de vídeo da aula")).not.toBeInTheDocument();
  });

  it("renders the facade thumbnail and fallback link without mounting an iframe initially", () => {
    render(<VideoPlayer url={LESSON_URL} />);

    expect(
      screen.getByRole("button", { name: "Reproduzir vídeo da aula" }),
    ).toBeInTheDocument();
    expect(screen.queryByTitle("Player de vídeo da aula")).not.toBeInTheDocument();

    const fallbackLink = screen.getByRole("link", {
      name: "O vídeo não carregou? Abrir diretamente no YouTube",
    });
    expect(fallbackLink).toHaveAttribute(
      "href",
      "https://www.youtube.com/watch?v=1lsU6RoU9Ko",
    );
  });

  it("mounts the youtube-nocookie iframe with enablejsapi, rel=0 and autoplay when clicking play", async () => {
    const user = userEvent.setup();
    render(<VideoPlayer url={LESSON_URL} />);

    await user.click(
      screen.getByRole("button", { name: "Reproduzir vídeo da aula" }),
    );

    const iframe = screen.getByTitle("Player de vídeo da aula");
    expect(iframe).toHaveAttribute(
      "src",
      `${YOUTUBE_EMBED_ORIGIN}/embed/1lsU6RoU9Ko?enablejsapi=1&rel=0&autoplay=1`,
    );
  });

  it("toggles the blocking warning banner independently", async () => {
    const user = userEvent.setup();
    render(<VideoPlayer url={LESSON_URL} />);

    const toggleButton = screen.getByRole("button", {
      name: "Aviso sobre bloqueios",
    });
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("note")).not.toBeInTheDocument();

    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("note")).toHaveTextContent(/Kaspersky/i);

    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("note")).not.toBeInTheDocument();
  });

  it("sends pauseVideo on unmount only after the iframe has loaded", async () => {
    const user = userEvent.setup();
    const postMessageSpy = vi.fn();

    const { unmount } = render(<VideoPlayer url={LESSON_URL} />);
    await user.click(
      screen.getByRole("button", { name: "Reproduzir vídeo da aula" }),
    );

    const iframe = screen.getByTitle(
      "Player de vídeo da aula",
    ) as HTMLIFrameElement;
    Object.defineProperty(iframe, "contentWindow", {
      value: { postMessage: postMessageSpy },
      configurable: true,
    });
    Object.defineProperty(iframe, "getClientRects", {
      value: () => [{ width: 640, height: 360 }],
      configurable: true,
    });

    fireEvent.load(iframe);
    expect(postMessageSpy).not.toHaveBeenCalled();

    unmount();

    expect(postMessageSpy).toHaveBeenCalledTimes(1);
    expect(postMessageSpy).toHaveBeenCalledWith(
      JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
      YOUTUBE_EMBED_ORIGIN,
    );
  });

  it("sends pauseVideo immediately on load if the iframe is already hidden", async () => {
    const user = userEvent.setup();
    const postMessageSpy = vi.fn();

    render(<VideoPlayer url={LESSON_URL} />);
    await user.click(
      screen.getByRole("button", { name: "Reproduzir vídeo da aula" }),
    );

    const iframe = screen.getByTitle(
      "Player de vídeo da aula",
    ) as HTMLIFrameElement;
    Object.defineProperty(iframe, "contentWindow", {
      value: { postMessage: postMessageSpy },
      configurable: true,
    });
    Object.defineProperty(iframe, "getClientRects", {
      value: () => [],
      configurable: true,
    });

    fireEvent.load(iframe);

    expect(postMessageSpy).toHaveBeenCalledTimes(1);
    expect(postMessageSpy).toHaveBeenCalledWith(
      JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
      YOUTUBE_EMBED_ORIGIN,
    );
  });

  it("does not send pauseVideo on unmount if the iframe has not loaded yet", async () => {
    const user = userEvent.setup();
    const postMessageSpy = vi.fn();

    const { unmount } = render(<VideoPlayer url={LESSON_URL} />);
    await user.click(
      screen.getByRole("button", { name: "Reproduzir vídeo da aula" }),
    );

    const iframe = screen.getByTitle(
      "Player de vídeo da aula",
    ) as HTMLIFrameElement;
    Object.defineProperty(iframe, "contentWindow", {
      value: { postMessage: postMessageSpy },
      configurable: true,
    });

    unmount();
    expect(postMessageSpy).not.toHaveBeenCalled();
  });
});
