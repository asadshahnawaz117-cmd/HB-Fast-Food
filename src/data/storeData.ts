import type { BlogPost, MenuCategory, MenuItem, OfferPromo } from '../types';

export const ASSETS = {
  // Generated high-res hero & food shots (NO pizza)
  burgerFeast: '/src/assets/images/hero_burger_feast_1798026954828.jpg',
  friedChicken: '/src/assets/images/food_fried_chicken_1798026955696.jpg',
  loadedFries: '/src/assets/images/food_loaded_fries_1798026955557.jpg',
  chocolateShake: '/src/assets/images/food_chocolate_shake_1798026956316.jpg',
  chefPortrait: '/src/assets/images/chef_masad_portrait_1798026955940.jpg',

  // Real HB Fast Food & Ice Bar / HB Fast Food & Ice Bar photos provided by user
  hbLogoGif: '/assets/aistudio/HB_Foods_Golden_Logo_Reveal_25a138a1.gif',
  shopFront: '/assets/aistudio/unnamed__10__648c4072.jpg',
  shopSign: '/assets/aistudio/unnamed_84feea5f.jpg',
  shopMenuBoard: '/assets/aistudio/unnamed__5__5398425a.jpg',
  hbZingerCard: '/assets/aistudio/unnamed__4__66d6b6db.jpg',
  hbCrispyChicken: '/assets/aistudio/unnamed__6__82c1df6f.jpg',
  bbqTikkaGrill: '/assets/aistudio/unnamed__7__9a31ac95.jpg',
  fruitChaat: '/assets/aistudio/unnamed__9__46328f51.jpg',
  creamChaat: '/assets/aistudio/unnamed__3__c6bccc9c.jpg',
  mangoShake: '/assets/aistudio/unnamed__8__5f90b279.jpg',
  strawberryShake: '/assets/aistudio/unnamed__2__36f71b82.jpg',
  hbChocoShake: '/assets/aistudio/unnamed__1__678e7dd2.jpg',

  // Real Shawarma & Wrap photos provided by user
  shawarmaLoaded: '/assets/aistudio/images__15__d210f3b7.jpg',
  shawarmaTrio: '/assets/aistudio/chicken-shawarma-gyros-9__1__4309a56d.jpg',
  shawarmaPlatter: '/assets/aistudio/images__18__89cdc8ed.jpg',
  shawarmaParathaRoll: '/assets/aistudio/images__17__a134058e.jpg',
  shawarmaWrapped: '/assets/aistudio/images__16__26f2dead.jpg',
  shawarmaPoster: '/assets/aistudio/images__20__d7769209.jpg',
};

export const MENU_CATEGORIES: MenuCategory[] = [
  'All Items',
  'Burgers',
  'Shawarma',
  'BBQ & Snacks',
  'Ice Bar & Shakes',
  'Chaat & Desserts',
  'Combos',
];

export const HOME_CATEGORIES: Exclude<MenuCategory, 'Combos'>[] = [
  'All Items',
  'Burgers',
  'Shawarma',
  'BBQ & Snacks',
  'Ice Bar & Shakes',
  'Chaat & Desserts',
];

