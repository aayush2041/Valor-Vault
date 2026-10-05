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
      <div className="bg-[#FFFFFF] min-h-[70vh] flex items-center justify-center py-16 px-4">
        <div className="max-w-md w-full text-center bg-white p-8 rounded-3xl border border-[#E4E4E7] shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#F1ECFF] text-[#7C4DFF] flex items-center justify-center mx-auto">
            <User className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-heading font-extrabold uppercase text-[#09090B]">Please Sign In</h2>
          <p className="text-xs text-[#52525B] leading-relaxed">
            Sign in to access your digital customer vault, track live escrow payments, and manage orders.
          </p>
          <button
            onClick={() => navigate('login')}
            className="btn-primary w-full text-xs font-bold uppercase tracking-wider py-3"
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
        return <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Delivered</span>;
      case 'PAYMENT_CONFIRMED':
        return <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Confirmed</span>;
      case 'PAYMENT_SUBMITTED':
      case 'PAYMENT_UNDER_REVIEW':
        return <span className="bg-[#F1ECFF] text-[#7C4DFF] border border-[#7C4DFF]/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Under Review</span>;
      case 'PENDING_PAYMENT':
        return <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Payment Pending</span>;
      case 'PAYMENT_REJECTED':
      case 'REJECTED':
        return <span className="bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">Rejected</span>;
      default:
        return <span className="bg-neutral-100 text-neutral-700 border border-neutral-200 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">{status}</span>;
    }
  };

  return (
    <div className="bg-[#FAFAFA] min-h-screen py-8 lg:py-12 text-[#09090B]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* SIDEBAR (3 cols) */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
              
              {/* User Profile Card */}
              <div className="flex items-center space-x-3 pb-4 border-b border-[#F4F4F5]">
                <img
                  src={currentUser.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(currentUser.name || 'User')}`}
                  alt={currentUser.name}
                  className="w-12 h-12 rounded-xl object-cover border border-[#E4E4E7] bg-neutral-100"
                />
                <div className="min-w-0">
                  <h3 className="font-heading font-extrabold text-sm text-[#09090B] truncate">
                    {currentUser.name}
                  </h3>
                  <p className="text-[11px] text-[#71717A] truncate font-medium">
                    {currentUser.email}
                  </p>
                  <span className="inline-block text-[10px] font-bold text-[#7C4DFF] bg-[#F1ECFF] px-2 py-0.5 rounded-md mt-1">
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
                          ? 'bg-[#F1ECFF] text-[#7C4DFF]'
                          : 'text-[#52525B] hover:bg-neutral-50 hover:text-[#09090B]'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{link.label}</span>
                      </div>
                      {link.count !== undefined && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          isActive ? 'bg-[#7C4DFF] text-white' : 'bg-neutral-100 text-[#71717A]'
                        }`}>
                          {link.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Logout button */}
              <div className="pt-2 border-t border-[#F4F4F5]">
                <button
                  onClick={logoutUser}
                  className="w-full flex items-center space-x-2.5 px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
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
                  <div className="p-5 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs">
                    <span className="text-[11px] font-bold text-[#71717A] uppercase tracking-wider">Total Orders</span>
                    <p className="text-2xl font-heading font-extrabold text-[#09090B] mt-1">{orders.length}</p>
                    <span className="text-[10px] text-emerald-600 font-semibold">{deliveredOrders.length} delivered</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs">
                    <span className="text-[11px] font-bold text-[#71717A] uppercase tracking-wider">Total Spent</span>
                    <p className="text-2xl font-heading font-extrabold text-[#09090B] mt-1">₹{totalSpent.toLocaleString('en-IN')}</p>
                    <span className="text-[10px] text-[#7C4DFF] font-semibold">Escrow Protected</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs">
                    <span className="text-[11px] font-bold text-[#71717A] uppercase tracking-wider">Digital Vault Items</span>
                    <p className="text-2xl font-heading font-extrabold text-[#7C4DFF] mt-1">{deliveredOrders.length}</p>
                    <span className="text-[10px] text-zinc-500 font-semibold">Active credentials</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs">
                    <span className="text-[11px] font-bold text-[#71717A] uppercase tracking-wider">Support Desk</span>
                    <p className="text-2xl font-heading font-extrabold text-[#09090B] mt-1">{tickets.length}</p>
                    <span className="text-[10px] text-emerald-600 font-semibold">24/7 priority</span>
                  </div>
                </div>

                {/* Recent Orders Card */}
                <div className="bg-white rounded-2xl border border-[#E4E4E7] p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#F4F4F5]">
                    <h3 className="font-heading font-extrabold text-sm uppercase tracking-wider text-[#09090B]">
                      Recent Orders
                    </h3>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-bold text-[#7C4DFF] hover:underline cursor-pointer"
                    >
                      View All →
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <div className="py-8 text-center text-xs text-[#71717A]">
                      No orders placed yet. Browse our catalog to place your first order.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#F4F4F5]">
                      {orders.slice(0, 5).map((ord) => (
                        <div key={ord.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-extrabold text-[#09090B]">{ord.order_number}</span>
                              {getStatusBadge(ord.status)}
                            </div>
                            <p className="text-[11px] text-[#71717A] mt-0.5">
                              Total: <span className="font-bold text-[#09090B]">₹{Number(ord.total_amount).toLocaleString('en-IN')}</span> • {ord.payment_method || 'UPI'}
                            </p>
                          </div>

                          <div className="flex items-center space-x-2">
                            {['DELIVERED', 'COMPLETED'].includes(ord.status) ? (
                              <button
                                onClick={() => navigate('delivery', { id: ord.order_number })}
                                className="px-3.5 py-1.5 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer"
                              >
                                <Key className="w-3.5 h-3.5" />
                                <span>Vault</span>
                              </button>
                            ) : ord.status === 'PENDING_PAYMENT' ? (
                              <button
                                onClick={() => navigate('payment', { orderId: ord.id, orderNumber: ord.order_number, total: ord.total_amount })}
                                className="px-3.5 py-1.5 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold text-xs shadow-2xs cursor-pointer"
                              >
                                Pay Now
                              </button>
                            ) : null}

                            <button
                              onClick={() => navigate('orders', { id: ord.order_number })}
                              className="px-3.5 py-1.5 rounded-xl border border-[#E4E4E7] text-[#52525B] hover:text-[#09090B] hover:border-[#09090B] font-bold text-xs transition cursor-pointer"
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
              <div className="bg-white rounded-2xl border border-[#E4E4E7] p-6 shadow-xs space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-[#F4F4F5]">
                  <div>
                    <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#09090B]">
                      All Orders ({orders.length})
                    </h3>
                    <p className="text-xs text-[#71717A]">
                      Track the escrow status and fulfillment progress of your transactions
                    </p>
                  </div>
                </div>

                {orders.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <Receipt className="w-10 h-10 text-zinc-300 mx-auto" />
                    <p className="text-xs text-[#71717A]">No orders found for this account.</p>
                    <button
                      onClick={() => navigate('games')}
                      className="btn-primary text-xs font-bold uppercase tracking-wider px-5 py-2"
                    >
                      Browse Catalog
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#F4F4F5]">
                    {orders.map((ord) => (
                      <div key={ord.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-extrabold text-[#09090B] text-sm">{ord.order_number}</span>
                            {getStatusBadge(ord.status)}
                          </div>
                          <p className="text-[11px] text-[#71717A] mt-1">
                            {ord.created_at ? new Date(ord.created_at).toLocaleDateString() : 'Recent'} • Amount: <span className="font-bold text-[#09090B]">₹{Number(ord.total_amount).toLocaleString('en-IN')}</span>
                          </p>
                        </div>

                        <div className="flex items-center space-x-2">
                          {['DELIVERED', 'COMPLETED'].includes(ord.status) && (
                            <button
                              onClick={() => navigate('delivery', { id: ord.order_number })}
                              className="px-3.5 py-1.5 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                            >
                              <Key className="w-3.5 h-3.5" />
                              <span>Open Vault</span>
                            </button>
                          )}
                          <button
                            onClick={() => navigate('orders', { id: ord.order_number })}
                            className="px-3.5 py-1.5 rounded-xl border border-[#E4E4E7] hover:border-[#09090B] font-bold text-xs text-[#52525B] hover:text-[#09090B] transition cursor-pointer"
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
              <div className="bg-white rounded-2xl border border-[#E4E4E7] p-6 shadow-xs space-y-4">
                <div className="pb-3 border-b border-[#F4F4F5]">
                  <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#09090B]">
                    Digital Credentials Vault
                  </h3>
                  <p className="text-xs text-[#71717A] mt-0.5">
                    Your unsealed game usernames, passwords, recovery codes, and digital keys
                  </p>
                </div>

                {deliveredOrders.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <Key className="w-10 h-10 text-zinc-300 mx-auto" />
                    <p className="text-xs text-[#71717A]">No digital credentials have been delivered yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {deliveredOrders.map((ord) => (
                      <div key={ord.id} className="p-5 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-extrabold text-sm text-[#09090B]">{ord.order_number}</span>
                          <span className="badge-verified">
                            Unlocked
                          </span>
                        </div>
                        <p className="text-xs text-[#52525B] line-clamp-1">{ord.customer_name || 'Delivered Item'}</p>
                        <button
                          onClick={() => navigate('delivery', { id: ord.order_number })}
                          className="btn-primary w-full text-xs font-bold uppercase tracking-wider py-2.5"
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
              <div className="bg-white rounded-2xl border border-[#E4E4E7] p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#F4F4F5]">
                  <div>
                    <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#09090B]">
                      My Wishlist ({wishlist.length})
                    </h3>
                    <p className="text-xs text-[#71717A] mt-0.5">
                      Saved listings you are watching for price drops or inventory availability
                    </p>
                  </div>

                  {wishlist.length > 0 && (
                    <button
                      onClick={clearWishlist}
                      className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                {wishlist.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <Heart className="w-10 h-10 text-zinc-300 mx-auto" />
                    <h4 className="font-heading font-bold text-sm text-[#09090B]">Your Wishlist is Empty</h4>
                    <p className="text-xs text-[#52525B] max-w-sm mx-auto">
                      Click the heart icon on any product card in the catalog to save listings for later.
                    </p>
                    <div className="pt-2">
                      <button
                        onClick={() => navigate('games')}
                        className="btn-primary text-xs font-bold uppercase tracking-wider px-6 py-2.5"
                      >
                        Explore Games
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                    {wishlist.map((item) => (
                      <div key={item.id} className="flex flex-col bg-white border border-[#E4E4E7] rounded-2xl overflow-hidden shadow-xs hover:border-[#7C4DFF]/40 transition">
                        <ProductCard product={item} />
                        <div className="p-3 bg-[#FAFAFA] border-t border-[#F4F4F5] flex items-center justify-between gap-2">
                          <button
                            onClick={() => moveToCart(item)}
                            className="flex-1 py-2 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Move to Cart</span>
                          </button>
                          <button
                            onClick={() => removeFromWishlist(item.id)}
                            className="p-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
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
              <div className="bg-white rounded-2xl border border-[#E4E4E7] p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#F4F4F5]">
                  <div>
                    <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#09090B]">
                      Support Desk ({tickets.length})
                    </h3>
                    <p className="text-xs text-[#71717A] mt-0.5">
                      Need help with an order, verification, or credentials? Submit a ticket anytime.
                    </p>
                  </div>
                  <button
                    onClick={() => setSupportModalData({ order_id: null })}
                    className="btn-primary text-xs font-bold uppercase tracking-wider px-4 py-2"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Ticket</span>
                  </button>
                </div>

                {tickets.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <Headphones className="w-10 h-10 text-zinc-300 mx-auto" />
                    <p className="text-xs text-[#71717A]">No support tickets filed. Our desk is ready if you need help.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#F4F4F5]">
                    {tickets.map(t => (
                      <div key={t.id} className="py-4 text-xs space-y-1.5">
                        <div className="flex justify-between font-bold">
                          <span className="text-[#09090B] font-heading text-sm">{t.subject}</span>
                          <span className="text-[#7C4DFF] uppercase font-bold text-[10px] bg-[#F1ECFF] px-2 py-0.5 rounded">
                            {t.status}
                          </span>
                        </div>
                        <p className="text-[#52525B] leading-relaxed">{t.message}</p>
                        {t.admin_reply && (
                          <div className="mt-2 p-3 bg-[#F1ECFF]/60 rounded-xl text-[#09090B] font-medium border border-[#7C4DFF]/20 space-y-1">
                            <span className="font-bold text-[#7C4DFF] block text-[10px] uppercase tracking-wider">
                              Support Desk Reply:
                            </span>
                            <p className="text-xs text-[#09090B]">{t.admin_reply}</p>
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
              <div className="bg-white rounded-2xl border border-[#E4E4E7] p-6 shadow-xs space-y-4">
                <div className="pb-3 border-b border-[#F4F4F5]">
                  <h3 className="font-heading font-extrabold text-base uppercase tracking-tight text-[#09090B]">
                    Profile & Account Settings
                  </h3>
                  <p className="text-xs text-[#71717A] mt-0.5">
                    Your personal customer details registered on ValorVault
                  </p>
                </div>

                <div className="space-y-4 text-xs max-w-md pt-2">
                  <div>
                    <label className="font-bold text-[#71717A] uppercase text-[11px] block mb-1.5">Full Name</label>
                    <input
                      type="text"
                      disabled
                      value={currentUser.name}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#71717A] uppercase text-[11px] block mb-1.5">Verified Email</label>
                    <input
                      type="email"
                      disabled
                      value={currentUser.email}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#71717A] uppercase text-[11px] block mb-1.5">Mobile Phone</label>
                    <input
                      type="text"
                      disabled
                      value={currentUser.phone || 'Not provided'}
                      className="input-field"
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
