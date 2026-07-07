import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ordersApi, paymentsApi, addressApi } from '../api';
import { formatPrice } from '../utils/helpers';
import Button from '../components/ui/Button';
import ErrorMessage from '../components/ui/ErrorMessage';
import toast from 'react-hot-toast';

const PAYMENT_METHODS = [
  { id: 'credit_card', label: 'Credit Card',  icon: '💳' },
  { id: 'debit_card',  label: 'Debit Card',   icon: '🏧' },
  { id: 'upi',         label: 'UPI',           icon: '📱' },
  { id: 'wallet',      label: 'Wallet',        icon: '👛' },
];

export default function PaymentPage() {
  const location = useLocation();
  const navigate  = useNavigate();
  const state     = location.state ?? {};

  const [method,      setMethod]      = useState('credit_card');
  const [cardNumber,  setCardNumber]  = useState('');
  const [nameOnCard,  setNameOnCard]  = useState('');
  const [cvv,         setCvv]         = useState('');
  const [expiry,      setExpiry]      = useState('');
  const [upiId,       setUpiId]       = useState('');
  const [processing,  setProcessing]  = useState(false);
  const [error,       setError]       = useState('');

  const total = state.total ?? 0;

  const handlePay = async () => {
    setError('');
    setProcessing(true);

    try {
      // 1. Create / save address if new one entered
      let deliveryAddressId = state.deliveryAddressId;
      if (state.newAddress && !deliveryAddressId) {
        const { data } = await addressApi.create(state.newAddress);
        deliveryAddressId = data.address_id ?? data.addressId;
      }

      // 2. Place order
      const { data: order } = await ordersApi.place({
        delivery_address_id:  deliveryAddressId,
        coupon_code:          state.couponCode ?? undefined,
        gift_points_to_redeem: state.giftPointsToRedeem ?? 0,
      });

      // 3. Initiate payment
      const { data: payment } = await paymentsApi.initiate({
        order_id:       order.order_id,
        payment_method: method,
      });

      // 4. Confirm payment (simulating gateway callback)
      await paymentsApi.confirm(payment.payment_id, {
        gateway_txn_id:  `TXN-${Date.now()}`,
        gateway_status: 'success',
      });

      toast.success('Payment successful! 🎉');
      navigate('/order-confirmation', { state: { order }, replace: true });
    } catch (err) {
      const msg = err?.response?.data?.error?.message ?? err?.message ?? 'Payment failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Complete Payment</h1>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        {/* Payment form */}
        <div className="md:col-span-3 space-y-6">

          {/* Method selector */}
          <div className="card p-5">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Payment Method</h2>
            <div className="grid grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((pm) => (
                <button
                  key={pm.id}
                  onClick={() => setMethod(pm.id)}
                  className={`flex items-center gap-2.5 px-4 py-3 rounded-lg border text-sm font-medium transition-colors
                    ${method === pm.id
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-gray-200 text-gray-700 hover:border-gray-300'}`}
                >
                  <span className="text-lg">{pm.icon}</span>
                  {pm.label}
                </button>
              ))}
            </div>
          </div>

          {/* Card details */}
          {(method === 'credit_card' || method === 'debit_card') && (
            <div className="card p-5 space-y-4">
              <h2 className="text-base font-semibold text-gray-900">Card Details</h2>
              <div>
                <label className="text-sm font-medium text-gray-700">Card Number</label>
                <input
                  className="input-field mt-1 tracking-widest"
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  value={cardNumber}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, '').slice(0, 16);
                    setCardNumber(v.replace(/(.{4})/g, '$1 ').trim());
                  }}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Name on Card</label>
                <input className="input-field mt-1" placeholder="As on card"
                  value={nameOnCard} onChange={(e) => setNameOnCard(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Date of Expiry</label>
                  <input className="input-field mt-1" placeholder="MM/YY"
                    maxLength={5} value={expiry}
                    onChange={(e) => {
                      let v = e.target.value.replace(/\D/g, '');
                      if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2, 4);
                      setExpiry(v);
                    }} />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">CVV</label>
                  <input className="input-field mt-1" placeholder="XXX" maxLength={4}
                    type="password" value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))} />
                </div>
              </div>
              <p className="text-xs text-gray-400">🔒 Your card details are encrypted and never stored on our servers.</p>
            </div>
          )}

          {/* UPI */}
          {method === 'upi' && (
            <div className="card p-5 space-y-4">
              <h2 className="text-base font-semibold text-gray-900">UPI Details</h2>
              <div>
                <label className="text-sm font-medium text-gray-700">UPI ID</label>
                <input className="input-field mt-1" placeholder="yourname@upi"
                  value={upiId} onChange={(e) => setUpiId(e.target.value)} />
              </div>
            </div>
          )}

          {/* Wallet */}
          {method === 'wallet' && (
            <div className="card p-5">
              <h2 className="text-base font-semibold text-gray-900 mb-2">Wallet</h2>
              <p className="text-sm text-gray-500">Payment will be deducted from your Book Worm wallet balance.</p>
            </div>
          )}

          <ErrorMessage message={error} />
        </div>

        {/* Summary + Pay */}
        <div className="md:col-span-2">
          <div className="card p-5 sticky top-24">
            <h2 className="text-base font-bold text-gray-900 mb-4">Payable Amount</h2>
            <p className="text-4xl font-extrabold text-gray-900 mb-2">{formatPrice(total)}</p>
            <p className="text-xs text-gray-400 mb-6">Inclusive of taxes and shipping</p>

            <Button
              className="w-full"
              size="lg"
              loading={processing}
              onClick={handlePay}
            >
              Pay Now →
            </Button>

            <p className="text-xs text-gray-400 text-center mt-3">
              By paying you agree to our Terms of Service
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
