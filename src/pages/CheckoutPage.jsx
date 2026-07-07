import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { addressApi, couponsApi } from '../api';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/helpers';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import ErrorMessage from '../components/ui/ErrorMessage';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart } = useCart();

  const [addresses,    setAddresses]    = useState([]);
  const [selectedAddr, setSelectedAddr] = useState(null);
  const [useNew,       setUseNew]       = useState(false);
  const [couponCode,   setCouponCode]   = useState('');
  const [couponData,   setCouponData]   = useState(null);
  const [giftPoints,   setGiftPoints]   = useState(0);
  const [loadingAddr,  setLoadingAddr]  = useState(true);
  const [validating,   setValidating]   = useState(false);
  const [error,        setError]        = useState('');

  const [newAddr, setNewAddr] = useState({
    first_name: '', last_name: '', address_line1: '', address_line2: '',
    city: '', state: '', zip_code: '', country: 'India', phone: '', email: '', is_default: false,
  });

  useEffect(() => {
    addressApi.list().then(({ data }) => {
      const list = data?.addresses ?? data ?? [];
      setAddresses(list);
      const def = list.find((a) => a.is_default) ?? list[0];
      if (def) setSelectedAddr(def.address_id);
      else setUseNew(true);
    }).catch(() => setUseNew(true))
      .finally(() => setLoadingAddr(false));
  }, []);

  const handleValidateCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidating(true);
    try {
      const { data } = await couponsApi.validate({
        code: couponCode,
        order_subtotal: cart?.cart_subtotal ?? 0,
      });
      setCouponData(data);
      toast.success(`Coupon applied! You save ${formatPrice(data.discount_applied)}`);
    } catch (err) {
      toast.error(err?.response?.data?.error?.message ?? 'Invalid coupon');
      setCouponData(null);
    } finally {
      setValidating(false);
    }
  };

  const subtotal    = cart?.cart_subtotal ?? 0;
  const TAX_RATE    = 0.18;
  const tax         = subtotal * TAX_RATE;
  const shipping    = subtotal >= 500 ? 0 : 49;
  const discount    = couponData?.discount_applied ?? 0;
  const giftValue   = giftPoints * 0.10;
  const total       = Math.max(0, subtotal + tax + shipping - discount - giftValue);

  const handleProceed = () => {
    if (!selectedAddr && !useNew) { setError('Please select a delivery address'); return; }
    navigate('/payment', {
      state: {
        deliveryAddressId: selectedAddr,
        newAddress:        useNew ? newAddr : null,
        couponCode:        couponData ? couponCode : null,
        giftPointsToRedeem: giftPoints,
        total,
      },
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left: address + coupon */}
        <div className="lg:col-span-2 space-y-6">

          {/* Address section */}
          <div className="card p-5">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Delivery Address</h2>

            {loadingAddr ? (
              <p className="text-sm text-gray-400">Loading addresses…</p>
            ) : (
              <>
                {addresses.length > 0 && (
                  <div className="space-y-3 mb-4">
                    {addresses.map((addr) => (
                      <label key={addr.address_id}
                        className={`flex gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedAddr === addr.address_id && !useNew ? 'border-brand-500 bg-brand-50' : 'border-gray-200 hover:border-gray-300'}`}
                      >
                        <input type="radio" name="address"
                          checked={selectedAddr === addr.address_id && !useNew}
                          onChange={() => { setSelectedAddr(addr.address_id); setUseNew(false); }}
                          className="mt-0.5 text-brand-600"
                        />
                        <div className="text-sm">
                          <p className="font-medium text-gray-900">{addr.first_name} {addr.last_name}</p>
                          <p className="text-gray-500">{addr.address_line1}{addr.address_line2 ? ', ' + addr.address_line2 : ''}</p>
                          <p className="text-gray-500">{addr.city}, {addr.state} — {addr.zip_code}</p>
                          <p className="text-gray-500">{addr.country} · {addr.phone}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}

                {/* New address toggle */}
                <label className="flex items-center gap-2 cursor-pointer text-sm text-brand-600 font-medium">
                  <input type="checkbox" checked={useNew} onChange={(e) => setUseNew(e.target.checked)}
                    className="text-brand-600" />
                  Enter a new address
                </label>

                {useNew && (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="First Name" required value={newAddr.first_name}
                      onChange={(e) => setNewAddr({ ...newAddr, first_name: e.target.value })} />
                    <Input label="Last Name" required value={newAddr.last_name}
                      onChange={(e) => setNewAddr({ ...newAddr, last_name: e.target.value })} />
                    <Input label="Address Line 1" required className="sm:col-span-2" value={newAddr.address_line1}
                      onChange={(e) => setNewAddr({ ...newAddr, address_line1: e.target.value })} />
                    <Input label="Address Line 2" value={newAddr.address_line2}
                      onChange={(e) => setNewAddr({ ...newAddr, address_line2: e.target.value })} />
                    <Input label="City" required value={newAddr.city}
                      onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} />
                    <Input label="State" required value={newAddr.state}
                      onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} />
                    <Input label="ZIP Code" required value={newAddr.zip_code}
                      onChange={(e) => setNewAddr({ ...newAddr, zip_code: e.target.value })} />
                    <Input label="Country" required value={newAddr.country}
                      onChange={(e) => setNewAddr({ ...newAddr, country: e.target.value })} />
                    <Input label="Phone" value={newAddr.phone}
                      onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} />
                    <Input label="Email" type="email" value={newAddr.email}
                      onChange={(e) => setNewAddr({ ...newAddr, email: e.target.value })} />
                  </div>
                )}
              </>
            )}
          </div>

          {/* Coupon */}
          <div className="card p-5">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Coupon / Gift Voucher</h2>
            <div className="flex gap-3">
              <input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="input-field flex-1"
                disabled={!!couponData}
              />
              {couponData ? (
                <Button variant="secondary" onClick={() => { setCouponData(null); setCouponCode(''); }}>Remove</Button>
              ) : (
                <Button onClick={handleValidateCoupon} loading={validating}>Apply</Button>
              )}
            </div>
            {couponData && (
              <p className="text-sm text-green-600 mt-2 font-medium">
                ✓ Coupon applied — you save {formatPrice(couponData.discount_applied)}
              </p>
            )}
          </div>

          <ErrorMessage message={error} />
        </div>

        {/* Grand Total */}
        <div className="lg:col-span-1">
          <div className="card p-5 sticky top-24">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Grand Total</h2>

            <div className="space-y-2.5 text-sm mb-4">
              {(cart?.items ?? []).map((item) => (
                <div key={item.cart_item_id} className="flex justify-between text-gray-600">
                  <span className="truncate max-w-[60%]">{item.book?.title} ×{item.quantity}</span>
                  <span>{formatPrice(item.subtotal)}</span>
                </div>
              ))}
              <div className="border-t border-dashed border-gray-200 pt-2.5 flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>GST (18%)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Coupon discount</span>
                  <span>−{formatPrice(discount)}</span>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 pt-4 flex justify-between mb-5">
              <span className="font-bold text-gray-900">Total Payable</span>
              <span className="font-extrabold text-xl text-gray-900">{formatPrice(total)}</span>
            </div>

            <Button className="w-full" onClick={handleProceed}>
              Continue to Payment →
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