export const MENU_ITEMS: MenuItem[] = [
  // BURGERS
  {
    id: 'classic-cheese-burger',
    name: 'Classic Cheese Burger',
    category: 'Burgers',
    price: 5.99,
    rating: 4.8,
    reviews: 242,
    description:
      'Double flame-grilled patties topped with melted cheddar, crisp lettuce, fresh tomatoes, red onion, and signature HB Fast Food & Ice Bar sauce on a toasted sesame bun.',
    image: ASSETS.burgerFeast,
    imagePosition: '60% 62%',
    prepTime: '12 min',
    calories: '680 kcal',
    isSignature: true,
    badge: 'Best Seller',
  },
  {
    id: 'bbq-burger',
    name: 'BBQ Burger',
    category: 'Burgers',
    price: 6.49,
    rating: 4.7,
    reviews: 189,
    description:
      'Smoky hickory barbecue glaze over juicy seared patty, double cheddar cheese, caramelized onions, and crunchy pickles.',
    image: ASSETS.burgerFeast,
    imagePosition: '56% 58%',
    imageFilter: 'contrast(1.08) saturate(1.12) brightness(0.95)',
    prepTime: '14 min',
    calories: '720 kcal',
  },
  {
    id: 'chicken-zinger-burger',
    name: 'Chicken Zinger Burger',
    category: 'Burgers',
    price: 6.99,
    rating: 4.9,
    reviews: 315,
    description:
      'Extra-crispy spiced chicken fillet layered with iceberg lettuce, smoky garlic mayo, and toasted golden bun — Faisalabad crowd favorite.',
    image: ASSETS.hbCrispyChicken,
    imagePosition: '50% 50%',
    prepTime: '12 min',
    calories: '640 kcal',
    badge: 'Hot',
  },

  // SHAWARMA (real user-uploaded photos!)
  {
    id: 'special-chicken-shawarma',
    name: 'Special Chicken Shawarma',
    category: 'Shawarma',
    price: 3.49,
    rating: 4.9,
    reviews: 418,
    description:
      'Char-grilled spiced chicken tucked into warm pita bread with crisp cucumber, tomato, red onion, and creamy garlic white sauce.',
    image: ASSETS.shawarmaLoaded,
    imagePosition: '50% 50%',
    prepTime: '8 min',
    calories: '480 kcal',
    isSignature: true,
    badge: 'Top Rated',
  },
  {
    id: 'zinger-paratha-roll',
    name: 'Zinger Creamy Roll',
    category: 'Shawarma',
    price: 3.99,
    rating: 4.9,
    reviews: 287,
    description:
      'Crispy toasted wrap overflowing with tender spiced chicken strips, melted sauce, fresh herbs, and fiery house mayo.',
    image: ASSETS.shawarmaParathaRoll,
    imagePosition: '50% 50%',
    prepTime: '10 min',
    calories: '540 kcal',
    badge: 'Spicy',
  },
  {
    id: 'grilled-shawarma-wrap',
    name: 'Classic Shawarma Trio',
    category: 'Shawarma',
    price: 8.49,
    rating: 4.8,
    reviews: 203,
    description:
      'Three freshly rolled grilled chicken shawarma wraps served with a cool cucumber dill garlic yogurt dip.',
    image: ASSETS.shawarmaTrio,
    imagePosition: '50% 50%',
    prepTime: '12 min',
    calories: '920 kcal',
  },
  {
    id: 'chicken-shawarma-platter',
    name: 'Chicken Shawarma Platter',
    category: 'Shawarma',
    price: 7.49,
    rating: 4.8,
    reviews: 164,
    description:
      'Generous golden-roasted sliced shawarma chicken seasoned with warm aromatic spices and served with fresh lemon wedges.',
    image: ASSETS.shawarmaPlatter,
    imagePosition: '50% 50%',
    prepTime: '14 min',
    calories: '610 kcal',
  },
  {
    id: 'healthy-wrap-duo',
    name: 'Wrapped Shawarma Duo',
    category: 'Shawarma',
    price: 5.99,
    rating: 4.7,
    reviews: 138,
    description:
      'Two neatly wrapped grilled chicken pita rolls stuffed with tomatoes, crisp greens, and cool garlic sauce.',
    image: ASSETS.shawarmaWrapped,
    imagePosition: '50% 50%',
    prepTime: '9 min',
    calories: '690 kcal',
  },

  // BBQ & SNACKS
  {
    id: 'charcoal-bbq-tikka',
    name: 'Charcoal BBQ Tikka Boti',
    category: 'BBQ & Snacks',
    price: 6.49,
    rating: 4.9,
    reviews: 294,
    description:
      'Smoky marinated chicken tikka skewers grilled live over glowing charcoal at HB Fast Food & Ice Bar for authentic desi flavor.',
    image: ASSETS.bbqTikkaGrill,
    imagePosition: '50% 50%',
    prepTime: '16 min',
    calories: '530 kcal',
    isSignature: true,
    badge: 'Live Grill',
  },
  {
    id: 'crispy-fried-chicken',
    name: 'Crispy Fried Chicken',
    category: 'BBQ & Snacks',
    price: 6.99,
    rating: 4.9,
    reviews: 286,
    description:
      'Four pieces of juicy, golden-crusted fried chicken marinated overnight in HB Fast Food & Ice Bar spices and served with fiery house dip.',
    image: ASSETS.friedChicken,
    imagePosition: '50% 45%',
    prepTime: '15 min',
    calories: '760 kcal',
    badge: 'Crispy',
  },
  {
    id: 'hb-crispy-strips',
    name: 'HB Golden Zinger Crunch',
    category: 'BBQ & Snacks',
    price: 5.49,
    rating: 4.8,
    reviews: 221,
    description:
      'Our shop-signature extra flaky battered crispy chicken bites freshly fried to golden perfection.',
    image: ASSETS.hbZingerCard,
    imagePosition: '50% 50%',
    prepTime: '12 min',
    calories: '620 kcal',
  },
  {
    id: 'loaded-fries',
    name: 'Loaded Fries',
    category: 'BBQ & Snacks',
    price: 4.99,
    rating: 4.8,
    reviews: 204,
    description:
      'Crisp golden skin-on fries drowned in velvety cheddar sauce, smoky grilled chicken cubes, sliced jalapenos, and scallions.',
    image: ASSETS.loadedFries,
    imagePosition: '50% 50%',
    prepTime: '10 min',
    calories: '590 kcal',
  },

  // ICE BAR & SHAKES (real user-uploaded photos!)
  {
    id: 'mango-ice-shake',
    name: 'Mango Ice Cream Shake',
    category: 'Ice Bar & Shakes',
    price: 3.49,
    rating: 4.9,
    reviews: 256,
    description:
      'Thick chilled mango milkshake crowned with a rich mango ice cream scoop and colorful rainbow sprinkles from our Ice Bar.',
    image: ASSETS.mangoShake,
    imagePosition: '50% 50%',
    prepTime: '5 min',
    calories: '410 kcal',
    isSignature: true,
    badge: 'Ice Bar',
  },
  {
    id: 'strawberry-ice-shake',
    name: 'Strawberry Ice Shake',
    category: 'Ice Bar & Shakes',
    price: 3.49,
    rating: 4.8,
    reviews: 192,
    description:
      'Creamy strawberry swirl shake topped with a cold vanilla scoop and bright sprinkles.',
    image: ASSETS.strawberryShake,
    imagePosition: '50% 50%',
    prepTime: '5 min',
    calories: '390 kcal',
  },
  {
    id: 'chocolate-milkshake',
    name: 'Chocolate Milkshake',
    category: 'Ice Bar & Shakes',
    price: 3.99,
    rating: 4.9,
    reviews: 175,
    description:
      'Rich chocolate ice cream spun thick with cold milk, topped with whipped cream, dark fudge drizzle, and chocolate curls.',
    image: ASSETS.chocolateShake,
    imagePosition: '50% 42%',
    prepTime: '5 min',
    calories: '420 kcal',
  },
  {
    id: 'hb-special-choco-cup',
    name: 'HB Choco Shake Special',
    category: 'Ice Bar & Shakes',
    price: 3.79,
    rating: 4.8,
    reviews: 146,
    description:
      'Our Ice Bar specialty loaded chocolate shake finished with crisp chocolate chunks and chilled cream.',
    image: ASSETS.hbChocoShake,
    imagePosition: '50% 60%',
    prepTime: '5 min',
    calories: '430 kcal',
  },
  {
    id: 'iced-cola-float',
    name: 'Chilled Classic Cola',
    category: 'Ice Bar & Shakes',
    price: 1.99,
    rating: 4.7,
    reviews: 94,
    description:
      'Ice-cold fizzy cola served in a tall frosted glass with crystal ice — pairs perfectly with every burger and shawarma.',
    image: ASSETS.burgerFeast,
    imagePosition: '94% 58%',
    prepTime: '2 min',
    calories: '150 kcal',
  },

  // CHAAT & DESSERTS (real user-uploaded photos!)
  {
    id: 'royal-cream-chaat',
    name: 'Special Cream Chaat',
    category: 'Chaat & Desserts',
    price: 4.49,
    rating: 4.9,
    reviews: 332,
    description:
      'Velvety chilled sweet cream tossed with fresh mango, kiwi, grapes, dates, almonds, raisins, and chocolate chips.',
    image: ASSETS.creamChaat,
    imagePosition: '50% 50%',
    prepTime: '6 min',
    calories: '440 kcal',
    isSignature: true,
    badge: 'Special',
  },
  {
    id: 'fresh-fruit-chaat',
    name: 'Fresh Fruit Chaat',
    category: 'Chaat & Desserts',
    price: 3.99,
    rating: 4.8,
    reviews: 215,
    description:
      'Seasonal diced mangoes, juicy grapes, kiwi, banana, and dates finished with sweet glaze, nuts, and colorful sprinkles.',
    image: ASSETS.fruitChaat,
    imagePosition: '50% 50%',
    prepTime: '6 min',
    calories: '290 kcal',
  },

  // COMBOS (NO PIZZA!)
  {
    id: 'special-combo-deal',
    name: 'Special Combo Deal',
    category: 'Combos',
    price: 9.99,
    originalPrice: 12.97,
    rating: 4.9,
    reviews: 348,
    description:
      'Our everyday crowd favorite: Classic Cheese Burger paired with crispy golden fries bucket and a frosty classic cola.',
    image: ASSETS.burgerFeast,
    imagePosition: '70% 55%',
    prepTime: '14 min',
    calories: '1050 kcal',
    badge: 'Save 23%',
    includes: ['Classic Cheese Burger', 'Regular Golden Fries', 'Chilled Classic Cola'],
  },
  {
    id: 'burger-combo',
    name: 'Burger Combo',
    category: 'Combos',
    price: 11.99,
    originalPrice: 15.99,
    rating: 4.8,
    reviews: 210,
    description:
      'Double BBQ Cheese Burger served with Loaded Cheese Fries and a tall chilled Cola for complete satisfaction.',
    image: ASSETS.loadedFries,
    imagePosition: '50% 50%',
    prepTime: '15 min',
    calories: '1280 kcal',
    badge: 'Save 25%',
    includes: ['Double BBQ Burger', 'Loaded Cheese Fries', 'Tall Chilled Cola'],
  },
  {
    id: 'shawarma-deal',
    name: 'Shawarma & Shake Deal',
    category: 'Combos',
    price: 10.99,
    originalPrice: 14.99,
    rating: 4.9,
    reviews: 279,
    description:
      'Two Special Chicken Shawarmas paired with Crispy Golden Zinger Crunch pieces and a thick Mango Ice Cream Shake.',
    image: ASSETS.shawarmaTrio,
    imagePosition: '50% 50%',
    prepTime: '15 min',
    calories: '1320 kcal',
    badge: 'Save 27%',
    includes: ['2 Special Chicken Shawarmas', 'Crispy Zinger Bites', 'Mango Ice Cream Shake'],
  },
  {
    id: 'family-combo',
    name: 'HB Family Feast Combo',
    category: 'Combos',
    price: 24.99,
    originalPrice: 39.95,
    rating: 5.0,
    reviews: 198,
    description:
      'Ultimate table feast for four: 2 Classic Cheese Burgers, 2 Special Chicken Shawarmas, Charcoal BBQ Tikka, Loaded Fries, Special Cream Chaat, and 4 Drinks.',
    image: ASSETS.bbqTikkaGrill,
    imagePosition: '50% 50%',
    prepTime: '22 min',
    calories: '3100 kcal',
    badge: 'Save 38%',
    includes: [
      '2 Classic Cheese Burgers',
      '2 Special Chicken Shawarmas',
      'Charcoal BBQ Tikka Skewer Platter',
      'Loaded Fries & Cream Chaat Box',
      '4 Chilled Drinks',
    ],
  },
];

