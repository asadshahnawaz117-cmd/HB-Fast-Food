import { useState } from 'react';
import { Utensils } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  filter?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  objectPosition,
  filter,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#2B1D12] via-[#1C1209] to-[#0E0A06] text-[#FFC107]/80 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Utensils className="h-8 w-8 mb-1.5 opacity-80" />
        <span className="text-xs font-medium text-[#FAF5EE]/75 px-3 text-center truncate max-w-full">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={{
        objectPosition: objectPosition || 'center center',
        filter: filter || undefined,
      }}
    />
  );
}
