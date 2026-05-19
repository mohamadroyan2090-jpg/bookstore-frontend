import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="relative bg-gradient-to-r from-sky-800 via-sky-700 to-blue-800 mt-auto overflow-hidden">
      {/* Awan */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-10 left-1/4 animate-float-slow">
          <div className="w-32 h-16 bg-white/10 rounded-full blur-md"></div>
        </div>
        <div className="absolute bottom-0 right-10 animate-float-medium">
          <div className="w-24 h-12 bg-white/10 rounded-full blur-md"></div>
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-center text-sm text-white/80">
          <div className="flex items-center space-x-2 mb-3 sm:mb-0">
            <div className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center animate-float">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <span className="font-medium">© 2025 BookStore</span>
          </div>
          <div className="flex space-x-5">
            <Link to="/" className="hover:text-white transition">Home</Link>
            <Link to="/books" className="hover:text-white transition">Buku</Link>
            <Link to="/about" className="hover:text-white transition">Tentang</Link>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-3px) translateX(5px); }
        }
        @keyframes float-medium {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-4px) translateX(3px); }
        }
        .animate-float { animation: float 3s ease-in-out infinite; }
        .animate-float-slow { animation: float-slow 6s ease-in-out infinite; }
        .animate-float-medium { animation: float-medium 4s ease-in-out infinite; }
      `}</style>
    </footer>
  );
}