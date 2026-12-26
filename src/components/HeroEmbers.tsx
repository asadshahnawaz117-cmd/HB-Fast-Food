const EMBER_SPECS = [
  { left: '8%', bottom: '12%', size: 6, duration: '6.2s', delay: '0s' },
  { left: '18%', bottom: '20%', size: 4, duration: '7.4s', delay: '1.1s' },
  { left: '29%', bottom: '8%', size: 7, duration: '5.8s', delay: '0.5s' },
  { left: '42%', bottom: '16%', size: 5, duration: '6.9s', delay: '2.0s' },
  { left: '54%', bottom: '10%', size: 6, duration: '7.8s', delay: '0.8s' },
  { left: '66%', bottom: '22%', size: 4, duration: '5.6s', delay: '1.6s' },
  { left: '78%', bottom: '14%', size: 7, duration: '6.4s', delay: '0.3s' },
  { left: '88%', bottom: '18%', size: 5, duration: '7.1s', delay: '1.4s' },
  { left: '94%', bottom: '9%', size: 6, duration: '5.9s', delay: '2.3s' },
];

export function HeroEmbers() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-[5]">
      {EMBER_SPECS.map((ember, idx) => (
        <span
          key={idx}
          className="ember-dot"
          style={{
            left: ember.left,
            bottom: ember.bottom,
            width: `${ember.size}px`,
            height: `${ember.size}px`,
            animationDuration: ember.duration,
            animationDelay: ember.delay,
          }}
        />
      ))}
    </div>
  );
}
