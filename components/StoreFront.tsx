import React from 'react';
import { Product } from '../types';

interface StoreFrontProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
}

export const StoreFront: React.FC<StoreFrontProps> = ({ products, onAddToCart }) => {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <header className="mb-20 text-center relative">
        <h2 className="text-6xl md:text-8xl font-black text-white serif tracking-tighter mb-6 opacity-90">
          ESENCIA
        </h2>
        <p className="text-zinc-500 text-sm md:text-base uppercase tracking-[0.3em] max-w-lg mx-auto leading-loose">
          Descubre fragancias que trascienden el tiempo. Selección exclusiva de Doña Su.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
        {products.map((product) => (
          <div key={product.id} className="group flex flex-col h-full">
            
            {/* Image Container */}
            <div className="relative aspect-[3/4] overflow-hidden bg-zinc-900 border border-zinc-900 mb-6 cursor-pointer rounded-sm">
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100"
              />
              {product.stock === 0 && (
                <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px] flex items-center justify-center z-10">
                  <span className="border-2 border-zinc-500 text-zinc-300 px-6 py-2 text-sm font-bold uppercase tracking-widest">Agotado</span>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="text-center flex-1 flex flex-col">
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">{product.brand}</p>
                <h3 className="text-2xl font-serif font-bold text-zinc-100 mb-2 group-hover:text-rose-500 transition-colors">{product.name}</h3>
                
                <p className="text-zinc-400 text-sm leading-relaxed mb-4 line-clamp-2 px-4 flex-1">
                  {product.description}
                </p>
                
                <div className="flex justify-center items-center gap-3 mb-4">
                    <span className="text-lg font-bold text-white border-b-2 border-rose-900/50 pb-1">${product.price}</span>
                </div>

                <div className="flex flex-wrap justify-center gap-2 mb-6">
                  {product.notes.map((note, idx) => (
                    <span key={idx} className="text-[10px] uppercase tracking-wide text-zinc-500 border border-zinc-800 px-2 py-1 bg-zinc-950">
                      {note}
                    </span>
                  ))}
                </div>

                {/* Visible Add Button */}
                <button
                  onClick={() => onAddToCart(product)}
                  disabled={product.stock === 0}
                  className={`w-full py-4 text-xs font-bold uppercase tracking-[0.2em] transition-all border ${
                    product.stock > 0 
                      ? 'border-zinc-700 text-white hover:bg-rose-600 hover:border-rose-600 hover:text-white bg-zinc-900' 
                      : 'border-zinc-800 text-zinc-600 cursor-not-allowed bg-black'
                  }`}
                >
                  {product.stock > 0 ? 'AÑADIR AL CARRITO' : 'AGOTADO'}
                </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};