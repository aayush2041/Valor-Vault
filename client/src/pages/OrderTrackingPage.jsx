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
  Receipt,
  RotateCw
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
            setOrder(null);
          }
        } else if (currentUser?.email) {
          const listRes = await api.getOrders({ email: currentUser.email });
          if (listRes.success && listRes.orders?.length > 0) {
            const first = await api.getOrderByIdOrNumber(listRes.orders[0].id);
            if (first.success && first.order) setOrder(first.order);
            else setOrder(null);
          } else {
            setOrder(null);
          }
        } else {
          setOrder(null);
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
      <div className="bg-[#0B0F14] min-h-[70vh] flex items-center justify-center px-4 py-24 text-center">
        <div className="space-y-3">
          <div className="w-10 h-10 border-2 border-[#25D3C0] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-[#718096] text-xs font-bold uppercase tracking-wider">Tracking Escrow Status...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-[#0B0F14] min-h-[70vh] flex items-center justify-center py-16 px-4">
        <div className="max-w-md w-full text-center bg-[#141A22] p-8 border border-[#27313D] rounded-2xl shadow-xl space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#202936] text-[#98A4B5] border border-[#27313D] flex items-center justify-center mx-auto">
            <Receipt className="w-7 h-7 text-[#25D3C0]" />
          </div>
          <h2 className="text-xl font-heading font-extrabold uppercase text-[#F4F7FA]">Order Not Found</h2>
          <p className="text-xs text-[#718096]">
            Search by order reference number or browse our verified gaming catalog.
          </p>
          <div className="pt-2 flex flex-col gap-3">
            <form onSubmit={handleSearchOrder} className="relative">
              <Search className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter Order ID (e.g. VV-10248)..."
                className="w-full bg-[#141A22] border border-[#27313D] focus:border-[#25D3C0] rounded-xl pl-10 pr-3 py-2.5 text-xs font-mono text-white placeholder-[#718096] outline-none transition"
              />
            </form>
            <button
              onClick={() => navigate('games')}
              className="btn-primary w-full py-2.5 text-xs"
            >
              Explore Catalog
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Active step
  let stepIndex = 0;
  if (['PAYMENT_SUBMITTED', 'PAYMENT_UNDER_REVIEW'].includes(order.status)) stepIndex = 1;
  if (['PAYMENT_CONFIRMED', 'PROCESSING'].includes(order.status)) stepIndex = 2;
  if (['DELIVERED', 'COMPLETED'].includes(order.status)) stepIndex = 3;
  if (order.status === 'PAYMENT_REJECTED' || order.status === 'REJECTED') stepIndex = -1;

  const steps = [
    { title: 'Order Placed', desc: 'Awaiting payment submission' },
    { title: 'UTR Submitted', desc: 'Escrow reconciliation in progress' },
    { title: 'Verified by Desk', desc: 'Escrow lock confirmed' },
    { title: 'Digital Unsealed', desc: 'Unlocked in customer vault' }
  ];

  return (
    <div className="bg-[#0B0F14] min-h-screen py-8 lg:py-12 text-[#F4F7FA]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Top Search Bar */}
        <div className="bg-[#141A22] border border-[#27313D] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#25D3C0]">
                Live Escrow Desk
              </span>
              <span className="w-2 h-2 rounded-full bg-[#25D3C0] animate-pulse" />
            </div>
            <h1 className="text-xl sm:text-2xl font-heading font-extrabold uppercase tracking-tight text-[#F4F7FA] mt-0.5">
              Live Order Tracker
            </h1>
            <p className="text-xs text-[#718096] mt-0.5">
              Real-time banking reconciliation and vault fulfillment status
            </p>
          </div>

          <form onSubmit={handleSearchOrder} className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Order (e.g. VV-10248)..."
              className="w-full bg-[#141A22] border border-[#27313D] focus:border-[#25D3C0] focus:ring-1 focus:ring-[#25D3C0]/30 rounded-xl pl-10 pr-3 py-2.5 text-xs font-mono text-white placeholder-[#718096] outline-none transition"
            />
          </form>
        </div>

        {/* Order Details Banner */}
        <div className="bg-[#141A22] border border-[#27313D] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#27313D] gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#718096]">
                Order Reference Number
              </span>
              <h2 className="text-2xl font-heading font-extrabold text-[#F4F7FA] tracking-tight font-mono">
                {order.order_number}
              </h2>
              <p className="text-xs text-[#718096] mt-0.5">
                Buyer: <span className="font-bold text-[#F4F7FA]">{order.customer_name}</span> ({order.customer_phone})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {['DELIVERED', 'COMPLETED'].includes(order.status) ? (
                <button
                  onClick={() => navigate('delivery', { id: order.order_number })}
                  className="btn-primary px-5 py-2.5 text-xs"
                >
                  <Key className="w-4 h-4" />
                  <span>Open Digital Vault</span>
                </button>
              ) : order.status === 'PENDING_PAYMENT' ? (
                <button
                  onClick={() => navigate('payment', { orderId: order.id, orderNumber: order.order_number, total: order.total_amount })}
                  className="btn-primary px-5 py-2.5 text-xs"
                >
                  <span>Pay Now (₹{Number(order.total_amount).toLocaleString('en-IN')})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Stepper */}
          {stepIndex === -1 ? (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm uppercase">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
                <span>Payment Verification Rejected</span>
              </div>
              <p className="text-xs text-rose-300/80 leading-relaxed">
                {order.rejection_reason || order.admin_notes || 'The submitted UTR number could not be reconciled in the bank statement. Please resubmit a valid payment screenshot.'}
              </p>
              <button
                onClick={() => navigate('payment', { orderId: order.id, orderNumber: order.order_number, total: order.total_amount })}
                className="mt-2 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
              >
                Resubmit Payment Details
              </button>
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
                          ? 'border-[#25D3C0] bg-[#25D3C0]/10 shadow-[0_4px_20px_rgba(45,212,191,0.1)]'
                          : isDone
                          ? 'border-emerald-500/30 bg-emerald-500/10'
                          : 'border-[#27313D] bg-[#141A22] opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            isDone
                              ? 'bg-[#25D3C0] text-[#0B0F14]'
                              : isCurrent
                              ? 'bg-[#25D3C0] text-[#0B0F14]'
                              : 'border border-[#27313D] text-[#718096]'
                          }`}
                        >
                          {isDone ? '✓' : idx + 1}
                        </div>
                        <span className="font-heading font-bold text-xs uppercase text-[#F4F7FA]">
                          {st.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#718096] font-sans leading-relaxed">
                        {st.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Order Summary & UTR info */}
          <div className="p-4 bg-[#141A22] border border-[#27313D] rounded-xl text-xs space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-[#718096]">Total Order Amount:</span>
              <span className="font-heading font-extrabold text-[#F4F7FA] text-sm">
                ₹{Number(order.total_amount).toLocaleString('en-IN')}
              </span>
            </div>
            {order.payment_method && (
              <div className="flex justify-between items-center">
                <span className="text-[#718096]">Payment Method:</span>
                <span className="font-semibold text-[#F4F7FA]">{order.payment_method}</span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="text-[#718096]">Escrow Status:</span>
              <span className="font-bold uppercase tracking-wider text-[11px] bg-[#202936] px-2.5 py-0.5 rounded border border-[#27313D] text-[#25D3C0]">
                {order.status}
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
