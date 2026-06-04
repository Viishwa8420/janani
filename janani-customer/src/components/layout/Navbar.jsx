import { Link, useNavigate } from 'react-router-dom';
import { Heart, LogOut, User, Menu, X, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-primary-500 p-2 rounded-lg">
              <BookOpen className="text-white" size={22} />
            </div>
            <div>
              <span className="font-bold text-xl text-primary-600">
                Janani
              </span>
              <p className="text-xs text-gray-400 leading-none">
                Stationary Shop
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className="text-gray-600 hover:text-primary-500 font-medium transition"
            >
              Products
            </Link>
            <Link
              to="/new-arrivals"
              className="text-gray-600 hover:text-primary-500 font-medium transition"
            >
              New Arrivals
            </Link>

            {user ? (
              <>
                <Link
                  to="/wishlist"
                  className="flex items-center gap-1 text-gray-600 hover:text-primary-500 transition"
                >
                  <Heart size={18} />
                  <span>Wishlist</span>
                </Link>
                <div className="flex items-center gap-2 text-gray-600">
                  <User size={18} />
                  <span className="text-sm font-medium">{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-red-500 hover:text-red-600 transition"
                >
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="bg-primary-500 text-white px-4 py-2 rounded-lg hover:bg-primary-600 transition font-medium"
              >
                Login
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-gray-600"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden py-4 border-t flex flex-col gap-4">
            <Link to="/" onClick={() => setMenuOpen(false)}
              className="text-gray-600 font-medium">
              Products
            </Link>
            <Link to="/new-arrivals" onClick={() => setMenuOpen(false)}
              className="text-gray-600 font-medium">
              New Arrivals
            </Link>
            {user ? (
              <>
                <Link to="/wishlist" onClick={() => setMenuOpen(false)}
                  className="text-gray-600 font-medium">
                  Wishlist
                </Link>
                <button onClick={handleLogout}
                  className="text-red-500 text-left font-medium">
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMenuOpen(false)}
                className="text-primary-500 font-medium">
                Login
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}