import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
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
  Settings
} from 'lucide-react';

export default function AccountDashboardPage() {
  const {
    currentUser,
    logoutUser,
    currentRoute,
    navigate,
    setSupportModalData,
    addToast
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
        if (ordersRes.success) setOrders(ordersRes.orders);
        if (ticketsRes.success) setTickets(ticketsRes.tickets);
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
      <div className="bg-[#0B0E14] min-h-[70vh] flex items-center justify-center py-16 px-4">
        <div className="max-w-md w-full text-center bg-[#121620] p-8 rounded-2xl border border-[#1E2536] space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#7C4DFF]/15 text-[#A78BFA] flex items-center justify-center mx-auto border border-[#7C4DFF]/30">
            <User className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-heading font-black text-white uppercase">Please Sign In</h2>
          <p className="text-xs text-slate-400">
            Sign in to view your dashboard, orders, and unlocked digital vault.
          </p>
          <button
            onClick={() => navigate('login')}
            className="px-6 py-2.5 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white text-xs font-bold uppercase tracking-wider transition shadow-md"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const deliveredOrders = orders.filter((o) => ['DELIVERED', 'COMPLETED'].includes(o.status));
  const pendingOrders = orders.filter((o) => ['PENDING_PAYMENT', 'PAYMENT_SUBMITTED'].includes(o.status));
  const totalSpent = orders
    .filter((o) => ['PAYMENT_CONFIRMED', 'DELIVERED', 'COMPLETED'].includes(o.status))
    .reduce((sum, o) => sum + (o.total_amount || 0), 0);

  const sidebarLinks = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'orders', label: 'My Orders', icon: Receipt, count: orders.length },
    { id: 'deliveries', label: 'Digital Vault', icon: Key, count: deliveredOrders.length },
    { id: 'support', label: 'Support Desk', icon: Headphones, count: tickets.length },
    { id: 'profile', label: 'Settings', icon: Settings }
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'DELIVERED':
      case 'COMPLETED':
        return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md">Delivered</span>;
      case 'PAYMENT_CONFIRMED':
        return <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md">Confirmed</span>;
      case 'PAYMENT_SUBMITTED':
        return <span className="bg-[#7C4DFF]/15 text-[#A78BFA] border border-[#7C4DFF]/30 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md">Under Review</span>;
      case 'PENDING_PAYMENT':
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md">Payment Pending</span>;
      case 'PAYMENT_REJECTED':
        return <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md">Rejected</span>;
      default:
        return <span className="bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md">{status}</span>;
    }
  };

  return (
    <div className="bg-[#0B0E14] min-h-screen py-10 lg:py-16 text-slate-200 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* SIDEBAR (3 cols) */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="p-5 rounded-2xl bg-[#121620] border border-[#1E2536] space-y-4">
              {/* User Profile Card */}
              <div className="flex items-center space-x-3 pb-4 border-b border-[#1E2536]">
                <div className="w-12 h-12 rounded-xl bg-[#7C4DFF]/20 text-[#A78BFA] border border-[#7C4DFF]/30 flex items-center justify-center font-bold text-lg">
                  {currentUser.name ? currentUser.name[0].toUpperCase() : 'U'}
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-sm text-white truncate">
                    {currentUser.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 truncate font-medium">
                    {currentUser.email}
                  </p>
                  <span className="inline-block text-[10px] font-bold text-[#A78BFA] bg-[#7C4DFF]/15 border border-[#7C4DFF]/30 px-2 py-0.5 rounded-md mt-1">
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
                          ? 'bg-[#1E2536] text-white border border-[#2A344A]'
                          : 'text-slate-400 hover:bg-[#161B26] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <Icon className="w-4 h-4 text-[#A78BFA]" />
                        <span>{link.label}</span>
                      </div>
                      {link.count !== undefined && (
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                          isActive ? 'bg-[#7C4DFF] text-white' : 'bg-[#1E2536] text-slate-400'
                        }`}>
                          {link.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Logout button */}
              <div className="pt-2 border-t border-[#1E2536]">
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
                  <div className="p-5 rounded-2xl bg-[#121620] border border-[#1E2536]">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Orders</span>
                    <p className="text-2xl font-heading font-black text-white mt-1">{orders.length}</p>
                    <span className="text-[10px] text-emerald-400 font-semibold">{deliveredOrders.length} delivered</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#121620] border border-[#1E2536]">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Spent</span>
                    <p className="text-2xl font-heading font-black text-white mt-1">₹{totalSpent.toLocaleString('en-IN')}</p>
                    <span className="text-[10px] text-[#A78BFA] font-semibold">Bank Escrow Verified</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#121620] border border-[#1E2536]">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Digital Vault Items</span>
                    <p className="text-2xl font-heading font-black text-[#A78BFA] mt-1">{deliveredOrders.length}</p>
                    <span className="text-[10px] text-slate-400 font-semibold">Active licenses</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#121620] border border-[#1E2536]">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Support Tickets</span>
                    <p className="text-2xl font-heading font-black text-white mt-1">{tickets.length}</p>
                    <span className="text-[10px] text-emerald-400 font-semibold">24/7 desk ready</span>
                  </div>
                </div>

                {/* Recent Orders Card */}
                <div className="bg-[#121620] rounded-2xl border border-[#1E2536] p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#1E2536]">
                    <h3 className="font-heading font-black text-sm uppercase tracking-wider text-white">
                      Recent Orders
                    </h3>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-bold text-[#A78BFA] hover:text-white transition"
                    >
                      View All →
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">No orders placed yet.</p>
                  ) : (
                    <div className="divide-y divide-[#1E2536]">
                      {orders.slice(0, 5).map((ord) => (
                        <div key={ord.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-mono font-bold text-white">{ord.order_number}</span>
                              {getStatusBadge(ord.status)}
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {ord.primary_item || 'Gaming Marketplace Item'} • Total: <span className="font-bold text-white">₹{ord.total_amount}</span>
                            </p>
                          </div>

                          <div className="flex items-center space-x-2">
                            {['DELIVERED', 'COMPLETED'].includes(ord.status) ? (
                              <button
                                onClick={() => navigate('delivery', { id: ord.order_number })}
                                className="px-3.5 py-1.5 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <Key className="w-3.5 h-3.5" />
                                <span>Vault</span>
                              </button>
                            ) : ord.status === 'PENDING_PAYMENT' ? (
                              <button
                                onClick={() => navigate('payment', { orderId: ord.id, orderNumber: ord.order_number, total: ord.total_amount })}
                                className="px-3.5 py-1.5 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold text-xs transition cursor-pointer"
                              >
                                Pay Now
                              </button>
                            ) : null}

                            <button
                              onClick={() => navigate('orders', { id: ord.order_number })}
                              className="px-3 py-1.5 rounded-xl border border-[#232B3E] bg-[#161B26] text-slate-300 hover:text-white font-bold text-xs transition"
                            >
                              Track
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
              <div className="bg-[#121620] rounded-2xl border border-[#1E2536] p-6 space-y-4">
                <h3 className="font-heading font-black text-base text-white uppercase">All Orders</h3>
                <div className="divide-y divide-[#1E2536]">
                  {orders.map((ord) => (
                    <div key={ord.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-bold text-white">{ord.order_number}</span>
                          {getStatusBadge(ord.status)}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {ord.created_at ? new Date(ord.created_at).toLocaleDateString() : 'Recent'} • Amount: ₹{ord.total_amount}
                        </p>
                      </div>

                      <div className="flex items-center space-x-2">
                        {['DELIVERED', 'COMPLETED'].includes(ord.status) && (
                          <button
                            onClick={() => navigate('delivery', { id: ord.order_number })}
                            className="px-3 py-1.5 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold transition"
                          >
                            Open Vault
                          </button>
                        )}
                        <button
                          onClick={() => navigate('orders', { id: ord.order_number })}
                          className="px-3 py-1.5 rounded-xl border border-[#232B3E] bg-[#161B26] font-bold text-slate-300 hover:text-white transition"
                        >
                          View Status
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* DELIVERIES / DIGITAL VAULT TAB */}
            {activeTab === 'deliveries' && (
              <div className="bg-[#121620] rounded-2xl border border-[#1E2536] p-6 space-y-4">
                <h3 className="font-heading font-black text-base text-white uppercase">Digital Vault Deliveries</h3>
                <p className="text-xs text-slate-400">
                  Access your delivered game credentials, keys, and warranty certificates.
                </p>

                {deliveredOrders.length === 0 ? (
                  <p className="text-xs text-slate-400 py-8 text-center">No delivered assets yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {deliveredOrders.map((ord) => (
                      <div key={ord.id} className="p-4 rounded-xl bg-[#0B0E14] border border-[#1E2536] space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-mono font-bold text-white">{ord.order_number}</span>
                          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                            Unlocked
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-1">{ord.primary_item || 'Account Credentials'}</p>
                        <button
                          onClick={() => navigate('delivery', { id: ord.order_number })}
                          className="w-full py-2 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
                        >
                          <Key className="w-3.5 h-3.5" />
                          <span>View Credentials</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SUPPORT DESK TAB */}
            {activeTab === 'support' && (
              <div className="bg-[#121620] rounded-2xl border border-[#1E2536] p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#1E2536]">
                  <h3 className="font-heading font-black text-base text-white uppercase">Support Tickets</h3>
                  <button
                    onClick={() => setSupportModalData({ order_id: null })}
                    className="px-4 py-2 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-bold text-xs flex items-center gap-1.5 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Ticket</span>
                  </button>
                </div>

                {tickets.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">No open support tickets.</p>
                ) : (
                  <div className="divide-y divide-[#1E2536]">
                    {tickets.map(t => (
                      <div key={t.id} className="py-3 text-xs space-y-1">
                        <div className="flex justify-between font-bold">
                          <span className="text-white">{t.subject}</span>
                          <span className="text-[#A78BFA] uppercase text-[10px] bg-[#7C4DFF]/15 border border-[#7C4DFF]/30 px-2 py-0.5 rounded">{t.status}</span>
                        </div>
                        <p className="text-slate-400">{t.message}</p>
                        {t.admin_reply && (
                          <div className="mt-2 p-2.5 bg-[#0B0E14] border border-[#1E2536] rounded-xl text-slate-300 font-medium">
                            <span className="font-bold text-[#A78BFA] block text-[10px]">Admin Reply:</span>
                            {t.admin_reply}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PROFILE / SETTINGS TAB */}
            {activeTab === 'profile' && (
              <div className="bg-[#121620] rounded-2xl border border-[#1E2536] p-6 space-y-4">
                <h3 className="font-heading font-black text-base text-white uppercase">Profile Settings</h3>
                <div className="space-y-3 text-xs max-w-md">
                  <div>
                    <label className="font-bold text-slate-400 block mb-1 uppercase tracking-wider text-[11px]">Name</label>
                    <input
                      type="text"
                      disabled
                      value={currentUser.name}
                      className="w-full bg-[#0B0E14] border border-[#1E2536] rounded-xl px-3 py-2 font-bold text-white"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-400 block mb-1 uppercase tracking-wider text-[11px]">Email</label>
                    <input
                      type="email"
                      disabled
                      value={currentUser.email}
                      className="w-full bg-[#0B0E14] border border-[#1E2536] rounded-xl px-3 py-2 font-bold text-white"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-400 block mb-1 uppercase tracking-wider text-[11px]">Phone</label>
                    <input
                      type="text"
                      disabled
                      value={currentUser.phone || '+91 98112 23344'}
                      className="w-full bg-[#0B0E14] border border-[#1E2536] rounded-xl px-3 py-2 font-bold text-white"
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
