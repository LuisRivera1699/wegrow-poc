"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import logo from "../../assets/we_grow_logo.png";

const navigation = ["Inicio", "Proyectos", "Nosotros", "Contacto"];

export function SiteHeader() {
  const [isOverLightSection, setIsOverLightSection] = useState(false);

  useEffect(() => {
    let frameId: number | null = null;

    const updateHeaderTheme = () => {
      frameId = null;

      const lightSections = document.querySelectorAll<HTMLElement>(
        "[data-header-theme='dark']"
      );
      const sampleY = 40;
      const nextIsOverLightSection = Array.from(lightSections).some(
        (section) => {
          const rect = section.getBoundingClientRect();

          return rect.top <= sampleY && rect.bottom >= sampleY;
        }
      );

      setIsOverLightSection(nextIsOverLightSection);
    };

    const requestUpdate = () => {
      if (frameId === null) {
        frameId = requestAnimationFrame(updateHeaderTheme);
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

  return (
    <header
      className={`fixed left-0 top-0 z-50 flex w-full items-center justify-between px-6 py-6 transition-colors duration-300 md:px-12 lg:px-16 ${
        isOverLightSection ? "text-black" : "text-white"
      }`}
    >
      <a href="#" aria-label="We Grow inicio" className="block">
        <Image
          src={logo}
          alt="We Grow"
          width={150}
          priority
          className={`h-auto w-28 transition duration-300 md:w-36 ${
            isOverLightSection
              ? "brightness-0"
              : "brightness-0 invert drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
          }`}
        />
      </a>

      <nav
        aria-label="Navegacion principal"
        className="hidden items-center gap-10 text-sm font-medium md:flex"
      >
        {navigation.map((item) => (
          <a key={item} href="#" className="transition duration-200">
            {item}
          </a>
        ))}
      </nav>
    </header>
  );
}
