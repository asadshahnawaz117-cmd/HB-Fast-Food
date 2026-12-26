export type PageRoute =
  | 'home'
  | 'menu'
  | 'combos'
  | 'offers'
  | 'about'
  | 'blog'
  | 'contact'
  | 'order'
  | 'login'
  | 'customer'
  | 'backand';

export type MenuCategory =
  | 'All Items'
  | 'Burgers'
  | 'Shawarma'
  | 'BBQ & Snacks'
  | 'Ice Bar & Shakes'
  | 'Chaat & Desserts'
  | 'Combos';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'All Items'>;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  description: string;
  image: string;
  imagePosition?: string;
  imageFilter?: string;
  prepTime: string;
  calories: string;
  isSignature?: boolean;
  badge?: string;
  includes?: string[];
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export interface OfferPromo {
  id: string;
  title: string;
  subtitle: string;
  discountLabel: string;
  price: number;
  originalPrice: number;
  code: string;
  image: string;
  imagePosition?: string;
  itemsSummary: string;
  linkedMenuId: string;
  expiresNote: string;
}

export interface BlogPost {
  id: string;
  title: string;
  category: 'Food Tips' | 'Recipes' | 'Offers' | 'Lifestyle';
  date: string;
  readTime: string;
  author: string;
  excerpt: string;
  content: string[];
  image: string;
  imagePosition?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  provider?: 'email' | 'google' | 'facebook';
}

export interface OrderRecord {
  id: string;
  date: string;
  items: { name: string; quantity: number; price: number }[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  paymentMethod: 'COD' | 'Card';
  address: string;
  phone: string;
  customerName: string;
  status: 'Confirmed' | 'Preparing' | 'On the Way';
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  date: string;
}

export interface CustomerSignInRecord {
  id: string;
  name: string;
  email: string;
  signedInAt: string;
  device: 'Mobile' | 'Computer';
}

export interface SiteVisitRecord {
  id: string;
  page: string;
  visitedAt: string;
  device: 'Mobile' | 'Computer';
}

export interface ShopSettings {
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  emailHref: string;
  location: string;
  hoursSummary: string;
  announcement: string;
}
