import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import ProductCard from '../components/ProductCard';
import {
  Filter,
  Search,
  X,
  ChevronDown,
  RotateCcw,
  ShieldCheck,
  Check,
  Gamepad2,
  Sparkles
} from 'lucide-react';

export default function CatalogPage() {
  const { currentRoute, navigate } = useStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  // Filters
  const initialCategory = currentRoute.params?.category || 'all';
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(currentRoute.params?.search || '');
  const [sortBy, setSortBy] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(100000);

  const categories = [
    { label: 'All', value: 'all' },
    { label: 'Valorant', value: 'valorant' },
    { label: 'BGMI', value: 'bgmi' },
    { label: 'PUBG Mobile', value: 'pubg' },
    { label: 'Free Fire', value: 'freefire' },
    { label: 'YouTube', value: 'youtube' }
  ];

  useEffect(() => {
    if (currentRoute.params?.category) {
      setSelectedCategory(currentRoute.params.category.toLowerCase());
    }
    if (currentRoute.params?.search) {
      setSearchQuery(currentRoute.params.search);
    }
  }, [currentRoute.params]);

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        const data = await api.getProducts();
        if (data && data.products && Array.isArray(data.products)) {
          setProducts(data.products);
        } else if (Array.isArray(data)) {
          setProducts(data);
        } else {
          setProducts([]);
        }
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  // Filter & Sort Logic
  const filteredProducts = products.filter((p) => {
    // Category match
    if (selectedCategory !== 'all') {
      const cat = (p.category || p.category_name || p.category_slug || '').toLowerCase();
      if (!cat.includes(selectedCategory.toLowerCase())) {
        return false;
      }
    }

    // Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (p.title || p.name || '').toLowerCase().includes(q);
      const matchCat = (p.category || p.category_name || '').toLowerCase().includes(q);
      const matchDesc = (p.description || p.short_desc || '').toLowerCase().includes(q);
      if (!matchTitle && !matchCat && !matchDesc) return false;
    }

    // In Stock filter
    if (inStockOnly && p.stock !== undefined && p.stock <= 0) {
      return false;
    }

    // Max Price
    if (p.price && Number(p.price) > maxPrice) {
      return false;
    }

    return true;
  });

  // Sort
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') {
      return Number(a.price) - Number(b.price);
    } else if (sortBy === 'price-high') {
      return Number(b.price) - Number(a.price);
    } else if (sortBy === 'title-asc') {
      return (a.title || a.name || '').localeCompare(b.title || b.name || '');
    } else if (sortBy === 'title-desc') {
      return (b.title || b.name || '').localeCompare(a.title || a.name || '');
    }
    return 0; // 'featured'
  });

  const clearFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortBy('featured');
    setInStockOnly(false);
    setMaxPrice(100000);
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    searchQuery.trim() !== '' ||
    inStockOnly ||
    maxPrice < 100000;

  return (
    <div className="w-full bg-[#0B0E14] text-slate-300 min-h-screen py-8 lg:py-14 font-sans">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        
        {/* Title Bar */}
        <div className="border-b border-[#1A2232] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Gamepad2 className="w-4 h-4 text-[#A78BFA]" />
              <span className="text-xs uppercase font-extrabold tracking-widest text-[#A78BFA]">
                Marketplace Vault
              </span>
            </div>
            <h1 className="font-heading font-black text-3xl sm:text-4xl uppercase tracking-tight text-white leading-none">
              GAMES & INVENTORY
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              {sortedProducts.length} {sortedProducts.length === 1 ? 'verified item' : 'verified items'} available with automated escrow protection
            </p>
          </div>

          {/* Search inside catalog */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, skin, rank..."
              className="w-full pl-10 pr-9 py-2.5 text-xs text-white border border-[#1E2536] focus:border-[#7C4DFF] rounded-xl outline-none font-sans bg-[#121620]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-3 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filters and Sort Controls Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#1A2232]">
          
          {/* Game Category Pill Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-xl transition cursor-pointer ${
                  selectedCategory === cat.value
                    ? 'bg-[#7C4DFF] text-white shadow-sm'
                    : 'bg-[#121620] text-slate-400 border border-[#1E2536] hover:border-slate-500 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-xs text-[#A78BFA] hover:underline font-semibold ml-2 cursor-pointer"
              >
                Clear all
              </button>
            )}
          </div>

          {/* Sort Dropdown & More Filters */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="text-slate-400 uppercase tracking-wider text-[11px]">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3.5 py-2 border border-[#1E2536] focus:border-[#7C4DFF] rounded-xl text-xs font-bold uppercase bg-[#121620] text-white outline-none cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="title-asc">Alphabetically, A-Z</option>
                <option value="title-desc">Alphabetically, Z-A</option>
              </select>
            </div>

            <button
              onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3.5 py-2 border border-[#1E2536] hover:border-slate-500 rounded-xl transition cursor-pointer bg-[#121620] text-white"
            >
              <Filter className="w-3.5 h-3.5 text-[#A78BFA]" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Collapsible Filter Drawer */}
        {filterDrawerOpen && (
          <div className="p-5 sm:p-6 bg-[#121620] border border-[#1E2536] rounded-2xl mb-8 shadow-xl animate-in fade-in duration-150">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {/* Max Price Filter */}
              <div>
                <label className="block text-xs uppercase font-bold tracking-wider mb-2 text-white">
                  Max Price: ₹{maxPrice.toLocaleString('en-IN')}
                </label>
                <input
                  type="range"
                  min="500"
                  max="100000"
                  step="500"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#7C4DFF] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono">
                  <span>₹500</span>
                  <span>₹1,00,000</span>
                </div>
              </div>

              {/* In Stock Toggle */}
              <div className="flex items-center">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider cursor-pointer text-white">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-4 h-4 accent-[#7C4DFF] rounded"
                  />
                  <span>In Stock Only</span>
                </label>
              </div>

              {/* Reset */}
              <div className="flex items-center md:justify-end">
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset All Filters</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Product Grid or Loading or Empty State */}
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-8 h-8 border-2 border-[#7C4DFF] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Loading verified marketplace items...</p>
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="py-20 text-center bg-[#121620] border border-[#1E2536] rounded-2xl p-8 max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-[#1A2232] text-slate-400 flex items-center justify-center mx-auto mb-4">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="font-heading font-extrabold text-lg text-white uppercase tracking-tight">
              No matching listings found
            </h3>
            <p className="text-xs text-slate-400 mt-1.5 max-w-xs mx-auto">
              Try adjusting your category filter, clearing your search keywords, or relaxing price bounds.
            </p>
            <button
              onClick={clearFilters}
              className="mt-6 px-6 py-2.5 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer inline-flex items-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {sortedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
