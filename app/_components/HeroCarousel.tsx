'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

interface Slide {
  id?: number;
  imageS3Url: string;
  title: string;
  description: string;
  order: number;
}

const defaultSlides: Slide[] = [
  {
    id: 2,
    imageS3Url: '/images/uol/uol-7-1794155308337.jpg',
    title: 'Cloud & AI Innovation at University of Layyah',
    description:
      'Connecting South Punjab students, faculty, and emerging businesses with practical Amazon Web Services (AWS) training, real-world cloud engineering, and global career pathways.',
    order: 0,
  },
  {
    id: 3,
    imageS3Url: '/images/uol/uol-2-1792864207265.jpg',
    title: 'Hands-On AWS Labs & Certification Tracks',
    description:
      'Go beyond classroom theory. Deploy live cloud servers, serverless APIs, databases, and Amazon Bedrock AI applications inside University of Layyah computing labs.',
    order: 1,
  },
  {
    id: 4,
    imageS3Url: '/images/uol/uol-4-1792864209149.jpg',
    title: 'Bridging Campus Talent With Modern Businesses',
    description:
      'From 24-hour campus buildathons to industry-backed final year projects, our builders design scalable cloud software that solves real business challenges.',
    order: 2,
  },
];

export default function HeroCarousel() {
  const [slides, setSlides] = useState<Slide[]>(defaultSlides);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    fetch('/api/admin/hero')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.slides) && data.slides.length > 0) {
          setSlides(data.slides);
        }
      })
      .catch(() => {
        // Keep default slides
      });
  }, []);

  const goNext = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const goPrev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setInterval(goNext, 7000);
    return () => clearInterval(timer);
  }, [slides.length, goNext]);

  const slide = slides[current] || defaultSlides[0];

  return (
    <section className="relative overflow-hidden bg-[#13132B] min-h-[580px] md:min-h-[650px] flex items-center border-b-4 border-[#f1671d]">
      {/* Background slide images with smooth cross-fade rotation */}
      {slides.map((s, i) => (
        <div
          key={s.id || s.order || i}
          className="absolute inset-0 transition-opacity duration-1000 ease-in-out pointer-events-none"
          style={{ opacity: i === current ? 1 : 0 }}
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${s.imageS3Url || '/images/uol/uol-7-1794155308337.jpg'})`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0f1024]/95 via-[#13132B]/88 to-[#13132B]/80" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-500/15 via-transparent to-transparent" />
        </div>
      ))}

      {/* Hero Content */}
      <div className="relative z-10 w-full px-5 md:px-10 py-16 md:py-24">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-12">
          {/* Left Column: Heading, description, action buttons */}
          <div className="max-w-2xl w-full">
            {/* Top Chapter Badge */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-white/10 border border-white/25 text-white font-sans text-xs font-bold tracking-wide mb-6 shadow-[3px_3px_0px_#f1671d]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f1671d] animate-pulse" />
              <span>Official Campus Community · University of Layyah</span>
            </div>

            {/* Slide Title with AWS Highlight */}
            <h1 className="text-3xl sm:text-5xl md:text-[3.5rem] font-extrabold font-heading leading-[1.12] tracking-tight text-white drop-shadow-md">
              {slide.title && slide.title.includes('AWS') ? (
                <>
                  {slide.title.split('AWS')[0]}
                  <span className="text-[#f1671d]">AWS</span>
                  {slide.title.split('AWS')[1]}
                </>
              ) : (
                slide.title || 'Cloud & AI Innovation at University of Layyah'
              )}
            </h1>

            {/* Slide Description */}
            <p className="mt-5 text-gray-200 text-base md:text-lg leading-relaxed max-w-xl font-normal">
              {slide.description}
            </p>

            {/* CTAs */}
            <div className="flex gap-4 mt-8 flex-wrap items-center">
              <Link
                href="/register"
                className="py-4 px-7 bg-[#f1671d] hover:bg-[#ff7a2f] text-white font-bold text-sm tracking-wide text-center border-2 border-white shadow-[4px_4px_0px_#ffffff] hover:translate-x-[1px] hover:translate-y-[1px] transition-all"
              >
                Register for Next Workshop &rarr;
              </Link>
              <Link
                href="/about"
                className="py-4 px-6 bg-white/10 text-white font-bold text-sm tracking-wide text-center border-2 border-white/30 hover:bg-white/20 transition-all"
              >
                About Our Mission
              </Link>
              <Link
                href="/learning-hub"
                className="py-3.5 px-3 text-gray-200 font-semibold text-sm hover:text-[#f1671d] transition-colors"
              >
                Explore Cloud Tracks &rarr;
              </Link>
            </div>
          </div>

          {/* Right Column: Clear Chapter Overview Card */}
          <div className="w-full lg:w-[410px] shrink-0">
            <div className="bg-[#171836]/95 backdrop-blur-md border-2 border-white/25 p-6 md:p-7 shadow-[8px_8px_0px_#f1671d] relative">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/15 pb-4 mb-5">
                <div className="flex items-center gap-3">
                  <img
                    src="/aws-logo-white.svg"
                    alt="AWS"
                    className="h-7 w-auto object-contain"
                  />
                  <div className="h-6 w-px bg-white/25" />
                  <div>
                    <div className="font-heading font-bold text-white text-sm leading-tight">
                      Student Builder Group
                    </div>
                    <div className="text-xs text-[#f1671d] font-semibold">
                      University of Layyah · South Punjab
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-500/15 border border-green-400/30 text-green-300 text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  Open
                </span>
              </div>

              {/* Plain-language Summary */}
              <p className="text-sm text-gray-200 leading-relaxed mb-5">
                We help University of Layyah students learn real cloud computing from scratch and collaborate with modern businesses on practical software solutions.
              </p>

              {/* Key Highlights */}
              <div className="space-y-3 text-sm border-t border-white/15 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Campus Infrastructure</span>
                  <span className="text-white font-semibold">CS &amp; IT Labs, UL Layyah</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Active Community</span>
                  <span className="text-white font-semibold">1,100+ Student Builders</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Core Focus</span>
                  <span className="text-[#f1671d] font-semibold">AWS Cloud, AI &amp; DevOps</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Admission System</span>
                  <span className="text-green-300 font-semibold">Instant Digital QR Pass</span>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-6 pt-4 border-t border-white/15 flex flex-col gap-2.5">
                <Link
                  href="/create-passport"
                  className="block w-full py-3 bg-[#f1671d] hover:bg-[#ff7a2f] text-white text-center font-bold text-sm transition-colors border border-white/40"
                >
                  Create Free Student Passport &rarr;
                </Link>
                <Link
                  href="/contact"
                  className="block w-full py-2 text-center text-xs font-semibold text-gray-300 hover:text-white transition-colors"
                >
                  Are you a business or sponsor? Partner with us &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slide Navigation Controls */}
      {slides.length > 1 && (
        <>
          <button
            onClick={goPrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center bg-black/60 hover:bg-[#f1671d] text-white text-xl border border-white/25 transition-all rounded"
            aria-label="Previous slide"
          >
            ‹
          </button>
          <button
            onClick={goNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center bg-black/60 hover:bg-[#f1671d] text-white text-xl border border-white/25 transition-all rounded"
            aria-label="Next slide"
          >
            ›
          </button>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-2.5 transition-all border border-white/30 ${
                  i === current ? 'bg-[#f1671d] w-8' : 'bg-white/40 hover:bg-white/70 w-2.5'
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
