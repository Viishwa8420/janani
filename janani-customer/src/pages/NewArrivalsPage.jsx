import { useState, useEffect } from 'react';
import { getNewArrivals } from '../api/products';
import { getWishlist } from '../api/wishlist';
import ProductCard from '../components/ui/ProductCard';
import { useAuth } from '../context/AuthContext';
import { Sparkles } from 'lucide-react';

export default function NewArrivalsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    if (!user) return;
    try {
      const res = await getWishlist();
      const ids = res.data.data?.products?.map(p => p.product._id) || [];
      setWishlistIds(ids);
    } catch {}
  };

  useEffect(() => {
    getNewArrivals()
      .then(res => setProducts(res.data.data))
      .finally(() => setLoading(false));
    fetchWishlist();
  // eslint-disable-next-line
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Sparkles size={28} className="text-yellow-500" />
        <h1 className="text-2xl font-bold text-gray-800">New Arrivals</h1>
        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
          {products.length} new items
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl h-64 animate-pulse border border-gray-100" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <Sparkles size={64} className="mx-auto mb-4 text-gray-200" />
          <p className="text-gray-400">Abhi koi new arrival nahi hai</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {products.map(product => (
            <ProductCard
              key={product._id}
              product={product}
              wishlisted={wishlistIds.includes(product._id)}
              onWishlistChange={fetchWishlist}
            />
          ))}
        </div>
      )}
    </div>
  );
}
