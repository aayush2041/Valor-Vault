import React, { useState, useEffect, useMemo } from 'react';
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
  ChevronLeft,
  ChevronRight,
  PackageX
} from 'lucide-react';

const ITEMS_PER_PAGE = 12;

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
  const [selectedDeliveryType, setSelectedDeliveryType] = useState('all');
  const [maxPrice, setMaxPrice] = useState(100000);
  const [currentPage, setCurrentPage] = useState(1);

  const categories = [
    { label: 'All Products', value: 'all' },
    { label: 'Valorant', value: 'valorant' },
    { label: 'BGMI', value: 'bgmi' },
    { label: 'YouTube', value: 'youtube' },
    { label: 'PUBG Mobile', value: 'pubg' },
    { label: 'Free Fire', value: 'freefire' }
  ];

  const deliveryTypes = [
    { label: 'All Types', value: 'all' },
    { label: 'Game Account', value: 'account' },
    { label: 'Instant Code / Key', value: 'code' },
    { label: 'Manual Escrow Transfer', value: 'manual' },
    { label: 'In-Game Currency', value: 'currency' }
  ];

  useEffect(() => {
    if (currentRoute.params?.category) {
      setSelectedCategory(currentRoute.params.category.toLowerCase());
      setCurrentPage(1);
    }
    if (currentRoute.params?.search) {
      setSearchQuery(currentRoute.params.search);
      setCurrentPage(1);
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
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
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
        const matchSku = (p.sku || '').toLowerCase().includes(q);
        if (!matchTitle && !matchCat && !matchDesc && !matchSku) return false;
      }

      // Delivery Type
      if (selectedDeliveryType !== 'all') {
        if (p.delivery_type !== selectedDeliveryType) return false;
      }

      // In Stock filter
      if (inStockOnly && Number(p.stock ?? 1) <= 0) {
        return false;
      }

      // Max Price
      if (p.price && Number(p.price) > maxPrice) {
        return false;
      }

      return true;
    });
  }, [products, selectedCategory, searchQuery, selectedDeliveryType, inStockOnly, maxPrice]);

  // Sort
  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      if (sortBy === 'price-low') {
        return Number(a.price) - Number(b.price);
      } else if (sortBy === 'price-high') {
        return Number(b.price) - Number(a.price);
      } else if (sortBy === 'newest') {
        return new Date(b.created_at || 0) - new Date(a.created_at || 0);
      } else if (sortBy === 'title-asc') {
        return (a.title || a.name || '').localeCompare(b.title || b.name || '');
      } else if (sortBy === 'title-desc') {
        return (b.title || b.name || '').localeCompare(a.title || a.name || '');
      }
      return (b.is_featured || 0) - (a.is_featured || 0); // 'featured'
    });
  }, [filteredProducts, sortBy]);

  // Pagination
  const totalPages = Math.ceil(sortedProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedProducts, currentPage]);

  const clearFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortBy('featured');
    setInStockOnly(false);
    setSelectedDeliveryType('all');
    setMaxPrice(100000);
    setCurrentPage(1);
  };

  const hasActiveFilters = 
    selectedCategory !== 'all' || 
    searchQuery.trim() !== '' || 
    inStockOnly || 
    selectedDeliveryType !== 'all' || 
    maxPrice < 100000;

  return (
    <div className="w-full bg-[#0B0D12] text-[#B0BAC9] min-h-screen py-8 lg:py-12">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        
        {/* Title Bar & Search */}
        <div className="border-b border-[#1A1E2E] pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#A78BFA]">
              Official Catalog
            </span>
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight text-[#F3F5F8] mt-1">
              Verified Gaming Inventory
            </h1>
            <p className="text-xs sm:text-sm text-[#8793A6] mt-1">
              Showing {sortedProducts.length} {sortedProducts.length === 1 ? 'verified listing' : 'verified listings'} with instant digital escrow release
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by title, skin, rank, SKU..."
              className="input-field pl-10 pr-9 text-xs"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8793A6] hover:text-[#F3F5F8] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filters and Sort Controls Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#1A1E2E]">
          
          {/* Category Pill Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => {
                  setSelectedCategory(cat.value);
                  setCurrentPage(1);
                }}
                className={`text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-xl transition-all duration-150 cursor-pointer shrink-0 ${
                  selectedCategory === cat.value
                    ? 'bg-[#F3F5F8] text-[#0B0D12] shadow-xs font-bold'
                    : 'bg-[#11151D] text-[#B0BAC9] border border-[#283142] hover:border-[#3B475E] hover:text-[#F3F5F8]'
                }`}
              >
                {cat.label}
              </button>
            ))}

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-xs text-[#A78BFA] hover:text-[#C4B5FD] font-bold ml-2 cursor-pointer shrink-0 underline"
              >
                Clear all
              </button>
            )}
          </div>

          {/* Sort Dropdown & Filter Drawer Toggle */}
          <div className="flex items-center gap-2.5 self-end md:self-auto">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="text-[#8793A6] uppercase tracking-wider text-[11px]">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3.5 py-2 border border-[#283142] focus:border-[#3B475E] rounded-xl text-xs font-bold uppercase bg-[#11151D] text-[#F3F5F8] outline-none cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="title-asc">A to Z</option>
                <option value="title-desc">Z to A</option>
              </select>
            </div>

            <button
              onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
              className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3.5 py-2 border rounded-xl transition cursor-pointer ${
                filterDrawerOpen
                  ? 'bg-[#7C4DFF]/20 text-[#A78BFA] border-[#7C4DFF]/40'
                  : 'bg-[#11151D] text-[#F3F5F8] border-[#283142] hover:border-[#3B475E]'
              }`}
            >
              <Filter className="w-3.5 h-3.5 text-[#A78BFA]" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Collapsible Filter Drawer */}
        {filterDrawerOpen && (
          <div className="p-5 sm:p-6 bg-[#11151D] border border-[#283142] rounded-2xl mb-8 shadow-md animate-in fade-in duration-150">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
              
              {/* Max Price Slider */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs uppercase font-bold tracking-wider text-[#F3F5F8]">
                    Max Price
                  </label>
                  <span className="text-xs font-bold text-[#A78BFA] font-mono">
                    ₹{maxPrice.toLocaleString('en-IN')}
                  </span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="100000"
                  step="500"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="w-full accent-[#A7B4C8] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#64748B] mt-1 font-mono">
                  <span>₹500</span>
                  <span>₹1,00,000</span>
                </div>
              </div>

              {/* Delivery Type */}
              <div>
                <label className="block text-xs uppercase font-bold tracking-wider text-[#F3F5F8] mb-2">
                  Delivery Method
                </label>
                <select
                  value={selectedDeliveryType}
                  onChange={(e) => {
                    setSelectedDeliveryType(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 border border-[#283142] focus:border-[#3B475E] rounded-xl text-xs font-semibold bg-[#0E1017] text-[#F3F5F8] outline-none cursor-pointer"
                >
                  {deliveryTypes.map(d => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>

              {/* In Stock Toggle */}
              <div className="flex items-center h-10">
                <label className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer text-[#F3F5F8]">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => {
                      setInStockOnly(e.target.checked);
                      setCurrentPage(1);
                    }}
                    className="w-4 h-4 accent-[#A7B4C8] rounded cursor-pointer"
                  />
                  <span>In Stock Only</span>
                </label>
              </div>

              {/* Reset Button */}
              <div className="flex items-center justify-end">
                <button
                  onClick={clearFilters}
                  className="btn-secondary w-full text-xs font-bold uppercase tracking-wider py-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filters</span>
                </button>
              </div>

            </div>
          </div>
        )}

        {/* Product Grid / Loading / Empty States */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-[#11151D] border border-[#283142] rounded-2xl overflow-hidden p-4 space-y-3 animate-pulse">
                <div className="w-full aspect-[16/10] bg-[#1A1E2E] rounded-xl" />
                <div className="h-4 bg-[#1A1E2E] rounded w-1/3" />
                <div className="h-5 bg-[#1A1E2E] rounded w-4/5" />
                <div className="h-4 bg-[#1A1E2E] rounded w-1/2" />
                <div className="h-8 bg-[#1A1E2E] rounded mt-4" />
              </div>
            ))}
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-[#283142] bg-[#11151D] rounded-3xl p-8 max-w-lg mx-auto space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#171C26] text-[#B0BAC9] border border-[#283142] flex items-center justify-center mx-auto">
              <PackageX className="w-7 h-7" />
            </div>
            <h3 className="font-heading font-extrabold text-xl uppercase text-[#F3F5F8]">
              No matching listings found
            </h3>
            <p className="text-xs text-[#8793A6] leading-relaxed">
              We couldn't find any products matching your current search or filters. Try clearing your filters or searching with different keywords.
            </p>
            <div className="pt-2">
              <button
                onClick={clearFilters}
                className="btn-primary text-xs font-bold uppercase tracking-wider px-6 py-2.5"
              >
                Clear All Filters
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {paginatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Responsive Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-12 pt-6 border-t border-[#1A1E2E] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-[#8793A6] font-medium order-2 sm:order-1">
                  Showing {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, sortedProducts.length)}–{Math.min(currentPage * ITEMS_PER_PAGE, sortedProducts.length)} of {sortedProducts.length} items
                </div>

                <div className="flex items-center gap-2 order-1 sm:order-2 w-full sm:w-auto justify-between sm:justify-end">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => {
                      setCurrentPage(prev => Math.max(1, prev - 1));
                      window.scrollTo({ top: 150, behavior: 'smooth' });
                    }}
                    aria-label="Previous page"
                    className="btn-secondary px-3 py-2 text-xs font-bold uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Prev</span>
                  </button>

                  <div className="hidden sm:flex items-center gap-1 text-xs font-bold">
                    {[...Array(totalPages)].map((_, idx) => {
                      const pageNum = idx + 1;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => {
                            setCurrentPage(pageNum);
                            window.scrollTo({ top: 150, behavior: 'smooth' });
                          }}
                          aria-label={`Page ${pageNum}`}
                          className={`w-8 h-8 rounded-xl flex items-center justify-center transition cursor-pointer ${
                            currentPage === pageNum
                              ? 'bg-[#F3F5F8] text-[#0B0D12] shadow-xs font-bold'
                              : 'bg-[#11151D] text-[#B0BAC9] border border-[#283142] hover:border-[#3B475E] hover:text-[#F3F5F8]'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <span className="sm:hidden text-xs font-bold text-[#F3F5F8] px-2">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setCurrentPage(prev => Math.min(totalPages, prev + 1));
                      window.scrollTo({ top: 150, behavior: 'smooth' });
                    }}
                    aria-label="Next page"
                    className="btn-secondary px-3 py-2 text-xs font-bold uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}
