import { useState, useEffect } from 'react';
import { getProductsByCategory, getNewArrivals, getProducts } from '../api/products';
import { getWishlist } from '../api/wishlist';
import ProductCard from '../components/ui/ProductCard';
import { Search, Filter, X, BookOpen, ChevronRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const CATEGORY_INFO = {
  'Pathyapustak':      { emoji: '📚', desc: 'Gujarati medium textbooks' },
  'Lakhani Samagri':   { emoji: '✏️', desc: 'Pens, pencils, copies' },
  'Kala Samagri':      { emoji: '🎨', desc: 'Colors, drawing books' },
  'Ramakada':          { emoji: '🏖️', desc: 'Vacation & play items' },
  'Office Samagri':    { emoji: '🏢', desc: 'Files, folders, staplers' },
  'Bag & Accessories': { emoji: '🎒', desc: 'Bags, bottles, tiffin' },
  'Other':             { emoji: '📦', desc: 'Other items' },
};

const CLASSES = [1,2,3,4,5,6,7,8,9,10];
const SUBJECTS = ['Gujarati','Hindi','English','Maths','Science','Social Science','Sanskrit','Drawing','All'];

export default function HomePage() {
  const { user } = useAuth();
  const [categoryProducts, setCategoryProducts] = useState({});
  const [newArrivals, setNewArrivals] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search/filter state
  const [searchMode, setSearchMode] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [filterLoading, setFilterLoading] = useState(false);

  const fetchWishlist = async () => {
    if (!user) return;
    try {
      const res = await getWishlist();
      const ids = res.data.data?.products?.map(p => p.product._id) || [];
      setWishlistIds(ids);
    } catch {}
  };

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [catRes, newRes] = await Promise.all([
          getProductsByCategory(),
          getNewArrivals()
        ]);
        setCategoryProducts(catRes.data.data);
        setNewArrivals(newRes.data.data);
      } catch {
        toast.error('Products load nahi hue');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
    fetchWishlist();
  // eslint-disable-next-line
  }, [user]);

  // Search/filter
  useEffect(() => {
    const hasFilter = search || selectedClass || selectedCategory || selectedSubject;
    if (!hasFilter) { setSearchMode(false); return; }

    setSearchMode(true);
    setFilterLoading(true);
    const delay = setTimeout(async () => {
      try {
        const params = {};
        if (search) params.search = search;
        if (selectedClass) params.forClass = selectedClass;
        if (selectedCategory) params.category = selectedCategory;
        if (selectedSubject) params.subject = selectedSubject;
        const res = await getProducts(params);
        setFilteredProducts(res.data.data.products);
      } catch {} finally {
        setFilterLoading(false);
      }
    }, 400);
    return () => clearTimeout(delay);
  }, [search, selectedClass, selectedCategory, selectedSubject]);

  const clearFilters = () => {
    setSearch(''); setSelectedClass('');
    setSelectedCategory(''); setSelectedSubject('');
    setSearchMode(false);
  };

  const hasFilters = search || selectedClass || selectedCategory || selectedSubject;

  if (loading) return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">
      {[...Array(3)].map((_, i) => (
        <div key={i}>
          <div className="h-8 w-48 bg-gray-200 rounded-xl animate-pulse mb-4" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {[...Array(5)].map((_, j) => (
              <div key={j} className="bg-gray-100 rounded-2xl h-56 animate-pulse" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">

      {/* Search Bar */}
      <div className="mb-8">
        <div className="flex gap-3 mb-3">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Product search karo..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 bg-white shadow-sm"
            />
          </div>
          <button onClick={() => setShowFilters(!showFilters)}
            className={"flex items-center gap-2 px-4 py-3 rounded-xl border font-medium transition shadow-sm " + (showFilters ? 'bg-primary-500 text-white border-primary-500' : 'bg-white text-gray-600 border-gray-200')}>
            <Filter size={18} />
            <span className="hidden sm:inline">Filter</span>
          </button>
          {hasFilters && (
            <button onClick={clearFilters}
              className="flex items-center gap-1 px-4 py-3 rounded-xl border border-red-200 text-red-500 bg-white hover:bg-red-50 transition shadow-sm">
              <X size={18} />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
        </div>

        {showFilters && (
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="text-xs font-bold text-gray-400 mb-2 block tracking-wider">CLASS</label>
              <div className="flex flex-wrap gap-2">
                {CLASSES.map(c => (
                  <button key={c} onClick={() => setSelectedClass(selectedClass === String(c) ? '' : c)}
                    className={"w-9 h-9 rounded-lg text-sm font-semibold transition " + (selectedClass === String(c) ? 'bg-primary-500 text-white shadow' : 'bg-gray-100 text-gray-600 hover:bg-primary-50')}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 mb-2 block tracking-wider">CATEGORY</label>
              <div className="flex flex-wrap gap-2">
                {Object.keys(CATEGORY_INFO).map(c => (
                  <button key={c} onClick={() => setSelectedCategory(selectedCategory === c ? '' : c)}
                    className={"px-3 py-1.5 rounded-lg text-xs font-medium transition " + (selectedCategory === c ? 'bg-primary-500 text-white shadow' : 'bg-gray-100 text-gray-600 hover:bg-primary-50')}>
                    {CATEGORY_INFO[c].emoji} {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 mb-2 block tracking-wider">SUBJECT</label>
              <div className="flex flex-wrap gap-2">
                {SUBJECTS.map(s => (
                  <button key={s} onClick={() => setSelectedSubject(selectedSubject === s ? '' : s)}
                    className={"px-3 py-1.5 rounded-lg text-xs font-medium transition " + (selectedSubject === s ? 'bg-primary-500 text-white shadow' : 'bg-gray-100 text-gray-600 hover:bg-primary-50')}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── SEARCH RESULTS MODE ── */}
      {searchMode ? (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">
              Search Results
              {!filterLoading && <span className="text-sm font-normal text-gray-400 ml-2">({filteredProducts.length} items)</span>}
            </h2>
            <button onClick={clearFilters} className="text-sm text-primary-500 hover:underline">← Wapas jao</button>
          </div>
          {filterLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {[...Array(10)].map((_, i) => <div key={i} className="bg-white rounded-2xl h-64 animate-pulse border border-gray-100" />)}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
              <BookOpen size={56} className="mx-auto mb-3 text-gray-200" />
              <p className="text-gray-400 font-medium">Koi product nahi mila</p>
              <button onClick={clearFilters} className="mt-3 text-primary-500 text-sm hover:underline">Filter clear karo</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredProducts.map(p => (
                <ProductCard key={p._id} product={p} wishlisted={wishlistIds.includes(p._id)} onWishlistChange={fetchWishlist} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* ── NEW ARRIVALS STRIP ── */}
          {newArrivals.length > 0 && (
            <section className="mb-10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles size={22} className="text-yellow-500" />
                  <h2 className="text-xl font-bold text-gray-800">New Arrivals</h2>
                  <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-semibold">{newArrivals.length} new</span>
                </div>
                <Link to="/new-arrivals" className="text-sm text-primary-500 font-medium flex items-center gap-1 hover:gap-2 transition-all">
                  Sab dekho <ChevronRight size={16} />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {newArrivals.map(p => (
                  <ProductCard key={p._id} product={p} wishlisted={wishlistIds.includes(p._id)} onWishlistChange={fetchWishlist} />
                ))}
              </div>
            </section>
          )}

          {/* ── CATEGORY SECTIONS ── */}
          {Object.entries(categoryProducts).map(([category, products]) => (
            <section key={category} className="mb-10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{CATEGORY_INFO[category]?.emoji || '📦'}</span>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">{category}</h2>
                    <p className="text-xs text-gray-400">{CATEGORY_INFO[category]?.desc}</p>
                  </div>
                  <span className="bg-gray-100 text-gray-500 text-xs px-2 py-1 rounded-full font-medium ml-1">
                    {products.length} items
                  </span>
                </div>
                <button
                  onClick={() => { setSelectedCategory(category); setShowFilters(false); }}
                  className="text-sm text-primary-500 font-medium flex items-center gap-1 hover:gap-2 transition-all">
                  Sab dekho <ChevronRight size={16} />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {products.map(p => (
                  <ProductCard key={p._id} product={p} wishlisted={wishlistIds.includes(p._id)} onWishlistChange={fetchWishlist} />
                ))}
              </div>
            </section>
          ))}

          {Object.keys(categoryProducts).length === 0 && (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
              <BookOpen size={64} className="mx-auto mb-4 text-gray-200" />
              <p className="text-gray-400 text-lg font-medium">Abhi koi product nahi hai</p>
              <p className="text-gray-300 text-sm mt-1">Admin se products add karwao</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
