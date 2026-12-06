import { SRGBColorSpace, VideoTexture } from 'three';

/**
 * One card's loop, made on first need and kept: a muted, inline, looping
 * video (WebM first, MP4 where WebM won't play) and its texture. `play` and
 * `pause` are safe to call every frame.
 */
export interface CardVideo {
  texture: VideoTexture;
  play: () => void;
  pause: () => void;
  ready: () => boolean;
  dispose: () => void;
}

export function makeCardVideo(stem: string): CardVideo {
  const video = document.createElement('video');
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.loop = true;
  video.preload = 'auto';
  video.crossOrigin = 'anonymous';
  video.src = video.canPlayType('video/webm; codecs="vp9"') ? `${stem}.webm` : `${stem}.mp4`;
  const texture = new VideoTexture(video);
  texture.colorSpace = SRGBColorSpace;
  let wanted = false;
  return {
    texture,
    play: () => {
      if (wanted) return;
      wanted = true;
      // Autoplay of a muted inline video is allowed; a refusal just leaves the poster.
      video.play().catch(() => undefined);
    },
    pause: () => {
      if (!wanted) return;
      wanted = false;
      video.pause();
    },
    ready: () => video.readyState >= 2,
    dispose: () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
      texture.dispose();
    },
  };
}
