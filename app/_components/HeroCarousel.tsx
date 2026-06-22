'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

interface Slide {
  imageS3Url: string;
  title: string;
  description: string;
  order: number;
}

export default function HeroCarousel() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [current, setCurrent] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch('/api/admin/hero')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.slides.length > 0) {
          setSlides(data.slides);
        }
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  const goNext = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const goPrev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setInterval(goNext, 5000);
    return () => clearInterval(timer);
  }, [slides.length, goNext]);

  if (!loaded) {
    return (
      <section className="relative overflow-hidden h-[560px] md:h-[640px] flex items-center bg-[#15151a]">
        <div className="w-full px-5 md:px-10">
          <div className="max-w-7xl mx-auto animate-pulse h-64 bg-white/5" />
        </div>
      </section>
    );
  }

  if (slides.length === 0) {
    return (
      <section
        className="relative overflow-hidden h-[560px] md:h-[640px] flex items-center bg-[#15151a]"
        style={{
          backgroundImage:
            "url(/images/hero-bg.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-[#0d0d14]/72 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10 w-full px-5 md:px-10">
          <div className="console-badge border-white/20 text-white/80 bg-white/10">AWS BUILDERS CHAPTER</div>
          <div className="flex justify-between gap-10 items-start flex-col lg:flex-row mt-6">
            <div className="max-w-2xl">
              <h1 className="text-5xl md:text-[4rem] mb-6 leading-tight tracking-tight text-white drop-shadow-lg">
                BUILD YOUR
                <br />
                <span className="text-[#f1671d]">AWS</span>
                <br />
                SKILLS TODAY
              </h1>
              <p className="md:text-[1.05rem] max-w-[540px] font-normal text-gray-300 leading-relaxed drop-shadow">
                Learn cloud, build projects, and start your journey with the AWS
                Builders Chapter at University of Layyah.
              </p>
              <div className="flex gap-4 mt-[30px] flex-wrap">
                <Link href="/create-passport" className="btn-primary">JOIN THE CHAPTER</Link>
                <Link href="/events" className="btn-secondary">→ UPCOMING EVENTS</Link>
              </div>
            </div>
            <div className="w-[160px] h-[160px] flex items-center justify-center text-[3.5rem] border-2 border-[#f1671d] bg-white/5">🦾</div>
          </div>
        </div>
      </section>
    );
  }

  const slide = slides[current];

  return (
    <section className="relative overflow-hidden bg-[#15151a] h-[560px] md:h-[640px] flex items-center">
      {slides.map((s, i) => (
        <div
          key={s.order}
          className="absolute inset-0 transition-opacity duration-700 ease-in-out"
          style={{ opacity: i === current ? 1 : 0 }}
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${s.imageS3Url})` }}
          />
          <div className="absolute inset-0 bg-[#0d0d14]/58" />
        </div>
      ))}

      <div className="relative z-10 w-full px-5 md:px-10">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl">
            <div className="console-badge border-white/20 text-white/80 bg-white/10 border-white/10">
              AWS BUILDERS CHAPTER
            </div>
            <h1 className="text-4xl md:text-[4rem] mb-4 md:mb-6 leading-tight tracking-tight text-white mt-6 drop-shadow-lg">
              {slide.title}
            </h1>
            {slide.description && (
              <p className="text-base md:text-lg max-w-[540px] text-white/80 leading-relaxed drop-shadow">
                {slide.description}
              </p>
            )}
            <div className="flex gap-4 mt-[30px] flex-wrap">
                <Link href="/create-passport" className="btn-primary">JOIN THE CHAPTER</Link>
              <Link href="/events" className="btn-secondary !bg-transparent !text-white !border-white/30 hover:!bg-white/10">
                → UPCOMING EVENTS
              </Link>
            </div>
          </div>
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <button
            onClick={goPrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white text-xl rounded-full transition-colors"
            aria-label="Previous slide"
          >
            ‹
          </button>
          <button
            onClick={goNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white text-xl rounded-full transition-colors"
            aria-label="Next slide"
          >
            ›
          </button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  i === current ? 'bg-orange w-6' : 'bg-white/40 hover:bg-white/60'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
