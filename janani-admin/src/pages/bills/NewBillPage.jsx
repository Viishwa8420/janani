import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createBill, getCustomers, getAdminProducts } from '../../api';
import { ArrowLeft, Plus, Trash2, Search } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NewBillPage() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [productSearch, setProductSearch] = useState('');
  const [isWalkIn, setIsWalkIn] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [walkIn, setWalkIn] = useState({ name: '', phone: '' });
  const [items, setItems] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getCustomers().then(res => setCustomers(res.data.data || []));
    getAdminProducts({ limit: 100 }).then(res => setProducts(res.data.data.products || []));
  }, []);

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) && p.isAvailable
  );

  const addItem = (product) => {
    const exists = items.find(i => i.productId === product._id);
    if (exists) {
      setItems(items.map(i => i.productId === product._id
        ? { ...i, quantity: i.quantity + 1 }
        : i
      ));
    } else {
      setItems([...items, { productId: product._id, name: product.name, price: product.price, quantity: 1, stock: product.stock }]);
    }
    setProductSearch('');
  };

  const updateQty = (productId, qty) => {
    if (qty < 1) return;
    setItems(items.map(i => i.productId === productId ? { ...i, quantity: qty } : i));
  };

  const removeItem = (productId) => setItems(items.filter(i => i.productId !== productId));

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const total = subtotal - Number(discount || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) { toast.error('Kam se kam ek item add karo'); return; }
    if (!isWalkIn && !customerId) { toast.error('Customer select karo'); return; }
    if (isWalkIn && !walkIn.name) { toast.error('Customer naam daalo'); return; }

    setLoading(true);
    try {
      const data = {
        items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
        discount: Number(discount || 0),
        paymentMethod, paymentStatus, notes,
      };
      if (isWalkIn) data.walkInCustomer = walkIn;
      else data.customerId = customerId;

      const res = await createBill(data);
      toast.success(`Bill ${res.data.data.billNumber} ban gaya!`);
      navigate('/bills');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Bill nahi bana');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/bills')} className="btn-secondary p-2.5"><ArrowLeft size={18} /></button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Naya Bill</h1>
          <p className="text-gray-400 text-sm">Customer ka bill banao</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Customer Selection */}
        <div className="card space-y-4">
          <h3 className="font-bold text-gray-700">Customer</h3>
          <div className="flex gap-3">
            <button type="button" onClick={() => setIsWalkIn(false)}
              className={"flex-1 py-2.5 rounded-xl border-2 font-medium transition text-sm " + (!isWalkIn ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600')}>
              Registered Customer
            </button>
            <button type="button" onClick={() => setIsWalkIn(true)}
              className={"flex-1 py-2.5 rounded-xl border-2 font-medium transition text-sm " + (isWalkIn ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600')}>
              Walk-in Customer
            </button>
          </div>

          {!isWalkIn ? (
            <select value={customerId} onChange={e => setCustomerId(e.target.value)} className="input">
              <option value="">Customer select karo</option>
              {customers.map(c => <option key={c._id} value={c._id}>{c.name} — {c.phone}</option>)}
            </select>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <input value={walkIn.name} onChange={e => setWalkIn({...walkIn, name: e.target.value})}
                  placeholder="Customer naam *" className="input" />
              </div>
              <div>
                <input value={walkIn.phone} onChange={e => setWalkIn({...walkIn, phone: e.target.value})}
                  placeholder="Phone (optional)" className="input" />
              </div>
            </div>
          )}
        </div>

        {/* Product Search + Items */}
        <div className="card space-y-4">
          <h3 className="font-bold text-gray-700">Items</h3>

          {/* Product Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={productSearch} onChange={e => setProductSearch(e.target.value)}
              placeholder="Product naam type karo..." className="input pl-9" />
            {productSearch && (
              <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-lg z-10 max-h-48 overflow-y-auto mt-1">
                {filteredProducts.length === 0
                  ? <p className="text-gray-400 text-sm p-3 text-center">Koi product nahi mila</p>
                  : filteredProducts.slice(0, 8).map(p => (
                    <button type="button" key={p._id} onClick={() => addItem(p)}
                      className="w-full text-left px-4 py-2.5 hover:bg-gray-50 flex justify-between items-center text-sm">
                      <span>{p.name}</span>
                      <span className="text-primary-600 font-semibold">₹{p.price}</span>
                    </button>
                  ))
                }
              </div>
            )}
          </div>

          {/* Items List */}
          {items.length === 0 ? (
            <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
              <Plus size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">Upar se product search karke add karo</p>
            </div>
          ) : (
            <div className="space-y-2">
              {items.map(item => (
                <div key={item.productId} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 text-sm truncate">{item.name}</p>
                    <p className="text-xs text-gray-400">₹{item.price} each</p>
                  </div>
                  <div className="flex items-center gap-1 bg-white rounded-lg px-1 border">
                    <button type="button" onClick={() => updateQty(item.productId, item.quantity - 1)}
                      className="w-7 h-7 text-gray-600 hover:text-primary-500 font-bold">-</button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button type="button" onClick={() => updateQty(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      className="w-7 h-7 text-gray-600 hover:text-primary-500 font-bold disabled:opacity-30">+</button>
                  </div>
                  <p className="font-bold text-gray-800 w-16 text-right">₹{item.price * item.quantity}</p>
                  <button type="button" onClick={() => removeItem(item.productId)}
                    className="text-red-400 hover:text-red-600">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payment Details */}
        <div className="card space-y-4">
          <h3 className="font-bold text-gray-700">Payment</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Payment Method</label>
              <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className="input">
                <option>Cash</option>
                <option>UPI</option>
                <option>Credit</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Payment Status</label>
              <select value={paymentStatus} onChange={e => setPaymentStatus(e.target.value)} className="input">
                <option>Paid</option>
                <option>Pending</option>
                <option>Partial</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Discount (₹)</label>
            <input type="number" value={discount} onChange={e => setDiscount(e.target.value)}
              min={0} max={subtotal} placeholder="0" className="input" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Notes</label>
            <input value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Koi note (optional)" className="input" />
          </div>

          {/* Total Summary */}
          {items.length > 0 && (
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span><span>₹{subtotal}</span>
              </div>
              {Number(discount) > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount</span><span>-₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-gray-800 text-lg border-t pt-2">
                <span>Total</span><span>₹{total}</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={loading || items.length === 0} className="btn-primary flex-1 py-3 text-base">
            {loading ? 'Bill ban raha hai...' : 'Bill Banao'}
          </button>
          <button type="button" onClick={() => navigate('/bills')} className="btn-secondary px-6">Cancel</button>
        </div>
      </form>
    </div>
  );
}