export const OFFER_PROMOS: OfferPromo[] = [
  {
    id: 'offer-burger-combo',
    title: 'Burger Combo',
    subtitle: 'Save 25%',
    discountLabel: '25% OFF',
    price: 11.99,
    originalPrice: 15.99,
    code: 'BURGER25',
    image: ASSETS.burgerFeast,
    imagePosition: '70% 58%',
    itemsSummary: 'BBQ Burger + Loaded Fries + Drink',
    linkedMenuId: 'burger-combo',
    expiresNote: 'Valid all week on dine-in & delivery',
  },
  {
    id: 'offer-shawarma-deal',
    title: 'Shawarma Deal',
    subtitle: 'Save 27%',
    discountLabel: '27% OFF',
    price: 10.99,
    originalPrice: 14.99,
    code: 'HB20',
    image: ASSETS.shawarmaLoaded,
    imagePosition: '50% 50%',
    itemsSummary: '2 Chicken Shawarmas + Zinger Bites + Mango Shake',
    linkedMenuId: 'shawarma-deal',
    expiresNote: 'Apply code HB20 for 20% off Shawarmas & Burgers',
  },
  {
    id: 'offer-family-combo',
    title: 'Family Feast',
    subtitle: 'Save 38%',
    discountLabel: '38% OFF',
    price: 24.99,
    originalPrice: 39.95,
    code: 'FAMILY40',
    image: ASSETS.bbqTikkaGrill,
    imagePosition: '50% 50%',
    itemsSummary: 'Burgers + Shawarmas + BBQ Tikka + Cream Chaat + Drinks',
    linkedMenuId: 'family-combo',
    expiresNote: 'Perfect for 4–5 guests · Free delivery included',
  },
];

