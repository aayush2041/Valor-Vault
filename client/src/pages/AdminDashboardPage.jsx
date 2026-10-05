import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import {
  ShieldAlert,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Receipt,
  Package,
  Layers,
  Settings,
  Headphones,
  Tag,
  DollarSign,
  TrendingUp,
  Search,
  Eye,
  EyeOff,
  Check,
  X,
  ExternalLink,
  Plus,
  Trash2,
  RotateCcw,
  FileText,
  Key,
  MessageSquare,
  Lock,
  Mail,
  ArrowRight,
  LogOut,
  Pencil,
  MoreVertical,
  Copy,
  AlertCircle,
  Filter,
  ArrowUpDown,
  Boxes,
  History,
  Sparkles,
  Archive,
  CheckSquare,
  Square,
  RefreshCw,
  Video,
  Play,
  Image as ImageIcon,
  Film,
  Star,
  Upload,
  Loader2,
  Users,
  UserCheck,
  UserX,
  Ban,
  Percent,
  TrendingDown,
  ShoppingBag,
  CreditCard,
  ChevronRight,
  ShieldX
} from 'lucide-react';
import { getYouTubeEmbedUrl, isDirectVideoUrl, parseProductImages } from '../utils/mediaUtils';

export default function AdminDashboardPage() {
  const { currentUser, loginUser, logoutUser, addToast, settings, loadSettings, checkAdminQueue, navigate, loadProducts } = useStore();

  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('queue'); // 'overview', 'queue', 'orders', 'products', 'inventory', 'customers', 'coupons', 'tickets', 'settings', 'audit'
  const [stats, setStats] = useState(null);
  const [verificationQueue, setVerificationQueue] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [inventoryHistory, setInventoryHistory] = useState([]);
  const [bestSelling, setBestSelling] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [pendingOrdersQueue, setPendingOrdersQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  // Customer Management Filter & State
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerStatusFilter, setCustomerStatusFilter] = useState('all'); // 'all', 'active', 'suspended'
  const [selectedCustomerDetail, setSelectedCustomerDetail] = useState(null);
  const [loadingCustomerDetail, setLoadingCustomerDetail] = useState(false);

  // Inventory History Filter
  const [inventoryHistorySearch, setInventoryHistorySearch] = useState('');
  const [inventoryHistoryTypeFilter, setInventoryHistoryTypeFilter] = useState('all'); // 'all', 'INCREASE', 'DECREASE', 'SET'

  // Coupon Edit State
  const [editingCoupon, setEditingCoupon] = useState(null);

  // Order Details & Cancellation State
  const [selectedOrderForDetails, setSelectedOrderForDetails] = useState(null);
  const [orderCancelModal, setOrderCancelModal] = useState(null); // { order: null, reason: '' }
  const [updatingOrderStatusId, setUpdatingOrderStatusId] = useState(null);

  // Screenshot Zoom Modal
  const [zoomedScreenshot, setZoomedScreenshot] = useState(null);

  // Reject Reason Modal
  const [rejectingOrder, setRejectingOrder] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('UTR could not be verified in the bank statement.');

  // Manual Delivery Modal
  const [deliveringOrder, setDeliveringOrder] = useState(null);
  const [manualDeliveryText, setManualDeliveryText] = useState('');

  // Ticket Reply Modal
  const [replyingTicket, setReplyingTicket] = useState(null);
  const [ticketReplyText, setTicketReplyText] = useState('');

  // Product & Inventory Management State
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');
  const [productStockFilter, setProductStockFilter] = useState('all'); // 'all', 'in_stock', 'low_stock', 'out_of_stock'
  const [productStatusFilter, setProductStatusFilter] = useState('all'); // 'all', 'active', 'draft', 'disabled'
  const [productSort, setProductSort] = useState('newest'); // 'newest', 'oldest', 'price_asc', 'price_desc', 'stock_asc', 'stock_desc', 'name_asc'
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [activeMenuProductId, setActiveMenuProductId] = useState(null);
  const [inventorySummary, setInventorySummary] = useState(null);

  // Add / Edit Product Modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productModalMode, setProductModalMode] = useState('create'); // 'create' | 'edit'
  const initialProductFormState = {
    id: '',
    name: '',
    sku: '',
    category_id: 'cat_val',
    price: '',
    original_price: '',
    discount_price: '',
    stock: 1,
    low_stock_threshold: 3,
    delivery_type: 'account',
    product_type: 'account',
    status: 'active',
    is_featured: false,
    badge: '',
    short_desc: '',
    description: '',
    images: ['https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800'],
    video_url: '',
    specs: '{"Rank": "Immortal 1", "Region": "AP / Mumbai"}',
    whats_included: 'Full Account Credentials\nOriginal First Recovery Email\nLifetime Escrow Warranty',
    initial_vault_item: ''
  };
  const [productForm, setProductForm] = useState(initialProductFormState);
  const [savingProduct, setSavingProduct] = useState(false);
  const [newImageUrlInput, setNewImageUrlInput] = useState('');
  const [imageInputMode, setImageInputMode] = useState('visual'); // 'visual' | 'batch'
  const [batchImagesText, setBatchImagesText] = useState('https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [isDraggingImages, setIsDraggingImages] = useState(false);
  const fileInputRef = useRef(null);

  // Product Delete Modal
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  // Product Details Modal
  const [detailsProduct, setDetailsProduct] = useState(null);

  // Inventory Management Modal
  const [inventoryModalProduct, setInventoryModalProduct] = useState(null);
  const [inventoryData, setInventoryData] = useState(null);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [inventoryActiveTab, setInventoryActiveTab] = useState('overview'); // 'overview' | 'adjust' | 'vault' | 'history'
  const [stockAdjustmentForm, setStockAdjustmentForm] = useState({
    type: 'INCREASE',
    quantity: 1,
    reason: 'Restock shipment received'
  });
  const [adjustingStock, setAdjustingStock] = useState(false);
  const [revealedVaultSecrets, setRevealedVaultSecrets] = useState({});
  const [newVaultItemForm, setNewVaultItemForm] = useState({
    title: '',
    account_details: '',
    notes: ''
  });
  const [addingVaultItem, setAddingVaultItem] = useState(false);

  // Bulk Actions
  const [bulkActionModal, setBulkActionModal] = useState(null); // { type: 'delete' | 'category' | 'stock' }
  const [bulkCategoryTarget, setBulkCategoryTarget] = useState('cat_val');
  const [bulkStockTarget, setBulkStockTarget] = useState(1);
  const [bulkLoading, setBulkLoading] = useState(false);

  // Settings State Form
  const [settingsForm, setSettingsForm] = useState({ ...settings });
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    if (settings && Object.keys(settings).length > 0) {
      setSettingsForm(prev => ({
        ...prev,
        ...settings,
        support_email: settings.support_email || 'iushyt12@gmail.com',
        support_hours: settings.support_hours || '09:00 AM – 11:30 PM IST (7 Days/Week)'
      }));
    }
  }, [settings]);

  // Admin Security / Password Change State Form
  const [adminSecurityForm, setAdminSecurityForm] = useState({
    email: currentUser?.email || '',
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [updatingCredentials, setUpdatingCredentials] = useState(false);

  const handleUpdateAdminSecurity = async (e) => {
    e.preventDefault();
    if (adminSecurityForm.new_password && adminSecurityForm.new_password !== adminSecurityForm.confirm_password) {
      addToast('New passwords do not match', 'error');
      return;
    }
    try {
      setUpdatingCredentials(true);
      const res = await api.updateAdminSecurity(
        adminSecurityForm.email,
        adminSecurityForm.current_password,
        adminSecurityForm.new_password
      );
      if (res.success) {
        addToast('Admin credentials updated successfully!', 'success');
        if (res.user) {
          loginUser(res.user);
        }
        setAdminSecurityForm({
          email: res.user?.email || adminSecurityForm.email,
          current_password: '',
          new_password: '',
          confirm_password: ''
        });
      } else {
        addToast(res.error || 'Failed to update credentials', 'error');
      }
    } catch {
      addToast('Error updating admin credentials', 'error');
    } finally {
      setUpdatingCredentials(false);
    }
  };

  // New Coupon Form
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discount_type: 'percentage',
    discount_value: 10,
    min_order_value: 500,
    max_uses: 100
  });

  // Order filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  const handleAdminAuth = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await api.login(adminEmail, adminPassword);
      if (res.success && res.user) {
        if (res.user.role === 'admin') {
          loginUser(res.user);
          addToast('Authenticated as Administrator', 'success');
        } else {
          setAuthError('Access Denied: This account does not have administrator privileges.');
          addToast('Access Denied: Administrator role required', 'error');
        }
      } else {
        setAuthError(res.error || 'Invalid administrator email or password.');
      }
    } catch {
      setAuthError('Unable to connect to authentication server. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.role === 'admin') {
      loadAllAdminData();
    }
  }, [activeTab, currentUser]);

  const loadAllAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, queueRes, ordersRes, prodsRes, catsRes, coupsRes, ticksRes, logsRes, invSummaryRes, customersRes, invHistRes] =
        await Promise.all([
          api.getAdminStats(),
          api.getVerificationQueue(),
          api.getAllOrders(),
          api.getProducts({ include_all: 'true', status: 'all' }),
          api.getCategories(),
          api.getCoupons(),
          api.getAllTickets(),
          api.getAuditLogs(),
          api.getInventorySummary(),
          api.getCustomers(),
          api.getInventoryHistory()
        ]);

      if (statsRes?.success) {
        setStats(statsRes.stats);
        if (statsRes.bestSelling) setBestSelling(statsRes.bestSelling);
        if (statsRes.lowStockProducts) setLowStockProducts(statsRes.lowStockProducts);
        if (statsRes.pendingOrdersQueue) setPendingOrdersQueue(statsRes.pendingOrdersQueue);
      }
      if (queueRes?.success) setVerificationQueue(queueRes.queue || []);
      if (ordersRes?.success) setOrders(ordersRes.orders || []);
      if (prodsRes?.success) setProducts(prodsRes.products || []);
      if (catsRes?.success) setCategories(catsRes.categories || []);
      if (coupsRes?.success) setCoupons(coupsRes.coupons || []);
      if (ticksRes?.success) setTickets(ticksRes.tickets || []);
      if (logsRes?.success) setAuditLogs(logsRes.logs || []);
      if (invSummaryRes?.success) setInventorySummary(invSummaryRes.summary);
      if (customersRes?.success) setCustomers(customersRes.customers || []);
      if (invHistRes?.success) setInventoryHistory(invHistRes.history || []);
      checkAdminQueue?.();
    } catch (err) {
      console.error(err);
      addToast('Error fetching administrative data', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Payment Verification Confirm
  const handleConfirmPayment = async (orderId) => {
    try {
      const res = await api.verifyPayment(
        orderId,
        'CONFIRM',
        'Verified in official merchant bank ledger.',
        'ValorVault Admin'
      );
      if (res.success) {
        addToast('Payment CONFIRMED! Digital asset bound & dispatched to vault.', 'success');
        loadAllAdminData();
      } else {
        addToast(res.error || 'Failed to verify payment', 'error');
      }
    } catch {
      addToast('Error during payment confirmation', 'error');
    }
  };

  // Payment Verification Reject
  const handleRejectPayment = async (e) => {
    e.preventDefault();
    if (!rejectingOrder) return;
    try {
      const res = await api.verifyPayment(
        rejectingOrder.order_id,
        'REJECT',
        rejectionReason,
        'ValorVault Admin'
      );
      if (res.success) {
        addToast('Payment marked as REJECTED. Customer notified to resubmit.', 'info');
        setRejectingOrder(null);
        loadAllAdminData();
      } else {
        addToast(res.error || 'Failed to reject payment', 'error');
      }
    } catch {
      addToast('Error during payment rejection', 'error');
    }
  };

  // Request Info
  const handleRequestInfo = async (orderId) => {
    try {
      const res = await api.verifyPayment(
        orderId,
        'REQUEST_INFO',
        'Bank inquiry flagged. Verification team reconciling transaction with branch.',
        'ValorVault Admin'
      );
      if (res.success) {
        addToast('Order marked as PAYMENT_UNDER_REVIEW', 'info');
        loadAllAdminData();
      }
    } catch {
      addToast('Error updating status', 'error');
    }
  };

  // Manual Delivery
  const handleDispatchManualDelivery = async (e) => {
    e.preventDefault();
    if (!deliveringOrder || !manualDeliveryText.trim()) return;

    try {
      const payload = {
        credentials: manualDeliveryText.trim(),
        instructions: 'Please test credentials within 24 hours and confirm access.'
      };
      const res = await api.adminDeliverOrder(
        deliveringOrder.id,
        payload,
        'Manual admin fulfillment',
        'ValorVault Admin'
      );
      if (res.success) {
        addToast('Digital credentials dispatched to customer!', 'success');
        setDeliveringOrder(null);
        setManualDeliveryText('');
        loadAllAdminData();
      }
    } catch {
      addToast('Error dispatching delivery', 'error');
    }
  };

  // Support Reply
  const handleReplyTicket = async (e) => {
    e.preventDefault();
    if (!replyingTicket || !ticketReplyText.trim()) return;
    try {
      const res = await api.replyTicket(replyingTicket.id, ticketReplyText.trim(), 'RESOLVED', 'ValorVault Admin');
      if (res.success) {
        addToast('Reply sent and ticket resolved!', 'success');
        setReplyingTicket(null);
        setTicketReplyText('');
        loadAllAdminData();
      }
    } catch {
      addToast('Error sending ticket reply', 'error');
    }
  };

  // Settings Save
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      setSavingSettings(true);
      const res = await api.updateSettings(settingsForm, 'ValorVault Master Admin');
      if (res.success) {
        addToast('Payment and system settings updated!', 'success');
        loadSettings();
      }
    } catch {
      addToast('Error saving settings', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  // --- CUSTOMER MANAGEMENT HANDLERS ---
  const handleToggleCustomerStatus = async (cust) => {
    const newStatus = cust.status === 'suspended' ? 'active' : 'suspended';
    const actionText = newStatus === 'suspended' ? 'suspend' : 'reactivate';
    if (!window.confirm(`Are you sure you want to ${actionText} customer account "${cust.email}"?`)) {
      return;
    }
    try {
      const res = await api.updateCustomerStatus(cust.id, newStatus);
      if (res.success) {
        addToast(`Customer account ${newStatus === 'suspended' ? 'suspended' : 'activated'} successfully`, 'success');
        loadAllAdminData();
        if (selectedCustomerDetail?.customer?.id === cust.id) {
          setSelectedCustomerDetail(prev => prev ? { ...prev, customer: { ...prev.customer, status: newStatus } } : null);
        }
      } else {
        addToast(res.error || 'Failed to update customer status', 'error');
      }
    } catch {
      addToast('Error updating customer status', 'error');
    }
  };

  const handleViewCustomerDetails = async (cust) => {
    try {
      setLoadingCustomerDetail(true);
      const res = await api.getCustomerById(cust.id);
      if (res.success) {
        setSelectedCustomerDetail(res);
      } else {
        addToast(res.error || 'Failed to load customer details', 'error');
      }
    } catch {
      addToast('Error loading customer details', 'error');
    } finally {
      setLoadingCustomerDetail(false);
    }
  };

  // --- COUPON MANAGEMENT HANDLERS ---
  const handleToggleCouponStatus = async (coupon) => {
    try {
      const newActive = !coupon.is_active;
      const res = await api.setCouponStatus(coupon.id, newActive);
      if (res.success) {
        addToast(`Coupon ${coupon.code} is now ${newActive ? 'active' : 'disabled'}`, 'success');
        loadAllAdminData();
      } else {
        addToast(res.error || 'Failed to update coupon status', 'error');
      }
    } catch {
      addToast('Error updating coupon status', 'error');
    }
  };

  const handleUpdateCouponSubmit = async (e) => {
    e.preventDefault();
    if (!editingCoupon) return;
    try {
      const res = await api.updateCoupon(editingCoupon.id, editingCoupon);
      if (res.success) {
        addToast(`Coupon ${editingCoupon.code} updated successfully`, 'success');
        setEditingCoupon(null);
        loadAllAdminData();
      } else {
        addToast(res.error || 'Failed to update coupon', 'error');
      }
    } catch {
      addToast('Error updating coupon', 'error');
    }
  };

  const handleDeleteCoupon = async (couponId, couponCode) => {
    if (!window.confirm(`Delete coupon "${couponCode}"? This action cannot be undone.`)) return;
    try {
      const res = await api.deleteCoupon(couponId);
      if (res.success) {
        addToast(`Coupon ${couponCode} deleted`, 'success');
        loadAllAdminData();
      } else {
        addToast(res.error || 'Failed to delete coupon', 'error');
      }
    } catch {
      addToast('Error deleting coupon', 'error');
    }
  };

  // --- ORDER MANAGEMENT HANDLERS ---
  const handleQuickStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingOrderStatusId(orderId);
      const res = await api.updateOrderStatus(orderId, newStatus, null, `Status transitioned to ${newStatus} by admin`);
      if (res.success) {
        addToast(`Order status updated to ${newStatus}`, 'success');
        loadAllAdminData();
      } else {
        addToast(res.error || 'Failed to update order status', 'error');
      }
    } catch {
      addToast('Error updating order status', 'error');
    } finally {
      setUpdatingOrderStatusId(null);
    }
  };

  const handleConfirmCancelOrder = async (e) => {
    e.preventDefault();
    if (!orderCancelModal) return;
    try {
      const res = await api.cancelOrder(orderCancelModal.order.id, orderCancelModal.reason);
      if (res.success) {
        addToast(`Order ${orderCancelModal.order.order_number} cancelled and inventory restored!`, 'success');
        setOrderCancelModal(null);
        loadAllAdminData();
      } else {
        addToast(res.error || 'Failed to cancel order', 'error');
      }
    } catch {
      addToast('Error cancelling order', 'error');
    }
  };

  // --- PRODUCT & INVENTORY MANAGEMENT HANDLERS ---
  const handleOpenAddProduct = () => {
    setProductModalMode('create');
    const defaultImages = ['https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800'];
    setProductForm({
      ...initialProductFormState,
      category_id: categories[0]?.id || 'cat_val',
      images: defaultImages,
      video_url: ''
    });
    setNewImageUrlInput('');
    setBatchImagesText(defaultImages.join('\n'));
    setImageInputMode('visual');
    setProductModalOpen(true);
  };

  const handleOpenEditProduct = (p) => {
    setActiveMenuProductId(null);
    const parsedImages = parseProductImages(p.images);
    const imagesArr = parsedImages.length > 0 ? parsedImages : ['https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800'];

    let specsStr = '';
    try {
      specsStr = typeof p.specs === 'object' ? JSON.stringify(p.specs, null, 2) : (p.specs || '');
    } catch {
      specsStr = p.specs || '';
    }

    let whatsIncludedStr = '';
    try {
      const parsed = typeof p.whats_included === 'string' ? JSON.parse(p.whats_included) : p.whats_included;
      whatsIncludedStr = Array.isArray(parsed) ? parsed.join('\n') : (p.whats_included || '');
    } catch {
      whatsIncludedStr = p.whats_included || '';
    }

    setProductModalMode('edit');
    setProductForm({
      id: p.id,
      name: p.name || '',
      sku: p.sku || '',
      category_id: p.category_id || categories[0]?.id || 'cat_val',
      price: p.price ?? '',
      original_price: p.original_price ?? '',
      discount_price: p.discount_price ?? '',
      stock: p.stock ?? 0,
      low_stock_threshold: p.low_stock_threshold ?? 3,
      delivery_type: p.delivery_type || 'account',
      product_type: p.product_type || 'account',
      status: p.status || 'active',
      is_featured: !!p.is_featured,
      badge: p.badge || '',
      short_desc: p.short_desc || '',
      description: p.description || '',
      images: imagesArr,
      video_url: p.video_url || '',
      specs: specsStr || '{"Rank": "Immortal 1", "Region": "AP / Mumbai"}',
      whats_included: whatsIncludedStr,
      initial_vault_item: ''
    });
    setNewImageUrlInput('');
    setBatchImagesText(imagesArr.join('\n'));
    setImageInputMode('visual');
    setProductModalOpen(true);
  };

  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return;
    try {
      setUploadingImages(true);
      const res = await api.uploadImages(files);
      if (res && res.success && Array.isArray(res.urls) && res.urls.length > 0) {
        setProductForm(prev => {
          const current = Array.isArray(prev.images) ? prev.images : [];
          const newUrls = res.urls.filter(u => !current.includes(u));
          const updated = [...current, ...newUrls];
          setBatchImagesText(updated.join('\n'));
          return { ...prev, images: updated };
        });
        addToast(`Uploaded ${res.urls.length} image(s) successfully!`, 'success');
      } else {
        addToast(res?.error || 'Failed to upload images', 'error');
      }
    } catch (err) {
      console.error('Image upload failed:', err);
      addToast('An error occurred while uploading images', 'error');
    } finally {
      setUploadingImages(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddImage = (urlToAdd) => {
    const url = (urlToAdd || newImageUrlInput).trim();
    if (!url) return;
    setProductForm(prev => {
      const current = Array.isArray(prev.images) ? prev.images : [];
      if (current.includes(url)) {
        addToast('Image URL is already added', 'warning');
        return prev;
      }
      const updated = [...current, url];
      setBatchImagesText(updated.join('\n'));
      return { ...prev, images: updated };
    });
    setNewImageUrlInput('');
  };

  const handleRemoveImage = (indexToRemove) => {
    setProductForm(prev => {
      const current = Array.isArray(prev.images) ? prev.images : [];
      const updated = current.filter((_, idx) => idx !== indexToRemove);
      setBatchImagesText(updated.join('\n'));
      return { ...prev, images: updated };
    });
  };

  const handleSetCoverImage = (indexToCover) => {
    setProductForm(prev => {
      const current = Array.isArray(prev.images) ? [...prev.images] : [];
      if (indexToCover <= 0 || indexToCover >= current.length) return prev;
      const [cover] = current.splice(indexToCover, 1);
      current.unshift(cover);
      setBatchImagesText(current.join('\n'));
      return { ...prev, images: current };
    });
    addToast('Primary cover image updated', 'success');
  };

  const handleSyncBatchImages = (text) => {
    setBatchImagesText(text);
    const parsed = text.split(/[\n,]/).map(s => s.trim()).filter(Boolean);
    setProductForm(prev => ({
      ...prev,
      images: parsed
    }));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name?.trim()) {
      addToast('Product name is required', 'error');
      return;
    }
    if (productForm.price === '' || Number(productForm.price) < 0) {
      addToast('Valid price is required', 'error');
      return;
    }
    if (Number(productForm.stock) < 0) {
      addToast('Stock quantity cannot be negative', 'error');
      return;
    }

    try {
      setSavingProduct(true);
      let imagesArr = Array.isArray(productForm.images) ? productForm.images.filter(Boolean) : [];
      if (imagesArr.length === 0 && batchImagesText.trim()) {
        imagesArr = batchImagesText.split(/[\n,]/).map(s => s.trim()).filter(Boolean);
      }
      if (imagesArr.length === 0) {
        imagesArr = ['https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800'];
      }

      let parsedSpecs = {};
      try {
        parsedSpecs = JSON.parse(productForm.specs);
      } catch {
        parsedSpecs = { Details: productForm.specs };
      }

      const whatsIncludedArr = productForm.whats_included
        ? productForm.whats_included.split('\n').map(s => s.trim()).filter(Boolean)
        : ['Full Account Credentials', 'First Recovery Receipt', 'Warranty Certificate'];

      const payload = {
        ...productForm,
        price: Number(productForm.price),
        original_price: productForm.original_price ? Number(productForm.original_price) : null,
        discount_price: productForm.discount_price ? Number(productForm.discount_price) : null,
        stock: Number(productForm.stock),
        low_stock_threshold: Number(productForm.low_stock_threshold) || 3,
        is_featured: productForm.is_featured ? 1 : 0,
        images: imagesArr,
        video_url: productForm.video_url?.trim() || null,
        specs: parsedSpecs,
        whats_included: whatsIncludedArr
      };

      if (productModalMode === 'create') {
        const res = await api.createProduct(payload);
        if (res.success) {
          addToast('Product listing created successfully!', 'success');
          setProductModalOpen(false);
          await loadAllAdminData();
          loadProducts?.();
        } else {
          addToast(res.error || 'Failed to create product', 'error');
        }
      } else {
        const res = await api.updateProduct(productForm.id, payload);
        if (res.success) {
          addToast('Product listing updated successfully!', 'success');
          setProductModalOpen(false);
          await loadAllAdminData();
          loadProducts?.();
        } else {
          addToast(res.error || 'Failed to update product', 'error');
        }
      }
    } catch (err) {
      console.error(err);
      addToast('Error saving product listing', 'error');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDuplicateProduct = async (p) => {
    setActiveMenuProductId(null);
    try {
      const res = await api.duplicateProduct(p.id);
      if (res.success) {
        addToast(`Cloned listing as "${res.product?.name || 'Copy'}" (Draft)`, 'success');
        await loadAllAdminData();
        loadProducts?.();
      } else {
        addToast(res.error || 'Failed to duplicate product', 'error');
      }
    } catch {
      addToast('Error duplicating product', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    try {
      setDeletingLoading(true);
      const res = await api.deleteProduct(deletingProduct.id);
      if (res.success) {
        addToast(`Deleted "${deletingProduct.name}" and removed associated vault assets`, 'success');
        setSelectedProductIds(prev => prev.filter(id => id !== deletingProduct.id));
        setDeletingProduct(null);
        await loadAllAdminData();
        loadProducts?.();
      } else {
        addToast(res.error || 'Failed to delete product', 'error');
      }
    } catch {
      addToast('Error deleting product', 'error');
    } finally {
      setDeletingLoading(false);
    }
  };

  const handleToggleStatus = async (p, newStatus) => {
    setActiveMenuProductId(null);
    try {
      const res = await api.updateProduct(p.id, { status: newStatus });
      if (res.success) {
        addToast(`Product status changed to "${newStatus}"`, 'success');
        await loadAllAdminData();
        loadProducts?.();
      } else {
        addToast(res.error || 'Failed to update status', 'error');
      }
    } catch {
      addToast('Error updating status', 'error');
    }
  };

  const handleToggleFeatured = async (p) => {
    setActiveMenuProductId(null);
    try {
      const newFeatured = p.is_featured ? 0 : 1;
      const res = await api.updateProduct(p.id, { is_featured: newFeatured });
      if (res.success) {
        addToast(newFeatured ? 'Marked as Featured product' : 'Removed from Featured', 'success');
        await loadAllAdminData();
        loadProducts?.();
      } else {
        addToast(res.error || 'Failed to update featured flag', 'error');
      }
    } catch {
      addToast('Error updating featured flag', 'error');
    }
  };

  // Dedicated Inventory Management Handlers
  const handleOpenInventory = async (p) => {
    setActiveMenuProductId(null);
    setInventoryModalProduct(p);
    setInventoryActiveTab('overview');
    setStockAdjustmentForm({
      type: 'INCREASE',
      quantity: 1,
      reason: 'Restock shipment received'
    });
    setNewVaultItemForm({
      title: `${p.name} - Asset #${(p.stock || 0) + 1}`,
      account_details: '',
      notes: ''
    });
    setRevealedVaultSecrets({});
    try {
      setInventoryLoading(true);
      const res = await api.getProductInventory(p.id);
      if (res.success) {
        setInventoryData(res);
      } else {
        addToast(res.error || 'Failed to load inventory data', 'error');
      }
    } catch {
      addToast('Error fetching product inventory', 'error');
    } finally {
      setInventoryLoading(false);
    }
  };

  const reloadInventoryData = async (productId) => {
    try {
      const res = await api.getProductInventory(productId);
      if (res.success) {
        setInventoryData(res);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStockAdjustment = async (e) => {
    e.preventDefault();
    if (!inventoryModalProduct) return;
    const qty = Number(stockAdjustmentForm.quantity);
    if (!qty || qty <= 0) {
      addToast('Adjustment quantity must be greater than 0', 'error');
      return;
    }
    const currentStock = inventoryData?.product?.stock ?? inventoryModalProduct.stock ?? 0;
    if (stockAdjustmentForm.type === 'DECREASE' && qty > currentStock) {
      addToast(`Cannot deduct ${qty} units. Current stock is only ${currentStock}.`, 'error');
      return;
    }

    try {
      setAdjustingStock(true);
      const res = await api.adjustProductStock(
        inventoryModalProduct.id,
        stockAdjustmentForm.type,
        qty,
        stockAdjustmentForm.reason
      );
      if (res.success) {
        addToast(`Stock updated! New stock: ${res.new_stock}`, 'success');
        await reloadInventoryData(inventoryModalProduct.id);
        await loadAllAdminData();
        loadProducts?.();
      } else {
        addToast(res.error || 'Failed to adjust stock', 'error');
      }
    } catch {
      addToast('Error applying stock adjustment', 'error');
    } finally {
      setAdjustingStock(false);
    }
  };

  const handleAddVaultItem = async (e) => {
    e.preventDefault();
    if (!inventoryModalProduct) return;
    if (!newVaultItemForm.account_details?.trim()) {
      addToast('Digital credentials / secret text is required', 'error');
      return;
    }

    try {
      setAddingVaultItem(true);
      const res = await api.addVaultItem(inventoryModalProduct.id, newVaultItemForm);
      if (res.success) {
        addToast('Asset credentials stored in encrypted vault & stock synchronized!', 'success');
        setNewVaultItemForm({
          title: '',
          account_details: '',
          notes: ''
        });
        await reloadInventoryData(inventoryModalProduct.id);
        await loadAllAdminData();
        loadProducts?.();
      } else {
        addToast(res.error || 'Failed to add vault item', 'error');
      }
    } catch {
      addToast('Error adding vault asset', 'error');
    } finally {
      setAddingVaultItem(false);
    }
  };

  const handleDeleteVaultItem = async (itemId) => {
    if (!inventoryModalProduct) return;
    if (!window.confirm('Delete this vault credential asset? Stock count will adjust accordingly.')) return;
    try {
      const res = await api.deleteVaultItem(inventoryModalProduct.id, itemId);
      if (res.success) {
        addToast('Vault item removed', 'success');
        await reloadInventoryData(inventoryModalProduct.id);
        await loadAllAdminData();
        loadProducts?.();
      } else {
        addToast(res.error || 'Failed to delete vault item', 'error');
      }
    } catch {
      addToast('Error deleting vault asset', 'error');
    }
  };

  // Bulk Actions
  const handleExecuteBulkAction = async (action, payload = {}) => {
    if (!selectedProductIds.length) {
      addToast('No products selected', 'error');
      return;
    }
    try {
      setBulkLoading(true);
      const res = await api.bulkProducts(action, selectedProductIds, payload);
      if (res.success) {
        addToast(`Bulk action executed on ${res.affected_count} products`, 'success');
        setSelectedProductIds([]);
        setBulkActionModal(null);
        await loadAllAdminData();
        loadProducts?.();
      } else {
        addToast(res.error || 'Bulk action failed', 'error');
      }
    } catch {
      addToast('Error executing bulk action', 'error');
    } finally {
      setBulkLoading(false);
    }
  };

  // Filter & Sort Products
  const filteredProducts = products.filter(p => {
    if (productSearch.trim()) {
      const q = productSearch.toLowerCase();
      const matchName = p.name?.toLowerCase().includes(q);
      const matchSku = p.sku?.toLowerCase().includes(q);
      const matchCat = p.category_name?.toLowerCase().includes(q) || p.category_id?.toLowerCase().includes(q);
      const matchDesc = p.short_desc?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q);
      if (!matchName && !matchSku && !matchCat && !matchDesc) return false;
    }
    if (productCategoryFilter !== 'all' && p.category_id !== productCategoryFilter) {
      return false;
    }
    const stock = Number(p.stock) || 0;
    if (productStockFilter === 'in_stock' && stock <= 5) return false;
    if (productStockFilter === 'low_stock' && (stock <= 0 || stock > 5)) return false;
    if (productStockFilter === 'out_of_stock' && stock > 0) return false;

    if (productStatusFilter !== 'all' && p.status !== productStatusFilter) {
      return false;
    }
    return true;
  }).sort((a, b) => {
    if (productSort === 'newest') return (b.id || '').localeCompare(a.id || '');
    if (productSort === 'oldest') return (a.id || '').localeCompare(b.id || '');
    if (productSort === 'price_asc') return (Number(a.price) || 0) - (Number(b.price) || 0);
    if (productSort === 'price_desc') return (Number(b.price) || 0) - (Number(a.price) || 0);
    if (productSort === 'stock_asc') return (Number(a.stock) || 0) - (Number(b.stock) || 0);
    if (productSort === 'stock_desc') return (Number(b.stock) || 0) - (Number(a.stock) || 0);
    if (productSort === 'name_asc') return (a.name || '').localeCompare(b.name || '');
    return 0;
  });

  const liveInventoryStats = {
    total_products: products.length,
    total_inventory: products.reduce((acc, p) => acc + (Number(p.stock) || 0), 0),
    low_stock_count: products.filter(p => Number(p.stock) > 0 && Number(p.stock) <= 5).length,
    out_of_stock_count: products.filter(p => Number(p.stock) <= 0).length,
    total_inventory_value: products.reduce((acc, p) => acc + ((Number(p.stock) || 0) * (Number(p.price) || 0)), 0)
  };
  const displayInventoryStats = inventorySummary || liveInventoryStats;

  // Create Coupon
  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createCoupon(newCoupon);
      if (res.success) {
        addToast('New coupon created!', 'success');
        setShowCouponModal(false);
        loadAllAdminData();
      }
    } catch {
      addToast('Error creating coupon', 'error');
    }
  };

  // Filtered orders list
  const filteredOrders = orders.filter((o) => {
    const matchSearch =
      !orderSearch ||
      o.order_number?.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customer_name?.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customer_email?.toLowerCase().includes(orderSearch.toLowerCase());
    const matchStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter;
    return matchSearch && matchStatus;
  });

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="bg-[#09090B] min-h-[90vh] flex items-center justify-center px-4 py-16 text-white selection:bg-[#7C4DFF] selection:text-white font-sans">
        <div className="w-full max-w-md bg-[#121216] border border-[#27272A] rounded-3xl p-8 space-y-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#7C4DFF]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Header */}
          <div className="text-center space-y-2 relative z-10">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#7C4DFF]/15 text-[#7C4DFF] border border-[#7C4DFF]/30 mb-2 shadow-lg">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black uppercase tracking-tight text-white font-heading">
              Admin Access Only
            </h1>
            <p className="text-xs text-[#A1A1AA] leading-relaxed max-w-xs mx-auto">
              This area is restricted to ValorVault administrators. Please enter your authorized credentials to proceed.
            </p>
          </div>

          {/* Error Banner */}
          {authError && (
            <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800/80 text-red-200 text-xs flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleAdminAuth} className="space-y-4 text-xs relative z-10">
            <div>
              <label className="block text-[#D4D4D8] mb-1.5 font-bold uppercase tracking-wider text-[11px]">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="Enter admin email"
                  className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#18181B] border border-[#27272A] focus:border-[#7C4DFF] text-white outline-none transition placeholder-[#52525B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#D4D4D8] mb-1.5 font-bold uppercase tracking-wider text-[11px]">
                Master Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#18181B] border border-[#27272A] focus:border-[#7C4DFF] text-white outline-none transition placeholder-[#52525B]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-extrabold text-xs transition shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
            >
              <span>{authLoading ? 'Verifying Credentials...' : 'Authenticate & Unlock Vault'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-2 border-t border-[#27272A] relative z-10">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="text-xs text-[#71717A] hover:text-white transition cursor-pointer font-medium"
            >
              ← Return to Public Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F9FC] min-h-screen py-8 text-[#09090B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Header */}
        <div className="bg-white rounded-3xl border border-[#E4E4E7] p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#7C4DFF] uppercase tracking-wider">
                VALORVAULT MASTER ADMIN CONSOLE
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#09090B] tracking-tight mt-1">
              Command Center
            </h1>
            <p className="text-xs text-[#52525B] mt-0.5">
              Payment Verification, Manual Escrow Fulfillment, Inventory Vault & Compliance Desk
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => loadAllAdminData()}
              className="px-4 py-2.5 rounded-xl bg-[#F8F9FC] hover:bg-gray-100 text-[#09090B] text-xs font-bold border border-[#E4E4E7] transition shadow-2xs cursor-pointer"
            >
              Refresh Data
            </button>
            <button
              onClick={() => navigate('home')}
              className="px-4 py-2.5 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white text-xs font-bold transition shadow-xs cursor-pointer"
            >
              View Storefront
            </button>
            <button
              onClick={() => {
                logoutUser();
                navigate('home');
              }}
              className="px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold border border-red-200 transition cursor-pointer flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="flex bg-white rounded-2xl border border-[#E4E4E7] p-1.5 overflow-x-auto gap-1 text-xs font-bold shadow-2xs">
          {[
            { id: 'queue', label: `Payment Queue (${verificationQueue.length})`, icon: ShieldCheck, alert: verificationQueue.length > 0 },
            { id: 'overview', label: 'Metrics Overview', icon: TrendingUp },
            { id: 'orders', label: `All Orders (${orders.length})`, icon: Receipt },
            { id: 'products', label: `Products (${products.length})`, icon: Package },
            { id: 'inventory', label: 'Inventory & Logs', icon: Boxes, alert: (stats?.inventory?.low_stock_count || 0) > 0 },
            { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
            { id: 'coupons', label: `Coupons (${coupons.length})`, icon: Tag },
            { id: 'tickets', label: `Support Desk (${tickets.filter(t => t.status === 'OPEN').length})`, icon: Headphones },
            { id: 'settings', label: 'Store & Contact Settings', icon: Settings },
            { id: 'audit', label: 'Audit Trail', icon: FileText }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-3.5 rounded-xl transition flex items-center gap-2 shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#F1ECFF] text-[#7C4DFF]'
                    : 'text-[#52525B] hover:text-[#09090B] hover:bg-[#F8F9FC]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.alert && (
                  <span className="w-2 h-2 rounded-full bg-[#FF4655] animate-ping" />
                )}
              </button>
            );
          })}
        </div>

        {/* 1. PAYMENT VERIFICATION QUEUE */}
        {activeTab === 'queue' && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold text-[#09090B]">Manual Bank Verification Protocol:</span> Review the submitted UTR and transaction screenshot below. Confirm the funds reflect in the official Bank Statement or UPI Merchant App before clicking "Confirm Payment". Digital goods are immediately dispatched upon confirmation.
              </div>
            </div>

            {verificationQueue.length === 0 ? (
              <div className="p-16 text-center rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-black text-[#09090B]">Verification Queue is Clear</h3>
                <p className="text-xs text-[#52525B]">All submitted UPI and Bank transfer orders have been verified.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {verificationQueue.map((item) => (
                  <div
                    key={item.payment_id || item.order_id}
                    className="p-6 rounded-3xl bg-white border-2 border-amber-300 space-y-4 shadow-sm"
                  >
                    {/* Card Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#F1F3F9] text-xs">
                      <div className="flex items-center space-x-3">
                        <span className="font-extrabold text-sm text-[#09090B]">
                          {item.order_number}
                        </span>
                        <span className="text-[#52525B]">&bull;</span>
                        <span className="text-[#09090B] font-semibold">{item.customer_name}</span>
                        <span className="text-[#52525B] font-mono text-[11px]">({item.customer_phone})</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 text-[#09090B]">
                          Method: {item.method}
                        </span>
                        <span className="text-[10px] font-black px-2.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                          AWAITING VERIFICATION
                        </span>
                      </div>
                    </div>

                    {/* Body: Order Info + Submitted Screenshot */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
                      {/* Left: Financial Details (7 cols) */}
                      <div className="lg:col-span-7 space-y-3">
                        <div className="p-4 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7] space-y-1">
                          <span className="text-[10px] text-[#52525B] font-bold uppercase">Product Item:</span>
                          <div className="text-sm font-extrabold text-[#09090B]">{item.item_name || 'Digital Gaming Package'}</div>
                          <div className="text-[11px] text-[#7C4DFF] font-semibold capitalize">Delivery: {item.delivery_type}</div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3.5 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7]">
                            <span className="text-[#52525B] block text-[11px] font-medium">Expected Amount</span>
                            <span className="font-black text-xl text-[#7C4DFF]">
                              ₹{item.total_amount?.toLocaleString('en-IN')}
                            </span>
                          </div>

                          <div className="p-3.5 rounded-2xl bg-[#F1ECFF] border border-[#7C4DFF]/30">
                            <span className="text-[#7C4DFF] block text-[11px] font-bold">Submitted UTR / Ref ID</span>
                            <span className="font-mono font-black text-base text-[#09090B] select-all">
                              {item.utr}
                            </span>
                          </div>
                        </div>

                        <div className="text-[11px] text-[#52525B] pt-1">
                          Submitted at: <span className="font-mono font-semibold text-[#09090B]">{item.payment_submitted_at}</span>
                        </div>
                      </div>

                      {/* Right: Payment Screenshot Thumbnail (5 cols) */}
                      <div className="lg:col-span-5 space-y-2">
                        <span className="text-[#52525B] font-bold block text-[11px]">
                          Payment Screenshot / Receipt:
                        </span>
                        <div
                          onClick={() => setZoomedScreenshot(item.screenshot_url)}
                          className="relative rounded-2xl overflow-hidden border border-[#E4E4E7] h-36 bg-gray-100 cursor-pointer group hover:border-[#7C4DFF] transition"
                        >
                          <img
                            src={item.screenshot_url}
                            alt="Screenshot"
                            className="w-full h-full object-cover group-hover:scale-105 transition"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition gap-1.5 text-white font-bold text-xs">
                            <Eye className="w-4 h-4" />
                            <span>Click to Inspect Fullscreen</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions Footer */}
                    <div className="pt-3 border-t border-[#F1F3F9] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-[11px] text-[#52525B]">
                        Has this UTR matched the merchant bank ledger?
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleRequestInfo(item.order_id)}
                          className="px-3.5 py-2 rounded-xl bg-[#F8F9FC] hover:bg-gray-100 border border-[#E4E4E7] text-[#09090B] text-xs font-bold transition cursor-pointer"
                        >
                          Request Info
                        </button>

                        <button
                          onClick={() => setRejectingOrder(item)}
                          className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                          <span>Reject Payment</span>
                        </button>

                        <button
                          onClick={() => handleConfirmPayment(item.order_id)}
                          className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-sm transition active:scale-95 cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>Confirm Payment & Dispatch</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2. OVERVIEW METRICS DASHBOARD */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-6">
            {/* Row 1: Revenue & Financial Performance */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[#52525B] text-xs font-bold uppercase tracking-wider">Total Revenue</span>
                  <DollarSign className="w-4 h-4 text-[#7C4DFF]" />
                </div>
                <div className="text-2xl font-black text-[#09090B]">
                  ₹{(stats.revenue?.total ?? stats.totalRevenue ?? 0).toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-[#52525B]">Lifetime verified sales</div>
              </div>

              <div className="p-5 rounded-3xl bg-white border border-emerald-200 shadow-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-700 text-xs font-bold uppercase tracking-wider">Today's Revenue</span>
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-emerald-600">
                  ₹{(stats.revenue?.today ?? stats.todayRevenue ?? 0).toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-emerald-700/80">Confirmed transactions today</div>
              </div>

              <div className="p-5 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[#52525B] text-xs font-bold uppercase tracking-wider">Last 30 Days</span>
                  <Receipt className="w-4 h-4 text-[#7C4DFF]" />
                </div>
                <div className="text-2xl font-black text-[#09090B]">
                  ₹{(stats.revenue?.month ?? 0).toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-[#52525B]">Rolling monthly gross</div>
              </div>

              <div className="p-5 rounded-3xl bg-white border border-purple-200 shadow-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[#7C4DFF] text-xs font-bold uppercase tracking-wider">Total Orders</span>
                  <Package className="w-4 h-4 text-[#7C4DFF]" />
                </div>
                <div className="text-2xl font-black text-[#7C4DFF]">
                  {stats.orders?.total ?? stats.totalOrders ?? orders.length}
                </div>
                <div className="text-[10px] text-[#52525B]">
                  {stats.orders?.completed ?? 0} completed &bull; {stats.orders?.processing ?? 0} processing
                </div>
              </div>
            </div>

            {/* Row 2: Operational Health Counters (Customers, Inventory, Pending, Refunds/Failed) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[#52525B] text-xs font-bold uppercase tracking-wider">Customers</span>
                  <Users className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-2xl font-black text-[#09090B]">
                  {stats.customers?.total ?? customers.length}
                </div>
                <div className="text-[10px] text-[#52525B]">
                  <span className="text-emerald-600 font-bold">{stats.customers?.active ?? customers.filter(c => c.status !== 'suspended').length} active</span>
                  {stats.customers?.suspended > 0 && (
                    <span className="text-rose-600 font-bold ml-1.5">&bull; {stats.customers.suspended} suspended</span>
                  )}
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[#52525B] text-xs font-bold uppercase tracking-wider">Catalog & Vault</span>
                  <Boxes className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="text-2xl font-black text-[#09090B]">
                  {stats.inventory?.total_stock ?? 0} <span className="text-xs font-normal text-[#52525B]">in stock</span>
                </div>
                <div className="text-[10px] text-[#52525B]">
                  Vault: {stats.inventory?.available_vault ?? 0} avail &bull; {stats.inventory?.sold_vault ?? 0} sold
                </div>
              </div>

              <div className={`p-5 rounded-3xl bg-white border shadow-xs space-y-1 ${
                (stats.inventory?.low_stock_count || 0) > 0 ? 'border-amber-300 bg-amber-50/20' : 'border-[#E4E4E7]'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="text-amber-700 text-xs font-bold uppercase tracking-wider">Low Stock Alert</span>
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-2xl font-black text-amber-600">
                  {stats.inventory?.low_stock_count ?? stats.lowStockCount ?? 0}
                </div>
                <div className="text-[10px] text-amber-800">Products near or below threshold</div>
              </div>

              <div className="p-5 rounded-3xl bg-white border border-rose-200 shadow-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-rose-700 text-xs font-bold uppercase tracking-wider">Failed / Rejected</span>
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                </div>
                <div className="text-2xl font-black text-rose-600">
                  {stats.failed_payments?.count ?? 0}
                </div>
                <div className="text-[10px] text-rose-700">
                  ₹{(stats.failed_payments?.total_amount ?? 0).toLocaleString('en-IN')} rejected or failed
                </div>
              </div>
            </div>

            {/* Row 3: Action Queues (Pending Orders & Failed Payments) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Pending Orders Queue */}
              <div className="p-6 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-black text-[#09090B] flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-500" />
                      Pending Orders Awaiting Processing
                    </h3>
                    <p className="text-xs text-[#52525B]">Orders submitted requiring verification or dispatch</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('queue')}
                    className="text-xs font-bold text-[#7C4DFF] hover:underline"
                  >
                    View Queue &rarr;
                  </button>
                </div>

                {pendingOrdersQueue.length === 0 ? (
                  <div className="p-6 text-center rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7] text-xs text-[#52525B]">
                    No orders currently pending action. All caught up!
                  </div>
                ) : (
                  <div className="space-y-2.5 text-xs">
                    {pendingOrdersQueue.slice(0, 5).map(po => (
                      <div key={po.id} className="p-3.5 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7] flex items-center justify-between">
                        <div>
                          <div className="font-extrabold text-[#09090B]">{po.order_number}</div>
                          <div className="text-[11px] text-[#52525B]">{po.customer_name} &bull; {po.customer_email}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-black text-[#7C4DFF]">₹{po.total_amount?.toLocaleString('en-IN')}</div>
                          <span className="inline-block mt-0.5 text-[9px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                            {po.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Failed Payments / Audits */}
              <div className="p-6 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-black text-[#09090B] flex items-center gap-2">
                      <ShieldX className="w-4 h-4 text-rose-500" />
                      Failed & Rejected Payments
                    </h3>
                    <p className="text-xs text-[#52525B]">Unmatched UTRs or failed gateway attempts</p>
                  </div>
                  <span className="text-xs font-bold text-rose-600">
                    {stats.failed_payments?.count ?? 0} Recorded
                  </span>
                </div>

                {(!stats.failed_payments?.recent || stats.failed_payments.recent.length === 0) ? (
                  <div className="p-6 text-center rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7] text-xs text-[#52525B]">
                    Zero failed payments reported recently.
                  </div>
                ) : (
                  <div className="space-y-2.5 text-xs">
                    {stats.failed_payments.recent.slice(0, 5).map(fp => (
                      <div key={fp.id} className="p-3.5 rounded-2xl bg-rose-50/50 border border-rose-200 flex items-center justify-between">
                        <div>
                          <div className="font-extrabold text-rose-950">{fp.order_number || fp.order_id}</div>
                          <div className="text-[11px] text-rose-700/80">UTR: {fp.utr || 'N/A'} &bull; {fp.customer_name || 'Customer'}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-black text-rose-700">₹{fp.amount?.toLocaleString('en-IN')}</div>
                          <span className="inline-block mt-0.5 text-[9px] font-bold px-2 py-0.5 rounded bg-rose-200 text-rose-800">
                            {fp.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Row 4: Best-Selling Products & Low-Stock Warnings */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Best-Selling Products */}
              <div className="p-6 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-black text-[#09090B] flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      Top Best-Selling Products
                    </h3>
                    <p className="text-xs text-[#52525B]">Products by total sales volume and gross revenue</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('products')}
                    className="text-xs font-bold text-[#7C4DFF] hover:underline"
                  >
                    View All Products &rarr;
                  </button>
                </div>

                {bestSelling.length === 0 ? (
                  <div className="p-6 text-center rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7] text-xs text-[#52525B]">
                    No sales data recorded yet.
                  </div>
                ) : (
                  <div className="space-y-2 text-xs">
                    {bestSelling.map((prod, idx) => (
                      <div key={prod.id} className="p-3 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7] flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-lg bg-[#F1ECFF] text-[#7C4DFF] font-black text-xs flex items-center justify-center shrink-0">
                            #{idx + 1}
                          </span>
                          <div>
                            <div className="font-extrabold text-[#09090B] line-clamp-1">{prod.name}</div>
                            <div className="text-[10px] text-[#52525B]">
                              Stock left: <span className="font-semibold text-[#09090B]">{prod.stock}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-extrabold text-emerald-700">{prod.total_sold} Sold</div>
                          <div className="text-[10px] font-bold text-[#52525B]">₹{prod.total_revenue?.toLocaleString('en-IN')}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Low-Stock Products Warning */}
              <div className="p-6 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-black text-[#09090B] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                      Low-Stock Warning Board
                    </h3>
                    <p className="text-xs text-[#52525B]">Products requiring urgent replenishment</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('inventory')}
                    className="text-xs font-bold text-[#7C4DFF] hover:underline"
                  >
                    Inventory Desk &rarr;
                  </button>
                </div>

                {lowStockProducts.length === 0 ? (
                  <div className="p-6 text-center rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    <CheckCircle2 className="w-5 h-5 mx-auto mb-1 text-emerald-600" />
                    All products are comfortably above low-stock thresholds!
                  </div>
                ) : (
                  <div className="space-y-2 text-xs">
                    {lowStockProducts.slice(0, 6).map((lp) => (
                      <div key={lp.id} className="p-3 rounded-2xl bg-amber-50/60 border border-amber-200 flex items-center justify-between">
                        <div>
                          <div className="font-extrabold text-[#09090B] line-clamp-1">{lp.name}</div>
                          <div className="text-[10px] text-amber-800">
                            Threshold: {lp.low_stock_threshold || 3} units &bull; SKU: {lp.sku || lp.id}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-0.5 rounded-lg text-xs font-black ${
                            lp.stock <= 0 ? 'bg-rose-100 text-rose-700 border border-rose-300' : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}>
                            {lp.stock} left
                          </span>
                          <button
                            onClick={() => handleOpenInventory(lp)}
                            className="px-2.5 py-1 rounded-lg bg-white border border-[#E4E4E7] hover:border-[#7C4DFF] text-[#7C4DFF] font-bold text-[10px] transition cursor-pointer"
                          >
                            Restock
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Row 5: Recent Orders Stream */}
            <div className="p-6 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-[#09090B]">Live Orders Stream</h3>
                  <p className="text-xs text-[#52525B]">Most recent customer purchases across the storefront</p>
                </div>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-bold text-[#7C4DFF] hover:underline"
                >
                  View All Orders ({orders.length}) &rarr;
                </button>
              </div>

              <div className="space-y-2 text-xs">
                {orders.slice(0, 6).map((o) => (
                  <div key={o.id} className="p-3.5 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7] flex justify-between items-center hover:bg-gray-50 transition">
                    <div>
                      <span className="font-extrabold text-[#09090B]">{o.order_number}</span>
                      <span className="text-[#52525B] ml-2">&bull; {o.customer_name} ({o.customer_email})</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-[#09090B]">₹{o.total_amount?.toLocaleString('en-IN')}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-[#E4E4E7] text-[#09090B]">
                        {o.status}
                      </span>
                      <button
                        onClick={() => setSelectedOrderForDetails(o)}
                        className="text-[#7C4DFF] hover:underline font-bold text-[11px]"
                      >
                        Inspect
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. ALL ORDERS MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative w-full sm:w-64">
                  <input
                    type="text"
                    placeholder="Search order #, customer..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="w-full bg-white border border-[#E4E4E7] text-[#09090B] rounded-xl px-3 py-2 pl-8 text-xs focus:border-[#7C4DFF] outline-none"
                  />
                  <Search className="w-3.5 h-3.5 text-[#52525B] absolute left-2.5 top-2.5" />
                </div>

                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="bg-white border border-[#E4E4E7] text-[#09090B] rounded-xl px-3 py-2 text-xs focus:border-[#7C4DFF] outline-none cursor-pointer"
                >
                  <option value="all">All Statuses ({orders.length})</option>
                  <option value="PENDING_PAYMENT">Pending Payment</option>
                  <option value="PAYMENT_SUBMITTED">Payment Submitted</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="PAYMENT_REJECTED">Payment Rejected</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-[#E4E4E7] bg-white shadow-xs">
              <table className="w-full text-left text-xs text-[#09090B]">
                <thead className="bg-[#F8F9FC] text-[#52525B] uppercase font-bold text-[10px] border-b border-[#E4E4E7]">
                  <tr>
                    <th className="p-4">Order #</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Method</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Date</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F3F9]">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-[#52525B] text-xs">
                        No orders match the current criteria.
                      </td>
                    </tr>
                  ) : filteredOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-[#F8F9FC] transition">
                      <td className="p-4 font-bold text-[#09090B]">
                        <div>{o.order_number}</div>
                        <span className="text-[10px] text-[#52525B] font-mono">{o.id}</span>
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-[#09090B]">{o.customer_name}</div>
                        <div className="text-[10px] text-[#52525B]">{o.customer_email}</div>
                        {o.customer_phone && <div className="text-[9px] text-[#52525B] font-mono">{o.customer_phone}</div>}
                      </td>
                      <td className="p-4 font-extrabold text-[#09090B]">₹{o.total_amount?.toLocaleString('en-IN')}</td>
                      <td className="p-4 font-medium uppercase text-[11px]">{o.payment_method}</td>
                      <td className="p-4">
                        <select
                          value={o.status}
                          disabled={updatingOrderStatusId === o.id}
                          onChange={(e) => handleQuickStatusChange(o.id, e.target.value)}
                          className={`text-[10px] font-bold px-2 py-1 rounded-lg border outline-none cursor-pointer transition ${
                            o.status === 'COMPLETED' || o.status === 'DELIVERED'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : o.status === 'CANCELLED' || o.status === 'PAYMENT_REJECTED'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : o.status === 'PROCESSING'
                              ? 'bg-purple-50 text-purple-700 border-purple-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          <option value="PENDING_PAYMENT">PENDING PAYMENT</option>
                          <option value="PAYMENT_SUBMITTED">PAYMENT SUBMITTED</option>
                          <option value="PROCESSING">PROCESSING</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="COMPLETED">COMPLETED</option>
                          <option value="CANCELLED">CANCELLED</option>
                          <option value="PAYMENT_REJECTED">PAYMENT REJECTED</option>
                        </select>
                      </td>
                      <td className="p-4 text-[#52525B] whitespace-nowrap">
                        {o.created_at ? new Date(o.created_at).toLocaleDateString() : 'Recent'}
                      </td>
                      <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => setSelectedOrderForDetails(o)}
                          className="px-2.5 py-1 rounded-lg bg-[#F1ECFF] text-[#7C4DFF] hover:bg-[#7C4DFF] hover:text-white text-[10px] font-bold transition cursor-pointer"
                        >
                          Details
                        </button>
                        {o.status === 'PROCESSING' && (
                          <button
                            onClick={() => setDeliveringOrder(o)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold cursor-pointer hover:bg-emerald-100"
                          >
                            Deliver
                          </button>
                        )}
                        {o.status !== 'CANCELLED' && o.status !== 'REFUNDED' && (
                          <button
                            onClick={() => setOrderCancelModal({ order: o, reason: 'Order cancelled by administrator' })}
                            className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 text-[10px] font-bold transition cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. PRODUCTS & INVENTORY VAULT */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            {/* Header & Primary Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E4E4E7] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-black text-[#09090B]">Products & Vault Stock</h3>
                  <span className="px-2 py-0.5 rounded-full bg-[#F1ECFF] text-[#7C4DFF] font-extrabold text-[10px]">
                    {products.length} Items
                  </span>
                </div>
                <p className="text-xs text-[#52525B] mt-0.5">
                  Manage digital asset catalog listings, stock allocations, and encrypted vault fulfillment
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => loadAllAdminData()}
                  className="p-2.5 rounded-xl border border-[#E4E4E7] hover:bg-[#F8F9FC] text-[#52525B] hover:text-[#09090B] transition cursor-pointer"
                  title="Refresh catalog data"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  onClick={handleOpenAddProduct}
                  className="px-4 py-2.5 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm hover:shadow cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              </div>
            </div>

            {/* 1. TOP INVENTORY DASHBOARD SUMMARY STATS */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              <div className="p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-1">
                <div className="flex items-center justify-between text-[#52525B]">
                  <span className="text-[10px] font-bold uppercase tracking-wider">Total Listings</span>
                  <Package className="w-4 h-4 text-[#7C4DFF]" />
                </div>
                <div className="text-2xl font-black text-[#09090B]">{displayInventoryStats.total_products}</div>
                <p className="text-[10px] text-[#52525B]">Active & draft items</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-1">
                <div className="flex items-center justify-between text-[#52525B]">
                  <span className="text-[10px] font-bold uppercase tracking-wider">Total Inventory</span>
                  <Boxes className="w-4 h-4 text-[#7C4DFF]" />
                </div>
                <div className="text-2xl font-black text-[#09090B]">{displayInventoryStats.total_inventory}</div>
                <p className="text-[10px] text-emerald-600 font-semibold">Available total units</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-1">
                <div className="flex items-center justify-between text-[#52525B]">
                  <span className="text-[10px] font-bold uppercase tracking-wider">Low Stock</span>
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-2xl font-black text-amber-600">{displayInventoryStats.low_stock_count}</div>
                <p className="text-[10px] text-amber-600 font-semibold">Needs restock (1-5)</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-1">
                <div className="flex items-center justify-between text-[#52525B]">
                  <span className="text-[10px] font-bold uppercase tracking-wider">Out of Stock</span>
                  <XCircle className="w-4 h-4 text-rose-500" />
                </div>
                <div className="text-2xl font-black text-rose-600">{displayInventoryStats.out_of_stock_count}</div>
                <p className="text-[10px] text-rose-600 font-semibold">Depleted items (0)</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-1 col-span-2 sm:col-span-1">
                <div className="flex items-center justify-between text-[#52525B]">
                  <span className="text-[10px] font-bold uppercase tracking-wider">Vault Stock Value</span>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-[#09090B]">
                  ₹{Math.round(displayInventoryStats.total_inventory_value || 0).toLocaleString('en-IN')}
                </div>
                <p className="text-[10px] text-[#52525B]">Asset retail value</p>
              </div>
            </div>

            {/* 2. SEARCH / FILTER / SORT TOOLBAR */}
            <div className="bg-white p-3.5 rounded-2xl border border-[#E4E4E7] shadow-xs space-y-3">
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
                {/* Search input */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#98A2B3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by title, SKU, category..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] placeholder-[#98A2B3] rounded-xl text-xs focus:border-[#7C4DFF] outline-none"
                  />
                  {productSearch && (
                    <button
                      onClick={() => setProductSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#09090B]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* Category Filter */}
                  <select
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value)}
                    className="bg-[#F8F9FC] border border-[#E4E4E7] text-[#344054] rounded-xl px-3 py-2 text-xs font-semibold focus:border-[#7C4DFF] outline-none cursor-pointer"
                  >
                    <option value="all">All Categories ({products.length})</option>
                    {categories.map((c) => {
                      const count = products.filter(p => p.category_id === c.id).length;
                      return (
                        <option key={c.id} value={c.id}>
                          {c.name} ({count})
                        </option>
                      );
                    })}
                  </select>

                  {/* Stock Status Filter */}
                  <select
                    value={productStockFilter}
                    onChange={(e) => setProductStockFilter(e.target.value)}
                    className="bg-[#F8F9FC] border border-[#E4E4E7] text-[#344054] rounded-xl px-3 py-2 text-xs font-semibold focus:border-[#7C4DFF] outline-none cursor-pointer"
                  >
                    <option value="all">All Stock Statuses</option>
                    <option value="in_stock">In Stock (&gt;5)</option>
                    <option value="low_stock">Low Stock (1-5)</option>
                    <option value="out_of_stock">Out of Stock (0)</option>
                  </select>

                  {/* Product Status Filter */}
                  <select
                    value={productStatusFilter}
                    onChange={(e) => setProductStatusFilter(e.target.value)}
                    className="bg-[#F8F9FC] border border-[#E4E4E7] text-[#344054] rounded-xl px-3 py-2 text-xs font-semibold focus:border-[#7C4DFF] outline-none cursor-pointer"
                  >
                    <option value="all">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="disabled">Disabled</option>
                  </select>

                  {/* Sort Filter */}
                  <select
                    value={productSort}
                    onChange={(e) => setProductSort(e.target.value)}
                    className="bg-[#F8F9FC] border border-[#E4E4E7] text-[#344054] rounded-xl px-3 py-2 text-xs font-semibold focus:border-[#7C4DFF] outline-none cursor-pointer"
                  >
                    <option value="newest">Sort: Newest First</option>
                    <option value="oldest">Sort: Oldest First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="stock_asc">Stock: Low to High</option>
                    <option value="stock_desc">Stock: High to Low</option>
                    <option value="name_asc">Title: A to Z</option>
                  </select>
                </div>
              </div>

              {/* Bulk Action Bar (When items selected) */}
              {selectedProductIds.length > 0 && (
                <div className="bg-[#09090B] text-white p-3 rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-md animate-in slide-in-from-top-1">
                  <div className="flex items-center gap-2">
                    <span className="bg-[#7C4DFF] text-white text-[11px] font-black px-2 py-0.5 rounded-md">
                      {selectedProductIds.length} Selected
                    </span>
                    <span className="text-xs text-[#98A2B3]">
                      of {products.length} products
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <button
                      onClick={() => handleExecuteBulkAction('enable')}
                      disabled={bulkLoading}
                      className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg font-bold transition cursor-pointer"
                    >
                      Set Active
                    </button>
                    <button
                      onClick={() => handleExecuteBulkAction('draft')}
                      disabled={bulkLoading}
                      className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg font-bold transition cursor-pointer"
                    >
                      Set Draft
                    </button>
                    <button
                      onClick={() => handleExecuteBulkAction('disable')}
                      disabled={bulkLoading}
                      className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg font-bold transition cursor-pointer"
                    >
                      Disable
                    </button>
                    <button
                      onClick={() => setBulkActionModal({ type: 'stock' })}
                      disabled={bulkLoading}
                      className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg font-bold transition cursor-pointer"
                    >
                      Update Stock...
                    </button>
                    <button
                      onClick={() => setBulkActionModal({ type: 'category' })}
                      disabled={bulkLoading}
                      className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg font-bold transition cursor-pointer"
                    >
                      Change Category...
                    </button>
                    <button
                      onClick={() => setBulkActionModal({ type: 'delete' })}
                      disabled={bulkLoading}
                      className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold transition cursor-pointer flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                    <button
                      onClick={() => setSelectedProductIds([])}
                      className="px-2 py-1 text-[#98A2B3] hover:text-white transition font-medium cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}

              {/* Select All Filtered Checkbox row */}
              <div className="flex items-center justify-between text-xs text-[#52525B] pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none font-semibold">
                  <input
                    type="checkbox"
                    checked={filteredProducts.length > 0 && selectedProductIds.length === filteredProducts.length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedProductIds(filteredProducts.map(p => p.id));
                      } else {
                        setSelectedProductIds([]);
                      }
                    }}
                    className="w-4 h-4 rounded-md accent-[#7C4DFF] cursor-pointer"
                  />
                  <span>Select All Filtered ({filteredProducts.length})</span>
                </label>
                <span>Showing {filteredProducts.length} of {products.length} products</span>
              </div>
            </div>

            {/* 3. PRODUCT CARDS GRID */}
            {filteredProducts.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#F1ECFF] text-[#7C4DFF] flex items-center justify-center mx-auto">
                  <Package className="w-6 h-6" />
                </div>
                <h4 className="text-base font-extrabold text-[#09090B]">No products found</h4>
                <p className="text-xs text-[#52525B] max-w-sm mx-auto">
                  No listings match your search or filter criteria. Try adjusting your filters or create a new listing.
                </p>
                <button
                  onClick={handleOpenAddProduct}
                  className="px-4 py-2 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((p) => {
                  let images = [];
                  try {
                    images = typeof p.images === 'string' ? JSON.parse(p.images) : p.images || [];
                  } catch {
                    images = [];
                  }
                  const img = images[0] || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800';
                  const isSelected = selectedProductIds.includes(p.id);

                  return (
                    <div
                      key={p.id}
                      className={`p-5 rounded-3xl bg-white border shadow-xs space-y-3.5 text-xs relative group transition-all duration-150 flex flex-col justify-between ${
                        isSelected ? 'border-[#7C4DFF] ring-2 ring-[#7C4DFF]/20 bg-[#FBFAFF]' : 'border-[#E4E4E7] hover:border-[#7C4DFF]/40'
                      }`}
                    >
                      {/* Checkbox overlay top-left */}
                      <div className="absolute top-7 left-7 z-10">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            e.stopPropagation();
                            setSelectedProductIds(prev =>
                              prev.includes(p.id) ? prev.filter(id => id !== p.id) : [...prev, p.id]
                            );
                          }}
                          className="w-4 h-4 rounded-md accent-[#7C4DFF] cursor-pointer bg-white shadow-xs"
                          title="Select for bulk actions"
                        />
                      </div>

                      {/* Status / Featured badges top-right */}
                      <div className="absolute top-7 right-7 z-10 flex items-center gap-1.5">
                        {p.is_featured ? (
                          <span className="bg-[#09090B]/90 backdrop-blur-xs text-amber-300 px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-xs">
                            <Sparkles className="w-3 h-3 text-amber-400" />
                            <span>Featured</span>
                          </span>
                        ) : null}
                        {p.status === 'draft' && (
                          <span className="bg-neutral-800/90 backdrop-blur-xs text-white px-2 py-0.5 rounded-lg text-[10px] font-bold shadow-xs">
                            Draft
                          </span>
                        )}
                        {p.status === 'disabled' && (
                          <span className="bg-amber-600/90 backdrop-blur-xs text-white px-2 py-0.5 rounded-lg text-[10px] font-bold shadow-xs">
                            Disabled
                          </span>
                        )}
                      </div>

                      {/* Card Content Top */}
                      <div className="space-y-3">
                        <img
                          src={img}
                          alt={p.name}
                          className="w-full h-36 sm:h-40 object-cover rounded-2xl border border-[#E4E4E7]"
                          onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800'; }}
                        />

                        {/* Category & Stock Status Row */}
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-[#F1ECFF] text-[#7C4DFF] uppercase tracking-wide">
                            {p.category_name || categories.find(c => c.id === p.category_id)?.name || 'GAMING'}
                          </span>

                          {p.stock > 5 ? (
                            <span className="text-emerald-600 font-bold flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              Stock: {p.stock}
                            </span>
                          ) : p.stock > 0 ? (
                            <span className="text-amber-600 font-bold flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 text-amber-500" />
                              Stock: {p.stock} (Low)
                            </span>
                          ) : (
                            <span className="text-rose-600 font-bold flex items-center gap-1">
                              <XCircle className="w-3 h-3 text-rose-500" />
                              Stock: 0 (Sold Out)
                            </span>
                          )}
                        </div>

                        {/* Title & SKU */}
                        <div>
                          <h4 className="text-base font-extrabold text-[#09090B] truncate" title={p.name}>
                            {p.name}
                          </h4>
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-[#52525B]">
                            <span className="font-mono bg-[#F8F9FC] px-1.5 py-0.5 rounded border border-[#E4E4E7] text-[#475467]">
                              {p.sku || `#${p.id?.slice(0, 8)}`}
                            </span>
                            {p.short_desc && (
                              <span className="truncate text-[#52525B]">{p.short_desc}</span>
                            )}
                          </div>
                        </div>

                        {/* Price & Delivery Line */}
                        <div className="flex items-center justify-between pt-2 border-t border-[#F1F3F9]">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-black text-[#09090B] text-base">
                              ₹{Number(p.price || 0).toLocaleString('en-IN')}
                            </span>
                            {p.original_price && Number(p.original_price) > Number(p.price) && (
                              <span className="text-[11px] text-[#98A2B3] line-through font-semibold">
                                ₹{Number(p.original_price).toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-[#7C4DFF] font-semibold capitalize">
                            {p.delivery_type || 'Account'} Delivery
                          </span>
                        </div>
                      </div>

                      {/* Card Action Buttons Bottom */}
                      <div className="pt-2.5 border-t border-[#F1F3F9] flex items-center gap-2">
                        <button
                          onClick={() => handleOpenEditProduct(p)}
                          className="flex-1 py-2 px-2.5 rounded-xl bg-[#F8F9FC] hover:bg-[#F1ECFF] text-[#344054] hover:text-[#7C4DFF] font-bold text-xs flex items-center justify-center gap-1.5 transition border border-[#E4E4E7] hover:border-[#7C4DFF]/30 cursor-pointer"
                          title="Edit product details"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          onClick={() => handleOpenInventory(p)}
                          className="flex-1 py-2 px-2.5 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-xs cursor-pointer"
                          title="Manage stock & vault"
                        >
                          <Boxes className="w-3.5 h-3.5" />
                          <span>Manage Stock</span>
                        </button>

                        {/* Dropdown Menu Trigger */}
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuProductId(activeMenuProductId === p.id ? null : p.id);
                            }}
                            className="w-8 h-8 rounded-xl border border-[#E4E4E7] hover:bg-[#F8F9FC] text-[#52525B] hover:text-[#09090B] flex items-center justify-center transition cursor-pointer"
                            title="More actions"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {/* Dropdown Menu Popup */}
                          {activeMenuProductId === p.id && (
                            <>
                              <div
                                className="fixed inset-0 z-20 cursor-default"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveMenuProductId(null);
                                }}
                              />
                              <div className="absolute right-0 bottom-full mb-1 w-48 bg-white border border-[#E4E4E7] rounded-2xl shadow-xl py-1.5 z-30 text-xs animate-in fade-in zoom-in-95 duration-100">
                                <button
                                  onClick={() => {
                                    setActiveMenuProductId(null);
                                    setDetailsProduct(p);
                                  }}
                                  className="w-full px-3.5 py-2 text-left hover:bg-[#F8F9FC] text-[#344054] flex items-center gap-2 cursor-pointer font-medium"
                                >
                                  <Eye className="w-3.5 h-3.5 text-[#52525B]" />
                                  <span>View Details</span>
                                </button>
                                <button
                                  onClick={() => handleDuplicateProduct(p)}
                                  className="w-full px-3.5 py-2 text-left hover:bg-[#F8F9FC] text-[#344054] flex items-center gap-2 cursor-pointer font-medium"
                                >
                                  <Copy className="w-3.5 h-3.5 text-[#52525B]" />
                                  <span>Duplicate Product</span>
                                </button>
                                <button
                                  onClick={() => handleToggleFeatured(p)}
                                  className="w-full px-3.5 py-2 text-left hover:bg-[#F8F9FC] text-[#344054] flex items-center gap-2 cursor-pointer font-medium"
                                >
                                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                                  <span>{p.is_featured ? 'Unmark Featured' : 'Mark as Featured'}</span>
                                </button>
                                <div className="border-t border-[#F1F3F9] my-1" />
                                <div className="px-3.5 py-1 text-[10px] font-bold text-[#98A2B3] uppercase tracking-wider">
                                  Status
                                </div>
                                {['active', 'draft', 'disabled'].map(st => (
                                  <button
                                    key={st}
                                    onClick={() => handleToggleStatus(p, st)}
                                    className={`w-full px-3.5 py-1.5 text-left flex items-center justify-between cursor-pointer capitalize font-medium ${
                                      p.status === st ? 'text-[#7C4DFF] font-bold bg-[#F1ECFF]/50' : 'text-[#344054] hover:bg-[#F8F9FC]'
                                    }`}
                                  >
                                    <span>{st}</span>
                                    {p.status === st && <Check className="w-3.5 h-3.5" />}
                                  </button>
                                ))}
                                <div className="border-t border-[#F1F3F9] my-1" />
                                <button
                                  onClick={() => {
                                    setActiveMenuProductId(null);
                                    setDeletingProduct(p);
                                  }}
                                  className="w-full px-3.5 py-2 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-2 cursor-pointer font-bold"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete Product</span>
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* INVENTORY & LOGS TAB */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            {/* Top Inventory Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-1">
                <span className="text-[#52525B] text-xs font-bold uppercase tracking-wider">Catalog Units</span>
                <div className="text-2xl font-black text-[#09090B]">
                  {products.reduce((acc, p) => acc + (Number(p.stock) || 0), 0)}
                </div>
                <div className="text-[10px] text-[#52525B]">Across {products.length} products</div>
              </div>

              <div className="p-5 rounded-3xl bg-white border border-emerald-200 shadow-xs space-y-1">
                <span className="text-emerald-700 text-xs font-bold uppercase tracking-wider">Available Vault Credentials</span>
                <div className="text-2xl font-black text-emerald-600">
                  {stats?.inventory?.available_vault ?? 0}
                </div>
                <div className="text-[10px] text-emerald-700/80">Ready for instant dispatch</div>
              </div>

              <div className="p-5 rounded-3xl bg-white border border-purple-200 shadow-xs space-y-1">
                <span className="text-[#7C4DFF] text-xs font-bold uppercase tracking-wider">Sold Vault Credentials</span>
                <div className="text-2xl font-black text-[#7C4DFF]">
                  {stats?.inventory?.sold_vault ?? 0}
                </div>
                <div className="text-[10px] text-[#52525B]">Allocated to completed orders</div>
              </div>

              <div className={`p-5 rounded-3xl bg-white border shadow-xs space-y-1 ${
                (stats?.inventory?.low_stock_count || 0) > 0 ? 'border-amber-300 bg-amber-50/20' : 'border-[#E4E4E7]'
              }`}>
                <span className="text-amber-700 text-xs font-bold uppercase tracking-wider">Low Stock Warnings</span>
                <div className="text-2xl font-black text-amber-600">
                  {stats?.inventory?.low_stock_count ?? products.filter(p => Number(p.stock) <= (p.low_stock_threshold || 3)).length}
                </div>
                <div className="text-[10px] text-amber-800">Requires restock attention</div>
              </div>
            </div>

            {/* Low-Stock Attention Desk */}
            <div className="p-6 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-[#09090B] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    Low-Stock & Depleted Inventory Attention Desk
                  </h3>
                  <p className="text-xs text-[#52525B]">Products near or beneath minimum safe thresholds</p>
                </div>
              </div>

              {products.filter(p => Number(p.stock) <= (p.low_stock_threshold || 3)).length === 0 ? (
                <div className="p-6 text-center rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold">
                  All inventory items are comfortably stocked!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {products.filter(p => Number(p.stock) <= (p.low_stock_threshold || 3)).map(p => (
                    <div key={p.id} className="p-4 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7] flex items-center justify-between">
                      <div>
                        <div className="font-extrabold text-[#09090B] line-clamp-1">{p.name}</div>
                        <div className="text-[10px] text-[#52525B]">SKU: {p.sku || p.id} &bull; Min: {p.low_stock_threshold || 3}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-black ${
                          Number(p.stock) <= 0 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {p.stock} Left
                        </span>
                        <button
                          onClick={() => handleOpenInventory(p)}
                          className="px-2.5 py-1 rounded-lg bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white text-[10px] font-bold cursor-pointer"
                        >
                          Restock
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Inventory History Log */}
            <div className="p-6 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F1F3F9] pb-4">
                <div>
                  <h3 className="text-base font-black text-[#09090B] flex items-center gap-2">
                    <History className="w-4 h-4 text-[#7C4DFF]" />
                    Stock Adjustment Audit History
                  </h3>
                  <p className="text-xs text-[#52525B]">Comprehensive ledger of all manual & automated stock alterations</p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search product / admin..."
                      value={inventoryHistorySearch}
                      onChange={(e) => setInventoryHistorySearch(e.target.value)}
                      className="bg-white border border-[#E4E4E7] text-[#09090B] rounded-xl px-3 py-1.5 pl-7 text-xs focus:border-[#7C4DFF] outline-none"
                    />
                    <Search className="w-3 h-3 text-[#52525B] absolute left-2.5 top-2.5" />
                  </div>
                  <select
                    value={inventoryHistoryTypeFilter}
                    onChange={(e) => setInventoryHistoryTypeFilter(e.target.value)}
                    className="bg-white border border-[#E4E4E7] text-[#09090B] rounded-xl px-2.5 py-1.5 text-xs outline-none cursor-pointer"
                  >
                    <option value="all">All Types</option>
                    <option value="INCREASE">INCREASE</option>
                    <option value="DECREASE">DECREASE</option>
                    <option value="SET">SET</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-[#E4E4E7]">
                <table className="w-full text-left text-xs text-[#09090B]">
                  <thead className="bg-[#F8F9FC] text-[#52525B] uppercase font-bold text-[10px] border-b border-[#E4E4E7]">
                    <tr>
                      <th className="p-3.5">Timestamp</th>
                      <th className="p-3.5">Product</th>
                      <th className="p-3.5">Action</th>
                      <th className="p-3.5">Quantity</th>
                      <th className="p-3.5">Stock Level</th>
                      <th className="p-3.5">Reason</th>
                      <th className="p-3.5">Recorded By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F3F9]">
                    {inventoryHistory
                      .filter(item => {
                        if (inventoryHistoryTypeFilter !== 'all' && item.adjustment_type !== inventoryHistoryTypeFilter) return false;
                        if (inventoryHistorySearch.trim()) {
                          const q = inventoryHistorySearch.toLowerCase();
                          const matchProd = (item.product_name || '').toLowerCase().includes(q);
                          const matchSku = (item.sku || '').toLowerCase().includes(q);
                          const matchAdmin = (item.created_by || '').toLowerCase().includes(q);
                          const matchReason = (item.reason || '').toLowerCase().includes(q);
                          if (!matchProd && !matchSku && !matchAdmin && !matchReason) return false;
                        }
                        return true;
                      })
                      .length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-[#52525B] text-xs">
                          No stock adjustments recorded yet.
                        </td>
                      </tr>
                    ) : (
                      inventoryHistory
                        .filter(item => {
                          if (inventoryHistoryTypeFilter !== 'all' && item.adjustment_type !== inventoryHistoryTypeFilter) return false;
                          if (inventoryHistorySearch.trim()) {
                            const q = inventoryHistorySearch.toLowerCase();
                            const matchProd = (item.product_name || '').toLowerCase().includes(q);
                            const matchSku = (item.sku || '').toLowerCase().includes(q);
                            const matchAdmin = (item.created_by || '').toLowerCase().includes(q);
                            const matchReason = (item.reason || '').toLowerCase().includes(q);
                            if (!matchProd && !matchSku && !matchAdmin && !matchReason) return false;
                          }
                          return true;
                        })
                        .map((entry) => (
                          <tr key={entry.id} className="hover:bg-[#F8F9FC] transition">
                            <td className="p-3.5 text-[#52525B] whitespace-nowrap">
                              {entry.created_at ? new Date(entry.created_at).toLocaleString() : 'N/A'}
                            </td>
                            <td className="p-3.5">
                              <div className="font-bold text-[#09090B]">{entry.product_name || entry.product_id}</div>
                              {entry.sku && <div className="text-[10px] text-[#52525B] font-mono">SKU: {entry.sku}</div>}
                            </td>
                            <td className="p-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                                entry.adjustment_type === 'INCREASE'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : entry.adjustment_type === 'DECREASE'
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                  : 'bg-purple-50 text-purple-700 border border-purple-200'
                              }`}>
                                {entry.adjustment_type}
                              </span>
                            </td>
                            <td className="p-3.5 font-bold">
                              {entry.adjustment_type === 'DECREASE' ? `-${entry.quantity}` : `+${entry.quantity}`}
                            </td>
                            <td className="p-3.5 text-[#52525B]">
                              <span className="font-mono">{entry.previous_stock}</span> &rarr; <span className="font-mono font-bold text-[#09090B]">{entry.new_stock}</span>
                            </td>
                            <td className="p-3.5 text-[#52525B] max-w-xs truncate" title={entry.reason}>
                              {entry.reason || 'Manual adjustment'}
                            </td>
                            <td className="p-3.5 text-[#52525B]">
                              {entry.created_by || 'System'}
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CUSTOMER MANAGEMENT TAB */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            {/* Top Customer KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-1">
                <span className="text-[#52525B] text-xs font-bold uppercase tracking-wider">Total Customers</span>
                <div className="text-2xl font-black text-[#09090B]">
                  {customers.length}
                </div>
                <div className="text-[10px] text-[#52525B]">Registered user accounts</div>
              </div>

              <div className="p-5 rounded-3xl bg-white border border-emerald-200 shadow-xs space-y-1">
                <span className="text-emerald-700 text-xs font-bold uppercase tracking-wider">Active Accounts</span>
                <div className="text-2xl font-black text-emerald-600">
                  {customers.filter(c => c.status !== 'suspended').length}
                </div>
                <div className="text-[10px] text-emerald-700/80">In good standing</div>
              </div>

              <div className="p-5 rounded-3xl bg-white border border-rose-200 shadow-xs space-y-1">
                <span className="text-rose-700 text-xs font-bold uppercase tracking-wider">Suspended Accounts</span>
                <div className="text-2xl font-black text-rose-600">
                  {customers.filter(c => c.status === 'suspended').length}
                </div>
                <div className="text-[10px] text-rose-700">Blocked from store access</div>
              </div>

              <div className="p-5 rounded-3xl bg-white border border-blue-200 shadow-xs space-y-1">
                <span className="text-blue-700 text-xs font-bold uppercase tracking-wider">Total Customer Spend</span>
                <div className="text-2xl font-black text-[#7C4DFF]">
                  ₹{customers.reduce((acc, c) => acc + (Number(c.total_spent) || 0), 0).toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-[#52525B]">Cumulative verified orders</div>
              </div>
            </div>

            {/* Customers Filter & Table */}
            <div className="p-6 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-black text-[#09090B] flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#7C4DFF]" />
                    Customer Directory & Account Controls
                  </h3>
                  <p className="text-xs text-[#52525B]">Manage customer profiles, order history, and account suspension</p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search name, email, phone..."
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      className="bg-white border border-[#E4E4E7] text-[#09090B] rounded-xl px-3 py-1.5 pl-7 text-xs focus:border-[#7C4DFF] outline-none"
                    />
                    <Search className="w-3 h-3 text-[#52525B] absolute left-2.5 top-2.5" />
                  </div>
                  <select
                    value={customerStatusFilter}
                    onChange={(e) => setCustomerStatusFilter(e.target.value)}
                    className="bg-white border border-[#E4E4E7] text-[#09090B] rounded-xl px-2.5 py-1.5 text-xs outline-none cursor-pointer"
                  >
                    <option value="all">All Accounts ({customers.length})</option>
                    <option value="active">Active Only</option>
                    <option value="suspended">Suspended Only</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-[#E4E4E7]">
                <table className="w-full text-left text-xs text-[#09090B]">
                  <thead className="bg-[#F8F9FC] text-[#52525B] uppercase font-bold text-[10px] border-b border-[#E4E4E7]">
                    <tr>
                      <th className="p-3.5">Customer</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Orders</th>
                      <th className="p-3.5">Total Spend</th>
                      <th className="p-3.5">Registered</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F3F9]">
                    {customers
                      .filter(c => {
                        if (customerStatusFilter !== 'all' && (c.status || 'active') !== customerStatusFilter) return false;
                        if (customerSearch.trim()) {
                          const q = customerSearch.toLowerCase();
                          const matchName = (c.name || '').toLowerCase().includes(q);
                          const matchEmail = (c.email || '').toLowerCase().includes(q);
                          const matchPhone = (c.phone || '').toLowerCase().includes(q);
                          if (!matchName && !matchEmail && !matchPhone) return false;
                        }
                        return true;
                      })
                      .length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-[#52525B] text-xs">
                          No customers found matching the search criteria.
                        </td>
                      </tr>
                    ) : (
                      customers
                        .filter(c => {
                          if (customerStatusFilter !== 'all' && (c.status || 'active') !== customerStatusFilter) return false;
                          if (customerSearch.trim()) {
                            const q = customerSearch.toLowerCase();
                            const matchName = (c.name || '').toLowerCase().includes(q);
                            const matchEmail = (c.email || '').toLowerCase().includes(q);
                            const matchPhone = (c.phone || '').toLowerCase().includes(q);
                            if (!matchName && !matchEmail && !matchPhone) return false;
                          }
                          return true;
                        })
                        .map((c) => (
                          <tr key={c.id} className="hover:bg-[#F8F9FC] transition">
                            <td className="p-3.5">
                              <div className="font-extrabold text-[#09090B]">{c.name}</div>
                              <div className="text-[10px] text-[#52525B]">{c.email}</div>
                              {c.phone && <div className="text-[9px] text-[#52525B] font-mono">{c.phone}</div>}
                            </td>
                            <td className="p-3.5">
                              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                                c.status === 'suspended'
                                  ? 'bg-rose-100 text-rose-700 border border-rose-300'
                                  : 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                              }`}>
                                {c.status === 'suspended' ? <Ban className="w-2.5 h-2.5" /> : <UserCheck className="w-2.5 h-2.5" />}
                                {c.status === 'suspended' ? 'SUSPENDED' : 'ACTIVE'}
                              </span>
                            </td>
                            <td className="p-3.5 font-bold">
                              {c.order_count || 0} orders
                            </td>
                            <td className="p-3.5 font-extrabold text-[#09090B]">
                              ₹{(Number(c.total_spent) || 0).toLocaleString('en-IN')}
                            </td>
                            <td className="p-3.5 text-[#52525B] whitespace-nowrap">
                              {c.created_at ? new Date(c.created_at).toLocaleDateString() : 'N/A'}
                            </td>
                            <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                              <button
                                onClick={() => handleViewCustomerDetails(c)}
                                className="px-2.5 py-1 rounded-lg bg-[#F1ECFF] text-[#7C4DFF] hover:bg-[#7C4DFF] hover:text-white text-[10px] font-bold transition cursor-pointer"
                              >
                                History
                              </button>
                              <button
                                onClick={() => handleToggleCustomerStatus(c)}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                                  c.status === 'suspended'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100'
                                }`}
                              >
                                {c.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                              </button>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* COUPONS TAB */}
        {activeTab === 'coupons' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
              <div>
                <h3 className="text-lg font-black text-[#09090B]">Discount Coupons</h3>
                <p className="text-xs text-[#52525B]">Manage promotional vouchers, usage limits, and active status</p>
              </div>
              <button
                onClick={() => setShowCouponModal(true)}
                className="px-4 py-2 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold text-xs flex items-center gap-1.5 transition shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Coupon</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {coupons.map((c) => (
                <div key={c.id} className={`p-5 rounded-3xl bg-white border shadow-xs space-y-3 text-xs transition ${
                  c.is_active === 0 ? 'border-gray-200 opacity-75' : 'border-[#E4E4E7]'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-base font-black text-[#7C4DFF] tracking-wider">{c.code}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      c.is_active === 0 ? 'bg-gray-100 text-gray-600' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      {c.is_active === 0 ? 'DISABLED' : 'ACTIVE'}
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7] space-y-1">
                    <div className="text-sm font-extrabold text-[#09090B]">
                      {c.discount_type === 'percentage' ? `${c.discount_value}% OFF` : `₹${c.discount_value} FLAT OFF`}
                    </div>
                    <div className="text-[11px] text-[#52525B]">
                      Min Order Value: <span className="font-bold text-[#09090B]">₹{c.min_order_value || 0}</span>
                    </div>
                    {c.expiry_date && (
                      <div className="text-[10px] text-[#52525B]">
                        Expires: <span className="font-semibold text-[#09090B]">{c.expiry_date}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#52525B] pt-1">
                    <span>Usage: <strong className="text-[#09090B]">{c.uses_count || 0}</strong> / {c.max_uses || '∞'}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleCouponStatus(c)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
                          c.is_active === 0
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        {c.is_active === 0 ? 'Enable' : 'Disable'}
                      </button>
                      <button
                        onClick={() => setEditingCoupon({ ...c })}
                        className="px-2.5 py-1 rounded-lg bg-gray-50 text-[#09090B] border border-[#E4E4E7] hover:bg-gray-100 text-[10px] font-bold transition cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteCoupon(c.id, c.code)}
                        className="p-1 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition cursor-pointer"
                        title="Delete Coupon"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. SUPPORT TICKETS */}
        {activeTab === 'tickets' && (
          <div className="space-y-6">
            <div className="border-b border-[#E4E4E7] pb-3">
              <h3 className="text-lg font-black text-[#09090B]">Customer Support Inquiries</h3>
              <p className="text-xs text-[#52525B]">Review tickets and respond to customer queries</p>
            </div>

            <div className="space-y-3">
              {tickets.map((t) => (
                <div key={t.id} className="p-5 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-3 text-xs">
                  <div className="flex items-center justify-between border-b border-[#F1F3F9] pb-2">
                    <span className="font-extrabold text-[#7C4DFF]">{t.ticket_number} &bull; {t.customer_name}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 text-[#09090B]">
                      {t.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-[#09090B] text-sm">{t.subject}</h4>
                  <p className="text-[#52525B] leading-relaxed">{t.message}</p>
                  {t.admin_reply && (
                    <div className="p-3 rounded-xl bg-[#F1ECFF] text-[#09090B]">
                      <strong className="text-[#7C4DFF]">Admin Reply:</strong> {t.admin_reply}
                    </div>
                  )}
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => { setReplyingTicket(t); setTicketReplyText(t.admin_reply || ''); }}
                      className="px-3.5 py-1.5 rounded-xl bg-[#F1ECFF] hover:bg-[#7C4DFF] text-[#7C4DFF] hover:text-white font-bold text-xs transition cursor-pointer"
                    >
                      Reply to Ticket
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. SETTINGS CONFIGURATION */}
        {activeTab === 'settings' && (
          <div className="max-w-3xl space-y-6">
            <div className="border-b border-[#E4E4E7] pb-3">
              <h3 className="text-lg font-black text-[#09090B]">
                Payment Gateway & Settlement Settings
              </h3>
              <p className="text-xs text-[#52525B]">
                Configure the official UPI VPA and Bank account that displays on customer checkout pages.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
              <div className="p-6 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
                <h4 className="font-extrabold text-[#09090B] text-sm">Official UPI Gateway Details</h4>
                <div>
                  <label className="block text-[#52525B] font-bold mb-1">UPI ID (VPA) *</label>
                  <input
                    type="text"
                    value={settingsForm.upi_id || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, upi_id: e.target.value })}
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 font-mono text-xs focus:border-[#7C4DFF] outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[#52525B] font-bold mb-1">Merchant / Registered Payee Name *</label>
                  <input
                    type="text"
                    value={settingsForm.upi_merchant_name || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, upi_merchant_name: e.target.value })}
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 text-xs focus:border-[#7C4DFF] outline-none"
                    required
                  />
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
                <h4 className="font-extrabold text-[#09090B] text-sm">Bank Account Settlement Details</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={settingsForm.bank_name || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, bank_name: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 text-xs focus:border-[#7C4DFF] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">Account Holder Name</label>
                    <input
                      type="text"
                      value={settingsForm.bank_account_holder || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, bank_account_holder: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 text-xs focus:border-[#7C4DFF] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">Account Number</label>
                    <input
                      type="text"
                      value={settingsForm.bank_account_number || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, bank_account_number: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 font-mono text-xs focus:border-[#7C4DFF] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">IFSC Code</label>
                    <input
                      type="text"
                      value={settingsForm.bank_ifsc || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, bank_ifsc: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 font-mono text-xs focus:border-[#7C4DFF] outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Customer Support & Contact Info */}
              <div className="p-6 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
                <div className="border-b border-[#E4E4E7] pb-2">
                  <h4 className="font-extrabold text-[#09090B] text-sm">Customer Support & Public Contact Info</h4>
                  <p className="text-[11px] text-[#52525B]">
                    Configure the official contact details shown across the website, contact page, and delivery notifications.
                  </p>
                </div>
                
                <div>
                  <label className="block text-[#52525B] font-bold mb-1">Official Support Email *</label>
                  <input
                    type="email"
                    value={settingsForm.support_email || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, support_email: e.target.value })}
                    placeholder="iushyt12@gmail.com"
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 text-xs focus:border-[#7C4DFF] outline-none"
                    required
                  />
                  <p className="text-[11px] text-[#52525B] mt-1">Customers will see this email on the Contact desk, footer, and support ticket confirmations.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">Support Operating Hours</label>
                    <input
                      type="text"
                      value={settingsForm.support_hours || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, support_hours: e.target.value })}
                      placeholder="09:00 AM – 11:30 PM IST (7 Days/Week)"
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 text-xs focus:border-[#7C4DFF] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">Helpline Phone (Optional)</label>
                    <input
                      type="text"
                      value={settingsForm.support_phone || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, support_phone: e.target.value })}
                      placeholder="Leave blank to hide phone"
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 text-xs focus:border-[#7C4DFF] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#52525B] font-bold mb-1">Payment Verification Notice</label>
                  <input
                    type="text"
                    value={settingsForm.verification_notice || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, verification_notice: e.target.value })}
                    placeholder="Payments verified within 5-15 mins during 09:00 AM - 11:30 PM IST."
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 text-xs focus:border-[#7C4DFF] outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="px-6 py-3 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-extrabold text-xs transition shadow-md cursor-pointer disabled:opacity-50"
              >
                {savingSettings ? 'Saving Settings...' : 'Save All Store & Contact Settings'}
              </button>
            </form>

            {/* Admin Security & Password Change */}
            <div className="pt-6 border-t border-[#E4E4E7]">
              <div className="border-b border-[#E4E4E7] pb-3 mb-4">
                <h3 className="text-lg font-black text-[#09090B] flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#7C4DFF]" />
                  <span>Admin Credentials & Security</span>
                </h3>
                <p className="text-xs text-[#52525B]">
                  Update your administrator email address and master password.
                </p>
              </div>

              <form onSubmit={handleUpdateAdminSecurity} className="p-6 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
                <div>
                  <label className="block text-[#52525B] font-bold mb-1">Admin Email Address *</label>
                  <input
                    type="email"
                    required
                    value={adminSecurityForm.email}
                    onChange={(e) => setAdminSecurityForm({ ...adminSecurityForm, email: e.target.value })}
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 text-xs focus:border-[#7C4DFF] outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">Current Password (Required)</label>
                    <input
                      type="password"
                      required
                      value={adminSecurityForm.current_password}
                      onChange={(e) => setAdminSecurityForm({ ...adminSecurityForm, current_password: e.target.value })}
                      placeholder="Enter current password"
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 text-xs focus:border-[#7C4DFF] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">New Master Password</label>
                    <input
                      type="password"
                      value={adminSecurityForm.new_password}
                      onChange={(e) => setAdminSecurityForm({ ...adminSecurityForm, new_password: e.target.value })}
                      placeholder="Leave blank to keep current password"
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 text-xs focus:border-[#7C4DFF] outline-none"
                    />
                  </div>
                </div>

                {adminSecurityForm.new_password && (
                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">Confirm New Master Password</label>
                    <input
                      type="password"
                      required
                      value={adminSecurityForm.confirm_password}
                      onChange={(e) => setAdminSecurityForm({ ...adminSecurityForm, confirm_password: e.target.value })}
                      placeholder="Re-enter new password"
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 text-xs focus:border-[#7C4DFF] outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={updatingCredentials}
                  className="px-6 py-3 rounded-xl bg-[#09090B] hover:bg-black text-white font-extrabold text-xs transition shadow-md cursor-pointer disabled:opacity-50"
                >
                  {updatingCredentials ? 'Updating Credentials...' : 'Save New Admin Credentials'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* 8. AUDIT TRAIL LOGS */}
        {activeTab === 'audit' && (
          <div className="space-y-6">
            <div className="border-b border-[#E4E4E7] pb-3">
              <h3 className="text-lg font-black text-[#09090B]">Security Audit Logs</h3>
              <p className="text-xs text-[#52525B]">Complete immutable ledger of all administrative and payment actions</p>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-[#E4E4E7] bg-white shadow-xs">
              <table className="w-full text-left text-xs text-[#09090B]">
                <thead className="bg-[#F8F9FC] text-[#52525B] uppercase font-bold text-[10px] border-b border-[#E4E4E7]">
                  <tr>
                    <th className="p-4">Timestamp</th>
                    <th className="p-4">Actor</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Action</th>
                    <th className="p-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F3F9]">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#F8F9FC] transition text-[11px]">
                      <td className="p-4 text-[#52525B] whitespace-nowrap">{log.created_at}</td>
                      <td className="p-4 text-[#09090B] font-bold">{log.actor_name} ({log.actor_role})</td>
                      <td className="p-4 text-[#7C4DFF]">{log.entity_type}</td>
                      <td className="p-4 font-black">{log.action}</td>
                      <td className="p-4 text-[#52525B] max-w-md truncate">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ZOOMED SCREENSHOT MODAL */}
        {zoomedScreenshot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setZoomedScreenshot(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />
            <div className="relative max-w-4xl max-h-[90vh] z-10 space-y-3 bg-white p-4 rounded-3xl shadow-2xl border border-[#E4E4E7]">
              <div className="flex justify-between items-center text-[#09090B] pb-2 border-b border-[#E4E4E7]">
                <span className="font-extrabold text-xs uppercase">UTR & Receipt Fullscreen Inspector</span>
                <button
                  onClick={() => setZoomedScreenshot(null)}
                  className="p-1 rounded-lg hover:bg-gray-100 text-gray-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <img
                src={zoomedScreenshot}
                alt="Zoomed proof"
                className="max-h-[75vh] w-auto mx-auto object-contain rounded-xl"
              />
            </div>
          </div>
        )}

        {/* REJECT PAYMENT MODAL */}
        {rejectingOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setRejectingOrder(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            />
            <div className="relative bg-white border border-[#E4E4E7] rounded-3xl max-w-md w-full p-6 shadow-2xl z-10 space-y-4">
              <h3 className="text-lg font-black text-[#09090B]">Reject Payment Verification</h3>
              <p className="text-xs text-[#52525B]">
                Provide an explanation to the customer so they can submit the corrected UTR or receipt.
              </p>
              <form onSubmit={handleRejectPayment} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#52525B] font-bold mb-1">Predefined Reason</label>
                  <select
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none"
                  >
                    <option value="UTR not found in merchant bank account statement.">UTR not found in bank statement.</option>
                    <option value="Amount paid does not match order total amount.">Amount paid mismatch.</option>
                    <option value="Screenshot is blurred or illegible. Please re-upload clear proof.">Screenshot illegible / cropped.</option>
                    <option value="Duplicate UTR number already claimed by another order.">Duplicate UTR reference.</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#52525B] font-bold mb-1">Specific Admin Note</label>
                  <textarea
                    rows={3}
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none resize-none"
                    required
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRejectingOrder(null)}
                    className="px-4 py-2 rounded-xl border border-[#E4E4E7] text-[#52525B] font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold"
                  >
                    Confirm Rejection
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TICKET REPLY MODAL */}
        {replyingTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setReplyingTicket(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            />
            <div className="relative bg-white border border-[#E4E4E7] rounded-3xl max-w-md w-full p-6 shadow-2xl z-10 space-y-4">
              <h3 className="text-lg font-black text-[#09090B]">Reply to Customer Ticket</h3>
              <p className="text-xs text-[#52525B]">
                Customer: {replyingTicket.customer_name} &bull; {replyingTicket.subject}
              </p>
              <form onSubmit={handleReplyTicket} className="space-y-3 text-xs">
                <textarea
                  rows={4}
                  value={ticketReplyText}
                  onChange={(e) => setTicketReplyText(e.target.value)}
                  placeholder="Write your official response..."
                  className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 text-xs focus:border-[#7C4DFF] outline-none resize-none"
                  required
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReplyingTicket(null)}
                    className="px-4 py-2 rounded-xl border border-[#E4E4E7] text-[#52525B] font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold"
                  >
                    Send Reply & Resolve
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MANUAL DELIVERY MODAL */}
        {deliveringOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setDeliveringOrder(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            />
            <div className="relative bg-white border border-[#E4E4E7] rounded-3xl max-w-md w-full p-6 shadow-2xl z-10 space-y-4">
              <h3 className="text-lg font-black text-[#09090B]">Dispatch Manual Delivery</h3>
              <p className="text-xs text-[#52525B]">
                Order: {deliveringOrder.order_number} &bull; {deliveringOrder.primary_item}
              </p>
              <form onSubmit={handleDispatchManualDelivery} className="space-y-3 text-xs">
                <textarea
                  rows={4}
                  value={manualDeliveryText}
                  onChange={(e) => setManualDeliveryText(e.target.value)}
                  placeholder="Enter username, password, or activation codes..."
                  className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-3 text-xs focus:border-[#7C4DFF] outline-none font-mono resize-none"
                  required
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliveringOrder(null)}
                    className="px-4 py-2 rounded-xl border border-[#E4E4E7] text-[#52525B] font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                  >
                    Dispatch to Vault
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 1. PRODUCT ADD / EDIT MODAL */}
        {productModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
            <div
              onClick={() => !savingProduct && setProductModalOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            />
            <div className="relative bg-white border border-[#E4E4E7] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl z-10 space-y-5 max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
                <div>
                  <h3 className="text-lg font-black text-[#09090B]">
                    {productModalMode === 'create' ? 'Create New Product Listing' : `Edit Product: ${productForm.name}`}
                  </h3>
                  <p className="text-xs text-[#52525B]">
                    {productModalMode === 'create'
                      ? 'Configure catalog specifications and digital inventory fulfillment'
                      : `Update listing information for SKU ${productForm.sku || productForm.id}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="p-1.5 rounded-xl hover:bg-[#F8F9FC] text-[#52525B] hover:text-[#09090B] transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
                {/* Title & SKU */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[#344054] font-bold mb-1">Product Title *</label>
                    <input
                      type="text"
                      placeholder="e.g. Valorant Immortal 3 Kuronami Account"
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[#344054] font-bold mb-1">SKU (Auto or Custom)</label>
                    <input
                      type="text"
                      placeholder="VAL-XXXX"
                      value={productForm.sku}
                      onChange={(e) => setProductForm({ ...productForm, sku: e.target.value.toUpperCase() })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] font-mono rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none uppercase"
                    />
                  </div>
                </div>

                {/* Category, Delivery, Type, Status */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[#344054] font-bold mb-1">Category *</label>
                    <select
                      value={productForm.category_id}
                      onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none cursor-pointer"
                      required
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#344054] font-bold mb-1">Delivery Type *</label>
                    <select
                      value={productForm.delivery_type}
                      onChange={(e) => setProductForm({ ...productForm, delivery_type: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none cursor-pointer"
                      required
                    >
                      <option value="account">Account Credentials</option>
                      <option value="code">Digital Code / Voucher</option>
                      <option value="currency">Currency / Topup</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#344054] font-bold mb-1">Product Type</label>
                    <select
                      value={productForm.product_type}
                      onChange={(e) => setProductForm({ ...productForm, product_type: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none cursor-pointer"
                    >
                      <option value="account">Account</option>
                      <option value="code">Code / Key</option>
                      <option value="topup">Direct Topup</option>
                      <option value="service">Service</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#344054] font-bold mb-1">Status *</label>
                    <select
                      value={productForm.status}
                      onChange={(e) => setProductForm({ ...productForm, status: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none cursor-pointer font-bold"
                    >
                      <option value="active">Active (Visible)</option>
                      <option value="draft">Draft (Hidden)</option>
                      <option value="disabled">Disabled (Hidden)</option>
                    </select>
                  </div>
                </div>

                {/* Price, Original, Stock, Threshold */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8F9FC] p-3 rounded-2xl border border-[#E4E4E7]">
                  <div>
                    <label className="block text-[#344054] font-bold mb-1">Selling Price (₹) *</label>
                    <input
                      type="number"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      className="w-full bg-white border border-[#E4E4E7] text-[#09090B] font-bold rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none"
                      required
                      min="0"
                    />
                  </div>

                  <div>
                    <label className="block text-[#344054] font-bold mb-1">Original MRP (₹)</label>
                    <input
                      type="number"
                      placeholder="Optional"
                      value={productForm.original_price}
                      onChange={(e) => setProductForm({ ...productForm, original_price: e.target.value })}
                      className="w-full bg-white border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none"
                      min="0"
                    />
                  </div>

                  <div>
                    <label className="block text-[#344054] font-bold mb-1">Stock Units *</label>
                    <input
                      type="number"
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                      className="w-full bg-white border border-[#E4E4E7] text-[#09090B] font-bold rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none"
                      required
                      min="0"
                    />
                  </div>

                  <div>
                    <label className="block text-[#344054] font-bold mb-1">Low Stock Alert</label>
                    <input
                      type="number"
                      value={productForm.low_stock_threshold}
                      onChange={(e) => setProductForm({ ...productForm, low_stock_threshold: Number(e.target.value) })}
                      className="w-full bg-white border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none"
                      min="1"
                    />
                  </div>
                </div>

                {/* Highlights & Promo Badges */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#344054] font-bold mb-1">Short Highlights / Subtitle</label>
                    <input
                      type="text"
                      placeholder="e.g. Immortal 1 | 45 Skins | Mumbai Server"
                      value={productForm.short_desc}
                      onChange={(e) => setProductForm({ ...productForm, short_desc: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[#344054] font-bold mb-1">Promotional Badge Tag</label>
                    <input
                      type="text"
                      placeholder="e.g. Hot Deal, Best Seller, Verified"
                      value={productForm.badge}
                      onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none"
                    />
                  </div>
                </div>

                {/* Featured toggle */}
                <div className="flex items-center gap-2 p-3 rounded-xl bg-[#F8F9FC] border border-[#E4E4E7]">
                  <input
                    type="checkbox"
                    id="featuredCheckbox"
                    checked={productForm.is_featured}
                    onChange={(e) => setProductForm({ ...productForm, is_featured: e.target.checked })}
                    className="w-4 h-4 rounded-md accent-[#7C4DFF] cursor-pointer"
                  />
                  <label htmlFor="featuredCheckbox" className="font-bold text-[#09090B] cursor-pointer flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Feature this listing on homepage banner & top carousels</span>
                  </label>
                </div>

                {/* Product Media Manager: Multiple Images & Showcase Video */}
                <div className="space-y-4 p-4 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7]">
                  {/* Multiple Images Header & Mode Toggle */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E4E4E7] pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#7C4DFF]/10 text-[#7C4DFF] flex items-center justify-center font-bold">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-extrabold text-[#09090B] flex items-center gap-2">
                          <span>Product Images Gallery</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#7C4DFF]/10 text-[#7C4DFF] font-bold">
                            {(Array.isArray(productForm.images) ? productForm.images : []).length} images
                          </span>
                        </div>
                        <p className="text-[11px] text-[#52525B]">The first image acts as the primary card cover across the store.</p>
                      </div>
                    </div>
                    <div className="flex items-center bg-white p-0.5 rounded-xl border border-[#E4E4E7] self-start sm:self-auto text-[11px]">
                      <button
                        type="button"
                        onClick={() => setImageInputMode('visual')}
                        className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                          imageInputMode === 'visual'
                            ? 'bg-[#7C4DFF] text-white shadow-xs'
                            : 'text-[#52525B] hover:text-[#09090B]'
                        }`}
                      >
                        Visual Grid
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageInputMode('batch')}
                        className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                          imageInputMode === 'batch'
                            ? 'bg-[#7C4DFF] text-white shadow-xs'
                            : 'text-[#52525B] hover:text-[#09090B]'
                        }`}
                      >
                        Batch Edit
                      </button>
                    </div>
                  </div>

                  {imageInputMode === 'visual' ? (
                    <div className="space-y-3">
                      {/* Hidden File Input for Device Upload */}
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

                      {/* Drag & Drop Upload Zone */}
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingImages(true);
                        }}
                        onDragLeave={() => setIsDraggingImages(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDraggingImages(false);
                          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                            handleFileUpload(e.dataTransfer.files);
                          }
                        }}
                        onClick={() => !uploadingImages && fileInputRef.current?.click()}
                        className={`group relative rounded-xl border-2 border-dashed p-4 text-center cursor-pointer transition-all ${
                          isDraggingImages
                            ? 'border-[#7C4DFF] bg-[#7C4DFF]/10 scale-[0.99]'
                            : 'border-[#CBD5E1] hover:border-[#7C4DFF] bg-white hover:bg-[#F8F9FC]'
                        } ${uploadingImages ? 'opacity-70 pointer-events-none' : ''}`}
                      >
                        <div className="flex flex-col items-center justify-center gap-1.5">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
                            uploadingImages
                              ? 'bg-[#7C4DFF]/20 text-[#7C4DFF]'
                              : 'bg-[#7C4DFF]/10 text-[#7C4DFF] group-hover:bg-[#7C4DFF] group-hover:text-white'
                          }`}>
                            {uploadingImages ? (
                              <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                              <Upload className="w-5 h-5" />
                            )}
                          </div>
                          <div className="text-xs">
                            <span className="font-bold text-[#7C4DFF]">
                              {uploadingImages ? 'Uploading images...' : 'Click to upload from device'}
                            </span>
                            <span className="text-[#52525B]"> or drag and drop here</span>
                          </div>
                          <p className="text-[11px] text-[#98A2B3]">
                            PNG, JPG, WEBP, GIF (Single or multiple files, up to 15MB each)
                          </p>
                        </div>
                      </div>

                      {/* Divider */}
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-px bg-[#E4E4E7]"></div>
                        <span className="text-[10px] uppercase font-bold text-[#98A2B3]">OR PASTE IMAGE URL</span>
                        <div className="flex-1 h-px bg-[#E4E4E7]"></div>
                      </div>

                      {/* Add Image URL bar */}
                      <div className="flex gap-2">
                        <input
                          type="url"
                          placeholder="Paste image URL (e.g. https://... or /shopify_assets/...)"
                          value={newImageUrlInput}
                          onChange={(e) => setNewImageUrlInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddImage();
                            }
                          }}
                          className="flex-1 bg-white border border-[#E4E4E7] text-[#09090B] rounded-xl px-3 py-2 text-xs focus:border-[#7C4DFF] outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddImage()}
                          disabled={!newImageUrlInput.trim()}
                          className="px-3.5 py-2 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 shadow-xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add URL</span>
                        </button>
                      </div>

                      {/* Image Thumbnails Grid */}
                      {Array.isArray(productForm.images) && productForm.images.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-56 overflow-y-auto p-1">
                          {productForm.images.map((imgUrl, index) => {
                            const isCover = index === 0;
                            return (
                              <div
                                key={index}
                                className={`group relative rounded-xl overflow-hidden border transition-all ${
                                  isCover
                                    ? 'border-2 border-[#7C4DFF] shadow-xs'
                                    : 'border-[#E4E4E7] hover:border-[#7C4DFF]/50 bg-white'
                                }`}
                              >
                                <div className="aspect-[16/10] bg-neutral-100 overflow-hidden">
                                  <img
                                    src={imgUrl}
                                    alt={`Product media ${index + 1}`}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.currentTarget.src = '/shopify_assets/hero.png';
                                    }}
                                  />
                                </div>

                                {/* Badges */}
                                <div className="absolute top-1.5 left-1.5 flex items-center gap-1">
                                  {isCover ? (
                                    <span className="bg-[#7C4DFF] text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded shadow-xs flex items-center gap-0.5">
                                      <Star className="w-2.5 h-2.5 fill-white" />
                                      <span>Cover</span>
                                    </span>
                                  ) : (
                                    <span className="bg-black/60 text-white text-[9px] font-mono font-bold px-1.5 py-0.5 rounded">
                                      #{index + 1}
                                    </span>
                                  )}
                                </div>

                                {/* Hover Actions Overlay */}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-1">
                                  {!isCover && (
                                    <button
                                      type="button"
                                      onClick={() => handleSetCoverImage(index)}
                                      title="Set as Primary Cover"
                                      className="px-2 py-1 rounded-lg bg-white text-[#09090B] hover:bg-[#F1ECFF] hover:text-[#7C4DFF] text-[10px] font-bold shadow-xs transition cursor-pointer flex items-center gap-1"
                                    >
                                      <Star className="w-3 h-3 text-[#7C4DFF]" />
                                      <span>Make Cover</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveImage(index)}
                                    title="Delete Image"
                                    className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div
                          onClick={() => !uploadingImages && fileInputRef.current?.click()}
                          className="py-6 text-center border border-dashed border-[#E4E4E7] rounded-xl bg-white/50 cursor-pointer hover:border-[#7C4DFF]/50 transition"
                        >
                          <ImageIcon className="w-6 h-6 text-[#98A2B3] mx-auto mb-1" />
                          <p className="text-xs font-bold text-[#52525B]">No product images added</p>
                          <p className="text-[11px] text-[#98A2B3]">Upload from device or paste an image URL above</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] text-[#52525B]">
                          Paste multiple URLs separated by newlines or commas. The first URL is the primary cover image.
                        </p>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadingImages}
                          className="px-2.5 py-1 rounded-lg bg-[#7C4DFF]/10 hover:bg-[#7C4DFF]/20 text-[#7C4DFF] text-xs font-bold flex items-center gap-1 transition cursor-pointer shrink-0"
                        >
                          {uploadingImages ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Upload className="w-3 h-3" />
                          )}
                          <span>Upload Files</span>
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        value={batchImagesText}
                        onChange={(e) => handleSyncBatchImages(e.target.value)}
                        className="w-full bg-white border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 font-mono text-xs focus:border-[#7C4DFF] outline-none"
                        placeholder="https://images.unsplash.com/photo-1...&#10;https://images.unsplash.com/photo-2..."
                      />
                    </div>
                  )}

                  {/* SHOWCASE VIDEO URL */}
                  <div className="pt-3 border-t border-[#E4E4E7] space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-600 flex items-center justify-center font-bold">
                          <Film className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-extrabold text-[#09090B] flex items-center gap-2">
                            <span>Product Showcase Video</span>
                            <span className="text-[10px] text-[#52525B] font-semibold">(Optional)</span>
                          </div>
                          <p className="text-[11px] text-[#52525B]">
                            Supports YouTube (watch/embed/shorts) or direct MP4/WebM video link.
                          </p>
                        </div>
                      </div>
                      {productForm.video_url && (
                        <button
                          type="button"
                          onClick={() => setProductForm({ ...productForm, video_url: '' })}
                          className="text-[11px] text-rose-600 hover:text-rose-700 font-bold hover:underline cursor-pointer"
                        >
                          Remove Video
                        </button>
                      )}
                    </div>

                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#98A2B3]">
                        <Video className="w-4 h-4" />
                      </div>
                      <input
                        type="url"
                        placeholder="e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ or https://example.com/demo.mp4"
                        value={productForm.video_url || ''}
                        onChange={(e) => setProductForm({ ...productForm, video_url: e.target.value })}
                        className="w-full bg-white border border-[#E4E4E7] text-[#09090B] rounded-xl pl-9 pr-3 py-2 text-xs focus:border-[#7C4DFF] outline-none"
                      />
                    </div>

                    {/* Real-time Video Preview */}
                    {Boolean(productForm.video_url?.trim()) && (
                      <div className="mt-2 p-2.5 rounded-xl bg-white border border-[#E4E4E7] space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#344054]">
                          <span className="flex items-center gap-1.5 text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Live Video Player Preview</span>
                          </span>
                          <a
                            href={productForm.video_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#7C4DFF] hover:underline flex items-center gap-1"
                          >
                            <span>Open URL</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>

                        {getYouTubeEmbedUrl(productForm.video_url) ? (
                          <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black shadow-xs">
                            <iframe
                              src={getYouTubeEmbedUrl(productForm.video_url)}
                              title="Product Video Preview"
                              className="w-full h-full border-0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        ) : isDirectVideoUrl(productForm.video_url) ? (
                          <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black">
                            <video
                              src={productForm.video_url}
                              controls
                              className="w-full h-full object-contain"
                            >
                              Your browser does not support HTML video.
                            </video>
                          </div>
                        ) : (
                          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                            Video URL added. Make sure it is a valid YouTube link (e.g., https://youtube.com/watch?v=...) or direct .mp4 link to enable the inline preview player.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-[#344054] font-bold mb-1">Detailed Description</label>
                  <textarea
                    rows={3}
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none"
                    placeholder="Provide full details, guarantees, warranty, delivery instructions..."
                  />
                </div>

                {/* Specifications JSON & What's Included */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#344054] font-bold mb-1">Specs (JSON Key-Values)</label>
                    <textarea
                      rows={3}
                      value={productForm.specs}
                      onChange={(e) => setProductForm({ ...productForm, specs: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] font-mono text-xs rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#344054] font-bold mb-1">What's Included (One item per line)</label>
                    <textarea
                      rows={3}
                      value={productForm.whats_included}
                      onChange={(e) => setProductForm({ ...productForm, whats_included: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] text-xs rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                    />
                  </div>
                </div>

                {/* Initial Vault Item Credentials (only on Create) */}
                {productModalMode === 'create' && (
                  <div className="p-3.5 rounded-2xl bg-[#F1ECFF]/60 border border-[#7C4DFF]/30 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[#7C4DFF] font-extrabold">
                      <Key className="w-4 h-4" />
                      <span>Initial Vault Credential / Code (Optional)</span>
                    </div>
                    <p className="text-[11px] text-[#475467]">
                      Paste the encrypted account login credentials or digital code for the first stock item.
                    </p>
                    <textarea
                      rows={2}
                      placeholder="Username:Password or Digital Voucher Code"
                      value={productForm.initial_vault_item}
                      onChange={(e) => setProductForm({ ...productForm, initial_vault_item: e.target.value })}
                      className="w-full bg-white border border-[#E4E4E7] text-[#09090B] font-mono text-xs rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                    />
                  </div>
                )}

                {/* Form Buttons */}
                <div className="pt-3 border-t border-[#E4E4E7] flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setProductModalOpen(false)}
                    disabled={savingProduct}
                    className="px-4 py-2.5 rounded-xl border border-[#E4E4E7] text-[#52525B] hover:text-[#09090B] font-bold transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="px-6 py-2.5 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold transition shadow-sm hover:shadow cursor-pointer flex items-center gap-2 disabled:opacity-50"
                  >
                    {savingProduct && <RefreshCw className="w-4 h-4 animate-spin" />}
                    <span>{productModalMode === 'create' ? 'Create Product Listing' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 2. DEDICATED INVENTORY & DIGITAL VAULT MANAGEMENT MODAL */}
        {inventoryModalProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
            <div
              onClick={() => setInventoryModalProduct(null)}
              className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            />
            <div className="relative bg-white border border-[#E4E4E7] rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl z-10 space-y-5 max-h-[92vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="flex items-start justify-between border-b border-[#E4E4E7] pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#F1ECFF] text-[#7C4DFF] flex items-center justify-center font-bold">
                    <Boxes className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-black text-[#09090B]">{inventoryModalProduct.name}</h3>
                      <span className="font-mono text-[10px] bg-[#F8F9FC] border border-[#E4E4E7] px-2 py-0.5 rounded text-[#475467]">
                        {inventoryModalProduct.sku || `#${inventoryModalProduct.id?.slice(0, 8)}`}
                      </span>
                    </div>
                    <p className="text-xs text-[#52525B]">
                      Manage real-time inventory levels, automated digital vault items, and movement history
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setInventoryModalProduct(null)}
                  className="p-1.5 rounded-xl hover:bg-[#F8F9FC] text-[#52525B] hover:text-[#09090B] transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 4 Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7]">
                  <span className="text-[10px] font-bold text-[#52525B] uppercase">Total Listed Stock</span>
                  <div className="text-xl font-black text-[#09090B] mt-0.5">
                    {inventoryData?.product?.stock ?? inventoryModalProduct.stock}
                  </div>
                  <span className="text-[10px] text-[#52525B]">Units visible on store</span>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase">Available in Vault</span>
                  <div className="text-xl font-black text-emerald-700 mt-0.5">
                    {inventoryData?.product?.available_vault ?? inventoryData?.vault_items?.filter(v => v.status === 'available')?.length ?? 0}
                  </div>
                  <span className="text-[10px] text-emerald-700">Ready for instant dispatch</span>
                </div>

                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100">
                  <span className="text-[10px] font-bold text-amber-800 uppercase">Reserved in Orders</span>
                  <div className="text-xl font-black text-amber-700 mt-0.5">
                    {inventoryData?.product?.reserved_vault ?? inventoryData?.vault_items?.filter(v => v.status === 'reserved')?.length ?? 0}
                  </div>
                  <span className="text-[10px] text-amber-700">Awaiting verification</span>
                </div>

                <div className="p-3 rounded-2xl bg-purple-50 border border-purple-100">
                  <span className="text-[10px] font-bold text-purple-800 uppercase">Total Delivered</span>
                  <div className="text-xl font-black text-purple-700 mt-0.5">
                    {inventoryData?.product?.total_sold ?? 0}
                  </div>
                  <span className="text-[10px] text-purple-700">Fulfilled customer orders</span>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex border-b border-[#E4E4E7] gap-1 text-xs">
                <button
                  onClick={() => setInventoryActiveTab('overview')}
                  className={`pb-2.5 px-3 font-extrabold flex items-center gap-1.5 transition cursor-pointer border-b-2 ${
                    inventoryActiveTab === 'overview'
                      ? 'border-[#7C4DFF] text-[#7C4DFF]'
                      : 'border-transparent text-[#52525B] hover:text-[#09090B]'
                  }`}
                >
                  <Boxes className="w-4 h-4" />
                  <span>Stock Adjustments</span>
                </button>
                <button
                  onClick={() => setInventoryActiveTab('vault')}
                  className={`pb-2.5 px-3 font-extrabold flex items-center gap-1.5 transition cursor-pointer border-b-2 ${
                    inventoryActiveTab === 'vault'
                      ? 'border-[#7C4DFF] text-[#7C4DFF]'
                      : 'border-transparent text-[#52525B] hover:text-[#09090B]'
                  }`}
                >
                  <Key className="w-4 h-4" />
                  <span>Digital Vault Items ({inventoryData?.vault_items?.length || 0})</span>
                </button>
                <button
                  onClick={() => setInventoryActiveTab('history')}
                  className={`pb-2.5 px-3 font-extrabold flex items-center gap-1.5 transition cursor-pointer border-b-2 ${
                    inventoryActiveTab === 'history'
                      ? 'border-[#7C4DFF] text-[#7C4DFF]'
                      : 'border-transparent text-[#52525B] hover:text-[#09090B]'
                  }`}
                >
                  <History className="w-4 h-4" />
                  <span>Movement Audit ({inventoryData?.adjustments?.length || 0})</span>
                </button>
              </div>

              {/* TAB 1: STOCK ADJUSTMENTS */}
              {inventoryActiveTab === 'overview' && (
                <div className="space-y-4 text-xs">
                  <div className="p-5 rounded-2xl bg-white border border-[#E4E4E7] space-y-4">
                    <h4 className="font-extrabold text-[#09090B] text-sm flex items-center gap-2">
                      <Boxes className="w-4 h-4 text-[#7C4DFF]" />
                      <span>Adjust Physical / Virtual Stock Level</span>
                    </h4>

                    <form onSubmit={handleStockAdjustment} className="space-y-3.5">
                      {/* Action Type buttons */}
                      <div>
                        <label className="block text-[#52525B] font-bold mb-1.5">Adjustment Action</label>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => setStockAdjustmentForm({ ...stockAdjustmentForm, type: 'INCREASE' })}
                            className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition cursor-pointer border ${
                              stockAdjustmentForm.type === 'INCREASE'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-500/20'
                                : 'bg-[#F8F9FC] text-[#52525B] border-[#E4E4E7] hover:bg-[#F1ECFF]'
                            }`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Stock (+)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setStockAdjustmentForm({ ...stockAdjustmentForm, type: 'DECREASE' })}
                            className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition cursor-pointer border ${
                              stockAdjustmentForm.type === 'DECREASE'
                                ? 'bg-rose-50 text-rose-700 border-rose-300 ring-2 ring-rose-500/20'
                                : 'bg-[#F8F9FC] text-[#52525B] border-[#E4E4E7] hover:bg-[#F1ECFF]'
                            }`}
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Deduct Stock (-)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setStockAdjustmentForm({ ...stockAdjustmentForm, type: 'SET' })}
                            className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition cursor-pointer border ${
                              stockAdjustmentForm.type === 'SET'
                                ? 'bg-[#F1ECFF] text-[#7C4DFF] border-[#7C4DFF]/40 ring-2 ring-[#7C4DFF]/20'
                                : 'bg-[#F8F9FC] text-[#52525B] border-[#E4E4E7] hover:bg-[#F1ECFF]'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Set Exact (=)</span>
                          </button>
                        </div>
                      </div>

                      {/* Quantity & Preset Chips */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[#52525B] font-bold">
                            {stockAdjustmentForm.type === 'SET' ? 'New Exact Stock Level' : 'Quantity Units'}
                          </label>
                          <div className="flex items-center gap-1">
                            {[1, 5, 10, 25].map(q => (
                              <button
                                key={q}
                                type="button"
                                onClick={() => setStockAdjustmentForm({ ...stockAdjustmentForm, quantity: q })}
                                className="px-2 py-0.5 rounded bg-[#F8F9FC] hover:bg-[#F1ECFF] text-[#7C4DFF] font-mono text-[10px] border border-[#E4E4E7] cursor-pointer"
                              >
                                +{q}
                              </button>
                            ))}
                          </div>
                        </div>
                        <input
                          type="number"
                          value={stockAdjustmentForm.quantity}
                          onChange={(e) => setStockAdjustmentForm({ ...stockAdjustmentForm, quantity: Math.max(0, Number(e.target.value)) })}
                          min="0"
                          className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] font-bold text-sm rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                          required
                        />
                      </div>

                      {/* Reason */}
                      <div>
                        <label className="block text-[#52525B] font-bold mb-1">Adjustment Reason / Notes</label>
                        <select
                          value={stockAdjustmentForm.reason}
                          onChange={(e) => setStockAdjustmentForm({ ...stockAdjustmentForm, reason: e.target.value })}
                          className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none cursor-pointer"
                        >
                          <option value="Restock shipment received">Restock shipment received</option>
                          <option value="Inventory audit count correction">Inventory audit count correction</option>
                          <option value="Damaged / Invalid account credentials revoked">Damaged / Invalid account credentials revoked</option>
                          <option value="Customer refund / item returned">Customer refund / item returned</option>
                          <option value="Promotional giveaway / test allocation">Promotional giveaway / test allocation</option>
                          <option value="Manual admin correction">Manual admin correction</option>
                        </select>
                      </div>

                      {/* Live Calculation Preview */}
                      <div className="p-3.5 rounded-xl bg-[#F8F9FC] border border-[#E4E4E7] flex items-center justify-between font-mono">
                        <div>
                          <span className="text-[10px] text-[#52525B] block">Current Stock</span>
                          <span className="text-base font-bold text-[#09090B]">
                            {inventoryData?.product?.stock ?? inventoryModalProduct.stock ?? 0}
                          </span>
                        </div>
                        <div className="text-center">
                          <span className="text-[10px] text-[#52525B] block">Change</span>
                          <span className="text-base font-bold text-[#7C4DFF]">
                            {stockAdjustmentForm.type === 'INCREASE' && `+${stockAdjustmentForm.quantity}`}
                            {stockAdjustmentForm.type === 'DECREASE' && `-${stockAdjustmentForm.quantity}`}
                            {stockAdjustmentForm.type === 'SET' && `-> ${stockAdjustmentForm.quantity}`}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-[#52525B] block">Projected New Stock</span>
                          <span className="text-base font-extrabold text-emerald-600">
                            {(() => {
                              const curr = Number(inventoryData?.product?.stock ?? inventoryModalProduct.stock ?? 0);
                              const q = Number(stockAdjustmentForm.quantity) || 0;
                              if (stockAdjustmentForm.type === 'INCREASE') return curr + q;
                              if (stockAdjustmentForm.type === 'DECREASE') return Math.max(0, curr - q);
                              return q;
                            })()}
                          </span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={adjustingStock}
                        className="w-full py-2.5 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold transition shadow-sm hover:shadow cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {adjustingStock && <RefreshCw className="w-4 h-4 animate-spin" />}
                        <span>Apply Stock Adjustment</span>
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB 2: DIGITAL VAULT ITEMS */}
              {inventoryActiveTab === 'vault' && (
                <div className="space-y-4 text-xs">
                  {/* Add Vault Asset Card */}
                  <div className="p-4 rounded-2xl bg-[#F1ECFF]/40 border border-[#7C4DFF]/30 space-y-3">
                    <h4 className="font-extrabold text-[#09090B] flex items-center gap-2">
                      <Plus className="w-4 h-4 text-[#7C4DFF]" />
                      <span>Add Digital Asset to Encrypted Vault</span>
                    </h4>

                    <form onSubmit={handleAddVaultItem} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[#52525B] font-bold mb-1">Asset Label / Identifier</label>
                          <input
                            type="text"
                            placeholder="e.g. Account #4 - Immortal Riot ID"
                            value={newVaultItemForm.title}
                            onChange={(e) => setNewVaultItemForm({ ...newVaultItemForm, title: e.target.value })}
                            className="w-full bg-white border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[#52525B] font-bold mb-1">Internal Notes (Optional)</label>
                          <input
                            type="text"
                            placeholder="e.g. Clean account with email change available"
                            value={newVaultItemForm.notes}
                            onChange={(e) => setNewVaultItemForm({ ...newVaultItemForm, notes: e.target.value })}
                            className="w-full bg-white border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[#52525B] font-bold mb-1">Sensitive Credentials / Code *</label>
                        <textarea
                          rows={2}
                          placeholder="Username:Password or Digital Voucher Code to be revealed only upon verified purchase"
                          value={newVaultItemForm.account_details}
                          onChange={(e) => setNewVaultItemForm({ ...newVaultItemForm, account_details: e.target.value })}
                          className="w-full bg-white border border-[#E4E4E7] text-[#09090B] font-mono text-xs rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={addingVaultItem}
                        className="px-4 py-2 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold transition shadow-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                      >
                        {addingVaultItem ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Key className="w-3.5 h-3.5" />}
                        <span>Deposit Asset in Vault</span>
                      </button>
                    </form>
                  </div>

                  {/* Vault Items List */}
                  <div className="space-y-2">
                    <h5 className="font-extrabold text-[#09090B]">
                      Allocated Assets ({inventoryData?.vault_items?.length || 0})
                    </h5>

                    {(!inventoryData?.vault_items || inventoryData.vault_items.length === 0) ? (
                      <div className="p-8 text-center bg-[#F8F9FC] rounded-2xl border border-dashed border-[#E4E4E7] text-[#52525B]">
                        <Key className="w-8 h-8 text-[#98A2B3] mx-auto mb-2" />
                        <p className="font-bold">No digital assets deposited yet</p>
                        <p className="text-[11px] text-[#98A2B3] mt-1">
                          Deposit account credentials or codes above to enable instant automated customer delivery upon payment verification.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {inventoryData.vault_items.map((item, idx) => {
                          const isRevealed = !!revealedVaultSecrets[item.id];
                          return (
                            <div
                              key={item.id}
                              className="p-3.5 rounded-2xl bg-white border border-[#E4E4E7] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-bold text-[#7C4DFF]">
                                    #{String(idx + 1).padStart(3, '0')}
                                  </span>
                                  <span className="font-bold text-[#09090B]">
                                    {item.title || `Asset Unit #${idx + 1}`}
                                  </span>

                                  {item.status === 'available' && (
                                    <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full text-[10px] font-bold border border-emerald-200">
                                      Available
                                    </span>
                                  )}
                                  {item.status === 'reserved' && (
                                    <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full text-[10px] font-bold border border-amber-200">
                                      Reserved
                                    </span>
                                  )}
                                  {item.status === 'sold' && (
                                    <span className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full text-[10px] font-bold border border-purple-200">
                                      Delivered
                                    </span>
                                  )}
                                </div>

                                {/* Credential Masked View */}
                                <div className="flex items-center gap-2 text-[11px] font-mono">
                                  <span className="text-[#52525B]">Credentials:</span>
                                  <span className="bg-[#F8F9FC] px-2 py-1 rounded border border-[#E4E4E7] text-[#09090B]">
                                    {isRevealed ? item.account_details : '••••••••••••••••••••'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setRevealedVaultSecrets(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                                    className="p-1 text-[#52525B] hover:text-[#7C4DFF] transition cursor-pointer"
                                    title={isRevealed ? 'Hide sensitive credentials' : 'Show credentials'}
                                  >
                                    {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard.writeText(item.account_details || '');
                                      addToast('Credentials copied to clipboard!', 'success');
                                    }}
                                    className="p-1 text-[#52525B] hover:text-[#7C4DFF] transition cursor-pointer"
                                    title="Copy credentials"
                                  >
                                    <Copy className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                {item.order_id && (
                                  <div className="text-[10px] text-[#52525B]">
                                    Bound to Order: <span className="font-mono text-[#7C4DFF] font-bold">#{item.order_id}</span>
                                  </div>
                                )}
                              </div>

                              {/* Item actions */}
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteVaultItem(item.id)}
                                  className="p-1.5 rounded-lg border border-[#E4E4E7] hover:bg-rose-50 text-[#52525B] hover:text-rose-600 transition cursor-pointer"
                                  title="Delete vault asset"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: AUDIT MOVEMENT HISTORY */}
              {inventoryActiveTab === 'history' && (
                <div className="space-y-3 text-xs">
                  <h5 className="font-extrabold text-[#09090B]">Stock Adjustment Logs</h5>

                  {(!inventoryData?.adjustments || inventoryData.adjustments.length === 0) ? (
                    <div className="p-8 text-center bg-[#F8F9FC] rounded-2xl border border-dashed border-[#E4E4E7] text-[#52525B]">
                      <History className="w-8 h-8 text-[#98A2B3] mx-auto mb-2" />
                      <p className="font-bold">No historical stock movements yet</p>
                      <p className="text-[11px] text-[#98A2B3] mt-1">
                        Any manual stock adjustments, order deliveries, or refund returns will be logged here.
                      </p>
                    </div>
                  ) : (
                    <div className="border border-[#E4E4E7] rounded-2xl overflow-hidden max-h-72 overflow-y-auto">
                      <table className="w-full text-left">
                        <thead className="bg-[#F8F9FC] text-[#52525B] text-[10px] uppercase font-bold border-b border-[#E4E4E7]">
                          <tr>
                            <th className="p-2.5">Date & Time</th>
                            <th className="p-2.5">Type</th>
                            <th className="p-2.5">Change</th>
                            <th className="p-2.5">Stock Flow</th>
                            <th className="p-2.5">Reason</th>
                            <th className="p-2.5">Admin</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4E4E7]">
                          {inventoryData.adjustments.map((log) => (
                            <tr key={log.id} className="hover:bg-[#F8F9FC]/60 font-mono text-[11px]">
                              <td className="p-2.5 text-[#52525B]">
                                {new Date(log.created_at).toLocaleDateString()} {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </td>
                              <td className="p-2.5">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  log.adjustment_type === 'INCREASE' ? 'bg-emerald-50 text-emerald-700' :
                                  log.adjustment_type === 'DECREASE' ? 'bg-rose-50 text-rose-700' :
                                  log.adjustment_type === 'ORDER_DISPATCH' ? 'bg-purple-50 text-purple-700' :
                                  log.adjustment_type === 'REFUND_RESTORE' ? 'bg-amber-50 text-amber-700' :
                                  'bg-blue-50 text-blue-700'
                                }`}>
                                  {log.adjustment_type}
                                </span>
                              </td>
                              <td className="p-2.5 font-bold">
                                {log.quantity_changed > 0 ? `+${log.quantity_changed}` : log.quantity_changed}
                              </td>
                              <td className="p-2.5 text-[#09090B]">
                                {log.stock_before} &rarr; {log.stock_after}
                              </td>
                              <td className="p-2.5 font-sans text-[#344054]">
                                {log.reason || 'Manual modification'}
                              </td>
                              <td className="p-2.5 font-sans text-[#52525B]">
                                {log.admin_name || 'System'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. PRODUCT DELETE CONFIRMATION MODAL */}
        {deletingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => !deletingLoading && setDeletingProduct(null)}
              className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            />
            <div className="relative bg-white border border-[#E4E4E7] rounded-3xl max-w-md w-full p-6 shadow-2xl z-10 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-[#09090B]">Delete Product Listing?</h3>
                <p className="text-xs text-[#52525B] mt-1">
                  Are you sure you want to permanently delete <strong className="text-[#09090B]">"{deletingProduct.name}"</strong>?
                </p>
                <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-800 text-[11px] leading-relaxed">
                  ⚠️ This action will remove the catalog listing and all unallocated digital assets in its inventory vault. Historical orders and revenue metrics will remain preserved.
                </div>
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingProduct(null)}
                  disabled={deletingLoading}
                  className="px-4 py-2 rounded-xl border border-[#E4E4E7] text-[#52525B] hover:text-[#09090B] font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={deletingLoading}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition shadow-sm cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  {deletingLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Delete Product</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 4. BULK ACTIONS CONFIRMATION MODAL */}
        {bulkActionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => !bulkLoading && setBulkActionModal(null)}
              className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            />
            <div className="relative bg-white border border-[#E4E4E7] rounded-3xl max-w-md w-full p-6 shadow-2xl z-10 space-y-4">
              <h3 className="text-lg font-black text-[#09090B]">
                {bulkActionModal.type === 'delete' && 'Bulk Delete Listings'}
                {bulkActionModal.type === 'category' && 'Batch Change Category'}
                {bulkActionModal.type === 'stock' && 'Batch Update Stock'}
              </h3>
              <p className="text-xs text-[#52525B]">
                Applying modification across <strong className="text-[#09090B]">{selectedProductIds.length}</strong> selected products.
              </p>

              {bulkActionModal.type === 'category' && (
                <div className="space-y-1.5 text-xs">
                  <label className="block text-[#52525B] font-bold">New Category</label>
                  <select
                    value={bulkCategoryTarget}
                    onChange={(e) => setBulkCategoryTarget(e.target.value)}
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {bulkActionModal.type === 'stock' && (
                <div className="space-y-1.5 text-xs">
                  <label className="block text-[#52525B] font-bold">New Stock Quantity per Product</label>
                  <input
                    type="number"
                    min="0"
                    value={bulkStockTarget}
                    onChange={(e) => setBulkStockTarget(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] font-bold rounded-xl p-2.5 text-xs focus:border-[#7C4DFF] outline-none"
                  />
                </div>
              )}

              {bulkActionModal.type === 'delete' && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-800 text-[11px] leading-relaxed">
                  ⚠️ This will permanently delete all {selectedProductIds.length} selected listings and their unallocated vault assets.
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => setBulkActionModal(null)}
                  disabled={bulkLoading}
                  className="px-4 py-2 rounded-xl border border-[#E4E4E7] text-[#52525B] hover:text-[#09090B] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={bulkLoading}
                  onClick={() => {
                    if (bulkActionModal.type === 'delete') {
                      handleExecuteBulkAction('delete');
                    } else if (bulkActionModal.type === 'category') {
                      handleExecuteBulkAction('update_category', { category_id: bulkCategoryTarget });
                    } else if (bulkActionModal.type === 'stock') {
                      handleExecuteBulkAction('update_stock', { stock: bulkStockTarget });
                    }
                  }}
                  className={`px-5 py-2 rounded-xl font-bold text-white transition shadow-sm cursor-pointer flex items-center gap-1.5 disabled:opacity-50 ${
                    bulkActionModal.type === 'delete' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#7C4DFF] hover:bg-[#6D3DF5]'
                  }`}
                >
                  {bulkLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm Bulk Action</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 5. PRODUCT DETAILS MODAL */}
        {detailsProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setDetailsProduct(null)}
              className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            />
            <div className="relative bg-white border border-[#E4E4E7] rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl z-10 space-y-4 max-h-[90vh] overflow-y-auto text-xs">
              <div className="flex items-start justify-between border-b border-[#E4E4E7] pb-3">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F1ECFF] text-[#7C4DFF] uppercase">
                    {detailsProduct.category_name}
                  </span>
                  <h3 className="text-lg font-black text-[#09090B] mt-1">{detailsProduct.name}</h3>
                  <div className="font-mono text-[#52525B] text-[11px]">
                    SKU: {detailsProduct.sku || `#${detailsProduct.id}`}
                  </div>
                </div>
                <button
                  onClick={() => setDetailsProduct(null)}
                  className="p-1.5 rounded-xl hover:bg-[#F8F9FC] text-[#52525B] hover:text-[#09090B] transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {(() => {
                const images = parseProductImages(detailsProduct.images);
                const displayImages = images.length > 0 ? images : ['https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800'];
                return (
                  <div className="space-y-2">
                    <div className="w-full h-48 bg-neutral-100 rounded-2xl border border-[#E4E4E7] overflow-hidden">
                      <img
                        src={displayImages[0]}
                        alt={detailsProduct.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = '/shopify_assets/hero.png';
                        }}
                      />
                    </div>
                    {displayImages.length > 1 && (
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {displayImages.map((img, i) => (
                          <div key={i} className="relative w-14 h-10 rounded-lg overflow-hidden border border-[#E4E4E7] shrink-0">
                            <img src={img} alt="" className="w-full h-full object-cover" />
                            {i === 0 && (
                              <span className="absolute bottom-0 inset-x-0 bg-[#7C4DFF] text-white text-[8px] font-bold text-center py-0.2">
                                COVER
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    {detailsProduct.video_url && (
                      <div className="p-2.5 rounded-xl bg-[#F8F9FC] border border-[#E4E4E7] space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="flex items-center gap-1.5 text-rose-600">
                            <Film className="w-3.5 h-3.5" />
                            <span>Showcase Video Attached</span>
                          </span>
                          <a
                            href={detailsProduct.video_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#7C4DFF] hover:underline flex items-center gap-1"
                          >
                            <span>Open URL</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        {getYouTubeEmbedUrl(detailsProduct.video_url) ? (
                          <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black shadow-xs">
                            <iframe
                              src={getYouTubeEmbedUrl(detailsProduct.video_url)}
                              title="Product Video"
                              className="w-full h-full border-0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        ) : isDirectVideoUrl(detailsProduct.video_url) ? (
                          <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black">
                            <video
                              src={detailsProduct.video_url}
                              controls
                              className="w-full h-full object-contain"
                            />
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7]">
                <div>
                  <span className="text-[10px] text-[#52525B] block font-bold">PRICE</span>
                  <span className="text-base font-black text-[#09090B]">₹{Number(detailsProduct.price || 0).toLocaleString('en-IN')}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#52525B] block font-bold">CURRENT STOCK</span>
                  <span className={`text-base font-black ${detailsProduct.stock > 5 ? 'text-emerald-600' : detailsProduct.stock > 0 ? 'text-amber-600' : 'text-rose-600'}`}>
                    {detailsProduct.stock} units
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[#52525B] block font-bold">DELIVERY TYPE</span>
                  <span className="capitalize font-bold text-[#344054]">{detailsProduct.delivery_type} Delivery</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#52525B] block font-bold">STATUS</span>
                  <span className="capitalize font-bold text-[#344054]">{detailsProduct.status || 'Active'}</span>
                </div>
              </div>

              {detailsProduct.short_desc && (
                <div>
                  <span className="text-[10px] text-[#52525B] block font-bold uppercase mb-1">Highlights</span>
                  <p className="text-[#344054] bg-[#F8F9FC] p-2.5 rounded-xl border border-[#E4E4E7]">
                    {detailsProduct.short_desc}
                  </p>
                </div>
              )}

              {detailsProduct.description && (
                <div>
                  <span className="text-[10px] text-[#52525B] block font-bold uppercase mb-1">Description</span>
                  <p className="text-[#344054] bg-[#F8F9FC] p-2.5 rounded-xl border border-[#E4E4E7] whitespace-pre-wrap">
                    {detailsProduct.description}
                  </p>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#E4E4E7]">
                <button
                  type="button"
                  onClick={() => {
                    const p = detailsProduct;
                    setDetailsProduct(null);
                    handleOpenEditProduct(p);
                  }}
                  className="px-4 py-2 rounded-xl border border-[#E4E4E7] text-[#344054] hover:text-[#7C4DFF] font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Product</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const p = detailsProduct;
                    setDetailsProduct(null);
                    handleOpenInventory(p);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Boxes className="w-3.5 h-3.5" />
                  <span>Manage Stock</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CREATE COUPON MODAL */}
        {showCouponModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setShowCouponModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            />
            <div className="relative bg-white border border-[#E4E4E7] rounded-3xl max-w-sm w-full p-6 shadow-2xl z-10 space-y-4">
              <h3 className="text-lg font-black text-[#09090B]">Create Coupon Code</h3>
              <form onSubmit={handleCreateCoupon} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#52525B] font-bold mb-1">Coupon Code *</label>
                  <input
                    type="text"
                    placeholder="e.g. SUMMER20"
                    value={newCoupon.code}
                    onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 font-mono uppercase focus:border-[#7C4DFF] outline-none"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">Type</label>
                    <select
                      value={newCoupon.discount_type}
                      onChange={(e) => setNewCoupon({ ...newCoupon, discount_type: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="flat">Flat (₹)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">Value</label>
                    <input
                      type="number"
                      value={newCoupon.discount_value}
                      onChange={(e) => setNewCoupon({ ...newCoupon, discount_value: Number(e.target.value) })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[#52525B] font-bold mb-1">Min Order Value (₹)</label>
                  <input
                    type="number"
                    value={newCoupon.min_order_value}
                    onChange={(e) => setNewCoupon({ ...newCoupon, min_order_value: Number(e.target.value) })}
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                  />
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCouponModal(false)}
                    className="px-4 py-2 rounded-xl border border-[#E4E4E7] text-[#52525B] font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#7C4DFF] text-white font-bold"
                  >
                    Create
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* EDIT COUPON MODAL */}
        {editingCoupon && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setEditingCoupon(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            />
            <div className="relative bg-white border border-[#E4E4E7] rounded-3xl max-w-sm w-full p-6 shadow-2xl z-10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-[#09090B]">Edit Coupon</h3>
                <button
                  onClick={() => setEditingCoupon(null)}
                  className="p-1 rounded-lg text-[#52525B] hover:bg-gray-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleUpdateCouponSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#52525B] font-bold mb-1">Coupon Code *</label>
                  <input
                    type="text"
                    value={editingCoupon.code}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, code: e.target.value.toUpperCase() })}
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 font-mono uppercase focus:border-[#7C4DFF] outline-none"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">Type</label>
                    <select
                      value={editingCoupon.discount_type}
                      onChange={(e) => setEditingCoupon({ ...editingCoupon, discount_type: e.target.value })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="flat">Flat (₹)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">Value</label>
                    <input
                      type="number"
                      value={editingCoupon.discount_value}
                      onChange={(e) => setEditingCoupon({ ...editingCoupon, discount_value: Number(e.target.value) })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">Min Order (₹)</label>
                    <input
                      type="number"
                      value={editingCoupon.min_order_value || 0}
                      onChange={(e) => setEditingCoupon({ ...editingCoupon, min_order_value: Number(e.target.value) })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#52525B] font-bold mb-1">Max Uses</label>
                    <input
                      type="number"
                      value={editingCoupon.max_uses || 100}
                      onChange={(e) => setEditingCoupon({ ...editingCoupon, max_uses: Number(e.target.value) })}
                      className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[#52525B] font-bold mb-1">Expiry Date</label>
                  <input
                    type="date"
                    value={editingCoupon.expiry_date || ''}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, expiry_date: e.target.value })}
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                  />
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingCoupon(null)}
                    className="px-4 py-2 rounded-xl border border-[#E4E4E7] text-[#52525B] font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#7C4DFF] text-white font-bold"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ORDER DETAILS INSPECTION MODAL */}
        {selectedOrderForDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setSelectedOrderForDetails(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            />
            <div className="relative bg-white border border-[#E4E4E7] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl z-10 space-y-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#F1F3F9] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-black text-[#09090B]">
                      {selectedOrderForDetails.order_number}
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 text-[#09090B]">
                      {selectedOrderForDetails.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#52525B]">Order ID: {selectedOrderForDetails.id}</p>
                </div>
                <button
                  onClick={() => setSelectedOrderForDetails(null)}
                  className="p-1 rounded-lg text-[#52525B] hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Customer & Payment Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7] space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#52525B]">Customer Details</span>
                  <div className="font-extrabold text-[#09090B] text-sm">{selectedOrderForDetails.customer_name}</div>
                  <div className="text-[#52525B]">{selectedOrderForDetails.customer_email}</div>
                  {selectedOrderForDetails.customer_phone && (
                    <div className="text-[#52525B] font-mono">{selectedOrderForDetails.customer_phone}</div>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7] space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#52525B]">Payment Breakdown</span>
                  <div className="font-extrabold text-[#7C4DFF] text-base">
                    ₹{selectedOrderForDetails.total_amount?.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[#52525B]">Method: <strong className="text-[#09090B] uppercase">{selectedOrderForDetails.payment_method}</strong></div>
                  <div className="text-[#52525B]">Payment Status: <span className="font-bold text-[#09090B]">{selectedOrderForDetails.payment_status || 'PENDING'}</span></div>
                </div>
              </div>

              {/* Delivery / Vault Credentials if present */}
              {selectedOrderForDetails.delivery_data && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs space-y-2">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold">
                    <Key className="w-4 h-4 text-emerald-600" />
                    <span>Dispatched Digital Credentials:</span>
                  </div>
                  <pre className="p-3 rounded-xl bg-white text-[#09090B] font-mono text-xs overflow-x-auto border border-emerald-200 whitespace-pre-wrap select-all">
                    {typeof selectedOrderForDetails.delivery_data === 'object'
                      ? JSON.stringify(selectedOrderForDetails.delivery_data, null, 2)
                      : selectedOrderForDetails.delivery_data}
                  </pre>
                </div>
              )}

              {/* Status Action Bar */}
              <div className="p-4 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#52525B]">Transition Status:</span>
                  <select
                    value={selectedOrderForDetails.status}
                    onChange={async (e) => {
                      const newStatus = e.target.value;
                      await handleQuickStatusChange(selectedOrderForDetails.id, newStatus);
                      setSelectedOrderForDetails(prev => ({ ...prev, status: newStatus }));
                    }}
                    className="p-1.5 rounded-lg border border-[#E4E4E7] bg-white font-bold text-xs"
                  >
                    <option value="PENDING_PAYMENT">PENDING PAYMENT</option>
                    <option value="PAYMENT_SUBMITTED">PAYMENT SUBMITTED</option>
                    <option value="PROCESSING">PROCESSING</option>
                    <option value="DELIVERED">DELIVERED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                    <option value="PAYMENT_REJECTED">PAYMENT REJECTED</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  {selectedOrderForDetails.status === 'PROCESSING' && (
                    <button
                      onClick={() => {
                        const o = selectedOrderForDetails;
                        setSelectedOrderForDetails(null);
                        setDeliveringOrder(o);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                    >
                      Dispatch Delivery
                    </button>
                  )}
                  {selectedOrderForDetails.status !== 'CANCELLED' && selectedOrderForDetails.status !== 'REFUNDED' && (
                    <button
                      onClick={() => {
                        const o = selectedOrderForDetails;
                        setSelectedOrderForDetails(null);
                        setOrderCancelModal({ order: o, reason: 'Order cancelled by administrator' });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 font-bold text-xs cursor-pointer"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CANCEL ORDER CONFIRMATION MODAL */}
        {orderCancelModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setOrderCancelModal(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            />
            <div className="relative bg-white border border-[#E4E4E7] rounded-3xl max-w-md w-full p-6 shadow-2xl z-10 space-y-4">
              <div className="flex items-center gap-3 text-rose-600">
                <AlertTriangle className="w-6 h-6 shrink-0" />
                <h3 className="text-lg font-black text-[#09090B]">Cancel Order #{orderCancelModal.order.order_number}?</h3>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
                <strong>Inventory Restock Protocol:</strong>
                <p>Cancelling this order will release any reserved digital vault credentials, replenish catalog stock units, and revert coupon usage.</p>
              </div>

              <form onSubmit={handleConfirmCancelOrder} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#52525B] font-bold mb-1">Cancellation Reason *</label>
                  <textarea
                    rows={3}
                    value={orderCancelModal.reason}
                    onChange={(e) => setOrderCancelModal({ ...orderCancelModal, reason: e.target.value })}
                    className="w-full bg-[#F8F9FC] border border-[#E4E4E7] text-[#09090B] rounded-xl p-2.5 focus:border-[#7C4DFF] outline-none"
                    required
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setOrderCancelModal(null)}
                    className="px-4 py-2 rounded-xl border border-[#E4E4E7] text-[#52525B] font-bold cursor-pointer"
                  >
                    Keep Order
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                  >
                    Confirm Cancellation
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* CUSTOMER DETAILS & ORDER HISTORY MODAL */}
        {selectedCustomerDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setSelectedCustomerDetail(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            />
            <div className="relative bg-white border border-[#E4E4E7] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl z-10 space-y-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#F1F3F9] pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#F1ECFF] text-[#7C4DFF] font-black text-lg flex items-center justify-center">
                    {(selectedCustomerDetail.customer?.name || 'C').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-[#09090B]">{selectedCustomerDetail.customer?.name}</h3>
                    <p className="text-xs text-[#52525B]">{selectedCustomerDetail.customer?.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCustomerDetail(null)}
                  className="p-1 rounded-lg text-[#52525B] hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7]">
                  <span className="text-[#52525B] text-[10px] uppercase font-bold block">Status</span>
                  <span className={`inline-block mt-1 font-black text-xs ${
                    selectedCustomerDetail.customer?.status === 'suspended' ? 'text-rose-600' : 'text-emerald-600'
                  }`}>
                    {(selectedCustomerDetail.customer?.status || 'ACTIVE').toUpperCase()}
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7]">
                  <span className="text-[#52525B] text-[10px] uppercase font-bold block">Lifetime Orders</span>
                  <span className="font-black text-base text-[#09090B] mt-1 block">
                    {selectedCustomerDetail.customer?.order_count || selectedCustomerDetail.orders?.length || 0}
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7]">
                  <span className="text-[#52525B] text-[10px] uppercase font-bold block">Total Spend</span>
                  <span className="font-black text-base text-[#7C4DFF] mt-1 block">
                    ₹{(Number(selectedCustomerDetail.customer?.total_spent) || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Order History */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-[#09090B] text-sm">Customer Order History</h4>
                {(!selectedCustomerDetail.orders || selectedCustomerDetail.orders.length === 0) ? (
                  <div className="p-6 text-center rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7] text-xs text-[#52525B]">
                    No previous purchases found for this user.
                  </div>
                ) : (
                  <div className="space-y-2 text-xs">
                    {selectedCustomerDetail.orders.map(o => (
                      <div key={o.id} className="p-3.5 rounded-2xl bg-[#F8F9FC] border border-[#E4E4E7] flex items-center justify-between">
                        <div>
                          <div className="font-bold text-[#09090B]">{o.order_number}</div>
                          <div className="text-[10px] text-[#52525B]">
                            {o.created_at ? new Date(o.created_at).toLocaleDateString() : 'Recent'} &bull; {o.payment_method}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-black text-[#09090B]">₹{o.total_amount?.toLocaleString('en-IN')}</div>
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-white border border-[#E4E4E7]">
                            {o.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Modal Actions */}
              <div className="pt-2 flex justify-between items-center border-t border-[#F1F3F9]">
                <button
                  onClick={() => handleToggleCustomerStatus(selectedCustomerDetail.customer)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    selectedCustomerDetail.customer?.status === 'suspended'
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200'
                  }`}
                >
                  {selectedCustomerDetail.customer?.status === 'suspended' ? 'Reactivate Account' : 'Suspend Customer Account'}
                </button>
                <button
                  onClick={() => setSelectedCustomerDetail(null)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-[#09090B] text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
