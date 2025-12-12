import { Product } from '../types';

const STORAGE_KEY = 'dona_su_inventory';

const SEED_DATA: Product[] = [
  {
    id: '1',
    name: 'Rosa de Medianoche',
    brand: 'Doña Su Signature',
    price: 1200,
    stock: 15,
    description: 'Una fragancia elegante con notas profundas de rosa búlgara y ámbar. Perfecta para noches inolvidables.',
    image: 'https://picsum.photos/400/400?random=1',
    notes: ['Rosa', 'Ámbar', 'Vainilla']
  },
  {
    id: '2',
    name: 'Brisa Marina',
    brand: 'Oceanic',
    price: 850,
    stock: 8,
    description: 'Fresco, vibrante y lleno de energía. Captura la esencia del mar Caribe en una botella.',
    image: 'https://picsum.photos/400/400?random=2',
    notes: ['Sal marina', 'Cítricos', 'Cedro']
  },
  {
    id: '3',
    name: 'Elixir Dorado',
    brand: 'Luxuria',
    price: 2500,
    stock: 3,
    description: 'Opulencia pura. Un toque de oro líquido con especias exóticas y maderas nobles.',
    image: 'https://picsum.photos/400/400?random=3',
    notes: ['Azafrán', 'Oud', 'Sándalo']
  }
];

// --- Real-time Database Logic ---

// Listeners for components within the same tab
const listeners = new Set<() => void>();

// Notify all subscribers of changes
const notifyListeners = () => {
  listeners.forEach(listener => listener());
};

// Subscribe to database changes
export const subscribeToDatabase = (callback: () => void) => {
  listeners.add(callback);
  return () => listeners.delete(callback);
};

// Listen for changes from OTHER tabs
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY) {
    notifyListeners();
  }
});

// --- CRUD Operations ---

export const getProducts = (): Product[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
      return SEED_DATA;
    }
    return JSON.parse(stored);
  } catch (error) {
    console.error("Error reading database:", error);
    return SEED_DATA;
  }
};

const saveToDatabase = (products: Product[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  notifyListeners(); // Updates current tab immediately
};

export const addProduct = (product: Product) => {
  const products = getProducts();
  const newProducts = [...products, product];
  saveToDatabase(newProducts);
  return newProducts;
};

export const updateProduct = (updatedProduct: Product) => {
  const products = getProducts();
  const newProducts = products.map(p => p.id === updatedProduct.id ? updatedProduct : p);
  saveToDatabase(newProducts);
  return newProducts;
};

export const deleteProduct = (productId: string) => {
  const products = getProducts();
  const newProducts = products.filter(p => p.id !== productId);
  saveToDatabase(newProducts);
  return newProducts;
};