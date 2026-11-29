import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import ProductCard from '../components/ProductCard';
import {
  User,
  Receipt,
  CreditCard,
  Key,
  Headphones,
  ShieldCheck,
  LogOut,
  ChevronRight,
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Wallet,
  Heart,
  Settings,
  ShoppingBag,
  Trash2,
  Lock
} from 'lucide-react';

export default function AccountDashboardPage() {
  const {
    currentUser,
    logoutUser,
    currentRoute,
    navigate,
    setSupportModalData,
    addToast,
    wishlist,
    removeFromWishlist,
    moveToCart,
    clearWishlist,
    addToCart,
    wishlistCount
  } = useStore();

  const [activeTab, setActiveTab] = useState(currentRoute.params?.tab || 'overview');
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentRoute.params?.tab) {
      setActiveTab(currentRoute.params.tab);
    }
  }, [currentRoute.params]);

  useEffect(() => {
    async function loadAccountData() {
      try {
        setLoading(true);
        const email = currentUser?.email || '';
        const [ordersRes, ticketsRes] = await Promise.all([
          api.getOrders({ email }),
          api.getTickets({ email })
        ]);
        if (ordersRes.success) setOrders(ordersRes.orders || []);
        if (ticketsRes.success) setTickets(ticketsRes.tickets || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadAccountData();
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="bg-[#10141D] min-h-[70vh] flex items-center justify-center py-16 px-4">
        <div className="max-w-md w-full text-center bg-[#171D2A] p-8 rounded-2xl border border-[#263143] shadow-xl space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#1F2737] text-[#94A3B8] border border-[#263143] flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7 text-[#FFB800]" />
          </div>
          <h2 className="text-xl font-heading font-extrabold uppercase text-[#F7FAFC]">Please Sign In</h2>
          <p className="text-xs text-[#718096] leading-relaxed">
            Sign in to access your digital customer vault, track live escrow payments, and manage orders.
          </p>
          <button
            onClick={() => navigate('login')}
            className="btn-primary w-full py-3 text-xs"
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  const deliveredOrders = orders.filter((o) => ['DELIVERED', 'COMPLETED'].includes(o.status));
  const pendingOrders = orders.filter((o) => ['PENDING_PAYMENT', 'PAYMENT_SUBMITTED', 'PAYMENT_UNDER_REVIEW'].includes(o.status));
  const totalSpent = orders
    .filter((o) => ['PAYMENT_CONFIRMED', 'DELIVERED', 'COMPLETED'].includes(o.status))
    .reduce((sum, o) => sum + (o.total_amount || 0), 0);

  const sidebarLinks = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'orders', label: 'My Orders', icon: Receipt, count: orders.length },
    { id: 'deliveries', label: 'Digital Vault', icon: Key, count: deliveredOrders.length },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, count: wishlistCount || 0 },
    { id: 'support', label: 'Support Desk', icon: Headphones, count: tickets.length },
    { id: 'profile', label: 'Settings', icon: Settings }
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'DELIVERED':
      case 'COMPLETED':
        return <span className="bg-emerald-500/10 text-[#FFB800] border border-emerald-500/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Delivered</span>;
      case 'PAYMENT_CONFIRMED':
        return <span className="bg-blue-500/10 text-blue-400 border border-blue-500/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Confirmed</span>;
      case 'PAYMENT_SUBMITTED':
      case 'PAYMENT_UNDER_REVIEW':
        return <span className="bg-[#FFB800]/15 text-[#FFB800] border border-[#FFB800]/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Under Review</span>;
      case 'PENDING_PAYMENT':
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Payment Pending</span>;
      case 'PAYMENT_REJECTED':
      case 'REJECTED':
        return <span className="bg-rose-500/10 text-rose-400 border border-rose-500/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Rejected</span>;
      default:
        return <span className="bg-[#1F2737] text-[#718096] border border-[#263143] text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">{status}</span>;
    }
  };

  return (
    <div className="bg-[#10141D] min-h-screen py-8 lg:py-12 text-[#F7FAFC]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* SIDEBAR (3 cols) */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="p-5 rounded-2xl bg-[#171D2A] border border-[#263143] shadow-xl space-y-4">
              
              {/* User Profile Card */}
              <div className="flex items-center space-x-3 pb-4 border-b border-[#263143]">
                <img
                  src={currentUser.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(currentUser.name || 'User')}`}
                  alt={currentUser.name}
                  className="w-12 h-12 rounded-xl object-cover border border-[#263143] bg-[#10141D]"
                />
                <div className="min-w-0">
                  <h3 className="font-heading font-extrabold text-sm text-[#F7FAFC] truncate">
                    {currentUser.name}
                  </h3>
                  <p className="text-[11px] text-[#718096] truncate font-medium">
                    {currentUser.email}
                  </p>
                  <span className="badge-verified mt-1">
                    Verified Customer
                  </span>
                </div>
              </div>

              {/* Sidebar Navigation */}
              <nav className="space-y-1">
                {sidebarLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = activeTab === link.id;
                  return (
                    <button
                      key={link.id}
                      onClick={() => setActiveTab(link.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#FFB800] text-[#10141D] shadow-xs'
                          : 'text-[#718096] hover:bg-[#1F2737] hover:text-[#F7FAFC]'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{link.label}</span>
                      </div>
                      {link.count !== undefined && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          isActive ? 'bg-[#10141D]/20 text-[#10141D]' : 'bg-[#1F2737] text-[#718096]'
                        }`}>
                          {link.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Logout button */}
              <div className="pt-2 border-t border-[#263143]">
                <button
                  onClick={logoutUser}
                  className="w-full flex items-center space-x-2.5 px-3.5 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </aside>

          {/* MAIN CONTENT (9 cols) */}
          <main className="lg:col-span-9 space-y-6">
            
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-5 rounded-2xl bg-[#171D2A] border border-[#263143] shadow-xl">
                    <span className="text-[11px] font-bold text-[#718096] uppercase tracking-wider">Total Orders</span>
                    <p className="text-2xl font-heading font-extrabold text-[#F7FAFC] mt-1">{orders.length}</p>
                    <span className="text-[10px] text-[#FFB800] font-semibold">{deliveredOrders.length} delivered</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#171D2A] border border-[#263143] shadow-xl">
                    <span className="text-[11px] font-bold text-[#718096] uppercase tracking-wider">Total Spent</span>
                    <p className="text-2xl font-heading font-extrabold text-[#F7FAFC] mt-1">₹{totalSpent.toLocaleString('en-IN')}</p>
                    <span className="text-[10px] text-[#FFB800] font-semibold">Escrow Protected</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#171D2A] border border-[#263143] shadow-xl">
                    <span className="text-[11px] font-bold text-[#718096] uppercase tracking-wider">Digital Vault Items</span>
                    <p className="text-2xl font-heading font-extrabold text-[#FFB800] mt-1">{deliveredOrders.length}</p>
                    <span className="text-[10px] text-[#718096] font-semibold">Active credentials</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#171D2A] border border-[#263143] shadow-xl">
                    <span className="text-[11px] font-bold text-[#718096] uppercase tracking-wider">Support Desk</span>
                    <p className="text-2xl font-heading font-extrabold text-[#F7FAFC] mt-1">{tickets.length}</p>
                    <span className="text-[10px] text-[#FFB800] font-semibold">24/7 priority</span>
                  </div>
                </div>

                {/* Recent Orders Card */}
                <div className="bg-[#171D2A] rounded-2xl border border-[#263143] p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#263143]">
                    <h3 className="font-heading font-extrabold text-sm uppercase tracking-wider text-[#F7FAFC]">
                      Recent Orders
                    </h3>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-bold text-[#FFB800] hover:underline cursor-pointer"
                    >
                      View All →
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <div className="py-8 text-center text-xs text-[#718096]">
                      No orders placed yet. Browse our catalog to place your first order.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#263143]">
                      {orders.slice(0, 5).map((ord) => (
                        <div key={ord.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-extrabold text-[#F7FAFC] font-mono">{ord.order_number}</span>
                              {getStatusBadge(ord.status)}
                            </div>
                            <p className="text-[11px] text-[#718096] mt-0.5">
                              Total: <span className="font-bold text-[#F7FAFC]">₹{Number(ord.total_amount).toLocaleString('en-IN')}</span> • {ord.payment_method || 'UPI'}
                            </p>
                          </div>

                          <div className="flex items-center space-x-2">
                            {['DELIVERED', 'COMPLETED'].includes(ord.status) ? (
                              <button
                                onClick={() => navigate('delivery', { id: ord.order_number })}
                                className="btn-primary px-3.5 py-1.5 text-xs min-h-0"
                              >
                                <Key className="w-3.5 h-3.5" />
                                <span>Vault</span>
                              </button>
                            ) : ord.status === 'PENDING_PAYMENT' ? (
                              <button
                                onClick={() => navigate('payment', { orderId: ord.id, orderNumber: ord.order_number, total: ord.total_amount })}
                                className="btn-primary px-3.5 py-1.5 text-xs min-h-0"
                              >
                                Pay Now
                              </button>
                            ) : null}

                            <button
                              onClick={() => navigate('orders', { id: ord.order_number })}
                              className="btn-secondary px-3.5 py-1.5 text-xs min-h-0"
                            >
                              Track Order
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ORDERS TAB */}
            {activeTab === 'orders' && (
              <div className="bg-[#171D2A] rounded-2xl border border-[#263143] p-6 shadow-xl space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-[#263143]">
                  <div>
                    <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#F7FAFC]">
                      All Orders ({orders.length})
                    </h3>
                    <p className="text-xs text-[#718096]">
                      Track the escrow status and fulfillment progress of your transactions
                    </p>
                  </div>
                </div>

                {orders.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <Receipt className="w-10 h-10 text-[#718096] mx-auto" />
                    <p className="text-xs text-[#718096]">No orders found for this account.</p>
                    <button
                      onClick={() => navigate('games')}
                      className="btn-primary px-6 py-2.5 text-xs"
                    >
                      Browse Catalog
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#263143]">
                    {orders.map((ord) => (
                      <div key={ord.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-extrabold text-[#F7FAFC] text-sm font-mono">{ord.order_number}</span>
                            {getStatusBadge(ord.status)}
                          </div>
                          <p className="text-[11px] text-[#718096] mt-1">
                            {ord.created_at ? new Date(ord.created_at).toLocaleDateString() : 'Recent'} • Amount: <span className="font-bold text-[#F7FAFC]">₹{Number(ord.total_amount).toLocaleString('en-IN')}</span>
                          </p>
                        </div>

                        <div className="flex items-center space-x-2">
                          {['DELIVERED', 'COMPLETED'].includes(ord.status) && (
                            <button
                              onClick={() => navigate('delivery', { id: ord.order_number })}
                              className="btn-primary px-3.5 py-1.5 text-xs min-h-0"
                            >
                              <Key className="w-3.5 h-3.5" />
                              <span>Open Vault</span>
                            </button>
                          )}
                          <button
                            onClick={() => navigate('orders', { id: ord.order_number })}
                            className="btn-secondary px-3.5 py-1.5 text-xs min-h-0"
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* DIGITAL VAULT TAB */}
            {activeTab === 'deliveries' && (
              <div className="bg-[#171D2A] rounded-2xl border border-[#263143] p-6 shadow-xl space-y-4">
                <div className="pb-3 border-b border-[#263143]">
                  <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#F7FAFC]">
                    Digital Credentials Vault
                  </h3>
                  <p className="text-xs text-[#718096] mt-0.5">
                    Your unsealed game usernames, passwords, recovery codes, and digital keys
                  </p>
                </div>

                {deliveredOrders.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <Key className="w-10 h-10 text-[#718096] mx-auto" />
                    <p className="text-xs text-[#718096]">No digital credentials have been delivered yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {deliveredOrders.map((ord) => (
                      <div key={ord.id} className="p-5 rounded-2xl bg-[#171D2A] border border-[#263143] space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-extrabold text-sm text-[#F7FAFC] font-mono">{ord.order_number}</span>
                          <span className="badge-verified">
                            Unlocked
                          </span>
                        </div>
                        <p className="text-xs text-[#718096] line-clamp-1">{ord.customer_name || 'Delivered Item'}</p>
                        <button
                          onClick={() => navigate('delivery', { id: ord.order_number })}
                          className="btn-primary w-full py-2.5 text-xs"
                        >
                          <Key className="w-3.5 h-3.5" />
                          <span>Access Credentials</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* WISHLIST TAB */}
            {activeTab === 'wishlist' && (
              <div className="bg-[#171D2A] rounded-2xl border border-[#263143] p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#263143]">
                  <div>
                    <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#F7FAFC]">
                      My Wishlist ({wishlist.length})
                    </h3>
                    <p className="text-xs text-[#718096] mt-0.5">
                      Saved listings you are watching for price drops or inventory availability
                    </p>
                  </div>

                  {wishlist.length > 0 && (
                    <button
                      onClick={clearWishlist}
                      className="text-xs font-bold text-rose-400 hover:underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                {wishlist.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <Heart className="w-10 h-10 text-[#718096] mx-auto" />
                    <h4 className="font-heading font-bold text-sm text-[#F7FAFC]">Your Wishlist is Empty</h4>
                    <p className="text-xs text-[#718096] max-w-sm mx-auto">
                      Click the heart icon on any product card in the catalog to save listings for later.
                    </p>
                    <div className="pt-2">
                      <button
                        onClick={() => navigate('games')}
                        className="btn-primary px-6 py-2.5 text-xs"
                      >
                        Explore Games
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                    {wishlist.map((item) => (
                      <div key={item.id} className="flex flex-col bg-[#171D2A] border border-[#263143] rounded-2xl overflow-hidden shadow-lg hover:border-[#38465E] transition">
                        <ProductCard product={item} />
                        <div className="p-3 bg-[#1F2737] border-t border-[#263143] flex items-center justify-between gap-2">
                          <button
                            onClick={() => moveToCart(item)}
                            className="btn-primary flex-1 py-2 text-xs min-h-0"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Move to Cart</span>
                          </button>
                          <button
                            onClick={() => removeFromWishlist(item.id)}
                            className="p-2 text-[#718096] hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition cursor-pointer"
                            title="Remove from wishlist"
                            aria-label="Remove from wishlist"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SUPPORT DESK TAB */}
            {activeTab === 'support' && (
              <div className="bg-[#171D2A] rounded-2xl border border-[#263143] p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#263143]">
                  <div>
                    <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#F7FAFC]">
                      Support Desk ({tickets.length})
                    </h3>
                    <p className="text-xs text-[#718096] mt-0.5">
                      Need help with an order, verification, or credentials? Submit a ticket anytime.
                    </p>
                  </div>
                  <button
                    onClick={() => setSupportModalData({ isOpen: true, orderId: null })}
                    className="btn-primary px-4 py-2 text-xs min-h-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Ticket</span>
                  </button>
                </div>

                {tickets.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <Headphones className="w-10 h-10 text-[#718096] mx-auto" />
                    <p className="text-xs text-[#718096]">No support tickets filed. Our desk is ready if you need help.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#263143]">
                    {tickets.map(t => (
                      <div key={t.id} className="py-4 text-xs space-y-1.5">
                        <div className="flex justify-between font-bold">
                          <span className="text-[#F7FAFC] font-heading text-sm">{t.subject}</span>
                          <span className="badge-tag">
                            {t.status}
                          </span>
                        </div>
                        <p className="text-[#718096] leading-relaxed">{t.message}</p>
                        {t.admin_reply && (
                          <div className="mt-2 p-3 bg-[#1F2737] rounded-xl text-[#F7FAFC] font-medium border border-[#263143] space-y-1">
                            <span className="font-bold text-[#FFB800] block text-[10px] uppercase tracking-wider">
                              Support Desk Reply:
                            </span>
                            <p className="text-xs text-[#94A3B8]">{t.admin_reply}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SETTINGS / PROFILE TAB */}
            {activeTab === 'profile' && (
              <div className="bg-[#171D2A] rounded-2xl border border-[#263143] p-6 shadow-xl space-y-4">
                <div className="pb-3 border-b border-[#263143]">
                  <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#F7FAFC]">
                    Profile & Account Settings
                  </h3>
                  <p className="text-xs text-[#718096] mt-0.5">
                    Your personal customer details registered on ValorVault
                  </p>
                </div>

                <div className="space-y-4 text-xs max-w-md pt-2">
                  <div>
                    <label className="font-bold text-[#94A3B8] uppercase text-[11px] block mb-1.5">Full Name</label>
                    <input
                      type="text"
                      disabled
                      value={currentUser.name}
                      className="w-full bg-[#171D2A] border border-[#263143] rounded-xl p-3 text-xs text-[#718096] cursor-not-allowed opacity-80"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#94A3B8] uppercase text-[11px] block mb-1.5">Verified Email</label>
                    <input
                      type="email"
                      disabled
                      value={currentUser.email}
                      className="w-full bg-[#171D2A] border border-[#263143] rounded-xl p-3 text-xs text-[#718096] cursor-not-allowed opacity-80"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#94A3B8] uppercase text-[11px] block mb-1.5">Mobile Phone</label>
                    <input
                      type="text"
                      disabled
                      value={currentUser.phone || 'Not provided'}
                      className="w-full bg-[#171D2A] border border-[#263143] rounded-xl p-3 text-xs text-[#718096] cursor-not-allowed opacity-80"
                    />
                  </div>
                </div>
              </div>
            )}

          </main>
        </div>
      </div>
    </div>
  );
}
