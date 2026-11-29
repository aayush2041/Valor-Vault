import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Upload,
  Plus,
  Trash2,
  Star,
  Film,
  Video,
  CheckCircle2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Sparkles,
  Key,
  Layers,
  Tag,
  DollarSign,
  Package,
  RefreshCw,
  Loader2,
  Check,
  ShieldCheck,
  Info,
  Sliders,
  FileText,
  ListPlus
} from 'lucide-react';
import { getYouTubeEmbedUrl, isDirectVideoUrl, parseProductImages } from '../utils/mediaUtils';
import ProductDescriptionRenderer from './ProductDescriptionRenderer';

// Common spec key presets by game/category
const SPEC_PRESETS = [
  'Rank',
  'Region',
  'Level',
  'Total Skins',
  'Server',
  'Email Access',
  'Valorant Points',
  'Radianite Points',
  'Royale Pass',
  'X-Suit',
  'UC (Unknown Cash)',
  'Prime Status',
  'Steam Level',
  'Hours Played',
  'Account Age',
  'Warranty'
];

// Highlight quick recommendations
const HIGHLIGHT_PRESETS = [
  'Full Access (Email Changeable)',
  'Zero Bans / Clean Competitive History',
  'Original Owner Account',
  'Instant Automated Vault Delivery',
  'Lifetime Replacement Warranty',
  'No Third-Party Links / Clean Riot ID',
  'Prime Matchmaking Enabled'
];

