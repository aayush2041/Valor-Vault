import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { getOptimizedImageUrl } from '../utils/mediaUtils';
import { Search, X, ArrowRight, ShieldCheck } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 px-4 bg-black/70 backdrop-blur-md">
      {/* Click outside backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-[#141A22] border border-[#27313D] rounded-2xl shadow-2xl z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <form onSubmit={handleSearchSubmit} className="flex items-center border-b border-[#27313D] px-4 sm:px-5 py-3.5 bg-[#0B0F14]">
          <Search className="w-5 h-5 text-[#25D3C0] shrink-0 mr-3" strokeWidth={2} />
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search accounts, skins, games (e.g. Valorant, BGMI)..."
            className="w-full bg-transparent text-[#F4F7FA] text-sm sm:text-base font-medium outline-none placeholder:text-[#718096]"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="text-[#718096] hover:text-[#F4F7FA] p-1.5 rounded-lg hover:bg-[#202936] transition-colors mr-1 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#718096] hover:text-[#F4F7FA] hover:bg-[#202936] transition-colors cursor-pointer"
            title="Close"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-4 sm:p-5">
          {searchTerm.trim() ? (
            <div>
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#718096] font-bold mb-3 px-1">
                <span>Matching Results ({filteredProducts.length})</span>
                <span className="text-[11px] text-[#718096]">Press Enter to view all</span>
              </div>

              {filteredProducts.length > 0 ? (
                <div className="space-y-2">
                  {filteredProducts.slice(0, 6).map((product) => {
                    let images = [];
                    try {
                      images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images || [];
                    } catch {
                      images = [];
                    }
                    const rawCover = product.cover_image || product.image || images[0] || '/shopify_assets/hero.webp';
                    const cover = getOptimizedImageUrl(rawCover, { width: 100, quality: 75, format: 'webp' });
                    const price = Number(product.price) || 0;

                    return (
                      <div
                        key={product.id}
                        onClick={() => handleSelectProduct(product)}
                        className="flex items-center justify-between p-3 rounded-xl bg-[#141A22] border border-[#27313D] hover:border-[#354252] hover:bg-[#202936] cursor-pointer transition-all duration-150 group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={cover}
                            alt={product.name || product.title}
                            className="w-12 h-12 rounded-lg object-cover bg-[#0B0F14] shrink-0 border border-[#27313D]"
                            onError={(e) => {
                              e.currentTarget.src = '/shopify_assets/hero.webp';
                            }}
                          />
                          <div className="min-w-0">
                            <span className="text-[10px] font-extrabold uppercase text-[#25D3C0] tracking-wider block">
                              {product.category || product.category_name || 'VALORANT'}
                            </span>
                            <h4 className="font-bold text-xs sm:text-sm text-[#F4F7FA] group-hover:text-[#25D3C0] truncate transition-colors">
                              {product.name || product.title}
                            </h4>
                            <span className="text-[11px] text-[#718096] block truncate">
                              {product.short_desc || 'Verified digital game asset'}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0 ml-3">
                          <span className="font-extrabold text-sm text-[#F4F7FA]">
                            ₹{price.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] text-[#25D3C0] font-bold flex items-center gap-0.5 justify-end mt-0.5">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Verified</span>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-12 text-center text-[#718096]">
                  <p className="text-sm font-semibold text-[#98A4B5]">No accounts found matching "{searchTerm}"</p>
                  <p className="text-xs text-[#718096] mt-1">Try searching for Valorant, BGMI, Kuronami, or Vandal.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="py-6 space-y-4">
              <span className="text-xs uppercase font-extrabold tracking-wider text-[#718096]">
                Popular Search Terms
              </span>
              <div className="flex flex-wrap gap-2">
                {['Valorant', 'BGMI Glacier', 'Immortal Account', 'Reaver Vandal', 'Prime 2.0', 'Kuronami', 'YouTube'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setSearchTerm(term)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#202936] text-[#98A4B5] border border-[#27313D] hover:border-[#354252] hover:text-[#F4F7FA] transition cursor-pointer"
                  >
                    {term}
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
