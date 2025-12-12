import React, { useState, useRef } from 'react';
import { Product } from '../types';
import { analyzePerfumeImage } from '../services/geminiService';

interface AdminPanelProps {
  products: Product[];
  onUpdateProduct: (product: Product) => void;
  onAddProduct: (product: Product) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ products, onUpdateProduct, onAddProduct }) => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Admin Logic State
  const [isAdding, setIsAdding] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New Product State
  const [newImage, setNewImage] = useState<string | null>(null);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    brand: 'Doña Su Selection',
    price: 0,
    stock: 1,
    description: '',
    notes: []
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === '1256') {
      setIsAuthenticated(true);
      setErrorMsg('');
    } else {
      setErrorMsg('Contraseña incorrecta');
      setPasswordInput('');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setNewImage(base64);
      
      // Auto-fill with AI
      setIsAnalyzing(true);
      try {
        const analysis = await analyzePerfumeImage(base64);
        setNewProduct(prev => ({
          ...prev,
          name: analysis.name,
          description: analysis.description,
          notes: analysis.notes,
          price: analysis.suggestedPrice
        }));
      } catch (err) {
        alert("No se pudo analizar la imagen con AI. Por favor llene los datos manualmente.");
      } finally {
        setIsAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveNew = () => {
    if (!newProduct.name || !newProduct.price || !newImage) {
      alert("Por favor complete nombre, precio e imagen.");
      return;
    }
    const product: Product = {
      id: Date.now().toString(),
      image: newImage,
      name: newProduct.name,
      brand: newProduct.brand || 'Genérico',
      price: Number(newProduct.price),
      stock: Number(newProduct.stock),
      description: newProduct.description || '',
      notes: newProduct.notes || []
    };
    onAddProduct(product);
    setIsAdding(false);
    setNewImage(null);
    setNewProduct({ name: '', price: 0, stock: 1, brand: 'Doña Su Selection' });
  };

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-full max-w-md bg-zinc-900 p-10 shadow-2xl border border-zinc-800 text-center">
          <div className="mb-6">
            <h2 className="text-3xl font-serif font-black text-white mb-2">ACCESO RESTRINGIDO</h2>
            <p className="text-zinc-500 text-sm tracking-widest uppercase">Solo Personal Autorizado</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Ingrese Contraseña"
                className="w-full bg-transparent text-center text-2xl tracking-widest border-b-2 border-zinc-700 py-2 focus:outline-none focus:border-rose-600 text-white transition-colors placeholder:text-sm placeholder:tracking-normal placeholder:text-zinc-600"
                autoFocus
              />
            </div>
            {errorMsg && <p className="text-red-500 text-xs font-bold uppercase tracking-wide">{errorMsg}</p>}
            <button
              type="submit"
              className="w-full bg-white text-black py-4 font-bold tracking-widest uppercase hover:bg-rose-600 hover:text-white transition-colors"
            >
              Entrar
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Admin Dashboard
  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row justify-between items-end mb-12 border-b border-zinc-900 pb-6 gap-4">
        <div>
          <h2 className="text-4xl font-black text-white serif mb-2">INVENTARIO</h2>
          <p className="text-zinc-500 tracking-wide">Gestiona tu colección exclusiva</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-zinc-100 hover:bg-rose-600 hover:text-white text-black px-8 py-3 font-bold tracking-widest uppercase text-sm transition-all shadow-lg"
        >
          {isAdding ? 'Cerrar Panel' : '+ Nuevo Perfume'}
        </button>
      </div>

      {/* Add Product Form */}
      {isAdding && (
        <div className="bg-zinc-900 p-8 mb-12 border border-zinc-800 animate-fade-in-down">
          <h3 className="text-xl font-bold mb-8 text-white uppercase tracking-wider border-l-4 border-rose-600 pl-4">Agregar Nuevo Item</h3>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            
            {/* Image Upload Section */}
            <div className="col-span-1">
              <div 
                className={`relative w-full aspect-[4/5] bg-black border-2 border-dashed ${newImage ? 'border-rose-600' : 'border-zinc-800'} cursor-pointer hover:bg-zinc-950 transition-all flex flex-col items-center justify-center overflow-hidden group`}
                onClick={() => fileInputRef.current?.click()}
              >
                {newImage ? (
                  <img src={newImage} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center p-6">
                    <span className="block text-4xl mb-4 text-zinc-700 group-hover:text-rose-600 transition-colors">+</span>
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-600">Subir Fotografía</span>
                    <p className="text-[10px] text-zinc-600 mt-2">La IA detectará los detalles</p>
                  </div>
                )}
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-10">
                    <div className="w-12 h-12 border-4 border-rose-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <span className="text-xs font-bold uppercase tracking-widest text-rose-600 animate-pulse">Analizando Esencia...</span>
                  </div>
                )}
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleImageUpload}
              />
            </div>

            {/* Form Fields */}
            <div className="col-span-1 lg:col-span-2 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="group">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Nombre del Perfume</label>
                  <input 
                    type="text" 
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    className="w-full bg-zinc-950 border-b border-zinc-800 py-2 px-3 focus:outline-none focus:border-rose-600 transition-colors text-lg font-serif text-white placeholder-zinc-700"
                    placeholder="Ej. Nuit D'or"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Marca</label>
                  <input 
                    type="text" 
                    value={newProduct.brand}
                    onChange={(e) => setNewProduct({...newProduct, brand: e.target.value})}
                    className="w-full bg-zinc-950 border-b border-zinc-800 py-2 px-3 focus:outline-none focus:border-rose-600 transition-colors text-lg text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Precio (NIO)</label>
                  <input 
                    type="number" 
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({...newProduct, price: Number(e.target.value)})}
                    className="w-full bg-zinc-950 border-b border-zinc-800 py-2 px-3 focus:outline-none focus:border-rose-600 transition-colors text-lg font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Stock Disponible</label>
                  <input 
                    type="number" 
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({...newProduct, stock: Number(e.target.value)})}
                    className="w-full bg-zinc-950 border-b border-zinc-800 py-2 px-3 focus:outline-none focus:border-rose-600 transition-colors text-lg font-mono text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Descripción (IA)</label>
                <textarea 
                  rows={4}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 p-4 focus:outline-none focus:border-rose-600 transition-colors text-sm leading-relaxed text-zinc-300"
                />
              </div>

              <div className="flex justify-end pt-4">
                <button 
                  onClick={handleSaveNew}
                  className="bg-rose-700 text-white px-10 py-3 text-sm font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors shadow-lg"
                >
                  Guardar en Catálogo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inventory Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead>
            <tr className="border-b-2 border-white">
              <th className="py-4 px-4 text-xs font-black uppercase tracking-widest text-white">Producto</th>
              <th className="py-4 px-4 text-xs font-black uppercase tracking-widest text-white">Precio</th>
              <th className="py-4 px-4 text-xs font-black uppercase tracking-widest text-white">Inventario</th>
              <th className="py-4 px-4 text-xs font-black uppercase tracking-widest text-white text-right">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-zinc-900 transition-colors group">
                <td className="py-4 px-4">
                  <div className="flex items-center">
                    <img className="h-16 w-16 object-cover bg-zinc-900 border border-zinc-800" src={product.image} alt="" />
                    <div className="ml-6">
                      <div className="font-serif font-bold text-lg text-zinc-200 group-hover:text-rose-500 transition-colors">{product.name}</div>
                      <div className="text-xs uppercase tracking-wide text-zinc-500">{product.brand}</div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 font-mono">
                  <div className="flex items-center">
                    <span className="text-zinc-500 mr-1">$</span>
                    <input 
                      type="number" 
                      value={product.price}
                      onChange={(e) => onUpdateProduct({...product, price: Number(e.target.value)})}
                      className="w-24 bg-transparent border-b border-transparent hover:border-zinc-700 focus:border-rose-600 focus:outline-none transition-colors font-medium text-white"
                    />
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => onUpdateProduct({...product, stock: Math.max(0, product.stock - 1)})}
                      className="w-8 h-8 flex items-center justify-center border border-zinc-800 text-zinc-500 hover:border-rose-600 hover:text-rose-600 transition-all rounded-full"
                    >
                      -
                    </button>
                    <span className={`w-8 text-center font-bold ${product.stock < 3 ? 'text-rose-500' : 'text-white'}`}>{product.stock}</span>
                    <button 
                      onClick={() => onUpdateProduct({...product, stock: product.stock + 1})}
                      className="w-8 h-8 flex items-center justify-center border border-zinc-800 text-zinc-500 hover:border-emerald-500 hover:text-emerald-500 transition-all rounded-full"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="py-4 px-4 text-right">
                  {product.stock > 0 ? (
                    <span className="inline-block w-2 h-2 bg-emerald-500 rounded-full box-shadow-glow"></span>
                  ) : (
                    <span className="inline-block w-2 h-2 bg-red-600 rounded-full"></span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};