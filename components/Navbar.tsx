import React from 'react';
import { ViewState } from '../types';

interface NavbarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  cartCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setView, cartCount }) => {
  return (
    <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl border-b border-zinc-900">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between h-24 items-center">
          {/* Logo */}
          <div 
            className="flex-shrink-0 cursor-pointer flex items-center group"
            onClick={() => setView(ViewState.SHOP)}
          >
            <div className="relative">
              <h1 className="text-3xl font-black text-white serif tracking-tighter group-hover:text-rose-600 transition-colors duration-300">
                DOÑA SU
              </h1>
              <span className="absolute -bottom-2 left-0 w-full h-0.5 bg-rose-600 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-8">
            <button
              onClick={() => setView(ViewState.SHOP)}
              className={`text-sm font-semibold tracking-widest uppercase transition-all hover:text-rose-500 ${
                currentView === ViewState.SHOP ? 'text-white border-b-2 border-white' : 'text-zinc-500'
              }`}
            >
              Colección
            </button>
            
            <button
              onClick={() => setView(ViewState.ADMIN)}
              className={`text-sm font-semibold tracking-widest uppercase transition-all hover:text-rose-500 ${
                currentView === ViewState.ADMIN ? 'text-white border-b-2 border-white' : 'text-zinc-500'
              }`}
            >
              Admin
            </button>

            <button
              onClick={() => setView(ViewState.CART)}
              className="relative p-2 text-white hover:text-rose-500 transition-transform hover:scale-110"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold text-white bg-rose-600 rounded-full ring-2 ring-black">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};