export const PROMO_CODES: Record<string, { label: string; percent?: number; flat?: number; minOrder: number }> = {
  HB20: { label: '20% off your HB Fast Food & Ice Bar order', percent: 20, minOrder: 8 },
  BURGER25: { label: '25% off burger orders', percent: 25, minOrder: 10 },
  COMBO10: { label: '$2.00 off combos', flat: 2, minOrder: 9 },
  FAMILY40: { label: '$5.00 off family orders', flat: 5, minOrder: 20 },
  HB15: { label: '15% welcome discount', percent: 15, minOrder: 0 },
};

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'secret-of-hb-chicken-shawarma',
    title: 'The Secret Behind Our Creamy Chicken Shawarma',
    category: 'Recipes',
    date: 'Dec 20, 2026',
    readTime: '4 min read',
    author: 'Chef HB Fast Food & Ice Bar',
    excerpt:
      'Tender marinated chicken, warm toasted pita, fresh crisp veggies, and our signature desi garlic white sauce.',
    image: ASSETS.shawarmaLoaded,
    imagePosition: '50% 50%',
    content: [
      'A great shawarma balances smoky spice with cooling creaminess. At HB Fast Food & Ice Bar, our chicken strips marinate overnight with roasted cumin, garlic, ginger, and lemon juice before hitting the grill.',
      'We warm each pita bread just before wrapping so it stays pillowy and lightly toasted on the edges. Layered with crisp red onions, cucumbers, tomatoes, and generous house garlic sauce, every bite hits the mark.',
      'Pair your Special Chicken Shawarma with a chilled Mango Ice Cream Shake from our Ice Bar for the complete Faisalabad street-food experience.',
    ],
  },
  {
    id: 'top-5-burger-varieties',
    title: 'Top Burgers & Zinger Rolls You Must Try',
    category: 'Lifestyle',
    date: 'Dec 15, 2026',
    readTime: '5 min read',
    author: 'HB Fast Food & Ice Bar Team',
    excerpt:
      'From our double-seared Classic Cheese Burger to smoky BBQ stacks and crispy Zinger Paratha Rolls, pick your favorite.',
    image: ASSETS.shawarmaParathaRoll,
    imagePosition: '50% 50%',
    content: [
      'Our Classic Cheese Burger leads with juicy seared patties, melted cheddar, crunchy pickles, and toasted sesame brioche.',
      'For smoky depth, the BBQ Burger brings caramelized onions and hickory glaze. Crunch lovers always order our Chicken Zinger Burger or our stuffed Zinger Creamy Roll.',
      'Round out your meal with HB Golden Zinger Crunch strips and fresh loaded cheddar jalapeno fries.',
    ],
  },
  {
    id: 'fresh-cream-fruit-chaat-guide',
    title: 'Cream Chaat vs Fruit Chaat: Our Ice Bar Classics',
    category: 'Food Tips',
    date: 'Dec 10, 2026',
    readTime: '3 min read',
    author: 'HB Ice Bar',
    excerpt:
      'Discover what makes our seasonal mango, kiwi, grape, and almond Cream Chaat the sweetest finish after BBQ tikka.',
    image: ASSETS.creamChaat,
    imagePosition: '50% 50%',
    content: [
      'Nothing cools down spicy Charcoal BBQ Tikka Boti better than a chilled box of HB Special Cream Chaat or Fresh Fruit Chaat.',
      'Each box is packed daily with ripe mango chunks, green grapes, kiwi slices, dates, slivered almonds, raisins, and a sprinkle of chocolate chips.',
      'Order either one alongside our Mango or Strawberry Ice Cream Shakes topped with scoops and sprinkles.',
    ],
  },
  {
    id: 'weekend-combo-savings-guide',
    title: 'How to Save Big on Weekend Family Feasts',
    category: 'Offers',
    date: 'Dec 04, 2026',
    readTime: '3 min read',
    author: 'HB Fast Food & Ice Bar Team',
    excerpt:
      'Bundle burgers, shawarmas, charcoal BBQ tikka, and cream chaat to save up to 38% with free delivery.',
    image: ASSETS.bbqTikkaGrill,
    imagePosition: '50% 50%',
    content: [
      'Hosting friends or family in Faisalabad? Our HB Family Feast Combo bundles 2 Classic Cheese Burgers, 2 Special Chicken Shawarmas, Charcoal BBQ Tikka skewers, Loaded Fries, Cream Chaat, and 4 cold drinks for $24.99.',
      'Use code HB20 on Shawarma & Burger orders or FAMILY40 on large group orders above $20 right inside your cart drawer.',
    ],
  },
  {
    id: 'craft-behind-our-milkshakes',
    title: 'Inside Our Ice Bar: Mango, Strawberry & Choco Shakes',
    category: 'Recipes',
    date: 'Nov 28, 2026',
    readTime: '4 min read',
    author: 'Chef HB Fast Food & Ice Bar',
    excerpt:
      'Why we top every thick milkshake with a full ice cream scoop and chilled whole milk fresh to order.',
    image: ASSETS.mangoShake,
    imagePosition: '50% 50%',
    content: [
      'At HB Fast Food & Ice Bar, a milkshake is a dessert in a glass. We blend rich fruit pulp or cocoa with cold thick milk and crown every glass with a creamy scoop and colorful sprinkles.',
      'Whether you love Mango, Strawberry, or rich Chocolate, every shake is blended fresh the moment you order.',
    ],
  },
  {
    id: 'hosting-game-night-spread',
    title: 'Building the Ultimate Game Night Snack Spread',
    category: 'Lifestyle',
    date: 'Nov 21, 2026',
    readTime: '4 min read',
    author: 'HB Fast Food & Ice Bar Team',
    excerpt:
      'Easy crowd-pleasing pairings featuring Crispy Fried Chicken, Loaded Fries, Shawarma Wraps, and BBQ Tikka.',
    image: ASSETS.hbCrispyChicken,
    imagePosition: '50% 50%',
    content: [
      'Skip messy forks and build a golden table of finger food: crispy HB Zinger pieces, loaded cheddar jalapeno fries, smoky charcoal BBQ tikka skewers, and rolled chicken shawarmas.',
      'Order ahead using our Order Online page so everything arrives piping hot right on schedule.',
    ],
  },
];

