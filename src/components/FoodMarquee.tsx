import { Diamond } from 'lucide-react';

const ITEMS_ROW_1 = [
  'Flame-Grilled Burgers',
  'Creamy Chicken Shawarma',
  'Live Charcoal BBQ Tikka',
  'Crispy Golden Zinger',
  'Special Cream Chaat',
  'Fresh Fruit Chaat',
  'Mango Ice Bar Shake',
  'Free Home Delivery · Faisalabad',
];

const ITEMS_ROW_2 = [
  'Freshly Prepared Daily',
  'Royal Chocolate Shake',
  'Crispy Fried Chicken',
  'Loaded Masala Fries',
  'Malai Boti Wrap',
  'Strawberry Ice Cream Shake',
  'Cash on Delivery Available',
  'HB Fast Food & Ice Bar',
];

interface FoodMarqueeProps {
  dualRow?: boolean;
}

export function FoodMarquee({ dualRow = false }: FoodMarqueeProps) {
  return (
    <div className="marquee-wrapper marquee-fade-x overflow-hidden bg-[#120C07] border-y border-[#FFC107]/25 py-3.5 select-none space-y-2.5">
      <div className="animate-marquee items-center gap-8">
        {[...ITEMS_ROW_1, ...ITEMS_ROW_1].map((text, idx) => (
          <div
            key={`r1-${text}-${idx}`}
            className="inline-flex items-center gap-3.5 whitespace-nowrap shrink-0"
          >
            <Diamond className="h-3 w-3 text-[#FFC107] fill-[#FFC107]/80 shrink-0" />
            <span className="font-display italic text-base sm:text-lg font-bold tracking-wide text-[#FAF5EE]/95">
              {text}
            </span>
          </div>
        ))}
      </div>

      {dualRow && (
        <div className="animate-marquee-reverse items-center gap-8 opacity-85">
          {[...ITEMS_ROW_2, ...ITEMS_ROW_2].map((text, idx) => (
            <div
              key={`r2-${text}-${idx}`}
              className="inline-flex items-center gap-3.5 whitespace-nowrap shrink-0"
            >
              <Diamond className="h-2.5 w-2.5 text-[#D62018] fill-[#D62018]/80 shrink-0" />
              <span className="text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-[#FFC107]/90">
                {text}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
