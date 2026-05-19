export default function Testimonial() {
  const testimonials = [
    {
      id: 1,
      text: "BookStore memberikan pengalaman berbelanja buku yang luar biasa! Koleksinya lengkap dan pengirimannya cepat.",
      name: "Andi Wijaya",
      role: "Mahasiswa",
      avatar: "https://randomuser.me/api/portraits/men/1.jpg"
    },
    {
      id: 2,
      text: "Saya suka dengan pelayanan customer service-nya yang ramah dan respon cepat. Buku yang saya pesan juga original.",
      name: "Siti Rahma",
      role: "Guru",
      avatar: "https://randomuser.me/api/portraits/women/2.jpg"
    },
    {
      id: 3,
      text: "Website-nya mudah digunakan, pembayaran aman, dan diskonnya menarik. Recommended banget!",
      name: "Budi Santoso",
      role: "Kolektor Buku",
      avatar: "https://randomuser.me/api/portraits/men/3.jpg"
    }
  ];

  return (
    <section className="relative bg-gradient-to-br from-sky-100 via-white to-sky-50 py-16 overflow-hidden">
      {/* Awan-awan */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-5 left-10 animate-float-slow">
          <div className="w-28 h-14 bg-white/60 rounded-full blur-md"></div>
        </div>
        <div className="absolute bottom-10 right-20 animate-float-medium">
          <div className="w-36 h-18 bg-white/50 rounded-full blur-md"></div>
        </div>
        <div className="absolute top-20 right-1/4 animate-float">
          <div className="w-20 h-10 bg-white/40 rounded-full blur-md"></div>
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center animate-float">
              <svg className="w-8 h-8 text-sky-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Apa Kata Mereka?</h2>
          <p className="text-gray-500 max-w-2xl mx-auto">Ribuan pembaca puas berbelanja di BookStore</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, index) => (
            <div
              key={t.id}
              className="bg-white/80 backdrop-blur rounded-xl p-6 shadow-lg hover:shadow-xl transition transform hover:-translate-y-1"
              style={{ animationDelay: `${index * 0.2}s` }}
            >
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-full overflow-hidden mr-4 ring-2 ring-sky-300">
                  <img src={t.avatar} alt={t.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">{t.name}</h3>
                  <p className="text-sm text-gray-500">{t.role}</p>
                </div>
              </div>
              <div className="flex text-yellow-400 mb-3">
                {"★★★★★"}
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">"{t.text}"</p>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-4px) translateX(6px); }
          75% { transform: translateY(4px) translateX(-6px); }
        }
        @keyframes float-medium {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-6px) translateX(4px); }
        }
        .animate-float { animation: float 3s ease-in-out infinite; }
        .animate-float-slow { animation: float-slow 5s ease-in-out infinite; }
        .animate-float-medium { animation: float-medium 4s ease-in-out infinite; }
      `}</style>
    </section>
  );
}