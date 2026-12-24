import { useEffect, useRef, useState, type ReactNode } from 'react';

export type RevealVariant =
  | 'rise'
  | 'blur-in'
  | 'slide-left'
  | 'slide-right'
  | 'scale-pop'
  | 'tilt-in';

interface ScrollRevealProps {
  children: ReactNode;
  delayMs?: number;
  variant?: RevealVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<RevealVariant, string> = {
  rise: 'reveal-rise',
  'blur-in': 'reveal-blur-in',
  'slide-left': 'reveal-slide-left',
  'slide-right': 'reveal-slide-right',
  'scale-pop': 'reveal-scale-pop',
  'tilt-in': 'reveal-tilt-in',
};

export function ScrollReveal({
  children,
  delayMs = 0,
  variant = 'rise',
  className = '',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -20px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`reveal-base ${VARIANT_CLASSES[variant]} ${visible ? 'reveal-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
