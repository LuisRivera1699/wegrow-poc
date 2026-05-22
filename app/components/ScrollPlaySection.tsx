"use client";

import { useEffect, useRef, useState } from "react";

const scenes = [
  {
    src: "/videos/idle.mp4",
    poster: "/videos/idle-poster.svg",
    eyebrow: "We Grow",
    title: "Descubre oportunidades que se mueven contigo.",
    description:
      "Una experiencia visual para explorar el potencial de crecer en Cusco."
  },
  {
    src: "/videos/stop1.mp4",
    poster: "/videos/stop1-poster.svg",
    eyebrow: "Ubicacion",
    title: "Ubicaciones pensadas para crecer.",
    description:
      "Espacios conectados con el movimiento comercial y urbano de la ciudad."
  },
  {
    src: "/videos/stop2.mp4",
    poster: "/videos/stop2-poster.svg",
    eyebrow: "Flexibilidad",
    title: "Espacios flexibles para nuevos proyectos.",
    description:
      "Invierte, alquila o proyecta tu siguiente paso con una base solida."
  },
  {
    src: "/videos/stop3.mp4",
    poster: "/videos/stop3-poster.svg",
    eyebrow: "We Grow",
    title: "We Grow conecta tu vision con Cusco.",
    description: "El lugar correcto para impulsar lo que viene."
  }
];

