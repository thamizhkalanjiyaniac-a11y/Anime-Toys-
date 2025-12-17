import React, { useState, useEffect } from 'react';
import { ShoppingBag, Search, Menu, Star, Heart, Sparkles } from 'lucide-react';
import ProductCard from './components/ProductCard';
import CartSidebar from './components/CartSidebar';
import OtakuAssistant from './components/OtakuAssistant';
import { Product, CartItem, Category } from './types';
import { MOCK_PRODUCTS } from './constants';

const App: React.FC = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Derived state for filtered products
  const filteredProducts = MOCK_PRODUCTS.filter(product => {
    const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.series.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = ['All', ...Object.values(Category)];

  const handleAddToCart = (product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (id: number, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    }));
  };

  const handleRemoveItem = (id: number) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-tr from-primary-600 to-violet-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary-200">
              N
            </div>
            <h1 className="text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 hidden sm:block">
              NekoNoHako
            </h1>
          </div>

          {/* Desktop Search */}
          <div className="hidden md:flex flex-1 max-w-md relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="Search figures, plushies..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-100 border-none rounded-full py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary-200 focus:bg-white transition-all outline-none"
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors relative" onClick={() => setIsCartOpen(true)}>
              <ShoppingBag className="text-gray-700" />
              {cartItems.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-primary-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full ring-2 ring-white">
                  {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              )}
            </button>
            <button className="md:hidden p-2 hover:bg-gray-100 rounded-full">
                <Menu className="text-gray-700" />
            </button>
          </div>
        </div>
        
        {/* Mobile Search (Below header) */}
        <div className="md:hidden px-4 pb-4">
           <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-100 rounded-full py-2 pl-9 pr-4 text-sm outline-none focus:bg-white focus:ring-1 focus:ring-primary-200"
            />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-primary-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/animebg/1920/600')] bg-cover bg-center opacity-30 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900 via-primary-900/80 to-transparent"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative z-10 flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-800/50 border border-primary-700 backdrop-blur-sm text-sm font-medium text-primary-100">
              <Sparkles size={14} className="text-yellow-400" />
              <span>New Arrivals from Japan</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-display font-bold leading-tight">
              Bring Your Favorite <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-200 to-pink-300">
                Characters Home
              </span>
            </h2>
            <p className="text-primary-100 text-lg max-w-lg leading-relaxed">
              Premium figures, plushies, and apparel from the most popular anime series. Guaranteed authentic and shipped with care.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <button onClick={() => setActiveCategory('Figures')} className="px-8 py-3 bg-white text-primary-900 rounded-full font-bold hover:bg-gray-100 transition-colors shadow-lg shadow-white/10">
                Shop Figures
              </button>
              <button onClick={() => setActiveCategory('Plushies')} className="px-8 py-3 bg-primary-800 text-white border border-primary-700 rounded-full font-bold hover:bg-primary-700 transition-colors">
                View Plushies
              </button>
            </div>
          </div>
          {/* Decorative floating elements */}
          <div className="hidden md:block w-1/3 relative">
             {/* Abstract shapes or featured product placeholder */}
             <div className="relative w-64 h-80 mx-auto bg-gradient-to-tr from-white/10 to-white/5 backdrop-blur-sm rounded-[2rem] border border-white/10 p-4 transform rotate-6 hover:rotate-0 transition-transform duration-500 shadow-2xl">
                 <div className="w-full h-full bg-black/20 rounded-2xl overflow-hidden relative">
                    <img src="https://picsum.photos/seed/heroimg/300/400" className="w-full h-full object-cover" alt="Featured" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white">
                        <div className="font-bold">Featured Pick</div>
                        <div className="text-xs opacity-70">Premium Quality</div>
                    </div>
                 </div>
             </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        
        {/* Category Tabs */}
        <div className="flex overflow-x-auto pb-4 gap-2 mb-8 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-300 ${
                activeCategory === cat 
                  ? 'bg-gray-900 text-white shadow-lg scale-105' 
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
          {filteredProducts.length > 0 ? (
            filteredProducts.map(product => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onAddToCart={handleAddToCart}
              />
            ))
          ) : (
            <div className="col-span-full py-20 text-center text-gray-500">
              <div className="text-6xl mb-4">🕵️</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">No items found</h3>
              <p>Try searching for something else or ask our AI assistant!</p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
                <div>
                    <h3 className="font-display font-bold text-xl mb-4 text-gray-900">NekoNoHako</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">
                        The ultimate destination for anime collectors. Authentic merchandise, fast shipping, and an AI assistant that actually watches anime.
                    </p>
                </div>
                <div>
                    <h4 className="font-bold text-gray-900 mb-4">Shop</h4>
                    <ul className="space-y-2 text-sm text-gray-600">
                        <li><a href="#" className="hover:text-primary-600">Figures</a></li>
                        <li><a href="#" className="hover:text-primary-600">Plushies</a></li>
                        <li><a href="#" className="hover:text-primary-600">Apparel</a></li>
                        <li><a href="#" className="hover:text-primary-600">Pre-orders</a></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold text-gray-900 mb-4">Help</h4>
                    <ul className="space-y-2 text-sm text-gray-600">
                        <li><a href="#" className="hover:text-primary-600">Shipping Info</a></li>
                        <li><a href="#" className="hover:text-primary-600">Returns</a></li>
                        <li><a href="#" className="hover:text-primary-600">FAQ</a></li>
                        <li><a href="#" className="hover:text-primary-600">Contact Us</a></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold text-gray-900 mb-4">Stay Updated</h4>
                    <div className="flex gap-2">
                        <input type="email" placeholder="Email address" className="bg-gray-100 rounded-lg px-4 py-2 text-sm flex-1 outline-none focus:ring-1 focus:ring-primary-500" />
                        <button className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-black transition-colors">Join</button>
                    </div>
                </div>
            </div>
            <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500">
                <p>&copy; 2024 NekoNoHako. All rights reserved.</p>
                <div className="flex gap-4 mt-4 md:mt-0">
                    <a href="#" className="hover:text-gray-900">Privacy Policy</a>
                    <a href="#" className="hover:text-gray-900">Terms of Service</a>
                </div>
            </div>
        </div>
      </footer>

      {/* Floating Components */}
      <CartSidebar 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
      />
      
      <OtakuAssistant onAddToCart={handleAddToCart} />
      
    </div>
  );
};

export default App;