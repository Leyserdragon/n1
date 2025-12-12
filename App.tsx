import React, { useState, useEffect } from 'react';
import { ViewState, Product, CartItem } from './types';
import { getProducts, addProduct, updateProduct, subscribeToDatabase } from './services/storageService';
import { Navbar } from './components/Navbar';
import { StoreFront } from './components/StoreFront';
import { AdminPanel } from './components/AdminPanel';

function App() {
  const [view, setView] = useState<ViewState>(ViewState.SHOP);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);

  // Checkout State
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');

  // Real-time Database Connection
  useEffect(() => {
    // Initial load
    setProducts(getProducts());

    // Subscribe to real-time updates
    const unsubscribe = subscribeToDatabase(() => {
      setProducts(getProducts());
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Handlers
  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) return;

    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const handleUpdateProduct = (updated: Product) => {
    // The UI update happens automatically via subscription, but we call the service
    updateProduct(updated);
  };

  const handleAddProduct = (newProduct: Product) => {
    // The UI update happens automatically via subscription, but we call the service
    addProduct(newProduct);
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName.trim() || !customerAddress.trim()) {
      alert("Por favor ingresa tu nombre y dirección para el envío.");
      return;
    }

    // Construct WhatsApp Message
    const total = calculateTotal();
    let message = `*NUEVO PEDIDO - TIENDA DOÑA SU*\n--------------------------------\n`;
    message += `*Cliente:* ${customerName}\n`;
    message += `*Dirección:* ${customerAddress}\n\n`;
    message += `*PEDIDO:*\n`;
    
    cart.forEach(item => {
      message += `- ${item.name} (${item.quantity} un.) - $${item.price * item.quantity}\n`;
    });
    
    message += `\n*TOTAL A PAGAR: $${total}*`;

    const phoneNumber = "50589434792";
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

    // Open WhatsApp
    window.open(url, '_blank');

    // Update stock (optional: simple implementation reduces local stock, in real app needs transaction)
    // For now we just clear cart
    setCart([]);
    setCustomerName('');
    setCustomerAddress('');
    setView(ViewState.SHOP);
  };

  return (
    <div className="min-h-screen bg-black pb-20">
      <Navbar 
        currentView={view} 
        setView={setView} 
        cartCount={cart.reduce((acc, item) => acc + item.quantity, 0)} 
      />

      <main>
        {view === ViewState.SHOP && (
          <StoreFront 
            products={products} 
            onAddToCart={handleAddToCart} 
          />
        )}

        {view === ViewState.ADMIN && (
          <AdminPanel 
            products={products} 
            onUpdateProduct={handleUpdateProduct} 
            onAddProduct={handleAddProduct}
          />
        )}

        {view === ViewState.CART && (
          <div className="max-w-4xl mx-auto px-6 py-16">
            <h2 className="text-4xl font-black text-white serif mb-12 text-center tracking-tight">TU BOLSA DE COMPRA</h2>
            
            {cart.length === 0 ? (
              <div className="text-center py-24 bg-zinc-900 border border-zinc-800">
                <p className="text-zinc-500 mb-6 uppercase tracking-widest text-sm">Tu bolsa está vacía</p>
                <button 
                  onClick={() => setView(ViewState.SHOP)}
                  className="text-white font-bold border-b-2 border-white hover:text-rose-500 hover:border-rose-500 transition-all uppercase tracking-widest text-sm pb-1"
                >
                  Volver a la Colección
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Product List */}
                <div className="bg-zinc-950 p-6 border border-zinc-900">
                   <ul className="divide-y divide-zinc-900">
                    {cart.map(item => (
                      <li key={item.id} className="py-6 flex items-start">
                        <img src={item.image} alt={item.name} className="h-24 w-20 object-cover bg-zinc-900 border border-zinc-800" />
                        <div className="ml-6 flex-1">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="text-lg font-serif font-bold text-white">{item.name}</h4>
                              <p className="text-[10px] uppercase tracking-widest text-zinc-500 mb-2">{item.brand}</p>
                            </div>
                            <button 
                              onClick={() => handleRemoveFromCart(item.id)}
                              className="text-zinc-500 hover:text-red-500 transition-colors p-1"
                              title="Eliminar artículo"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                          <div className="flex justify-between items-center mt-2">
                             <p className="text-sm text-zinc-400">Cant: {item.quantity}</p>
                             <p className="font-bold text-white font-mono">${item.quantity * item.price}</p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="py-6 flex justify-between items-end border-t border-zinc-900 mt-4">
                    <span className="text-sm font-bold uppercase tracking-widest text-zinc-500">Total Estimado</span>
                    <span className="text-3xl font-black text-white serif">${calculateTotal()}</span>
                  </div>
                </div>

                {/* Checkout Form */}
                <div className="bg-zinc-900 p-8 border border-zinc-800 h-fit">
                  <h3 className="text-lg font-bold uppercase tracking-widest text-white mb-6">Datos de Envío</h3>
                  <form onSubmit={handleCheckout} className="space-y-6">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Nombre Completo</label>
                      <input 
                        required
                        type="text" 
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full bg-black border-b border-zinc-700 py-3 px-2 focus:outline-none focus:border-rose-600 transition-colors text-white placeholder-zinc-700"
                        placeholder="Tu nombre"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Dirección Exacta</label>
                      <textarea 
                        required
                        rows={3}
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        className="w-full bg-black border-b border-zinc-700 py-3 px-2 focus:outline-none focus:border-rose-600 transition-colors resize-none text-white placeholder-zinc-700"
                        placeholder="Departamento, Ciudad, Calle..."
                      />
                    </div>
                    
                    <button 
                      type="submit"
                      className="w-full bg-white text-black py-4 mt-4 font-bold uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-colors shadow-lg"
                    >
                      Realizar Pedido (WhatsApp)
                    </button>
                    <p className="text-[10px] text-center text-zinc-500 mt-4 leading-relaxed">
                      Al confirmar, serás redirigido a WhatsApp para enviar los detalles de tu pedido directamente a nuestro equipo.
                    </p>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
      
      <footer className="py-8 bg-black text-center border-t border-zinc-900 mt-12">
        <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-600">
          &copy; {new Date().getFullYear()} Tienda Doña Su
        </p>
      </footer>
    </div>
  );
}

export default App;