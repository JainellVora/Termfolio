import React from 'react';

interface BrandMarkProps {
  variant?: 'hero' | 'topbar';
  className?: string;
  logoRef?: React.Ref<HTMLSpanElement>;
  hideLogo?: boolean;
  hideWordmark?: boolean;
}

/**
 * Shared Termfolio Brand Lockup used on both the Login Hero and main TopBar.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  variant = 'topbar',
  className = '',
  logoRef,
  hideLogo = false,
  hideWordmark = false,
}) => {
  const isHero = variant === 'hero';

  return (
    <span className={`inline-flex items-center ${isHero ? 'gap-2.5 sm:gap-3.5' : 'gap-2 sm:gap-3'} shrink-0 ${className}`}>
      <span
        ref={logoRef}
        className={`flex items-center justify-center bg-white overflow-hidden shrink-0 transition-transform duration-200 ${
          isHero
            ? 'w-10 h-10 sm:w-12 sm:h-12 rounded-[12px] sm:rounded-[14px] p-1 border border-white/30 shadow-[0_8px_24px_rgba(0,0,0,0.4)]'
            : 'w-9 h-9 sm:w-11 sm:h-11 rounded-[10px] sm:rounded-[12px] p-1 border border-black/[0.09] dark:border-white/[0.16] shadow-[0_2px_10px_rgba(0,0,0,0.08)]'
        } ${hideLogo ? 'opacity-0' : 'opacity-100'}`}
      >
        <img
          src="/assets/termfolio-logo.png"
          alt="Termfolio logo"
          className="w-full h-full object-contain scale-[1.06]"
        />
      </span>

      <span
        className={`font-grotesk font-semibold tracking-[-0.03em] whitespace-nowrap select-none leading-none transition-all duration-700 ease-out ${
          isHero
            ? 'text-[20px] sm:text-[24px] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]'
            : 'text-[17px] sm:text-[19px] text-[#18181B] dark:text-[#F4F4F5]'
        } ${
          hideWordmark
            ? 'opacity-0 -translate-x-2 pointer-events-none'
            : 'opacity-100 translate-x-0'
        }`}
      >
        Termfolio
      </span>
    </span>
  );
};