const MOBILE_MEDIA =
  "(hover: none) and (pointer: coarse), (max-width: 768px)";

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function ScrollPlaySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const durationsRef = useRef<number[]>([]);
  const frameReadyRef = useRef<boolean[]>(scenes.map(() => false));
  const warmedScenesRef = useRef<Set<number>>(new Set());
  const warmingScenesRef = useRef<Set<number>>(new Set());
  const pendingSeekRef = useRef<{ index: number; time: number } | null>(null);
  const hasPreloadedRef = useRef(false);
  const isMobileRef = useRef(false);
  const [activeScene, setActiveScene] = useState(0);
  const [frameReady, setFrameReady] = useState<boolean[]>(() =>
    scenes.map(() => false)
  );
  const [progress, setProgress] = useState(0);

  const markFrameReady = (index: number) => {
    if (frameReadyRef.current[index]) {
      return;
    }

    frameReadyRef.current[index] = true;
    setFrameReady((current) => {
      if (current[index]) {
        return current;
      }

      const next = [...current];
      next[index] = true;
      return next;
    });
  };

  const handleVideoSeeked = (index: number, video: HTMLVideoElement) => {
    video.pause();
    markFrameReady(index);

    const pending = pendingSeekRef.current;

    if (!pending || pending.index !== index) {
      return;
    }

    pendingSeekRef.current = null;

    if (Math.abs(video.currentTime - pending.time) <= 0.02) {
      return;
    }

    video.pause();
    video.currentTime = pending.time;
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_MEDIA);

    const syncMode = () => {
      isMobileRef.current = mediaQuery.matches;
    };

    syncMode();
    mediaQuery.addEventListener("change", syncMode);

    return () => mediaQuery.removeEventListener("change", syncMode);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const preloadAllVideos = () => {
      if (hasPreloadedRef.current) {
        return;
      }

      hasPreloadedRef.current = true;

      videoRefs.current.forEach((video) => {
        if (!video) {
          return;
        }

        if (video.readyState < 1) {
          video.load();
        }
      });
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          preloadAllVideos();
        } else {
          videoRefs.current.forEach((video) => video?.pause());
        }
      },
      { rootMargin: "120px 0px 0px 0px", threshold: 0.01 }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_MEDIA);
    isMobileRef.current = mediaQuery.matches;

    let frameId: number | null = null;
    let lastProgress = -1;

    const applySeek = (
      video: HTMLVideoElement,
      index: number,
      targetTime: number
    ) => {
      video.pause();

      const threshold = isMobileRef.current ? 0.03 : 0.04;

      if (Math.abs(video.currentTime - targetTime) <= threshold) {
        markFrameReady(index);
        return;
      }

      if (video.seeking) {
        pendingSeekRef.current = { index, time: targetTime };
        return;
      }

      video.currentTime = targetTime;
    };

    const warmSceneDecoder = (
      video: HTMLVideoElement,
      index: number,
      targetTime: number
    ) => {
      pendingSeekRef.current = { index, time: targetTime };

      if (warmingScenesRef.current.has(index)) {
        return;
      }

      warmingScenesRef.current.add(index);

      void video
        .play()
        .then(() => {
          video.pause();
          video.currentTime = targetTime;
        })
        .catch(() => {
          video.currentTime = targetTime;
          video.pause();
          warmedScenesRef.current.add(index);
          warmingScenesRef.current.delete(index);
          markFrameReady(index);
        });
    };

    const seekVideo = (
      video: HTMLVideoElement,
      index: number,
      targetTime: number
    ) => {
      if (isMobileRef.current && !warmedScenesRef.current.has(index)) {
        warmSceneDecoder(video, index, targetTime);
        return;
      }

      applySeek(video, index, targetTime);
    };

    const scrubVideo = (sceneIndex: number, localProgress: number) => {
      videoRefs.current.forEach((video, index) => {
        if (!video) {
          return;
        }

        if (index !== sceneIndex) {
          video.pause();
          return;
        }

        const duration =
          durationsRef.current[index] || video.duration || 0;

        if (!Number.isFinite(duration) || duration <= 0) {
          return;
        }

        const targetTime = clamp(localProgress * duration, 0, duration - 0.05);
        seekVideo(video, index, targetTime);
      });
    };

    const updateScrollProgress = () => {
      frameId = null;

      const section = sectionRef.current;

      if (!section) {
        return;
      }

      const viewportHeight =
        window.visualViewport?.height ?? window.innerHeight;
      const rect = section.getBoundingClientRect();
      const scrollDistance = section.offsetHeight - viewportHeight;
      const nextProgress =
        scrollDistance > 0 ? clamp(-rect.top / scrollDistance, 0, 1) : 0;

      const nextScene = Math.min(
        scenes.length - 1,
        Math.floor(nextProgress * scenes.length)
      );
      const segmentSize = 1 / scenes.length;
      const segmentStart = nextScene * segmentSize;
      const localProgress = clamp(
        (nextProgress - segmentStart) / segmentSize,
        0,
        1
      );

      scrubVideo(nextScene, localProgress);

      setActiveScene((current) => (current === nextScene ? current : nextScene));

      if (Math.abs(nextProgress - lastProgress) > 0.002) {
        lastProgress = nextProgress;
        setProgress(nextProgress);
      }
    };

    const requestUpdate = () => {
      if (frameId === null) {
        frameId = requestAnimationFrame(updateScrollProgress);
      }
    };

    requestUpdate();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    window.visualViewport?.addEventListener("resize", requestUpdate);

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      window.visualViewport?.removeEventListener("resize", requestUpdate);

      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
    };
  }, []);

  const scene = scenes[activeScene];

  const showPoster = (index: number) => !frameReady[index];

  const handleLoadedMetadata = (index: number, video: HTMLVideoElement) => {
    durationsRef.current[index] = video.duration;
    video.loop = false;
    video.pause();
  };

  const handleVideoSeekedWithWarm = (
    index: number,
    video: HTMLVideoElement
  ) => {
    warmedScenesRef.current.add(index);
    warmingScenesRef.current.delete(index);
    handleVideoSeeked(index, video);
  };

  return (
    <section ref={sectionRef} className="relative z-30 h-[420vh] bg-black">
      <div className="sticky top-0 h-screen overflow-hidden bg-black text-white">
        {scenes.map((item, index) => (
          <div
            key={item.src}
            className={`absolute inset-0 ${
              activeScene === index ? "opacity-100" : "opacity-0"
            }`}
          >
            <div
              aria-hidden
              style={{ backgroundImage: `url(${item.poster})` }}
              className={`absolute inset-0 z-[1] bg-cover bg-center transition-opacity duration-150 ${
                showPoster(index) ? "opacity-100" : "opacity-0"
              }`}
            />
            <video
              ref={(node) => {
                videoRefs.current[index] = node;
              }}
              src={item.src}
              poster={item.poster}
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              aria-hidden={activeScene !== index}
              onLoadedMetadata={(event) =>
                handleLoadedMetadata(index, event.currentTarget)
              }
              onLoadedData={() => {
                if (!isMobileRef.current) {
                  markFrameReady(index);
                }
              }}
              onSeeked={(event) => {
                const videoIndex = videoRefs.current.indexOf(
                  event.currentTarget
                );

                if (videoIndex >= 0) {
                  handleVideoSeekedWithWarm(videoIndex, event.currentTarget);
                }
              }}
              className="absolute inset-0 z-[2] h-full w-full object-cover"
            />
          </div>
        ))}

        <div className="absolute inset-0 bg-black/35" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black via-black/55 to-transparent" />

        <div className="relative z-10 flex h-full items-end px-6 pb-12 md:px-12 md:pb-14 lg:px-16">
          <div className="max-w-xl">
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.28em] text-[#f4b000] md:text-[0.65rem]">
              {scene.eyebrow}
            </p>
            <h2 className="mt-3 font-serif text-2xl font-semibold leading-tight tracking-[-0.03em] md:text-4xl">
              {scene.title}
            </h2>
            <p className="mt-3 max-w-lg text-xs font-light leading-5 text-white/75 md:text-base md:leading-7">
              {scene.description}
            </p>

            <div className="mt-6 flex max-w-xs items-center gap-2">
              {scenes.map((item, index) => (
                <span
                  key={item.src}
                  className={`h-0.5 flex-1 rounded-full transition-colors duration-300 ${
                    index <= activeScene ? "bg-[#f4b000]" : "bg-white/25"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-20 h-1 bg-white/20">
          <div
            className="h-full bg-[#f4b000]"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>
    </section>
  );
}
