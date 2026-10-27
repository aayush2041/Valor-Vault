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
  Trash2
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
      <div className="bg-[#090A0F] min-h-[70vh] flex items-center justify-center py-16 px-4">
        <div className="max-w-md w-full text-center bg-[#12151F] p-8 rounded-3xl border border-[#222738] shadow-xl space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#8B5CF6]/20 text-[#8B5CF6] border border-[#8B5CF6]/30 flex items-center justify-center mx-auto">
            <User className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-heading font-extrabold uppercase text-[#F8FAFC]">Please Sign In</h2>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Sign in to access your digital customer vault, track live escrow payments, and manage orders.
          </p>
          <button
            onClick={() => navigate('login')}
            className="w-full py-3 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
          >
            Go to Login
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
        return <span className="bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Delivered</span>;
      case 'PAYMENT_CONFIRMED':
        return <span className="bg-blue-950/40 text-blue-400 border border-blue-500/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Confirmed</span>;
      case 'PAYMENT_SUBMITTED':
      case 'PAYMENT_UNDER_REVIEW':
        return <span className="bg-[#8B5CF6]/20 text-[#A78BFA] border border-[#8B5CF6]/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Under Review</span>;
      case 'PENDING_PAYMENT':
        return <span className="bg-amber-950/40 text-amber-400 border border-amber-500/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Payment Pending</span>;
      case 'PAYMENT_REJECTED':
      case 'REJECTED':
        return <span className="bg-rose-950/40 text-rose-400 border border-rose-500/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Rejected</span>;
      default:
        return <span className="bg-neutral-800 text-neutral-300 border border-neutral-700 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">{status}</span>;
    }
  };

  return (
    <div className="bg-[#090A0F] min-h-screen py-8 lg:py-12 text-[#F8FAFC]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* SIDEBAR (3 cols) */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="p-5 rounded-2xl bg-[#12151F] border border-[#222738] shadow-xl space-y-4">
              
              {/* User Profile Card */}
              <div className="flex items-center space-x-3 pb-4 border-b border-[#222738]">
                <img
                  src={currentUser.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(currentUser.name || 'User')}`}
                  alt={currentUser.name}
                  className="w-12 h-12 rounded-xl object-cover border border-[#222738] bg-[#0E1017]"
                />
                <div className="min-w-0">
                  <h3 className="font-heading font-extrabold text-sm text-[#F8FAFC] truncate">
                    {currentUser.name}
                  </h3>
                  <p className="text-[11px] text-[#94A3B8] truncate font-medium">
                    {currentUser.email}
                  </p>
                  <span className="inline-block text-[10px] font-bold text-[#A78BFA] bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 px-2 py-0.5 rounded-md mt-1">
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
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        isActive
                          ? 'bg-[#8B5CF6] text-white shadow-md'
                          : 'text-[#94A3B8] hover:bg-[#181C2A] hover:text-[#F8FAFC]'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{link.label}</span>
                      </div>
                      {link.count !== undefined && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          isActive ? 'bg-white/20 text-white' : 'bg-[#181C2A] text-[#94A3B8]'
                        }`}>
                          {link.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Logout button */}
              <div className="pt-2 border-t border-[#222738]">
                <button
                  onClick={logoutUser}
                  className="w-full flex items-center space-x-2.5 px-3.5 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-950/30 transition cursor-pointer"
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
                  <div className="p-5 rounded-2xl bg-[#12151F] border border-[#222738] shadow-xl">
                    <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Total Orders</span>
                    <p className="text-2xl font-heading font-extrabold text-[#F8FAFC] mt-1">{orders.length}</p>
                    <span className="text-[10px] text-emerald-400 font-semibold">{deliveredOrders.length} delivered</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#12151F] border border-[#222738] shadow-xl">
                    <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Total Spent</span>
                    <p className="text-2xl font-heading font-extrabold text-[#F8FAFC] mt-1">₹{totalSpent.toLocaleString('en-IN')}</p>
                    <span className="text-[10px] text-[#A78BFA] font-semibold">Escrow Protected</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#12151F] border border-[#222738] shadow-xl">
                    <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Digital Vault Items</span>
                    <p className="text-2xl font-heading font-extrabold text-[#8B5CF6] mt-1">{deliveredOrders.length}</p>
                    <span className="text-[10px] text-neutral-400 font-semibold">Active credentials</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#12151F] border border-[#222738] shadow-xl">
                    <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Support Desk</span>
                    <p className="text-2xl font-heading font-extrabold text-[#F8FAFC] mt-1">{tickets.length}</p>
                    <span className="text-[10px] text-emerald-400 font-semibold">24/7 priority</span>
                  </div>
                </div>

                {/* Recent Orders Card */}
                <div className="bg-[#12151F] rounded-2xl border border-[#222738] p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#222738]">
                    <h3 className="font-heading font-extrabold text-sm uppercase tracking-wider text-[#F8FAFC]">
                      Recent Orders
                    </h3>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-bold text-[#8B5CF6] hover:underline cursor-pointer"
                    >
                      View All →
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <div className="py-8 text-center text-xs text-[#94A3B8]">
                      No orders placed yet. Browse our catalog to place your first order.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#222738]">
                      {orders.slice(0, 5).map((ord) => (
                        <div key={ord.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-extrabold text-[#F8FAFC]">{ord.order_number}</span>
                              {getStatusBadge(ord.status)}
                            </div>
                            <p className="text-[11px] text-[#94A3B8] mt-0.5">
                              Total: <span className="font-bold text-[#F8FAFC]">₹{Number(ord.total_amount).toLocaleString('en-IN')}</span> • {ord.payment_method || 'UPI'}
                            </p>
                          </div>

                          <div className="flex items-center space-x-2">
                            {['DELIVERED', 'COMPLETED'].includes(ord.status) ? (
                              <button
                                onClick={() => navigate('delivery', { id: ord.order_number })}
                                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white font-bold text-xs flex items-center gap-1 shadow-md cursor-pointer"
                              >
                                <Key className="w-3.5 h-3.5" />
                                <span>Vault</span>
                              </button>
                            ) : ord.status === 'PENDING_PAYMENT' ? (
                              <button
                                onClick={() => navigate('payment', { orderId: ord.id, orderNumber: ord.order_number, total: ord.total_amount })}
                                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white font-bold text-xs shadow-md cursor-pointer"
                              >
                                Pay Now
                              </button>
                            ) : null}

                            <button
                              onClick={() => navigate('orders', { id: ord.order_number })}
                              className="px-3.5 py-1.5 rounded-xl border border-[#222738] text-[#CBD5E1] hover:text-white hover:border-[#8B5CF6] bg-[#181C2A] font-bold text-xs transition cursor-pointer"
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
              <div className="bg-[#12151F] rounded-2xl border border-[#222738] p-6 shadow-xl space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-[#222738]">
                  <div>
                    <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#F8FAFC]">
                      All Orders ({orders.length})
                    </h3>
                    <p className="text-xs text-[#94A3B8]">
                      Track the escrow status and fulfillment progress of your transactions
                    </p>
                  </div>
                </div>

                {orders.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <Receipt className="w-10 h-10 text-neutral-600 mx-auto" />
                    <p className="text-xs text-[#94A3B8]">No orders found for this account.</p>
                    <button
                      onClick={() => navigate('games')}
                      className="px-5 py-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
                    >
                      Browse Catalog
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#222738]">
                    {orders.map((ord) => (
                      <div key={ord.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-extrabold text-[#F8FAFC] text-sm">{ord.order_number}</span>
                            {getStatusBadge(ord.status)}
                          </div>
                          <p className="text-[11px] text-[#94A3B8] mt-1">
                            {ord.created_at ? new Date(ord.created_at).toLocaleDateString() : 'Recent'} • Amount: <span className="font-bold text-[#F8FAFC]">₹{Number(ord.total_amount).toLocaleString('en-IN')}</span>
                          </p>
                        </div>

                        <div className="flex items-center space-x-2">
                          {['DELIVERED', 'COMPLETED'].includes(ord.status) && (
                            <button
                              onClick={() => navigate('delivery', { id: ord.order_number })}
                              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-md"
                            >
                              <Key className="w-3.5 h-3.5" />
                              <span>Open Vault</span>
                            </button>
                          )}
                          <button
                            onClick={() => navigate('orders', { id: ord.order_number })}
                            className="px-3.5 py-1.5 rounded-xl border border-[#222738] hover:border-[#8B5CF6] font-bold text-xs text-[#CBD5E1] hover:text-white bg-[#181C2A] transition cursor-pointer"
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
              <div className="bg-[#12151F] rounded-2xl border border-[#222738] p-6 shadow-xl space-y-4">
                <div className="pb-3 border-b border-[#222738]">
                  <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#F8FAFC]">
                    Digital Credentials Vault
                  </h3>
                  <p className="text-xs text-[#94A3B8] mt-0.5">
                    Your unsealed game usernames, passwords, recovery codes, and digital keys
                  </p>
                </div>

                {deliveredOrders.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <Key className="w-10 h-10 text-neutral-600 mx-auto" />
                    <p className="text-xs text-[#94A3B8]">No digital credentials have been delivered yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {deliveredOrders.map((ord) => (
                      <div key={ord.id} className="p-5 rounded-2xl bg-[#0E1017] border border-[#222738] space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-extrabold text-sm text-[#F8FAFC]">{ord.order_number}</span>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#A78BFA] bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 px-2 py-0.5 rounded-md">
                            Unlocked
                          </span>
                        </div>
                        <p className="text-xs text-[#94A3B8] line-clamp-1">{ord.customer_name || 'Delivered Item'}</p>
                        <button
                          onClick={() => navigate('delivery', { id: ord.order_number })}
                          className="w-full py-2.5 bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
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
              <div className="bg-[#12151F] rounded-2xl border border-[#222738] p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#222738]">
                  <div>
                    <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#F8FAFC]">
                      My Wishlist ({wishlist.length})
                    </h3>
                    <p className="text-xs text-[#94A3B8] mt-0.5">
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
                    <Heart className="w-10 h-10 text-neutral-600 mx-auto" />
                    <h4 className="font-heading font-bold text-sm text-[#F8FAFC]">Your Wishlist is Empty</h4>
                    <p className="text-xs text-[#94A3B8] max-w-sm mx-auto">
                      Click the heart icon on any product card in the catalog to save listings for later.
                    </p>
                    <div className="pt-2">
                      <button
                        onClick={() => navigate('games')}
                        className="px-6 py-2.5 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
                      >
                        Explore Games
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                    {wishlist.map((item) => (
                      <div key={item.id} className="flex flex-col bg-[#0E1017] border border-[#222738] rounded-2xl overflow-hidden shadow-lg hover:border-[#8B5CF6]/50 transition">
                        <ProductCard product={item} />
                        <div className="p-3 bg-[#181C2A] border-t border-[#222738] flex items-center justify-between gap-2">
                          <button
                            onClick={() => moveToCart(item)}
                            className="flex-1 py-2 bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Move to Cart</span>
                          </button>
                          <button
                            onClick={() => removeFromWishlist(item.id)}
                            className="p-2 text-neutral-400 hover:text-rose-400 hover:bg-rose-950/30 rounded-xl transition cursor-pointer"
                            title="Remove from wishlist"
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
              <div className="bg-[#12151F] rounded-2xl border border-[#222738] p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#222738]">
                  <div>
                    <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#F8FAFC]">
                      Support Desk ({tickets.length})
                    </h3>
                    <p className="text-xs text-[#94A3B8] mt-0.5">
                      Need help with an order, verification, or credentials? Submit a ticket anytime.
                    </p>
                  </div>
                  <button
                    onClick={() => setSupportModalData({ order_id: null })}
                    className="px-4 py-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Ticket</span>
                  </button>
                </div>

                {tickets.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <Headphones className="w-10 h-10 text-neutral-600 mx-auto" />
                    <p className="text-xs text-[#94A3B8]">No support tickets filed. Our desk is ready if you need help.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#222738]">
                    {tickets.map(t => (
                      <div key={t.id} className="py-4 text-xs space-y-1.5">
                        <div className="flex justify-between font-bold">
                          <span className="text-[#F8FAFC] font-heading text-sm">{t.subject}</span>
                          <span className="text-[#A78BFA] uppercase font-bold text-[10px] bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 px-2 py-0.5 rounded">
                            {t.status}
                          </span>
                        </div>
                        <p className="text-[#94A3B8] leading-relaxed">{t.message}</p>
                        {t.admin_reply && (
                          <div className="mt-2 p-3 bg-[#181C2A] rounded-xl text-[#F8FAFC] font-medium border border-[#2A3146] space-y-1">
                            <span className="font-bold text-[#8B5CF6] block text-[10px] uppercase tracking-wider">
                              Support Desk Reply:
                            </span>
                            <p className="text-xs text-[#CBD5E1]">{t.admin_reply}</p>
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
              <div className="bg-[#12151F] rounded-2xl border border-[#222738] p-6 shadow-xl space-y-4">
                <div className="pb-3 border-b border-[#222738]">
                  <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#F8FAFC]">
                    Profile & Account Settings
                  </h3>
                  <p className="text-xs text-[#94A3B8] mt-0.5">
                    Your personal customer details registered on ValorVault
                  </p>
                </div>

                <div className="space-y-4 text-xs max-w-md pt-2">
                  <div>
                    <label className="font-bold text-[#CBD5E1] uppercase text-[11px] block mb-1.5">Full Name</label>
                    <input
                      type="text"
                      disabled
                      value={currentUser.name}
                      className="w-full bg-[#0E1017] border border-[#222738] rounded-xl p-3 text-xs text-[#94A3B8] cursor-not-allowed opacity-80"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#CBD5E1] uppercase text-[11px] block mb-1.5">Verified Email</label>
                    <input
                      type="email"
                      disabled
                      value={currentUser.email}
                      className="w-full bg-[#0E1017] border border-[#222738] rounded-xl p-3 text-xs text-[#94A3B8] cursor-not-allowed opacity-80"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#CBD5E1] uppercase text-[11px] block mb-1.5">Mobile Phone</label>
                    <input
                      type="text"
                      disabled
                      value={currentUser.phone || 'Not provided'}
                      className="w-full bg-[#0E1017] border border-[#222738] rounded-xl p-3 text-xs text-[#94A3B8] cursor-not-allowed opacity-80"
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
