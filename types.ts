export enum Category {
  FIGURES = 'Figures',
  PLUSHIES = 'Plushies',
  APPAREL = 'Apparel',
  ACCESSORIES = 'Accessories',
  HOME = 'Home',
}

export interface Product {
  id: number;
  name: string;
  price: number;
  category: Category;
  image: string;
  description: string;
  series: string; // e.g., "Demon Slayer", "One Piece"
  rating: number;
  reviews: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  relatedProductIds?: number[];
  isThinking?: boolean;
}

export interface AIReply {
  reply: string;
  recommendedIds: number[];
}