export const SHOP_GALLERY = [
  { src: ASSETS.shopFront, alt: 'HB Fast Food & Ice Bar storefront in Faisalabad', label: 'Our Faisalabad Shop' },
  { src: ASSETS.bbqTikkaGrill, alt: 'Live charcoal BBQ tikka grilling', label: 'Live Charcoal BBQ' },
  { src: ASSETS.hbCrispyChicken, alt: 'Fresh crispy zinger fried chicken', label: 'Crispy Zinger Chicken' },
  { src: ASSETS.creamChaat, alt: 'Royal cream chaat topped with fruits and almonds', label: 'Special Cream Chaat' },
  { src: ASSETS.mangoShake, alt: 'Mango ice cream milkshake with sprinkles', label: 'Mango Ice Bar Shake' },
  { src: ASSETS.shopMenuBoard, alt: 'HB Fast Food menu board', label: 'In-Store Menu Board' },
];

export const VALUES_LIST = [
  {
    title: 'Quality Food',
    subtitle: 'Always Fresh',
    description: 'Hand-selected ingredients, daily shawarma marinades, and fresh seasonal fruits for our Ice Bar.',
    icon: 'award' as const,
  },
  {
    title: 'Fast Service',
    subtitle: 'Hot & On Time',
    description: 'Freshly grilled to order with quick free home delivery across our Faisalabad neighborhood.',
    icon: 'clock' as const,
  },
  {
    title: 'Customer First',
    subtitle: 'Always Smiling',
    description: 'Warm local hospitality and honest portions for every dine-in and online order.',
    icon: 'heart' as const,
  },
  {
    title: 'Hygiene & Care',
    subtitle: '100% Safe',
    description: 'Clean kitchen counters, sealed delivery packing, and freshly prepared chilled shakes.',
    icon: 'shield' as const,
  },
];

