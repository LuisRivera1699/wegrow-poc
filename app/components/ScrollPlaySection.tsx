"use client";

import { useEffect, useRef, useState } from "react";

const scenes = [
  {
    src: "/videos/idle.mp4",
    eyebrow: "We Grow",
    title: "Descubre oportunidades que se mueven contigo.",
    description: "Una experiencia visual para explorar el potencial de crecer en Cusco."
  },
  {
    src: "/videos/stop1.mp4",
    eyebrow: "Ubicacion",
    title: "Ubicaciones pensadas para crecer.",
    description: "Espacios conectados con el movimiento comercial y urbano de la ciudad."
  },
  {
    src: "/videos/stop2.mp4",
    eyebrow: "Flexibilidad",
    title: "Espacios flexibles para nuevos proyectos.",
    description: "Invierte, alquila o proyecta tu siguiente paso con una base solida."
  },
  {
    src: "/videos/stop3.mp4",
    eyebrow: "We Grow",
    title: "We Grow conecta tu vision con Cusco.",
    description: "El lugar correcto para impulsar lo que viene."
  }
];

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function ScrollPlaySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const durationsRef = useRef<number[]>([]);
  const [activeScene, setActiveScene] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frameId: number | null = null;
    let lastProgress = -1;

    const updateScrollProgress = () => {
      frameId = null;

      const section = sectionRef.current;

      if (!section) {
        return;
      }

      const rect = section.getBoundingClientRect();
      const scrollDistance = section.offsetHeight - window.innerHeight;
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
      const activeVideo = videoRefs.current[nextScene];
      const duration =
        durationsRef.current[nextScene] || activeVideo?.duration || 0;

      if (activeVideo && Number.isFinite(duration) && duration > 0) {
        const targetTime = localProgress * duration;

        if (Math.abs(activeVideo.currentTime - targetTime) > 0.04) {
          activeVideo.currentTime = targetTime;
        }
      }

      setActiveScene((currentScene) =>
        currentScene === nextScene ? currentScene : nextScene
      );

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

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);

      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
    };
  }, []);

  const scene = scenes[activeScene];

  return (
    <section ref={sectionRef} className="relative z-30 h-[420vh] bg-black">
      <div className="sticky top-0 h-screen overflow-hidden bg-black text-white">
        {scenes.map((item, index) => (
          <video
            key={item.src}
            ref={(node) => {
              videoRefs.current[index] = node;
            }}
            src={item.src}
            muted
            playsInline
            preload="auto"
            aria-hidden={activeScene !== index}
            onLoadedMetadata={(event) => {
              durationsRef.current[index] = event.currentTarget.duration;
              event.currentTarget.pause();
            }}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              activeScene === index ? "opacity-100" : "opacity-0"
            }`}
          />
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
