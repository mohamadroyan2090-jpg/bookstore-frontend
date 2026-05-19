import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section className="relative bg-gradient-to-br from-sky-400 via-sky-300 to-blue-400 overflow-hidden min-h-[500px] flex items-center">
      {/* Awan-awan */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-5 animate-float-slow">
          <div className="w-32 h-16 bg-white/30 rounded-full blur-md"></div>
          <div className="absolute -top-6 left-6 w-24 h-14 bg-white/40 rounded-full blur-sm"></div>
        </div>
        <div className="absolute top-32 right-10 animate-float-medium">
          <div className="w-40 h-20 bg-white/25 rounded-full blur-md"></div>
          <div className="absolute -top-8 left-8 w-28 h-16 bg-white/35 rounded-full blur-sm"></div>
        </div>
        <div className="absolute bottom-10 left-1/4 animate-float-fast">
          <div className="w-36 h-18 bg-white/20 rounded-full blur-md"></div>
        </div>
        <div className="absolute bottom-20 right-1/3 animate-float-slow">
          <div className="w-28 h-14 bg-white/30 rounded-full blur-md"></div>
        </div>
        <div className="absolute top-1/2 left-10 animate-float">
          <div className="w-20 h-10 bg-white/20 rounded-full blur-md"></div>
        </div>
        <div className="absolute top-20 left-1/3 animate-float-medium">
          <div className="w-24 h-12 bg-white/25 rounded-full blur-md"></div>
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        {/* Logo melayang */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-white/30 backdrop-blur rounded-full flex items-center justify-center shadow-xl animate-float">
            <svg className="w-12 h-12 text-white drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 drop-shadow-lg">
          Temukan Dunia
        </h1>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 drop-shadow-lg">
          Melalui <span className="text-yellow-300">Buku</span>
        </h1>
        <p className="text-lg text-white/90 max-w-2xl mx-auto mb-8 drop-shadow">
          Ribuan koleksi buku terbaik dari berbagai genre menanti Anda.
        </p>
        <div className="flex justify-center gap-4">
          <Link to="/books" className="bg-white text-sky-600 px-6 py-2.5 rounded-full font-semibold hover:bg-sky-50 transition shadow-lg hover:shadow-xl transform hover:scale-105">
            Jelajahi Buku
          </Link>
          <Link to="/about" className="bg-white/20 backdrop-blur text-white px-6 py-2.5 rounded-full font-semibold border border-white/30 hover:bg-white/30 transition">
            Tentang Kami
          </Link>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-5px) translateX(8px); }
          75% { transform: translateY(5px) translateX(-8px); }
        }
        @keyframes float-medium {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-8px) translateX(6px); }
        }
        @keyframes float-fast {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-12px) translateX(10px); }
        }
        .animate-float { animation: float 3s ease-in-out infinite; }
        .animate-float-slow { animation: float-slow 6s ease-in-out infinite; }
        .animate-float-medium { animation: float-medium 4s ease-in-out infinite; }
        .animate-float-fast { animation: float-fast 2s ease-in-out infinite; }
      `}</style>
    </section>
  );
}