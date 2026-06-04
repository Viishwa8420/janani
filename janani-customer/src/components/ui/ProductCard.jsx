import { Heart, HeartOff, Tag, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { addToWishlist, removeFromWishlist } from '../../api/wishlist';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export default function ProductCard({ product, wishlisted = false, onWishlistChange }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(wishlisted);

  const handleWishlist = async () => {
    if (!user) {
      toast.error('Wishlist ke liye login karo');
      return;
    }
    setLoading(true);
    try {
      if (isWishlisted) {
        await removeFromWishlist(product._id);
        setIsWishlisted(false);
        toast.success('Wishlist se remove hua');
      } else {
        await addToWishlist(product._id);
        setIsWishlisted(true);
        toast.success('Wishlist mein add hua');
      }
      if (onWishlistChange) onWishlistChange();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error aaya');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300 group">

      {/* Image / Placeholder */}
      <div className="relative bg-gradient-to-br from-primary-50 to-orange-50 h-48 flex items-center justify-center">
        {product.image?.url ? (
          <img
            src={product.image.url}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <BookOpen size={64} className="text-primary-200" />
        )}

        {/* New Arrival Badge */}
        {product.isNewArrival && (
          <span className="absolute top-3 left-3 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            NEW
          </span>
        )}

        {/* Stock Badge */}
        {!product.isAvailable && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-red-500 text-white font-bold px-3 py-1 rounded-full text-sm">
              Out of Stock
            </span>
          </div>
        )}

        {/* Wishlist Button */}
        {user && (
          <button
            onClick={handleWishlist}
            disabled={loading}
            className="absolute top-3 right-3 bg-white rounded-full p-2 shadow-md hover:scale-110 transition"
          >
            {isWishlisted
              ? <Heart size={18} className="text-red-500 fill-red-500" />
              : <Heart size={18} className="text-gray-400" />
            }
          </button>
        )}
      </div>

      {/* Details */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-800 text-sm leading-tight mb-2 line-clamp-2">
          {product.name}
        </h3>

        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="bg-primary-100 text-primary-700 text-xs px-2 py-0.5 rounded-full font-medium">
            {product.category}
          </span>
          {product.forClass?.length > 0 && (
            <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full font-medium">
              Class {product.forClass.join(', ')}
            </span>
          )}
          {product.subject && product.subject !== 'General' && (
            <span className="bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded-full font-medium">
              {product.subject}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-primary-600">
            ₹{product.price}
          </span>
          <span className="text-xs text-gray-400">
            {product.isAvailable ? `Stock: ${product.stock}` : 'Unavailable'}
          </span>
        </div>
      </div>
    </div>
  );
}