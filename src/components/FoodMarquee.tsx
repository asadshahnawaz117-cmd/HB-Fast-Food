import { Sparkles } from 'lucide-react';

const ITEMS = [
  'Fresh Burgers',
  'Creamy Chicken Shawarma',
  'Live Charcoal BBQ Tikka',
  'Crispy Golden Zinger',
  'Special Cream Chaat',
  'Fresh Fruit Chaat',
  'Mango Ice Bar Shake',
  'Free Home Delivery · Faisalabad',
];

export function FoodMarquee() {
  return (
    <div className="marquee-wrapper overflow-hidden bg-[#120C07] border-y border-[#FFC107]/25 py-3.5 select-none">
      <div className="animate-marquee items-center gap-8">
        {[...ITEMS, ...ITEMS].map((text, idx) => (
          <div
            key={`${text}-${idx}`}
            className="inline-flex items-center gap-3 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FFC107] shrink-0" />
            <span className="font-display italic text-base sm:text-lg font-bold tracking-wide text-[#FAF5EE]/95">
              {text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