export default function AdminProductModal({
  isOpen,
  onClose,
  mode = 'create', // 'create' | 'edit'
  product = null,
  categories = [],
  onSaveSuccess,
  addToast,
  api
}) {
  const [activeTab, setActiveTab] = useState('general'); // 'general' | 'media' | 'specs' | 'advanced'
  const [isDirty, setIsDirty] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [productType, setProductType] = useState('account');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [stock, setStock] = useState(1);
  const [status, setStatus] = useState('active');

  // Media
  const [coverImage, setCoverImage] = useState('');
  const [images, setImages] = useState([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Highlights (Array of strings)
  const [highlights, setHighlights] = useState([]);
  const [newHighlightText, setNewHighlightText] = useState('');

  // Specs (Array of { id, key, value })
  const [specRows, setSpecRows] = useState([]);

  // Description & Content
  const [shortDesc, setShortDesc] = useState('');
  const [description, setDescription] = useState('');
  const [whatsIncluded, setWhatsIncluded] = useState('');
  const [descPreviewMode, setDescPreviewMode] = useState('edit'); // 'edit' | 'preview'

  // Advanced / Technical (Collapsed by default)
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [sku, setSku] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState(3);
  const [deliveryType, setDeliveryType] = useState('account');
  const [isFeatured, setIsFeatured] = useState(false);
  const [badge, setBadge] = useState('');
  const [initialVaultItem, setInitialVaultItem] = useState('');

  // Helper to generate SKU
  const generateSku = (catId) => {
    const selectedCat = categories.find((c) => c.id === catId);
    const prefix = (selectedCat?.name || 'ITM').replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'ITM';
    const rand = Math.floor(100 + Math.random() * 900);
    return `VV-${prefix}-${rand}`;
  };

  // Populate form on open / product change
  useEffect(() => {
    if (!isOpen) return;

    if (mode === 'edit' && product) {
      setName(product.name || '');
      setCategoryId(product.category_id || (categories[0]?.id || 'cat_val'));
      setProductType(product.product_type || 'account');
      setPrice(product.price !== undefined && product.price !== null ? String(product.price) : '');
      setOriginalPrice(product.original_price ? String(product.original_price) : '');
      setStock(product.stock !== undefined ? Number(product.stock) : 1);
      setStatus(product.status || 'active');

      // Images & Cover
      const parsedImgs = parseProductImages(product.images);
      const initialImgs = parsedImgs.length > 0 ? parsedImgs : (product.cover_image ? [product.cover_image] : []);
      setImages(initialImgs);
      const initialCover = product.cover_image || (initialImgs.length > 0 ? initialImgs[0] : '');
      setCoverImage(initialCover);

      setVideoUrl(product.video_url || '');

      // Highlights
      let hl = [];
      if (Array.isArray(product.highlights) && product.highlights.length > 0) {
        hl = product.highlights;
      } else if (Array.isArray(product.features) && product.features.length > 0) {
        hl = product.features;
      } else if (typeof product.features === 'string' && product.features.startsWith('[')) {
        try { hl = JSON.parse(product.features); } catch { hl = []; }
      }
      setHighlights(hl);

      // Specs
      let parsedSpecsObj = {};
      if (typeof product.specs === 'object' && product.specs !== null) {
        parsedSpecsObj = product.specs;
      } else if (typeof product.specs === 'string') {
        try { parsedSpecsObj = JSON.parse(product.specs || '{}'); } catch { parsedSpecsObj = {}; }
      }
      const rows = Object.entries(parsedSpecsObj).map(([k, v], idx) => ({
        id: `spec-${idx}-${Date.now()}`,
        key: k,
        value: typeof v === 'object' ? JSON.stringify(v) : String(v)
      }));
      setSpecRows(rows);

      // Descriptions
      setShortDesc(product.short_desc || '');
      setDescription(product.description || '');

      let incStr = '';
      if (Array.isArray(product.whats_included)) {
        incStr = product.whats_included.join('\n');
      } else if (typeof product.whats_included === 'string') {
        try {
          const arr = JSON.parse(product.whats_included);
          incStr = Array.isArray(arr) ? arr.join('\n') : product.whats_included;
        } catch {
          incStr = product.whats_included;
        }
      }
      setWhatsIncluded(incStr);

      // Advanced
      setSku(product.sku || '');
      setLowStockThreshold(product.low_stock_threshold || 3);
      setDeliveryType(product.delivery_type || 'account');
      setIsFeatured(Boolean(product.is_featured));
      setBadge(product.badge || '');
      setInitialVaultItem('');
      setAdvancedOpen(false);
    } else {
      // Create mode
      const defaultCatId = categories[0]?.id || 'cat_val';
      setName('');
      setCategoryId(defaultCatId);
      setProductType('account');
      setPrice('');
      setOriginalPrice('');
      setStock(1);
      setStatus('active');
      setImages([]);
      setCoverImage('');
      setVideoUrl('');
      setHighlights([
        'Full Email Access (Clean Riot/Game ID)',
        'Zero Bans or Infractions',
        'Instant Automated Vault Delivery'
      ]);
      setSpecRows([
        { id: `spec-0-${Date.now()}`, key: 'Rank', value: '' },
        { id: `spec-1-${Date.now()}`, key: 'Region', value: 'AP / Mumbai' }
      ]);
      setShortDesc('');
      setDescription('');
      setWhatsIncluded('Full Account Credentials\nOriginal First Recovery Email\nLifetime Escrow Warranty');
      setSku(generateSku(defaultCatId));
      setLowStockThreshold(3);
      setDeliveryType('account');
      setIsFeatured(false);
      setBadge('');
      setInitialVaultItem('');
      setAdvancedOpen(false);
    }

    setNewImageUrl('');
    setNewHighlightText('');
    setIsDirty(false);
  }, [isOpen, mode, product]);

  // Mark form as dirty when fields change
  const markDirty = () => {
    if (!isDirty) setIsDirty(true);
  };

  // Safe Exit Handling
  const handleAttemptClose = () => {
    if (isDirty) {
      setShowExitConfirm(true);
    } else {
      onClose();
    }
  };

  // Image Management
  const handleAddImageUrl = (urlToAdd) => {
    const url = (urlToAdd || newImageUrl).trim();
    if (!url) return;
    if (images.includes(url)) {
      addToast?.('Image URL is already in the gallery', 'warning');
      return;
    }
    const updated = [...images, url];
    setImages(updated);
    if (!coverImage) {
      setCoverImage(url);
    }
    setNewImageUrl('');
    markDirty();
    addToast?.('Image added to gallery', 'success');
  };

  const handleRemoveImage = (indexToRemove) => {
    const targetUrl = images[indexToRemove];
    const updated = images.filter((_, idx) => idx !== indexToRemove);
    setImages(updated);

    // Auto-promote first remaining image if cover was removed
    if (coverImage === targetUrl) {
      const nextCover = updated.length > 0 ? updated[0] : '';
      setCoverImage(nextCover);
      if (nextCover) {
        addToast?.('Cover image removed; first remaining image set as cover', 'info');
      }
    }
    markDirty();
  };

  const handleSetCover = (imgUrl) => {
    setCoverImage(imgUrl);
    // Also move to the first position in the images list so order is consistent
    const filtered = images.filter((u) => u !== imgUrl);
    setImages([imgUrl, ...filtered]);
    markDirty();
    addToast?.('Primary cover image updated', 'success');
  };

  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return;
    try {
      setUploading(true);
      const res = await api.uploadImages(files);
      if (res && res.success && Array.isArray(res.urls) && res.urls.length > 0) {
        const newUrls = res.urls.filter((u) => !images.includes(u));
        const updated = [...images, ...newUrls];
        setImages(updated);
        if (!coverImage && updated.length > 0) {
          setCoverImage(updated[0]);
        }
        markDirty();
        addToast?.(`Uploaded ${newUrls.length} image(s) successfully!`, 'success');
      } else {
        addToast?.(res?.error || 'Failed to upload images', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast?.('Error uploading images', 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Highlights Management
  const handleAddHighlight = (text) => {
    const val = (text || newHighlightText).trim();
    if (!val) return;
    if (highlights.includes(val)) {
      addToast?.('Highlight already added', 'warning');
      return;
    }
    setHighlights([...highlights, val]);
    setNewHighlightText('');
    markDirty();
  };

  const handleRemoveHighlight = (idx) => {
    setHighlights(highlights.filter((_, i) => i !== idx));
    markDirty();
  };

  // Spec Rows Management
  const handleAddSpecRow = (presetKey = '') => {
    setSpecRows([
      ...specRows,
      { id: `spec-${Date.now()}-${Math.random()}`, key: presetKey, value: '' }
    ]);
    markDirty();
  };

  const handleUpdateSpecRow = (id, field, val) => {
    setSpecRows(
      specRows.map((r) => (r.id === id ? { ...r, [field]: val } : r))
    );
    markDirty();
  };

  const handleRemoveSpecRow = (id) => {
    setSpecRows(specRows.filter((r) => r.id !== id));
    markDirty();
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!name.trim()) {
      addToast?.('Product title is required', 'error');
      return;
    }
    if (!categoryId) {
      addToast?.('Please select a category/game', 'error');
      return;
    }
    if (price === '' || isNaN(Number(price)) || Number(price) < 0) {
      addToast?.('Valid non-negative selling price is required', 'error');
      return;
    }
    if (isNaN(Number(stock)) || Number(stock) < 0) {
      addToast?.('Stock quantity cannot be negative', 'error');
      return;
    }

    try {
      setSaving(true);

      // Clean specs into key-value map
      const cleanSpecs = {};
      specRows.forEach((row) => {
        const k = row.key?.trim();
        const v = row.value?.trim();
        if (k) {
          cleanSpecs[k] = v || '';
        }
      });

      // Format highlights
      const cleanHighlights = highlights.map((h) => h.trim()).filter(Boolean);

      // What's included
      const incArray = whatsIncluded
        ? whatsIncluded.split('\n').map((s) => s.trim()).filter(Boolean)
        : [];

      // Determine final cover image
      let finalCover = coverImage.trim();
      if (!finalCover && images.length > 0) {
        finalCover = images[0];
      }

      const payload = {
        name: name.trim(),
        category_id: categoryId,
        product_type: productType,
        price: Number(price),
        original_price: originalPrice ? Number(originalPrice) : null,
        stock: Number(stock),
        status,
        cover_image: finalCover,
        images: images.filter(Boolean),
        specs: cleanSpecs,
        highlights: cleanHighlights,
        features: cleanHighlights,
        short_desc: shortDesc.trim(),
        description: description.trim(),
        whats_included: incArray,
        video_url: videoUrl?.trim() || null,
        sku: sku.trim() || generateSku(categoryId),
        low_stock_threshold: Number(lowStockThreshold) || 3,
        delivery_type: deliveryType,
        is_featured: isFeatured ? 1 : 0,
        badge: badge.trim(),
        initial_vault_item: initialVaultItem.trim() || undefined
      };

      let res;
      if (mode === 'create') {
        res = await api.createProduct(payload);
      } else {
        res = await api.updateProduct(product.id, payload);
      }

      if (res && res.success) {
        addToast?.(
          mode === 'create'
            ? 'Product listing created successfully!'
            : 'Product updated successfully!',
          'success'
        );
        setIsDirty(false);
        onSaveSuccess?.(res.product || res);
        onClose();
      } else {
        addToast?.(res?.error || 'Failed to save product', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast?.('Error saving product listing', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs">
      {/* Modal Container */}
      <div className="relative bg-[#101013] border border-[#232326] rounded-3xl max-w-4xl w-full h-[92vh] max-h-[850px] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#232326] flex items-center justify-between shrink-0 bg-[#101013]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E3AF35]/15 text-[#E3AF35] border border-[#E3AF35]/30 flex items-center justify-center font-bold">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-[#FAFAFA]">
                  {mode === 'create' ? 'Create Digital Product Listing' : `Edit Product: ${name || product?.name || 'Item'}`}
                </h2>
                {isDirty && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold flex items-center gap-1 border border-amber-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    Unsaved Changes
                  </span>
                )}
              </div>
              <p className="text-xs text-[#9D9DA8]">
                {mode === 'create'
                  ? 'Add a new digital account or key to your marketplace catalog'
                  : `Managing SKU ${sku || product?.sku || product?.id}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAttemptClose}
            className="p-2 rounded-xl text-[#64666A] hover:text-[#FAFAFA] hover:bg-[#17171B] transition cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 border-b border-[#232326] bg-[#09090B]/70 flex items-center gap-2 overflow-x-auto shrink-0 py-2">
          {[
            { id: 'general', label: '1. Basic Info & Pricing', icon: DollarSign },
            { id: 'media', label: '2. Media & Video', icon: Upload, count: images.length },
            { id: 'specs', label: '3. Specs & Highlights', icon: Sliders },
            { id: 'description', label: '4. Description & Delivery', icon: FileText },
            { id: 'advanced', label: '5. Advanced & Metadata', icon: Layers }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#E3AF35] text-[#09090B] font-extrabold shadow-xs'
                    : 'text-[#9D9DA8] hover:text-[#FAFAFA] hover:bg-[#101013]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      active ? 'bg-[#101013]/20 text-white' : 'bg-[#232326] text-[#FAFAFA]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: GENERAL INFO & PRICING */}
          {activeTab === 'general' && (
            <div className="space-y-5 animate-in fade-in duration-100">
              {/* Product Title */}
              <div>
                <label className="block text-xs font-bold text-[#FAFAFA] mb-1.5">
                  Product Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Valorant Immortal 3 Kuronami Vandal Account"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    markDirty();
                  }}
                  className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] font-semibold rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
                  required
                />
                <p className="text-[11px] text-[#64666A] mt-1">
                  Keep titles clear and descriptive with tier, highlights, and server region.
                </p>
              </div>

              {/* Game / Category & Product Type & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#FAFAFA] mb-1.5">
                    Game / Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => {
                      setCategoryId(e.target.value);
                      if (mode === 'create') setSku(generateSku(e.target.value));
                      markDirty();
                    }}
                    className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] font-semibold rounded-xl px-3.5 py-2.5 text-xs outline-none cursor-pointer"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#FAFAFA] mb-1.5">Product Type</label>
                  <select
                    value={productType}
                    onChange={(e) => {
                      setProductType(e.target.value);
                      markDirty();
                    }}
                    className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] font-semibold rounded-xl px-3.5 py-2.5 text-xs outline-none cursor-pointer"
                  >
                    <option value="account">Game Account</option>
                    <option value="code">Digital Code / Key</option>
                    <option value="topup">Direct Currency Top-Up</option>
                    <option value="service">Service / Boost</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#FAFAFA] mb-1.5">Visibility Status</label>
                  <select
                    value={status}
                    onChange={(e) => {
                      setStatus(e.target.value);
                      markDirty();
                    }}
                    className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] font-semibold rounded-xl px-3.5 py-2.5 text-xs outline-none cursor-pointer"
                  >
                    <option value="active">Active (Visible on Storefront)</option>
                    <option value="draft">Draft (Hidden)</option>
                    <option value="disabled">Disabled (Hidden)</option>
                  </select>
                </div>
              </div>

              {/* Pricing & Stock Card */}
              <div className="bg-[#101013] border border-[#232326] rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#FAFAFA]">
                  <DollarSign className="w-4 h-4 text-[#E3AF35]" />
                  <span>Pricing & Available Stock</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#FAFAFA] mb-1.5">
                      Selling Price (₹) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs font-bold text-[#64666A]">₹</span>
                      <input
                        type="number"
                        placeholder="2999"
                        value={price}
                        onChange={(e) => {
                          setPrice(e.target.value);
                          markDirty();
                        }}
                        className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] font-bold rounded-xl pl-7 pr-3 py-2 text-sm outline-none"
                        required
                        min="0"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#FAFAFA] mb-1.5">
                      Original Strike Price (₹) <span className="text-[#64666A] font-normal">(Optional)</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs font-bold text-[#64666A]">₹</span>
                      <input
                        type="number"
                        placeholder="4499"
                        value={originalPrice}
                        onChange={(e) => {
                          setOriginalPrice(e.target.value);
                          markDirty();
                        }}
                        className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] font-semibold rounded-xl pl-7 pr-3 py-2 text-sm outline-none"
                        min="0"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#FAFAFA] mb-1.5">
                      In-Stock Units <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={stock}
                      onChange={(e) => {
                        setStock(Math.max(0, parseInt(e.target.value) || 0));
                        markDirty();
                      }}
                      className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] font-bold rounded-xl px-3 py-2 text-sm outline-none"
                      required
                      min="0"
                    />
                  </div>
                </div>

                {originalPrice && Number(originalPrice) > Number(price) && Number(price) > 0 && (
                  <div className="text-[11px] text-emerald-700 font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      Shows a {Math.round(((Number(originalPrice) - Number(price)) / Number(originalPrice)) * 100)}% SALE discount badge on the storefront.
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCT MEDIA & VIDEO */}
          {activeTab === 'media' && (
            <div className="space-y-6 animate-in fade-in duration-100">
              {/* Image Manager Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#FAFAFA]">Product Gallery Images</h3>
                    <p className="text-xs text-[#64666A]">
                      Select an image to serve as the explicit Cover Image across cards, carousels, and search.
                    </p>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#E3AF35]/15 text-[#E3AF35] border border-[#E3AF35]/30 font-bold">
                    {images.length} images added
                  </span>
                </div>

                {/* Upload & Add URL controls */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Drag & Drop Upload */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        handleFileUpload(e.target.files);
                      }
                    }}
                  />
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                        handleFileUpload(e.dataTransfer.files);
                      }
                    }}
                    onClick={() => !uploading && fileInputRef.current?.click()}
                    className={`rounded-2xl border-2 border-dashed p-4 text-center cursor-pointer transition flex flex-col items-center justify-center gap-1.5 ${
                      isDragging
                        ? 'border-[#E3AF35] bg-[#E3AF35]/15/70'
                        : 'border-[#9D9DA8] hover:border-[#E3AF35] bg-[#101013] hover:bg-[#101013]'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-[#E3AF35]/15 text-[#E3AF35] flex items-center justify-center">
                      {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    </div>
                    <span className="text-xs font-bold text-[#FAFAFA]">
                      {uploading ? 'Uploading media...' : 'Upload Images From Device'}
                    </span>
                    <span className="text-[11px] text-[#64666A]">Drag files here or click to browse (PNG, JPG, WEBP)</span>
                  </div>

                  {/* Direct URL input */}
                  <div className="rounded-2xl border border-[#232326] bg-[#101013] p-4 flex flex-col justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#FAFAFA] block mb-1">Add Image via Direct URL</span>
                      <span className="text-[11px] text-[#64666A]">Paste external HTTPS image or CDN link</span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        placeholder="https://... or /shopify_assets/..."
                        value={newImageUrl}
                        onChange={(e) => setNewImageUrl(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddImageUrl();
                          }
                        }}
                        className="flex-1 bg-[#101013] border border-[#232326] focus:border-[#E3AF35] rounded-xl px-3 py-1.5 text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddImageUrl()}
                        disabled={!newImageUrl.trim()}
                        className="px-3 py-1.5 rounded-xl bg-[#E3AF35]/150 hover:bg-[#E3AF35] disabled:opacity-40 text-[#09090B] font-bold text-xs flex items-center gap-1 cursor-pointer transition shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Visual Grid of Images */}
                {images.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
                    {images.map((imgUrl, idx) => {
                      const isCover = (coverImage && coverImage === imgUrl) || (!coverImage && idx === 0);
                      return (
                        <div
                          key={`${imgUrl}-${idx}`}
                          className={`group relative rounded-2xl overflow-hidden border-2 transition shadow-xs bg-[#101013] ${
                            isCover ? 'border-[#E3AF35] ring-2 ring-[#E3AF35]/20' : 'border-[#232326] hover:border-[#E3AF35]/40'
                          }`}
                        >
                          <div className="aspect-[16/10] bg-neutral-100 overflow-hidden">
                            <img
                              src={imgUrl}
                              alt={`Item media ${idx + 1}`}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.src = '/shopify_assets/hero.png';
                              }}
                            />
                          </div>

                          {/* Cover Badge */}
                          <div className="absolute top-2 left-2 z-10">
                            {isCover ? (
                              <span className="bg-[#E3AF35] text-[#09090B] font-extrabold text-[10px] font-black uppercase px-2 py-0.5 rounded-md shadow-xs flex items-center gap-1">
                                <Star className="w-2.5 h-2.5 fill-white" />
                                <span>Cover Image</span>
                              </span>
                            ) : (
                              <span className="bg-black/60 text-white text-[10px] font-mono font-bold px-1.5 py-0.5 rounded">
                                #{idx + 1}
                              </span>
                            )}
                          </div>

                          {/* Actions on Card Bottom */}
                          <div className="p-2 bg-[#101013] flex items-center justify-between gap-1 border-t border-[#232326]">
                            {!isCover ? (
                              <button
                                type="button"
                                onClick={() => handleSetCover(imgUrl)}
                                className="px-2 py-1 rounded-lg bg-[#101013] hover:bg-[#E3AF35]/15 text-[#9D9DA8] hover:text-[#E3AF35] text-[11px] font-bold transition flex items-center gap-1 cursor-pointer"
                              >
                                <Star className="w-3 h-3 text-amber-500" />
                                <span>Set as Cover</span>
                              </button>
                            ) : (
                              <span className="text-[11px] font-bold text-[#E3AF35] px-1 flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                <span>Primary</span>
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              className="p-1 rounded-lg text-[#64666A] hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                              title="Delete Image"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-8 text-center rounded-2xl border border-dashed border-[#232326] bg-[#101013]">
                    <Upload className="w-6 h-6 text-[#64666A] mx-auto mb-1.5" />
                    <p className="text-xs font-bold text-[#9D9DA8]">No images in gallery yet</p>
                    <p className="text-[11px] text-[#64666A]">Upload from your computer or paste an image URL above</p>
                  </div>
                )}
              </div>

              {/* Showcase Video Section */}
              <div className="pt-4 border-t border-[#232326] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-600 flex items-center justify-center font-bold">
                      <Film className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-[#FAFAFA]">Showcase Video (Optional)</h4>
                      <p className="text-[11px] text-[#64666A]">
                        Embeds playable video showcase directly into product detail page
                      </p>
                    </div>
                  </div>
                  {videoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setVideoUrl('');
                        markDirty();
                      }}
                      className="text-xs text-rose-600 hover:underline font-bold cursor-pointer"
                    >
                      Clear Video
                    </button>
                  )}
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#64666A]">
                    <Video className="w-4 h-4" />
                  </div>
                  <input
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=... or direct MP4 link"
                    value={videoUrl}
                    onChange={(e) => {
                      setVideoUrl(e.target.value);
                      markDirty();
                    }}
                    className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] rounded-xl pl-9 pr-3 py-2 text-xs outline-none"
                  />
                </div>

                {/* Real-time Video Preview Player */}
                {Boolean(videoUrl?.trim()) && (
                  <div className="p-3 rounded-2xl bg-[#101013] border border-[#232326] space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-[#FAFAFA]">
                      <span className="flex items-center gap-1.5 text-emerald-600">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Live Video Preview</span>
                      </span>
                      <a
                        href={videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#E3AF35] hover:underline flex items-center gap-1 text-[11px]"
                      >
                        <span>Open Link</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    {getYouTubeEmbedUrl(videoUrl) ? (
                      <div className="relative aspect-video max-w-md w-full rounded-xl overflow-hidden bg-black shadow-xs mx-auto">
                        <iframe
                          src={getYouTubeEmbedUrl(videoUrl)}
                          title="Showcase Preview"
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : isDirectVideoUrl(videoUrl) ? (
                      <div className="relative aspect-video max-w-md w-full rounded-xl overflow-hidden bg-black mx-auto">
                        <video src={videoUrl} controls className="w-full h-full object-contain" />
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-xl bg-amber-50 text-amber-800 text-[11px] border border-amber-200">
                        Provide a valid YouTube URL (youtube.com/watch?v=... or youtu.be/...) or direct .mp4 link for the live player preview.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: SPECIFICATIONS & HIGHLIGHTS */}
          {activeTab === 'specs' && (
            <div className="space-y-6 animate-in fade-in duration-100">
              {/* Key Highlights Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#FAFAFA]">Key Feature Highlights</h3>
                    <p className="text-xs text-[#64666A]">
                      Bullet points shown prominently on product cards and the PDP header checklist.
                    </p>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#E3AF35]/15 text-[#E3AF35] border border-[#E3AF35]/30 font-bold">
                    {highlights.length} highlights
                  </span>
                </div>

                {/* Add Custom Highlight Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 5x Battle Pass Maxed, Full Email Access, Clean MMR"
                    value={newHighlightText}
                    onChange={(e) => setNewHighlightText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddHighlight();
                      }
                    }}
                    className="flex-1 bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] rounded-xl px-3.5 py-2 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddHighlight()}
                    disabled={!newHighlightText.trim()}
                    className="px-4 py-2 rounded-xl bg-[#E3AF35]/150 hover:bg-[#E3AF35] disabled:opacity-40 text-[#09090B] font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Bullet</span>
                  </button>
                </div>

                {/* Preset Suggestions Quick-Pills */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-bold text-[#64666A] mr-1">Quick Presets:</span>
                  {HIGHLIGHT_PRESETS.map((preset) => {
                    const alreadyAdded = highlights.includes(preset);
                    return (
                      <button
                        key={preset}
                        type="button"
                        disabled={alreadyAdded}
                        onClick={() => handleAddHighlight(preset)}
                        className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer border ${
                          alreadyAdded
                            ? 'bg-neutral-100 text-[#64666A] border-[#232326] opacity-60'
                            : 'bg-[#101013] hover:bg-[#101013] text-[#9D9DA8] hover:text-[#E3AF35] border-[#232326]'
                        }`}
                      >
                        + {preset}
                      </button>
                    );
                  })}
                </div>

                {/* Active Highlights List */}
                {highlights.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    {highlights.map((h, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-[#101013] border border-[#232326] text-xs font-semibold text-[#FAFAFA]"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{h}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveHighlight(idx)}
                          className="p-1 text-[#64666A] hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Account Specifications Table / Dynamic List */}
              <div className="pt-4 border-t border-[#232326] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#FAFAFA]">Account & Item Specifications</h3>
                    <p className="text-xs text-[#64666A]">
                      Key-value attributes displayed in the Technical Details grid (Rank, Region, Skins, Level, etc.).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddSpecRow('')}
                    className="px-3 py-1.5 rounded-xl bg-[#E3AF35]/15 hover:bg-teal-100 text-[#E3AF35] border border-[#E3AF35]/30/50 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Specification</span>
                  </button>
                </div>

                {/* Presets Quick Dropdown */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[#64666A] mr-1">Add Common Spec:</span>
                  {SPEC_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleAddSpecRow(preset)}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-[#101013] border border-[#232326] text-[#9D9DA8] hover:text-[#E3AF35] hover:border-teal-400 font-semibold transition cursor-pointer"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>

                {/* Spec Rows */}
                {specRows.length > 0 ? (
                  <div className="border border-[#232326] rounded-2xl overflow-hidden divide-y divide-[#232326] bg-[#101013]">
                    <div className="bg-[#101013] px-4 py-2 grid grid-cols-12 gap-2 text-[11px] font-bold text-[#64666A] uppercase">
                      <div className="col-span-5">Attribute / Key</div>
                      <div className="col-span-6">Value</div>
                      <div className="col-span-1 text-center">Action</div>
                    </div>

                    {specRows.map((row) => (
                      <div key={row.id} className="p-2 sm:px-4 sm:py-2.5 grid grid-cols-12 gap-2 items-center">
                        <div className="col-span-5">
                          <input
                            type="text"
                            placeholder="e.g. Rank, Region, Skins"
                            value={row.key}
                            onChange={(e) => handleUpdateSpecRow(row.id, 'key', e.target.value)}
                            className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] font-bold text-xs rounded-lg px-2.5 py-1.5 outline-none"
                          />
                        </div>
                        <div className="col-span-6">
                          <input
                            type="text"
                            placeholder="e.g. Immortal 3, AP / Mumbai, 42"
                            value={row.value}
                            onChange={(e) => handleUpdateSpecRow(row.id, 'value', e.target.value)}
                            className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] text-xs rounded-lg px-2.5 py-1.5 outline-none"
                          />
                        </div>
                        <div className="col-span-1 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveSpecRow(row.id)}
                            className="p-1.5 rounded-lg text-[#64666A] hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="Remove Row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-6 text-center rounded-2xl border border-dashed border-[#232326] bg-[#101013]">
                    <p className="text-xs font-bold text-[#9D9DA8]">No specifications configured</p>
                    <p className="text-[11px] text-[#64666A]">Click "Add Specification" above to define account details</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: DESCRIPTION & DELIVERY */}
          {activeTab === 'description' && (
            <div className="space-y-5 animate-in fade-in duration-100">
              {/* Short Description */}
              <div>
                <label className="block text-xs font-bold text-[#FAFAFA] mb-1.5">
                  Short Sub-Heading / Summary <span className="text-[#64666A] font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rare Kuronami + Prime Bundle | Full Email Transfer | Verified Seller"
                  value={shortDesc}
                  onChange={(e) => {
                    setShortDesc(e.target.value);
                    markDirty();
                  }}
                  className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] rounded-xl px-3.5 py-2 text-xs outline-none"
                />
              </div>

              {/* Detailed Description */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-xs font-bold text-[#FAFAFA]">
                      Detailed Description & Account Information
                    </label>
                    <p className="text-[11px] text-[#64666A]">
                      Plain text, bullet items, and line breaks are formatted automatically for storefront customers.
                    </p>
                  </div>
                  <div className="flex items-center bg-[#17171B] p-0.5 rounded-xl border border-[#232326] text-[11px]">
                    <button
                      type="button"
                      onClick={() => setDescPreviewMode('edit')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                        descPreviewMode === 'edit'
                          ? 'bg-[#101013] text-[#E3AF35] shadow-2xs font-bold'
                          : 'text-[#64666A] hover:text-[#FAFAFA]'
                      }`}
                    >
                      Edit Text
                    </button>
                    <button
                      type="button"
                      onClick={() => setDescPreviewMode('preview')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                        descPreviewMode === 'preview'
                          ? 'bg-[#101013] text-[#E3AF35] shadow-2xs font-bold'
                          : 'text-[#64666A] hover:text-[#FAFAFA]'
                      }`}
                    >
                      Storefront Preview
                    </button>
                  </div>
                </div>

                {descPreviewMode === 'edit' ? (
                  <div className="space-y-1.5">
                    <textarea
                      rows={6}
                      placeholder="Enter normal plain text, list of skins, account features, or details...&#10;Line breaks and paragraphs will be displayed cleanly on the product page."
                      value={description}
                      onChange={(e) => {
                        setDescription(e.target.value);
                        markDirty();
                      }}
                      className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] rounded-xl p-3 text-xs outline-none leading-relaxed"
                    />
                    <div className="flex items-center justify-between text-[11px] text-[#64666A]">
                      <span>💡 You can write normal text with line breaks — no coding or Markdown required.</span>
                      <span>{description.length} characters</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#101013] border border-[#232326] min-h-[140px] max-h-[320px] overflow-y-auto space-y-2">
                    <div className="text-[10px] uppercase font-bold text-[#E3AF35] tracking-wider mb-2 border-b border-[#17171B] pb-1">
                      Customer View Preview
                    </div>
                    <ProductDescriptionRenderer content={description} />
                  </div>
                )}
              </div>

              {/* What's Included */}
              <div>
                <label className="block text-xs font-bold text-[#FAFAFA] mb-1.5">
                  Package Contents / What Customer Receives <span className="text-[#64666A] font-normal">(One item per line)</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Full Account Login Credentials (Username + Password)&#10;Original Recovery Email & Creation Date&#10;Lifetime Replacement Guarantee"
                  value={whatsIncluded}
                  onChange={(e) => {
                    setWhatsIncluded(e.target.value);
                    markDirty();
                  }}
                  className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] rounded-xl p-3 text-xs outline-none font-mono"
                />
              </div>
            </div>
          )}

          {/* TAB 5: ADVANCED & METADATA */}
          {activeTab === 'advanced' && (
            <div className="space-y-5 animate-in fade-in duration-100">
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  These settings control backend fulfillment rules, vault automation, and catalog identification.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* SKU */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-[#FAFAFA]">Stock Keeping Unit (SKU)</label>
                    <button
                      type="button"
                      onClick={() => {
                        setSku(generateSku(categoryId));
                        markDirty();
                      }}
                      className="text-[11px] font-bold text-[#E3AF35] hover:underline cursor-pointer"
                    >
                      Regenerate
                    </button>
                  </div>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => {
                      setSku(e.target.value.toUpperCase());
                      markDirty();
                    }}
                    className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] font-mono rounded-xl px-3.5 py-2 text-xs outline-none uppercase"
                  />
                </div>

                {/* Delivery Type */}
                <div>
                  <label className="block text-xs font-bold text-[#FAFAFA] mb-1.5">Fulfillment Delivery Method</label>
                  <select
                    value={deliveryType}
                    onChange={(e) => {
                      setDeliveryType(e.target.value);
                      markDirty();
                    }}
                    className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] font-semibold rounded-xl px-3.5 py-2 text-xs outline-none cursor-pointer"
                  >
                    <option value="account">Account Credentials (Automated Vault)</option>
                    <option value="code">Digital Voucher / Redeem Code</option>
                    <option value="currency">Direct Player ID Top-Up</option>
                  </select>
                </div>

                {/* Low Stock Threshold */}
                <div>
                  <label className="block text-xs font-bold text-[#FAFAFA] mb-1.5">Low Stock Warning Threshold</label>
                  <input
                    type="number"
                    value={lowStockThreshold}
                    onChange={(e) => {
                      setLowStockThreshold(Math.max(1, parseInt(e.target.value) || 1));
                      markDirty();
                    }}
                    className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] font-semibold rounded-xl px-3.5 py-2 text-xs outline-none"
                    min="1"
                  />
                </div>

                {/* Promotional Badge */}
                <div>
                  <label className="block text-xs font-bold text-[#FAFAFA] mb-1.5">Promotional Badge Tag</label>
                  <input
                    type="text"
                    placeholder="e.g. HOT DEAL, VERIFIED, POPULAR"
                    value={badge}
                    onChange={(e) => {
                      setBadge(e.target.value);
                      markDirty();
                    }}
                    className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] text-[#FAFAFA] font-semibold rounded-xl px-3.5 py-2 text-xs outline-none"
                  />
                </div>
              </div>

              {/* Homepage Featured Checkbox */}
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#101013] border border-[#232326]">
                <input
                  type="checkbox"
                  id="featuredToggle"
                  checked={isFeatured}
                  onChange={(e) => {
                    setIsFeatured(e.target.checked);
                    markDirty();
                  }}
                  className="w-4 h-4 rounded-md accent-[#E3AF35] cursor-pointer"
                />
                <label htmlFor="featuredToggle" className="font-bold text-xs text-[#FAFAFA] cursor-pointer flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Highlight on Homepage Featured Carousels & Hero Banners</span>
                </label>
              </div>

              {/* Initial Vault Item Secret Data (Only shown when creating or stock > 0) */}
              {mode === 'create' && (
                <div className="p-4 rounded-2xl bg-[#E3AF35]/10 border border-[#E3AF35]/30 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#E3AF35]">
                    <Key className="w-4 h-4" />
                    <span>Initial Inventory Item Secret Data (Optional)</span>
                  </div>
                  <p className="text-[11px] text-[#9D9DA8]">
                    Store encrypted account credentials or digital code for stock unit #1 directly in the automated vault.
                  </p>
                  <textarea
                    rows={2}
                    placeholder="Username:Password or Redeem Voucher Key"
                    value={initialVaultItem}
                    onChange={(e) => {
                      setInitialVaultItem(e.target.value);
                      markDirty();
                    }}
                    className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] font-mono text-xs rounded-xl p-2.5 outline-none"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Action Footer */}
        <div className="px-6 py-4 border-t border-[#232326] bg-[#101013] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            {isDirty ? (
              <span className="text-xs text-amber-700 font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                <span>Unsaved changes will be lost if closed</span>
              </span>
            ) : (
              <span className="text-xs text-[#64666A] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>All values synced</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleAttemptClose}
              disabled={saving}
              className="px-4 py-2.5 rounded-xl border border-[#232326] hover:bg-[#101013] text-[#9D9DA8] hover:text-[#FAFAFA] font-bold text-xs transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-[#E3AF35]/150 hover:bg-[#E3AF35] text-[#09090B] font-bold text-xs transition shadow-sm hover:shadow cursor-pointer flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>{mode === 'create' ? 'Create Product Listing' : 'Save Changes'}</span>
            </button>
          </div>
        </div>

        {/* Unsaved Changes Safety Modal */}
        {showExitConfirm && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-100">
            <div className="bg-[#101013] rounded-2xl border border-[#232326] p-6 max-w-sm w-full shadow-2xl space-y-4">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-[#FAFAFA]">Discard Unsaved Changes?</h4>
                <p className="text-xs text-[#9D9DA8] mt-1">
                  You have unsaved changes in this listing. Leaving now will discard all edits.
                </p>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowExitConfirm(false)}
                  className="px-3.5 py-2 rounded-xl border border-[#232326] text-xs font-bold text-[#9D9DA8] hover:text-[#FAFAFA] cursor-pointer"
                >
                  Keep Editing
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowExitConfirm(false);
                    setIsDirty(false);
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  Discard Changes
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
