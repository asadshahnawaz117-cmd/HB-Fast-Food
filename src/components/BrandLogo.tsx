import { useState } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showText?: boolean;
}

export const HB_LOGO_GIF = '/assets/aistudio/HB_Foods_Golden_Logo_Reveal_25a138a1.gif';

export function BrandLogo({ size = 'md', className = '', showText = true }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (size === 'lg') {
    return (
      <div className={`flex flex-col items-center gap-2.5 ${className}`}>
        <div className="relative h-28 w-28 sm:h-32 sm:w-32 overflow-hidden rounded-full border-2 border-[#FFC107] bg-black shadow-[0_0_32px_rgba(255,193,7,0.5)]">
          {imgFailed ? (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2B1D12] to-[#0C0805] font-display italic text-3xl font-extrabold text-[#FFC107]">
              HB
            </div>
          ) : (
            <img
              src={HB_LOGO_GIF}
              alt="HB Fast Food & Ice Bar logo"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover scale-105"
            />
          )}
        </div>
        {showText && (
          <span className="font-display italic text-xl sm:text-2xl font-extrabold tracking-tight text-[#FFC107] text-center leading-tight">
            HB Fast Food &amp; Ice Bar
          </span>
        )}
      </div>
    );
  }

  const circleClass = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';

  return (
    <div className={`inline-flex items-center gap-2 shrink-0 select-none ${className}`}>
      <div
        className={`${circleClass} overflow-hidden rounded-full border border-[#FFC107]/85 bg-black shadow-[0_0_12px_rgba(255,193,7,0.38)] shrink-0`}
      >
        {imgFailed ? (
          <div className="flex h-full w-full items-center justify-center bg-[#1A120A] font-display italic text-xs font-extrabold text-[#FFC107]">
            HB
          </div>
        ) : (
          <img
            src={HB_LOGO_GIF}
            alt="HB Fast Food & Ice Bar"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover scale-110"
          />
        )}
      </div>
      {showText && (
        <span className="font-display italic font-extrabold tracking-tight text-[#FFC107] whitespace-nowrap leading-none text-xs sm:text-[15px] xl:text-[17px] max-w-[118px] sm:max-w-none truncate">
          HB Fast Food &amp; Ice Bar
        </span>
      )}
    </div>
  );
}
