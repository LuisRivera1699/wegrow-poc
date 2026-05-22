import Image from "next/image";
import { FadeInOnView } from "./components/FadeInOnView";
import { ScrollPlaySection } from "./components/ScrollPlaySection";
import { SiteHeader } from "./components/SiteHeader";
import logo from "../assets/we_grow_logo.png";

export default function Home() {
  return (
    <main className="bg-black">
      <SiteHeader />
      <HeroSection />
      <GrowthSection />
      <ScrollPlaySection />
      <Footer />
    </main>
  );
}

function HeroSection() {
  return (
    <section className="sticky top-0 z-0 flex h-screen items-center justify-center overflow-hidden px-6 text-white">
      <div className="absolute inset-0">
        <Image
          src="https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=2400&q=85"
          alt="Vista panoramica de una ciudad al atardecer"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-black/50" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black/45" />

      <div className="relative z-10 mx-auto max-w-5xl pt-20 text-center">
        <h1 className="font-serif text-5xl font-semibold leading-[0.95] tracking-[-0.03em] text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.35)] md:text-7xl lg:text-8xl">
          Espacios que
          <br />
          impulsan tu crecimiento.
        </h1>
        <p className="mx-auto mt-7 max-w-3xl text-base font-light tracking-wide text-white/85 md:text-2xl">
          Invierte o alquila tu espacio ideal en el corazón de Cusco.
        </p>
        <div className="mx-auto mt-7 h-1 w-16 rounded-full bg-[#f4b000]" />
      </div>
    </section>
  );
}

function GrowthSection() {
  return (
    <section
      data-header-theme="dark"
      className="relative z-20 flex min-h-screen items-center justify-center rounded-t-[2rem] bg-white px-6 py-24 text-[#111111] shadow-[0_-32px_80px_rgba(0,0,0,0.18)] md:rounded-t-[3rem]"
    >
      <FadeInOnView className="mx-auto max-w-4xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.35em] text-[#f4b000]">
          Crece en Cusco
        </p>
        <h2 className="mt-7 font-serif text-4xl font-semibold leading-tight tracking-[-0.03em] text-[#121212] md:text-6xl lg:text-7xl">
          Un espacio pensado para impulsar lo que viene.
        </h2>
        <p className="mx-auto mt-8 max-w-2xl text-lg font-light leading-8 text-black/60 md:text-2xl md:leading-10">
          Con We Grow, invierte o alquila en ubicaciones que conectan tu visión
          con nuevas oportunidades.
        </p>
        <div className="mx-auto mt-10 h-1 w-14 rounded-full bg-[#f4b000]" />
      </FadeInOnView>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative z-30 border-t border-white/10 bg-[#070707] px-6 py-10 text-white md:px-12 lg:px-16">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <Image
            src={logo}
            alt="We Grow"
            width={120}
            className="h-auto w-24 brightness-0 invert"
          />
          <p className="mt-5 max-w-sm text-sm leading-6 text-white/55">
            Espacios para invertir, alquilar y crecer en el corazón de Cusco.
          </p>
        </div>

        <div className="flex flex-col gap-5 text-sm text-white/65 md:items-end">
          <nav className="flex flex-wrap gap-5" aria-label="Footer">
            <a href="#" className="transition hover:text-white">
              Proyectos
            </a>
            <a href="#" className="transition hover:text-white">
              Nosotros
            </a>
            <a href="#" className="transition hover:text-white">
              Contacto
            </a>
          </nav>
          <p className="text-xs text-white/35">
            © 2026 We Grow. POC inmobiliaria.
          </p>
        </div>
      </div>
    </footer>
  );
}
