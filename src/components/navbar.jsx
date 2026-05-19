import { Link, useNavigate } from "react-router-dom";
import { authAPI } from "../_api";
import { useState, useEffect } from "react";
import { getCartCount } from "../_services/cart";

export default function Navbar() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      setIsAuthenticated(authAPI.isAuthenticated());
      setUser(authAPI.getCurrentUser());
    };
    const updateCartCount = () => {
      setCartCount(getCartCount());
    };
    checkAuth();
    updateCartCount();
    window.addEventListener('storage', checkAuth);
    window.addEventListener('cartUpdated', updateCartCount);
    return () => {
      window.removeEventListener('storage', checkAuth);
      window.removeEventListener('cartUpdated', updateCartCount);
    };
  }, []);

  const handleLogout = async () => {
    await authAPI.logout();
    setIsAuthenticated(false);
    setUser(null);
    setShowDropdown(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-sky-400 via-sky-300 to-blue-400 shadow-lg">
      {/* Awan bergerak */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-10 left-10 animate-float-slow">
          <div className="w-20 h-12 bg-white/30 rounded-full blur-md"></div>
          <div className="absolute -top-4 left-4 w-14 h-10 bg-white/40 rounded-full blur-sm"></div>
        </div>
        <div className="absolute top-20 right-20 animate-float-medium">
          <div className="w-28 h-16 bg-white/30 rounded-full blur-md"></div>
          <div className="absolute -top-5 left-5 w-20 h-12 bg-white/40 rounded-full blur-sm"></div>
        </div>
        <div className="absolute bottom-0 left-1/4 animate-float-fast">
          <div className="w-24 h-12 bg-white/25 rounded-full blur-md"></div>
        </div>
        <div className="absolute top-1/2 left-1/3 animate-float-slow">
          <div className="w-16 h-10 bg-white/20 rounded-full blur-md"></div>
        </div>
      </div>

      <nav className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14">
          {/* Logo dengan animasi melayang */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center animate-float group-hover:animate-float-fast">
              <svg className="w-5 h-5 text-sky-600" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <span className="text-lg font-semibold text-white drop-shadow-md">BookStore</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-white hover:text-sky-100 text-sm font-medium transition">Home</Link>
            <Link to="/books" className="text-white hover:text-sky-100 text-sm font-medium transition">Buku</Link>
            <Link to="/about" className="text-white hover:text-sky-100 text-sm font-medium transition">Tentang</Link>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-3">
            {isAuthenticated && user?.role === "customer" && (
              <Link to="/customer/cart" className="relative text-white hover:text-sky-100">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 6M18 13l1.5 6M9 21h6M12 18v3" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center animate-pulse">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {isAuthenticated && user?.role === "customer" && (
              <Link to="/customer/chat" className="text-white hover:text-sky-100">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </Link>
            )}

            {isAuthenticated && user?.role === "admin" && (
              <Link to="/admin" className="text-white hover:text-sky-100 text-sm font-medium">Dashboard</Link>
            )}

            {isAuthenticated ? (
              <div className="relative">
                <button onClick={() => setShowDropdown(!showDropdown)} className="flex items-center space-x-1">
                  <div className="w-7 h-7 rounded-full bg-white/30 backdrop-blur flex items-center justify-center">
                    <span className="text-xs font-medium text-white">{user?.name?.charAt(0).toUpperCase()}</span>
                  </div>
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg border py-1 z-50">
                    <Link to="/profile" onClick={() => setShowDropdown(false)} className="block px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50">Profile</Link>
                    <Link to="/customer/transactions" onClick={() => setShowDropdown(false)} className="block px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50">Riwayat</Link>
                    <button onClick={handleLogout} className="block w-full text-left px-3 py-1.5 text-sm text-red-600 hover:bg-gray-50">Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" className="text-sm text-white hover:text-sky-100">Masuk</Link>
                <Link to="/register" className="text-sm bg-white text-sky-600 px-3 py-1.5 rounded-md font-medium hover:bg-sky-50">Daftar</Link>
              </div>
            )}

            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-white/20">
            <div className="flex flex-col space-y-2">
              <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:text-sky-100 py-1">Home</Link>
              <Link to="/books" onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:text-sky-100 py-1">Buku</Link>
              <Link to="/about" onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:text-sky-100 py-1">Tentang</Link>
            </div>
          </div>
        )}
      </nav>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-5px) translateX(3px); }
          75% { transform: translateY(3px) translateX(-3px); }
        }
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          33% { transform: translateY(-8px) translateX(5px); }
          66% { transform: translateY(5px) translateX(-5px); }
        }
        @keyframes float-medium {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-6px) translateX(4px); }
        }
        @keyframes float-fast {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-10px) translateX(6px); }
        }
        .animate-float { animation: float 3s ease-in-out infinite; }
        .animate-float-slow { animation: float-slow 6s ease-in-out infinite; }
        .animate-float-medium { animation: float-medium 4s ease-in-out infinite; }
        .animate-float-fast { animation: float-fast 2s ease-in-out infinite; }
      `}</style>
    </header>
  );
}