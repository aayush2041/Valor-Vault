import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import {
  Check,
  Clock,
  ArrowRight,
  Key,
  Search,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  PackageCheck
} from 'lucide-react';

export default function OrderTrackingPage() {
  const { currentRoute, navigate, currentUser, showToast } = useStore();
  const orderRef = currentRoute.params?.id || currentRoute.params?.orderId || currentRoute.params?.orderNumber;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        if (orderRef) {
          const res = await api.getOrderByIdOrNumber(orderRef);
          if (res.success && res.order) {
            setOrder(res.order);
          } else {
            const fb = await api.getOrderByIdOrNumber('VV-10248');
            if (fb.success && fb.order) setOrder(fb.order);
          }
        } else {
          const email = currentUser?.email || '';
          const listRes = await api.getOrders({ email });
          if (listRes.success && listRes.orders.length > 0) {
            const first = await api.getOrderByIdOrNumber(listRes.orders[0].id);
            if (first.success && first.order) setOrder(first.order);
          } else {
            const fb = await api.getOrderByIdOrNumber('VV-10248');
            if (fb.success && fb.order) setOrder(fb.order);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();

    const interval = setInterval(() => {
      if (orderRef) {
        api.getOrderByIdOrNumber(orderRef).then(res => {
          if (res.success && res.order) setOrder(res.order);
        });
      }
    }, 6000);
    return () => clearInterval(interval);
  }, [orderRef, currentUser]);

  const handleSearchOrder = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      const res = await api.getOrderByIdOrNumber(searchQuery.trim());
      if (res.success && res.order) {
        setOrder(res.order);
        navigate('orders', { id: res.order.order_number });
      } else {
        showToast?.('Order not found. Please check your Order ID.', 'error');
      }
    } catch {
      showToast?.('Error searching order', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <div className="w-8 h-8 border-2 border-[#7C4DFF] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-slate-400 text-xs font-semibold">Tracking order status...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-[#0B0E14] min-h-[70vh] flex items-center justify-center py-16 px-4">
        <div className="max-w-md w-full text-center bg-[#121620] p-8 rounded-2xl border border-[#1E2536] space-y-4">
          <h2 className="text-xl font-heading font-black uppercase text-white">No Orders Found</h2>
          <p className="text-xs text-slate-400">
            Search by order reference number or browse verified games.
          </p>
          <button
            onClick={() => navigate('catalog')}
            className="px-6 py-3 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
          >
            Explore Catalog
          </button>
        </div>
      </div>
    );
  }

  // Active step
  let stepIndex = 0;
  if (['PAYMENT_SUBMITTED', 'PAYMENT_UNDER_REVIEW'].includes(order.status)) stepIndex = 1;
  if (['PAYMENT_CONFIRMED', 'PROCESSING'].includes(order.status)) stepIndex = 2;
  if (['DELIVERED', 'COMPLETED'].includes(order.status)) stepIndex = 3;
  if (order.status === 'PAYMENT_REJECTED') stepIndex = -1;

  const steps = [
    { title: 'Order Placed', desc: 'Awaiting manual payment' },
    { title: 'Payment Submitted', desc: 'Bank statement reconciliation' },
    { title: 'Admin Confirmed', desc: 'Escrow verification complete' },
    { title: 'Delivered', desc: 'Unlocked in digital vault' }
  ];

  return (
    <div className="bg-[#0B0E14] min-h-screen py-10 lg:py-16 text-slate-200 font-sans">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Search Bar */}
        <div className="bg-[#121620] border border-[#1E2536] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-heading font-black uppercase tracking-tight text-white">
              Order Tracking
            </h1>
            <p className="text-xs text-slate-400 font-sans">
              Real-time manual UTR reconciliation status
            </p>
          </div>

          <form onSubmit={handleSearchOrder} className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Order Number (e.g. VV-10248)..."
              className="w-full bg-[#0B0E14] border border-[#1E2536] focus:border-[#7C4DFF] text-xs font-semibold text-white pl-10 pr-3 py-2.5 rounded-xl outline-none font-mono placeholder:text-slate-600 transition"
            />
          </form>
        </div>

        {/* Order Details Card */}
        <div className="bg-[#121620] border border-[#1E2536] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#1E2536] gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Order Reference
              </span>
              <h2 className="text-2xl font-heading font-black text-white tracking-tight">
                {order.order_number}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Recipient: <span className="font-bold text-white">{order.customer_name}</span> ({order.customer_phone})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {['DELIVERED', 'COMPLETED'].includes(order.status) ? (
                <button
                  onClick={() => navigate('delivery', { id: order.order_number })}
                  className="px-6 py-3 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-black text-xs uppercase tracking-wider rounded-xl transition flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <Key className="w-4 h-4" />
                  <span>Open Digital Vault</span>
                </button>
              ) : order.status === 'PENDING_PAYMENT' ? (
                <button
                  onClick={() => navigate('payment', { orderId: order.id, orderNumber: order.order_number, total: order.total_amount })}
                  className="px-6 py-3 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-black text-xs uppercase tracking-wider rounded-xl transition flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <span>Pay Now (₹{Number(order.total_amount).toLocaleString('en-IN')})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Stepper */}
          {order.status === 'PAYMENT_REJECTED' ? (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-xl space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm uppercase">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
                <span>Payment Verification Rejected</span>
              </div>
              <p className="text-xs">
                {order.admin_notes || 'UTR reference could not be matched against current bank statements.'}
              </p>
            </div>
          ) : (
            <div className="py-2">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {steps.map((st, idx) => {
                  const isDone = stepIndex >= idx;
                  const isCurrent = stepIndex === idx;

                  return (
                    <div
                      key={idx}
                      className={`p-4 rounded-xl border transition-all ${
                        isCurrent
                          ? 'border-[#7C4DFF] bg-[#7C4DFF]/10 shadow-xs'
                          : isDone
                          ? 'border-emerald-500/40 bg-emerald-500/5'
                          : 'border-[#1E2536] bg-[#0B0E14] opacity-50'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            isDone
                              ? 'bg-emerald-500 text-white'
                              : isCurrent
                              ? 'bg-[#7C4DFF] text-white'
                              : 'border border-slate-600 text-slate-500'
                          }`}
                        >
                          {isDone ? '✓' : idx + 1}
                        </div>
                        <span className="font-heading font-bold text-xs uppercase text-white truncate">
                          {st.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-sans leading-tight">
                        {st.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Order Summary & UTR info */}
          <div className="p-4 bg-[#0B0E14] border border-[#1E2536] rounded-xl text-xs space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Total Amount:</span>
              <span className="font-heading font-black text-white text-base">
                ₹{Number(order.total_amount).toLocaleString('en-IN')}
              </span>
            </div>
            {order.payment_reference && (
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Submitted UTR Reference:</span>
                <span className="font-mono font-bold text-white bg-[#161B26] px-2 py-0.5 rounded border border-[#232B3E]">{order.payment_reference}</span>
              </div>
            )}
            <div className="flex justify-between items-center pt-1 border-t border-[#1E2536]">
              <span className="text-slate-400">Current Status:</span>
              <span className="font-bold uppercase tracking-wider text-[#A78BFA] bg-[#7C4DFF]/15 px-2.5 py-1 rounded-md border border-[#7C4DFF]/30 text-[11px]">
                {order.status}
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