export const WHY_CHOOSE_POINTS = [
  'Fresh Burgers, Creamy Shawarma & Live Charcoal BBQ made daily',
  'Signature Ice Bar serving Mango, Strawberry & Chocolate Shakes',
  'Fresh Fruit Chaat & Royal Cream Chaat packed with dry fruits',
  'Fast Free Home Delivery across Faisalabad & affordable combos',
];

export const SHOP_CONTACT = {
  phoneDisplay: '03044930444',
  phoneHref: 'tel:+923044930444',
  email: 'asadshahnawaz117@gmail.com',
  emailHref: 'mailto:asadshahnawaz117@gmail.com',
  location: 'Faisalabad, Pakistan',
  hoursSummary: 'Mon–Sat: 2–11:30 PM · Sun: 3–11:30 PM',
};

export interface DeliveryHourRow {
  day: string;
  subLabel?: string;
  hours: string;
  note?: string;
}

export const DELIVERY_HOURS: DeliveryHourRow[] = [
  { day: 'Wednesday', hours: '2–11:30 PM' },
  { day: 'Thursday', hours: '2–11:30 PM' },
  {
    day: 'Friday',
    subLabel: "(Quaid-e-Azam's Birthday/Christmas)",
    hours: '2–11:30 PM',
    note: 'Hours might differ',
  },
  { day: 'Saturday', hours: '2–11:30 PM' },
  { day: 'Sunday', hours: '3–11:30 PM' },
  { day: 'Monday', hours: '2–11:30 PM' },
  { day: 'Tuesday', hours: '2–11:30 PM' },
];

