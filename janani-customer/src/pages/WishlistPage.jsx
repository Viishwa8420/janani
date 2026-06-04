import { useState, useEffect } from 'react';
import { getWishlist, removeFromWishlist, clearWishlist } from '../api/wishlist';
import { Heart, Trash2, BookOpen, ShoppingBag, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    try {
      const res = await getWishlist();
      const products = res.data.data?.products || [];
      setWishlist(products);
      // Default quantity 1 for each
      const qtys = {};
      products.forEach(item => { qtys[item.product._id] = 1; });
      setQuantities(qtys);
    } catch {
      toast.error('Wishlist load nahi hui');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWishlist(); }, []);

  const handleRemove = async (productId) => {
    try {
      await removeFromWishlist(productId);
      toast.success('Wishlist se remove hua');
      fetchWishlist();
    } catch {
      toast.error('Error aaya');
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Poori wishlist clear karni hai?')) return;
    try {
      await clearWishlist();
      toast.success('Wishlist clear ho gayi');
      setWishlist([]);
    } catch {
      toast.error('Error aaya');
    }
  };

  const updateQty = (productId, val) => {
    const max = wishlist.find(i => i.product._id === productId)?.product?.stock || 99;
    const qty = Math.max(1, Math.min(Number(val), max));
    setQuantities(prev => ({ ...prev, [productId]: qty }));
  };

  // Total calculation
  const totalAmount = wishlist.reduce((sum, item) => {
    const qty = quantities[item.product._id] || 1;
    return sum + (item.product?.price || 0) * qty;
  }, 0);

  const totalItems = wishlist.reduce((sum, item) => {
    return sum + (quantities[item.product._id] || 1);
  }, 0);

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-white rounded-2xl h-24 animate-pulse border border-gray-100" />
      ))}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Heart size={28} className="text-red-500 fill-red-500" />
          <h1 className="text-2xl font-bold text-gray-800">Meri Wishlist</h1>
          <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-medium">
            {wishlist.length} products
          </span>
        </div>
        {wishlist.length > 0 && (
          <button onClick={handleClear}
            className="flex items-center gap-1 text-sm text-red-400 hover:text-red-600 transition">
            <X size={16} /> Sab Clear Karo
          </button>
        )}
      </div>

      {wishlist.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <Heart size={64} className="mx-auto mb-4 text-gray-200" />
          <p className="text-gray-400 text-lg font-medium">Wishlist empty hai</p>
          <p className="text-gray-300 text-sm mt-1">Products browse karo aur dil ke products save karo</p>
          <Link to="/" className="mt-6 inline-block bg-primary-500 text-white px-6 py-3 rounded-xl font-medium hover:bg-primary-600 transition">
            Products Dekho
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Product List */}
          <div className="lg:col-span-2 space-y-3">
            {wishlist.map(item => {
              const product = item.product;
              const qty = quantities[product._id] || 1;
              const itemTotal = product?.price * qty;

              return (
                <div key={item._id}
                  className={"bg-white rounded-2xl border p-4 flex items-center gap-4 transition " + (!product?.isAvailable ? 'opacity-60 border-red-100 bg-red-50' : 'border-gray-100 hover:shadow-md')}>

                  {/* Image */}
                  <div className="w-16 h-16 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    {product?.image?.url
                      ? <img src={product.image.url} alt={product.name} className="w-full h-full object-cover rounded-xl" />
                      : <BookOpen size={28} className="text-primary-300" />
                    }
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800 text-sm truncate">{product?.name}</h3>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full">
                        {product?.category}
                      </span>
                      {product?.forClass?.length > 0 && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                          Class {product?.forClass?.join(', ')}
                        </span>
                      )}
                    </div>

                    {/* Availability */}
                    {!product?.isAvailable ? (
                      <p className="text-red-500 text-xs mt-1 font-medium">⚠ Out of Stock</p>
                    ) : (
                      <p className="text-green-600 text-xs mt-1">✓ Available (Stock: {product?.stock})</p>
                    )}
                  </div>

                  {/* Quantity + Price + Remove */}
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    {/* Quantity Selector */}
                    {product?.isAvailable && (
                      <div className="flex items-center gap-1 bg-gray-100 rounded-lg px-1">
                        <button
                          onClick={() => updateQty(product._id, qty - 1)}
                          className="w-7 h-7 text-gray-600 hover:text-primary-500 font-bold text-lg leading-none"
                        >-</button>
                        <span className="w-6 text-center text-sm font-semibold">{qty}</span>
                        <button
                          onClick={() => updateQty(product._id, qty + 1)}
                          className="w-7 h-7 text-gray-600 hover:text-primary-500 font-bold text-lg leading-none"
                        >+</button>
                      </div>
                    )}

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-primary-600 font-bold">₹{itemTotal}</p>
                        {qty > 1 && <p className="text-xs text-gray-400">₹{product?.price} × {qty}</p>}
                      </div>
                      <button onClick={() => handleRemove(product._id)}
                        className="text-red-400 hover:text-red-600 transition">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-20">
              <h3 className="font-bold text-gray-800 text-lg mb-4 flex items-center gap-2">
                <ShoppingBag size={20} className="text-primary-500" />
                Summary
              </h3>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Total Products</span>
                  <span className="font-medium">{wishlist.length}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Total Items</span>
                  <span className="font-medium">{totalItems}</span>
                </div>
                <div className="border-t border-dashed pt-3 flex justify-between">
                  <span className="font-bold text-gray-800">Total Amount</span>
                  <span className="font-bold text-xl text-primary-600">₹{totalAmount}</span>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
                💡 Yeh sirf wishlist hai — saman lene shop pe aao aur bill banega
              </div>

              <Link to="/"
                className="mt-4 block text-center bg-primary-500 text-white py-3 rounded-xl font-medium hover:bg-primary-600 transition">
                Aur Products Dekho
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
