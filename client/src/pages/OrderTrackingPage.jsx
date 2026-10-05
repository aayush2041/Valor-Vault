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
  Receipt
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
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <div className="w-8 h-8 border-2 border-[#7C4DFF] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-[#71717A] text-xs font-semibold">Tracking escrow status...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-white min-h-[70vh] flex items-center justify-center py-16 px-4">
        <div className="max-w-md w-full text-center bg-white p-8 border border-[#E4E4E7] rounded-3xl shadow-xs space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#F1ECFF] text-[#7C4DFF] flex items-center justify-center mx-auto">
            <Receipt className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-heading font-extrabold uppercase text-[#09090B]">No Orders Found</h2>
          <p className="text-xs text-[#52525B]">
            Search by order reference number or browse our verified games catalog.
          </p>
          <button
            onClick={() => navigate('games')}
            className="btn-primary w-full text-xs font-bold uppercase tracking-wider py-3"
          >
            Explore Games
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
  if (order.status === 'PAYMENT_REJECTED' || order.status === 'REJECTED') stepIndex = -1;

  const steps = [
    { title: 'Order Placed', desc: 'Awaiting payment submission' },
    { title: 'UTR Submitted', desc: 'Escrow reconciliation in progress' },
    { title: 'Verified by Desk', desc: 'Escrow lock confirmed' },
    { title: 'Digital Unsealed', desc: 'Unlocked in customer vault' }
  ];

  return (
    <div className="bg-[#FAFAFA] min-h-screen py-8 lg:py-12 text-[#09090B]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Top Search Bar */}
        <div className="bg-white border border-[#E4E4E7] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#7C4DFF]">
              Escrow Desk
            </span>
            <h1 className="text-xl sm:text-2xl font-heading font-extrabold uppercase tracking-tight text-[#09090B] mt-0.5">
              Live Order Tracker
            </h1>
            <p className="text-xs text-[#71717A] mt-0.5">
              Real-time banking reconciliation and vault fulfillment status
            </p>
          </div>

          <form onSubmit={handleSearchOrder} className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Order (e.g. VV-10248)..."
              className="input-field pl-10 pr-3 py-2 text-xs font-mono"
            />
          </form>
        </div>

        {/* Order Details Banner */}
        <div className="bg-white border border-[#E4E4E7] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#F4F4F5] gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                Order Reference Number
              </span>
              <h2 className="text-2xl font-heading font-extrabold text-[#09090B] tracking-tight">
                {order.order_number}
              </h2>
              <p className="text-xs text-[#52525B] mt-0.5">
                Buyer: <span className="font-bold text-[#09090B]">{order.customer_name}</span> ({order.customer_phone})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {['DELIVERED', 'COMPLETED'].includes(order.status) ? (
                <button
                  onClick={() => navigate('delivery', { id: order.order_number })}
                  className="btn-primary text-xs font-bold uppercase tracking-wider px-5 py-2.5"
                >
                  <Key className="w-4 h-4" />
                  <span>Open Digital Vault</span>
                </button>
              ) : order.status === 'PENDING_PAYMENT' ? (
                <button
                  onClick={() => navigate('payment', { orderId: order.id, orderNumber: order.order_number, total: order.total_amount })}
                  className="btn-primary text-xs font-bold uppercase tracking-wider px-5 py-2.5"
                >
                  <span>Pay Now (₹{Number(order.total_amount).toLocaleString('en-IN')})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Stepper */}
          {stepIndex === -1 ? (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-900 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm uppercase">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <span>Payment Verification Rejected</span>
              </div>
              <p className="text-xs text-rose-700 leading-relaxed">
                {order.rejection_reason || order.admin_notes || 'The submitted UTR number could not be reconciled in the bank statement. Please resubmit a valid payment screenshot.'}
              </p>
              <button
                onClick={() => navigate('payment', { orderId: order.id, orderNumber: order.order_number, total: order.total_amount })}
                className="mt-2 btn-primary text-xs font-bold uppercase tracking-wider px-4 py-2"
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
                          ? 'border-2 border-[#7C4DFF] bg-[#F1ECFF]/40 shadow-xs'
                          : isDone
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-[#E4E4E7] bg-neutral-50/50 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            isDone
                              ? 'bg-emerald-600 text-white'
                              : isCurrent
                              ? 'bg-[#7C4DFF] text-white'
                              : 'border border-[#E4E4E7] text-[#71717A]'
                          }`}
                        >
                          {isDone ? '✓' : idx + 1}
                        </div>
                        <span className="font-heading font-bold text-xs uppercase text-[#09090B]">
                          {st.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#52525B] font-sans leading-relaxed">
                        {st.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Order Summary & UTR info */}
          <div className="p-4 bg-[#FAFAFA] border border-[#E4E4E7] rounded-xl text-xs space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-[#71717A]">Total Amount:</span>
              <span className="font-heading font-extrabold text-[#09090B] text-sm">
                ₹{Number(order.total_amount).toLocaleString('en-IN')}
              </span>
            </div>
            {order.payment_method && (
              <div className="flex justify-between items-center">
                <span className="text-[#71717A]">Payment Method:</span>
                <span className="font-semibold text-[#09090B]">{order.payment_method}</span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="text-[#71717A]">Escrow Status:</span>
              <span className="font-bold uppercase tracking-wider text-[11px] bg-white px-2.5 py-0.5 rounded border border-[#E4E4E7] text-[#7C4DFF]">
                {order.status}
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
