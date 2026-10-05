import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { Search, X, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import ProductImage from './ProductImage';

export default function SearchModal({ isOpen, onClose }) {
  const { products, navigate } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setSearchTerm('');
    }
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose(true);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const productList = Array.isArray(products) ? products : [];
  const filteredProducts = searchTerm.trim()
    ? productList.filter((p) => {
        const title = (p.title || p.name || '').toLowerCase();
        const cat = (p.category || p.category_name || '').toLowerCase();
        const term = searchTerm.toLowerCase();
        return title.includes(term) || cat.includes(term);
      })
    : [];

  const handleSelectProduct = (product) => {
    onClose();
    navigate('product', { id: product.id });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      onClose();
      navigate('catalog', { search: searchTerm.trim() });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-[#121620] border border-[#1E2536] rounded-2xl shadow-2xl z-10 overflow-hidden">
        {/* Search Input Bar */}
        <form onSubmit={handleSearchSubmit} className="flex items-center border-b border-[#1E2536] px-4 py-3.5 bg-[#0D1119]">
          <Search className="w-5 h-5 text-slate-400 shrink-0 mr-3" strokeWidth={2} />
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search accounts, skins, ranks, games..."
            className="w-full bg-transparent text-white text-base outline-none placeholder:text-slate-500 font-sans"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-[#1E2536] transition-colors mr-2 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E2536] transition-colors cursor-pointer ml-1"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-4">
          {searchTerm.trim() ? (
            <div>
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-400 font-bold mb-3">
                <span>Products ({filteredProducts.length})</span>
                {filteredProducts.length > 0 && (
                  <button
                    onClick={handleSearchSubmit}
                    className="text-[#A78BFA] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    View all results <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <p className="font-bold text-white text-base">No listings found for "{searchTerm}"</p>
                  <p className="text-xs mt-1">Try searching for Valorant, BGMI, Immortal, Glacier, or UC</p>
                </div>
              ) : (
                <div className="divide-y divide-[#1A2232]">
                  {filteredProducts.slice(0, 6).map((product) => {
                    const priceNum = Number(product.price) || 0;
                    let images = [];
                    try {
                      images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images || [];
                    } catch {
                      images = [];
                    }
                    const cover = product.image || images[0] || '';

                    return (
                      <div
                        key={product.id}
                        onClick={() => handleSelectProduct(product)}
                        className="flex items-center gap-3.5 py-3 px-2 hover:bg-[#181E2C] rounded-xl cursor-pointer transition"
                      >
                        <div className="w-14 h-12 bg-[#0A0D14] rounded-lg shrink-0 border border-[#1E2536] overflow-hidden flex items-center justify-center">
                          <ProductImage
                            src={cover}
                            alt={product.title || product.name}
                            game={product.category || product.category_name}
                            aspectRatio="w-full h-full"
                            fit="contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider bg-[#7C4DFF]/15 text-[#A78BFA] px-1.5 py-0.5 rounded-md border border-[#7C4DFF]/30">
                              {product.category || product.category_name || 'Item'}
                            </span>
                            <span className="text-[10px] text-emerald-400 flex items-center gap-0.5 font-medium">
                              <ShieldCheck className="w-3 h-3" /> Verified
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-white truncate mt-0.5">
                            {product.title || product.name}
                          </h4>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-black text-white font-sans">
                            ₹{priceNum.toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="py-4">
              <div className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3">
                Popular Categories
              </div>
              <div className="flex flex-wrap gap-2">
                {['Valorant', 'BGMI', 'PUBG Mobile', 'Free Fire', 'YouTube'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      onClose();
                      navigate('catalog', { category: cat.toLowerCase() });
                    }}
                    className="text-xs font-bold px-3 py-1.5 rounded-xl bg-[#161B26] hover:bg-[#1E2536] text-white border border-[#232B3E] hover:border-[#7C4DFF] transition cursor-pointer"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
