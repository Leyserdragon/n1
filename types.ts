export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  stock: number;
  description: string;
  image: string; // Base64 or URL
  notes: string[];
}

export interface CartItem extends Product {
  quantity: number;
}

export enum ViewState {
  SHOP = 'SHOP',
  ADMIN = 'ADMIN',
  CART = 'CART'
}
