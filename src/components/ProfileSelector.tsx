import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { ProfileId, ProfileMeta } from '../types/academic';
import { PROFILES } from '../data/initialData';
import { BrandMark } from './BrandMark';

const BG_IMAGE_1 =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260609_195923_b0ba8ace-1d1d-4f2c-9a28-1ab84b330680.png&w=1280&q=85';

const BG_IMAGE_2 =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260609_201152_bba90a12-bf12-459f-91f0-51f237dbaf3b.png&w=1280&q=85';

const SPOTLIGHT_R = 260;
const MASK_SCALE = 0.5;

interface RevealLayerProps {
  image: string;
  cursorX: number;
  cursorY: number;
}

const RevealLayer: React.FC<RevealLayerProps> = ({ image, cursorX, cursorY }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);
  const sizeRef = useRef({ width: 0, height: 0 });

  useEffect(() => {
    const syncSize = () => {
      const canvas = canvasRef.current;
      const revealEl = revealRef.current;
      if (!canvas) return;
      const rect = revealEl?.getBoundingClientRect();
      const vw = rect && rect.width > 0 ? rect.width : window.innerWidth;
      const vh = rect && rect.height > 0 ? rect.height : window.innerHeight;
      const w = Math.max(1, Math.round(vw * MASK_SCALE));
      const h = Math.max(1, Math.round(vh * MASK_SCALE));
      canvas.width = w;
      canvas.height = h;
      sizeRef.current = { width: w, height: h };
    };

    syncSize();
    window.addEventListener('resize', syncSize);
    window.addEventListener('orientationchange', syncSize);
    return () => {
      window.removeEventListener('resize', syncSize);
      window.removeEventListener('orientationchange', syncSize);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const revealEl = revealRef.current;
    if (!canvas || !revealEl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = sizeRef.current;
    if (width === 0 || height === 0) return;

    ctx.clearRect(0, 0, width, height);

    if (cursorX > -SPOTLIGHT_R && cursorY > -SPOTLIGHT_R) {
      const rect = revealEl.getBoundingClientRect();
      const localX = cursorX - rect.left;
      const localY = cursorY - rect.top;
      const responsiveRadius = Math.min(SPOTLIGHT_R, Math.max(150, window.innerWidth * 0.42));
      const cx = localX * MASK_SCALE;
      const cy = localY * MASK_SCALE;
      const r = responsiveRadius * MASK_SCALE;

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.4, 'rgba(255,255,255,1)');
      grad.addColorStop(0.6, 'rgba(255,255,255,0.75)');
      grad.addColorStop(0.75, 'rgba(255,255,255,0.4)');
      grad.addColorStop(0.88, 'rgba(255,255,255,0.12)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const maskDataUrl = `url(${canvas.toDataURL()})`;
    revealEl.style.maskImage = maskDataUrl;
    revealEl.style.webkitMaskImage = maskDataUrl;
    revealEl.style.maskSize = '100% 100%';
    revealEl.style.webkitMaskSize = '100% 100%';
    revealEl.style.maskRepeat = 'no-repeat';
    revealEl.style.webkitMaskRepeat = 'no-repeat';
  }, [cursorX, cursorY]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        style={{ display: 'none' }}
      />
      <div
        ref={revealRef}
        aria-hidden="true"
        className="absolute inset-0 bg-center bg-cover bg-no-repeat z-30 pointer-events-none brightness-[1.22] contrast-[1.03]"
        style={{ backgroundImage: `url("${image}")` }}
      />
    </>
  );
};

interface ProfileSelectorProps {
  theme: 'light' | 'dark';
  playIntro?: boolean;
  onIntroComplete?: () => void;
  onToggleTheme: () => void;
  onSelectProfile: (profileId: ProfileId) => void;
}

type IntroPhase = 'intro' | 'moving' | 'done';

interface LogoFlightMetrics {
  left: number;
  top: number;
  width: number;
  height: number;
  invertX: number;
  invertY: number;
  introScale: number;
}

export const ProfileSelector: React.FC<ProfileSelectorProps> = ({
  playIntro = true,
  onIntroComplete,
  onSelectProfile,
}) => {
  // Intro phase state: centered logo only -> smooth FLIP glide to top-left BrandMark -> full choose-profile page
  const [phase, setPhase] = useState<IntroPhase>(() => {
    if (!playIntro) return 'done';
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return 'done';
    }
    return 'intro';
  });

  const targetLogoRef = useRef<HTMLSpanElement | null>(null);
  const onIntroCompleteRef = useRef(onIntroComplete);
  onIntroCompleteRef.current = onIntroComplete;
  const [flightMetrics, setFlightMetrics] = useState<LogoFlightMetrics | null>(null);

  // Measure the exact top-left BrandMark logo box before first paint so the centered logo lands pixel-accurately
  useLayoutEffect(() => {
    if (phase === 'done') return;

    const measureTarget = () => {
      const el = targetLogoRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const targetCenterX = rect.left + rect.width / 2;
      const targetCenterY = rect.top + rect.height / 2;
      const introScale = window.innerWidth < 640 ? 2.0 : 2.35;
      setFlightMetrics({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        invertX: window.innerWidth / 2 - targetCenterX,
        invertY: window.innerHeight / 2 - targetCenterY,
        introScale,
      });
    };

    measureTarget();
    window.addEventListener('resize', measureTarget);
    window.addEventListener('orientationchange', measureTarget);
    return () => {
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('orientationchange', measureTarget);
    };
  }, [phase]);

  // Choreograph the 3 stages with slower, poised luxury pacing:
  // 1) 0ms -> 2150ms: Pure black screen, ONLY centered logo with velvety bloom + gentle sheen
  // 2) 2150ms -> 3550ms: Logo glides slowly & smoothly to exact top-left BrandMark position as curtain dissolves
  // 3) 3550ms+: Seamless hand-off to BrandMark; "Termfolio" wordmark + "Choose your profile" + cards glide in
  useEffect(() => {
    if (!playIntro) {
      setPhase('done');
      return;
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setPhase('done');
      onIntroCompleteRef.current?.();
      return;
    }

    const moveTimer = window.setTimeout(() => {
      setPhase('moving');
    }, 2150);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
      onIntroCompleteRef.current?.();
    }, 3550);

    return () => {
      window.clearTimeout(moveTimer);
      window.clearTimeout(doneTimer);
    };
  }, [playIntro]);

  // Cursor & touch spotlight tracking with smooth lerp
  const mouseRef = useRef({ x: -999, y: -999 });
  const smoothRef = useRef({ x: -999, y: -999 });
  const rafRef = useRef<number | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: -999, y: -999 });

  useEffect(() => {
    const updatePointer = (x: number, y: number) => {
      if (mouseRef.current.x === -999) {
        smoothRef.current.x = x;
        smoothRef.current.y = y;
      }
      mouseRef.current.x = x;
      mouseRef.current.y = y;
    };

    const handleMouseMove = (e: MouseEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) {
        updatePointer(touch.clientX, touch.clientY);
      }
    };

    const tick = () => {
      if (mouseRef.current.x !== -999) {
        smoothRef.current.x += (mouseRef.current.x - smoothRef.current.x) * 0.1;
        smoothRef.current.y += (mouseRef.current.y - smoothRef.current.y) * 0.1;
        setCursorPos({
          x: smoothRef.current.x,
          y: smoothRef.current.y,
        });
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const showProfileContent = phase === 'done';
  const isIntroCurtainOpaque = phase === 'intro';

  return (
    <div className="min-h-[100dvh] w-full bg-black font-grotesk tracking-[-0.015em] relative overflow-x-clip">
      {/* Opening Splash Curtain & Flying Logo (only rendered during initial URL-open sequence) */}
      {phase !== 'done' && (
        <>
          {/* Solid Black Curtain covering everything while ONLY the centered logo animates */}
          <div
            aria-hidden="true"
            className={`fixed inset-0 z-[110] bg-black transition-opacity duration-[1150ms] ease-out ${
              isIntroCurtainOpaque
                ? 'opacity-100 pointer-events-auto'
                : 'opacity-0 pointer-events-none'
            }`}
          />

          {/* Centered -> Top-Left FLIP Animated Logo */}
          <div
            aria-hidden="true"
            className="fixed z-[120] pointer-events-none"
            style={
              flightMetrics
                ? {
                    left: `${flightMetrics.left}px`,
                    top: `${flightMetrics.top}px`,
                    width: `${flightMetrics.width}px`,
                    height: `${flightMetrics.height}px`,
                    transform:
                      phase === 'intro'
                        ? `translate3d(${flightMetrics.invertX}px, ${flightMetrics.invertY}px, 0) scale(${flightMetrics.introScale})`
                        : 'translate3d(0px, 0px, 0) scale(1)',
                    transition:
                      phase === 'moving'
                        ? 'transform 1350ms cubic-bezier(0.4, 0, 0.12, 1)'
                        : 'none',
                    willChange: 'transform',
                  }
                : {
                    left: '50%',
                    top: '50%',
                    width: '44px',
                    height: '44px',
                    transform: 'translate3d(-50%, -50%, 0) scale(2.15)',
                  }
            }
          >
            {/* Subtle Cobalt Halo Glow behind the centered logo, dissolving smoothly as it glides */}
            <span
              className={`absolute -inset-5 rounded-full blur-xl bg-[#2955F5]/40 transition-opacity duration-[900ms] ease-out intro-halo-pulse ${
                phase === 'moving' ? '!opacity-0' : ''
              }`}
            />

            {/* Animated Logo Tile matching BrandMark hero tile geometry */}
            <span className="relative w-full h-full rounded-[12px] sm:rounded-[14px] bg-white border border-white/30 flex items-center justify-center p-1 shadow-[0_10px_30px_rgba(0,0,0,0.45)] overflow-hidden intro-logo-entrance">
              <img
                src="/assets/termfolio-logo.png"
                alt="Termfolio logo"
                className="w-full h-full object-contain scale-[1.06] relative z-10"
              />
              {/* Glossy Specular Light Sheen Sweep */}
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent z-20 intro-logo-sheen"
              />
            </span>
          </div>
        </>
      )}

      {/* Minimal Fixed Header over Hero */}
      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-4 py-4 sm:p-7 pt-[max(1rem,env(safe-area-inset-top))] pointer-events-none">
        {/* Left: Termfolio Logo + Wordmark */}
        <div className="pointer-events-auto">
          <BrandMark
            variant="hero"
            logoRef={targetLogoRef}
            hideLogo={!showProfileContent}
            hideWordmark={!showProfileContent}
          />
        </div>
      </nav>

      {/* Full-Screen Hero Login Section (min-h-100dvh so short/landscape screens scroll smoothly without clipping) */}
      <section className="relative w-full min-h-[100dvh] overflow-hidden bg-black flex flex-col items-center justify-center px-4 sm:px-6 pt-24 pb-10 sm:pt-28 sm:pb-12">
        {/* Layer 1 (z-10): Base Image with Ken Burns Zoom (begins as curtain lifts) */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-center bg-cover bg-no-repeat z-10 brightness-[1.25] contrast-[1.03] ${
            phase !== 'intro' ? 'hero-zoom' : 'scale-[1.12]'
          }`}
          style={{ backgroundImage: `url("${BG_IMAGE_1}")` }}
        />

        {/* Layer 2 (z-30): Cursor-Following Spotlight Reveal Image */}
        <RevealLayer
          image={BG_IMAGE_2}
          cursorX={cursorPos.x}
          cursorY={cursorPos.y}
        />

        {/* Subtle Atmospheric Vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-40 pointer-events-none bg-gradient-to-b from-black/30 via-black/10 to-black/45"
        />

        {/* Centered Editorial Heading + Profile Selection Cards (revealed after logo lands) */}
        {showProfileContent && (
          <div className="relative z-50 w-full max-w-[580px] flex flex-col items-center text-center gap-7 sm:gap-10 md:gap-12">
            <h1 className="text-white leading-[0.94] drop-shadow-[0_8px_32px_rgba(0,0,0,0.45)] pointer-events-none">
              <span
                className="block font-editorial italic font-normal text-[clamp(3.15rem,12vw,6.5rem)] tracking-[-0.02em] hero-anim hero-reveal"
                style={{ animationDelay: '0.12s' }}
              >
                Choose your
              </span>
              <span
                className="block font-grotesk font-light text-[clamp(2.5rem,9.5vw,5.125rem)] tracking-[-0.04em] -mt-1 hero-anim hero-reveal"
                style={{ animationDelay: '0.36s' }}
              >
                profile
              </span>
            </h1>

            {/* One-Click Profile Cards */}
            <div
              className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 hero-anim hero-fade"
              style={{ animationDelay: '0.64s' }}
            >
              {PROFILES.map((profile: ProfileMeta) => {
                const isCm2 = profile.id === 'cm-2';
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => onSelectProfile(profile.id)}
                    className="group rounded-3xl p-4.5 sm:p-6 bg-black/35 hover:bg-black/50 active:scale-[0.99] backdrop-blur-xl border border-white/25 hover:border-white/55 shadow-[0_14px_40px_rgba(0,0,0,0.34)] hover:-translate-y-1 transition-all duration-200 cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    <div className="flex items-center justify-between gap-3 mb-3.5 sm:mb-5">
                      <span
                        className={`inline-flex items-center justify-center px-3 py-1 rounded-xl text-xs font-semibold tracking-wider uppercase ${
                          isCm2
                            ? 'bg-[#2955F5]/30 text-blue-200 border border-blue-400/40'
                            : 'bg-[#FFB7CE]/25 text-[#FFD6E4] border border-[#FFB7CE]/45'
                        }`}
                      >
                        {profile.badge}
                      </span>

                      <span className="w-9 h-9 rounded-full bg-white/10 group-hover:bg-white text-white group-hover:text-black flex items-center justify-center transition-all duration-200">
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>

                    <h2 className="font-grotesk text-[21px] sm:text-2xl font-semibold text-white tracking-[-0.02em]">
                      {profile.name}
                    </h2>
                    <p className="text-[12.5px] sm:text-[13px] text-white/70 mt-0.5">
                      {profile.department}
                    </p>

                    <div className="mt-3.5 sm:mt-4 pt-3 sm:pt-3.5 border-t border-white/15 flex items-center gap-2 text-xs text-white/60">
                      <BookOpen className="w-3.5 h-3.5 opacity-80 shrink-0" aria-hidden="true" />
                      <span className="truncate">{profile.semester}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
