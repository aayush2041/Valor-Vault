import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../context/StoreContext';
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
        else onClose(true); // Toggle
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const productList = Array.isArray(products) ? products : [];
  const filteredProducts = searchTerm.trim()
    ? productList.filter(p => {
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
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/40 backdrop-blur-sm">
      {/* Click outside backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-white border border-[#E4E4E7] rounded-2xl shadow-2xl z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <form onSubmit={handleSearchSubmit} className="flex items-center border-b border-[#E4E4E7] px-5 py-3.5 bg-white">
          <Search className="w-5 h-5 text-[#7C4DFF] shrink-0 mr-3" strokeWidth={2} />
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search accounts, skins, games (e.g. Valorant, BGMI)..."
            className="w-full bg-transparent text-[#09090B] text-sm sm:text-base font-medium outline-none placeholder:text-[#71717A]"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="text-[#71717A] hover:text-[#09090B] p-1.5 rounded-lg hover:bg-neutral-100 transition-colors mr-1 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#71717A] hover:text-[#09090B] hover:bg-neutral-100 transition-colors cursor-pointer"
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
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#71717A] font-bold mb-3 px-1">
                <span>Matching Products ({filteredProducts.length})</span>
                {filteredProducts.length > 0 && (
                  <button
                    onClick={handleSearchSubmit}
                    className="text-[#7C4DFF] hover:underline flex items-center gap-1 cursor-pointer font-bold lowercase first-letter:uppercase"
                  >
                    View all results <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="py-12 text-center text-[#71717A]">
                  <p className="font-bold text-base text-[#09090B]">No products found for "{searchTerm}"</p>
                  <p className="text-xs mt-1 text-[#52525B]">Try searching for Valorant, BGMI, Youtube, or specific rank / skin names</p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {filteredProducts.slice(0, 6).map((product) => (
                    <div
                      key={product.id}
                      onClick={() => handleSelectProduct(product)}
                      className="group flex items-center gap-3.5 p-2.5 rounded-xl hover:bg-[#F4F4F5] cursor-pointer transition border border-transparent hover:border-[#E4E4E7]"
                    >
                      <div className="w-14 h-14 bg-neutral-100 rounded-xl shrink-0 border border-[#E4E4E7] overflow-hidden flex items-center justify-center">
                        <img
                          src={product.image || (product.images && product.images[0]) || '/shopify_assets/hero.png'}
                          alt={product.title || product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          onError={(e) => {
                            e.currentTarget.src = '/shopify_assets/hero.png';
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-neutral-100 text-[#52525B] px-2 py-0.5 rounded-md border border-[#E4E4E7]">
                            {product.category || product.category_name || 'Item'}
                          </span>
                          <span className="text-[10px] text-emerald-600 flex items-center gap-0.5 font-bold">
                            <ShieldCheck className="w-3 h-3" /> Instant
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-[#09090B] group-hover:text-[#7C4DFF] truncate mt-1 transition-colors">
                          {product.title || product.name}
                        </h4>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-extrabold text-[#09090B]">
                          ₹{Number(product.price).toLocaleString('en-IN')}
                        </div>
                        {product.compareAtPrice && product.compareAtPrice > product.price && (
                          <div className="text-xs text-[#71717A] line-through">
                            ₹{Number(product.compareAtPrice).toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="py-2">
              <div className="text-xs uppercase tracking-wider text-[#71717A] font-bold mb-3 px-1">
                Popular Categories
              </div>
              <div className="flex flex-wrap gap-2">
                {['Valorant', 'BGMI', 'YouTube', 'PUBG Mobile', 'Free Fire'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      onClose();
                      navigate('catalog', { category: cat });
                    }}
                    className="text-xs font-bold px-3.5 py-2 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] text-[#09090B] hover:border-[#7C4DFF] hover:bg-[#F1ECFF]/40 hover:text-[#7C4DFF] transition cursor-pointer"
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
