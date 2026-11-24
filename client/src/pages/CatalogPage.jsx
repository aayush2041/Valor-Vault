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
  PackageX,
  Zap,
  SlidersHorizontal,
  Tag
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

  const quickFilters = [
    { label: 'Under ₹2,000', action: () => { setMaxPrice(2000); setCurrentPage(1); } },
    { label: '⚡ Instant Codes', action: () => { setSelectedDeliveryType('code'); setCurrentPage(1); } },
    { label: 'In Stock Only', action: () => { setInStockOnly(true); setCurrentPage(1); } },
    { label: 'Valorant Skins', action: () => { setSelectedCategory('valorant'); setCurrentPage(1); } },
    { label: 'BGMI Mythic', action: () => { setSelectedCategory('bgmi'); setCurrentPage(1); } }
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
    <div className="w-full bg-[#0B0F14] text-[#98A4B5] min-h-screen py-8 lg:py-12">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        
        {/* Title Bar & Search */}
        <div className="border-b border-[#27313D] pb-6 mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#25D3C0]">
                Official Catalog
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#25D3C0]" />
            </div>
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight text-[#F4F7FA] mt-1">
              Verified Gaming Inventory
            </h1>
            <p className="text-xs sm:text-sm text-[#718096] mt-1 font-sans">
              Showing {sortedProducts.length} {sortedProducts.length === 1 ? 'verified listing' : 'verified listings'} with instant digital escrow release
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-84">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#718096]" />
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
                aria-label="Clear search input"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#718096] hover:text-[#F4F7FA] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Quick Filter Tag Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#718096] shrink-0 mr-1 flex items-center gap-1">
            <Tag className="w-3 h-3 text-[#25D3C0]" />
            Quick:
          </span>
          {quickFilters.map((qf, idx) => (
            <button
              key={idx}
              onClick={qf.action}
              className="text-[11px] font-bold px-3 py-1.5 rounded-lg bg-[#141A22] hover:bg-[#202936] text-[#98A4B5] hover:text-[#F4F7FA] border border-[#27313D] hover:border-[#354252] transition-all cursor-pointer shrink-0"
            >
              {qf.label}
            </button>
          ))}
        </div>

        {/* Filters and Sort Controls Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#27313D]">
          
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
                    ? 'bg-[#25D3C0] text-[#0B0F14] shadow-xs font-extrabold'
                    : 'bg-[#141A22] text-[#98A4B5] border border-[#27313D] hover:border-[#354252] hover:text-[#F4F7FA]'
                }`}
              >
                {cat.label}
              </button>
            ))}

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-xs text-[#25D3C0] hover:text-[#32E2CE] font-bold ml-2 cursor-pointer shrink-0 underline"
              >
                Clear all
              </button>
            )}
          </div>

          {/* Sort Dropdown & Filter Drawer Toggle */}
          <div className="flex items-center gap-2.5 self-end md:self-auto">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="text-[#718096] uppercase tracking-wider text-[11px]">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3.5 py-2 border border-[#27313D] focus:border-[#25D3C0] rounded-xl text-xs font-bold uppercase bg-[#141A22] text-[#F4F7FA] outline-none cursor-pointer"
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
                  ? 'bg-[#25D3C0]/15 text-[#25D3C0] border-[#25D3C0]/40'
                  : 'bg-[#141A22] text-[#F4F7FA] border-[#27313D] hover:border-[#354252]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#25D3C0]" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Collapsible Filter Drawer */}
        {filterDrawerOpen && (
          <div className="p-5 sm:p-6 bg-[#141A22] border border-[#27313D] rounded-2xl mb-8 shadow-md animate-in fade-in duration-150">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
              
              {/* Max Price Slider */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs uppercase font-bold tracking-wider text-[#F4F7FA]">
                    Max Price
                  </label>
                  <span className="text-xs font-bold text-[#25D3C0] font-mono">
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
                  className="w-full accent-[#25D3C0] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#718096] mt-1 font-mono">
                  <span>₹500</span>
                  <span>₹1,00,000</span>
                </div>
              </div>

              {/* Delivery Type */}
              <div>
                <label className="block text-xs uppercase font-bold tracking-wider text-[#F4F7FA] mb-2">
                  Delivery Method
                </label>
                <select
                  value={selectedDeliveryType}
                  onChange={(e) => {
                    setSelectedDeliveryType(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 border border-[#27313D] focus:border-[#25D3C0] rounded-xl text-xs font-semibold bg-[#0B0F14] text-[#F4F7FA] outline-none cursor-pointer"
                >
                  {deliveryTypes.map(d => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>

              {/* In Stock Toggle */}
              <div className="flex items-center h-10">
                <label className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer text-[#F4F7FA]">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => {
                      setInStockOnly(e.target.checked);
                      setCurrentPage(1);
                    }}
                    className="w-4 h-4 accent-[#25D3C0] rounded cursor-pointer"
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

        {/* Active Filters Bar */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 flex-wrap mb-6 text-xs">
            <span className="text-[#718096] text-[11px] font-bold uppercase tracking-wider">Active:</span>
            {selectedCategory !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#202936] border border-[#27313D] text-[#F4F7FA] text-xs font-semibold">
                <span>Category: {selectedCategory}</span>
                <X className="w-3 h-3 text-[#718096] hover:text-white cursor-pointer" onClick={() => setSelectedCategory('all')} />
              </span>
            )}
            {searchQuery && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#202936] border border-[#27313D] text-[#F4F7FA] text-xs font-semibold">
                <span>"{searchQuery}"</span>
                <X className="w-3 h-3 text-[#718096] hover:text-white cursor-pointer" onClick={() => setSearchQuery('')} />
              </span>
            )}
            {selectedDeliveryType !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#202936] border border-[#27313D] text-[#F4F7FA] text-xs font-semibold">
                <span>Delivery: {selectedDeliveryType}</span>
                <X className="w-3 h-3 text-[#718096] hover:text-white cursor-pointer" onClick={() => setSelectedDeliveryType('all')} />
              </span>
            )}
            {inStockOnly && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#202936] border border-[#27313D] text-[#F4F7FA] text-xs font-semibold">
                <span>In Stock Only</span>
                <X className="w-3 h-3 text-[#718096] hover:text-white cursor-pointer" onClick={() => setInStockOnly(false)} />
              </span>
            )}
            {maxPrice < 100000 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#202936] border border-[#27313D] text-[#F4F7FA] text-xs font-semibold">
                <span>Max ₹{maxPrice.toLocaleString('en-IN')}</span>
                <X className="w-3 h-3 text-[#718096] hover:text-white cursor-pointer" onClick={() => setMaxPrice(100000)} />
              </span>
            )}
          </div>
        )}

        {/* Product Grid / Loading / Empty States */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-[#141A22] border border-[#27313D] rounded-2xl overflow-hidden p-4 space-y-3 animate-pulse">
                <div className="w-full aspect-[16/10] bg-[#202936] rounded-xl" />
                <div className="h-4 bg-[#202936] rounded w-1/3" />
                <div className="h-5 bg-[#202936] rounded w-4/5" />
                <div className="h-4 bg-[#202936] rounded w-1/2" />
                <div className="h-8 bg-[#202936] rounded mt-4" />
              </div>
            ))}
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-[#27313D] bg-[#141A22] rounded-3xl p-8 max-w-lg mx-auto space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#202936] text-[#98A4B5] border border-[#27313D] flex items-center justify-center mx-auto">
              <PackageX className="w-7 h-7 text-[#25D3C0]" />
            </div>
            <h3 className="font-heading font-extrabold text-xl uppercase text-[#F4F7FA]">
              No matching listings found
            </h3>
            <p className="text-xs text-[#718096] leading-relaxed font-sans">
              We couldn't find any products matching your current search or filters. Try clearing your filters or exploring our top game categories below.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-2">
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
              <div className="mt-12 pt-6 border-t border-[#27313D] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-[#718096] font-medium order-2 sm:order-1">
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
                              ? 'bg-[#25D3C0] text-[#0B0F14] shadow-xs font-extrabold'
                              : 'bg-[#141A22] text-[#98A4B5] border border-[#27313D] hover:border-[#354252] hover:text-[#F4F7FA]'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <span className="sm:hidden text-xs font-bold text-[#F4F7FA] px-2">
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
