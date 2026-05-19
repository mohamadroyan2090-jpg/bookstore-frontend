import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getBookById } from "../../../_services/book";
import { createTransaction } from "../../../_services/transaction";
import { addToCart } from "../../../_services/cart";
import { authAPI } from "../../../_api";

export default function BookShow() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [buying, setBuying] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [shippingMethod, setShippingMethod] = useState("pickup");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCost, setShippingCost] = useState(0);
  const [distance, setDistance] = useState(0);
  const [location, setLocation] = useState({ lat: null, lng: null });
  const [loadingLocation, setLoadingLocation] = useState(false);

  // ✅ ALAMAT TOKO BANYUWANGI (sama dengan CustomerCart)
  const storeLocation = {
    name: "Toko Buku Jaya Raya",
    address: "Jalan Mendut Regency 68416 Banyuwangi, East Java",
    lat: -8.2186,
    lng: 114.3669,
    phone: "(0333) 123456"
  };

  // ✅ TAMBAHKAN FUNGSI REVERSE GEOCODE
  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
      const data = await response.json();
      if (data.display_name) {
        return data.display_name;
      }
      return `${lat}, ${lng}`;
    } catch (error) {
      console.error("Reverse geocoding error:", error);
      return `${lat}, ${lng}`;
    }
  };

  useEffect(() => {
    if (!window.snap) {
      const script = document.createElement('script');
      script.src = 'https://app.sandbox.midtrans.com/snap/snap.js';
      script.setAttribute('data-client-key', 'Mid-client-4bv4');
      script.onload = () => console.log('Midtrans Snap loaded');
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        setLoading(true);
        setNotFound(false);
        setError(null);

        const data = await getBookById(id);

        if (!data) {
          setNotFound(true);
          return;
        }

        setBook(data);
      } catch (err) {
        console.error(err);
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError("Terjadi kesalahan saat mengambil data");
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchBook();
    }
  }, [id]);

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (value >= 1 && value <= (book?.stock || 1)) {
      setQuantity(value);
    }
  };

  const incrementQuantity = () => {
    if (quantity < book?.stock) {
      setQuantity(quantity + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const earthRadius = 6371;
    const latDiff = (lat2 - lat1) * Math.PI / 180;
    const lngDiff = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(latDiff / 2) * Math.sin(latDiff / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(lngDiff / 2) * Math.sin(lngDiff / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return earthRadius * c;
  };

  const getLocationFromAddress = async () => {
    if (!shippingAddress) {
      alert("Masukkan alamat terlebih dahulu");
      return;
    }

    setLoadingLocation(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(shippingAddress)}&format=json&limit=1`);
      const data = await response.json();
      
      if (data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        setLocation({ lat, lng });
        
        const distanceKm = calculateDistance(lat, lng, storeLocation.lat, storeLocation.lng);
        setDistance(distanceKm);
        const cost = distanceKm * 1000;
        setShippingCost(cost);
        
        alert(`📍 Jarak: ${distanceKm.toFixed(2)} km | Ongkir: Rp ${cost.toLocaleString("id-ID")}`);
      } else {
        alert("Alamat tidak ditemukan. Coba lebih spesifik.");
      }
    } catch (error) {
      console.error("Error geocoding:", error);
      alert("Gagal mendapatkan lokasi");
    } finally {
      setLoadingLocation(false);
    }
  };

  // ✅ UPDATE: Get current location dengan auto-fill alamat
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Browser tidak support geolocation");
      return;
    }

    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setLocation({ lat, lng });
        
        const distanceKm = calculateDistance(lat, lng, storeLocation.lat, storeLocation.lng);
        setDistance(distanceKm);
        const cost = distanceKm * 1000;
        setShippingCost(cost);
        
        // Auto-fill alamat dari koordinat
        const address = await reverseGeocode(lat, lng);
        setShippingAddress(address);
        
        alert(`📍 Lokasi Anda: ${address}\n📏 Jarak: ${distanceKm.toFixed(2)} km\n💰 Ongkir: Rp ${cost.toLocaleString("id-ID")}`);
        setLoadingLocation(false);
      },
      (error) => {
        alert("Gagal mendapatkan lokasi: " + error.message);
        setLoadingLocation(false);
      }
    );
  };

  const getTotalWithShipping = () => {
    let subtotal = (book?.price || 0) * quantity;
    if (shippingMethod === 'delivery') {
      return subtotal + shippingCost;
    }
    return subtotal;
  };

  const handleBuyNow = async () => {
    if (!authAPI.isAuthenticated()) {
      if (confirm("Silakan login terlebih dahulu untuk membeli buku. Buka halaman login?")) {
        navigate("/login");
      }
      return;
    }

    if (shippingMethod === 'delivery' && !shippingAddress) {
      alert("Masukkan alamat pengiriman!");
      return;
    }

    setBuying(true);
    try {
      const transactionData = {
        book_id: book.id,
        quantity: quantity,
        payment_method: paymentMethod,
        shipping_method: shippingMethod,
        shipping_address: shippingAddress,
        latitude: location.lat,
        longitude: location.lng
      };

      const response = await createTransaction(transactionData);
      console.log("Transaction success:", response);
      
      if (paymentMethod === 'midtrans') {
        const token = localStorage.getItem('authToken');
        const paymentRes = await fetch(`http://127.0.0.1:8000/api/transactions/${response.data.id}/payment`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        const paymentData = await paymentRes.json();
        
        window.snap.pay(paymentData.snap_token, {
          onSuccess: () => {
            alert("Pembayaran berhasil!");
            navigate("/customer/transactions");
          },
          onPending: () => {
            alert("Pembayaran pending, silakan selesaikan pembayaran.");
            navigate("/customer/transactions");
          },
          onError: (result) => {
            alert("Pembayaran gagal: " + result.status_message);
          }
        });
      } else {
        alert(`Pembelian berhasil! Total: Rp ${getTotalWithShipping().toLocaleString("id-ID")}`);
        navigate("/customer/transactions");
      }
    } catch (error) {
      console.error("Transaction error:", error);
      const errorMsg = error.response?.data?.message || error.message;
      alert(`Gagal melakukan pembelian: ${errorMsg}`);
    } finally {
      setBuying(false);
    }
  };

  const handleAddToCart = () => {
    if (!authAPI.isAuthenticated()) {
      if (confirm("Silakan login terlebih dahulu. Buka halaman login?")) {
        navigate("/login");
      }
      return;
    }
    
    addToCart(book, quantity);
    alert(`${quantity} ${book.title} ditambahkan ke keranjang!`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-700 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading book details...</p>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex justify-center items-center h-96 px-4">
        <div className="text-center">
          <svg className="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            404 - Buku Tidak Ditemukan
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Maaf, buku yang Anda cari tidak ada atau telah dihapus.
          </p>
          <Link
            to="/books"
            className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Kembali ke Daftar Buku
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-96 px-4">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-gray-600 dark:text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <section className="bg-white dark:bg-gray-900 py-8 md:py-16 antialiased">
      <div className="max-w-screen-xl px-4 mx-auto 2xl:px-0">
        <nav className="flex mb-6 text-sm text-gray-500 dark:text-gray-400">
          <Link to="/" className="hover:text-indigo-600">Home</Link>
          <span className="mx-2">/</span>
          <Link to="/books" className="hover:text-indigo-600">Buku</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-900 dark:text-white">{book?.title}</span>
        </nav>

        <div className="lg:grid lg:grid-cols-2 lg:gap-8 xl:gap-16">
          <div className="shrink-0 max-w-md lg:max-w-lg mx-auto">
            <div className="rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 shadow-lg">
              {book?.cover_photo ? (
                <img
                  className="w-full h-auto object-cover"
                  src={`http://127.0.0.1:8000/storage/books/${book.cover_photo}`}
                  alt={book.title}
                  onError={(e) => {
                    e.target.src = 'https://placehold.co/600x800?text=No+Cover';
                  }}
                />
              ) : (
                <div className="w-full h-96 flex items-center justify-center bg-indigo-50 dark:bg-indigo-900/30">
                  <svg className="w-32 h-32 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 sm:mt-8 lg:mt-0">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {book?.title}
            </h1>
            
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              By: <span className="font-medium text-gray-900 dark:text-white">{book?.author?.name || "Unknown Author"}</span>
            </p>

            {book?.genre && (
              <div className="mb-4">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l5 5a2 2 0 01.586 1.414V19a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z" />
                  </svg>
                  {book.genre.name}
                </span>
              </div>
            )}

            <div className="mt-4 mb-4">
              <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                Rp {Number(book?.price).toLocaleString("id-ID")}
              </p>
            </div>

            <div className="mb-4">
              {book?.stock > 0 ? (
                <p className="text-green-600 dark:text-green-400 flex items-center">
                  <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                  Tersedia {book.stock} buku
                </p>
              ) : (
                <p className="text-red-600 dark:text-red-400 flex items-center">
                  <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Stok Habis
                </p>
              )}
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Deskripsi Buku
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {book?.description || "Tidak ada deskripsi untuk buku ini."}
              </p>
            </div>

            {book?.author?.bio && (
              <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h3 className="text-md font-semibold text-gray-900 dark:text-white mb-2 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Tentang Penulis
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {book.author.name} - {book.author.bio}
                </p>
              </div>
            )}

            {book?.stock > 0 && (
              <div className="mt-6">
                {/* Informasi Toko */}
                <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Pengiriman dari</h3>
                  <p className="text-xs text-gray-500">{storeLocation.address}</p>
                </div>

                {/* Pilihan Metode Pengiriman */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Metode Pengiriman
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="shippingMethod"
                        value="pickup"
                        checked={shippingMethod === 'pickup'}
                        onChange={(e) => setShippingMethod(e.target.value)}
                        className="w-4 h-4 text-indigo-600"
                      />
                      <span>Ambil di Toko (Gratis)</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="shippingMethod"
                        value="delivery"
                        checked={shippingMethod === 'delivery'}
                        onChange={(e) => setShippingMethod(e.target.value)}
                        className="w-4 h-4 text-indigo-600"
                      />
                      <span>Kirim ke Alamat (Rp 1.000/km)</span>
                    </label>
                  </div>
                </div>

                {/* Alamat (jika delivery) */}
                {shippingMethod === 'delivery' && (
                  <div className="space-y-3 mb-4">
                    <textarea
                      rows="2"
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Contoh: Jl. Sudirman No.1, Banyuwangi"
                      className="w-full px-3 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={getLocationFromAddress}
                        disabled={loadingLocation}
                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg text-sm"
                      >
                        📍 Cari Alamat
                      </button>
                      <button
                        onClick={getCurrentLocation}
                        disabled={loadingLocation}
                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg text-sm"
                      >
                        📱 Lokasi Saya
                      </button>
                    </div>
                    {loadingLocation && <p className="text-center text-gray-500 text-sm">Mendapatkan lokasi...</p>}
                    {distance > 0 && (
                      <p className="text-sm text-gray-600 mt-1">
                        📏 Jarak: {distance.toFixed(2)} km | Ongkir: Rp {shippingCost.toLocaleString("id-ID")}
                      </p>
                    )}
                  </div>
                )}

                {/* Pilihan Metode Pembayaran */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Metode Pembayaran
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cash"
                        checked={paymentMethod === 'cash'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-4 h-4 text-indigo-600"
                      />
                      <span>Tunai (Cash)</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="midtrans"
                        checked={paymentMethod === 'midtrans'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-4 h-4 text-indigo-600"
                      />
                      <span>Midtrans (Transfer Bank)</span>
                    </label>
                  </div>
                </div>

                {/* Quantity Control */}
                <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden w-fit mb-4">
                  <button
                    onClick={decrementQuantity}
                    className="px-3 py-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" />
                    </svg>
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={handleQuantityChange}
                    min="1"
                    max={book.stock}
                    className="w-16 text-center py-2 border-x border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none"
                  />
                  <button
                    onClick={incrementQuantity}
                    className="px-3 py-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                  </button>
                </div>

                {/* Total */}
                <div className="mb-4 text-right">
                  <p className="text-sm text-gray-500">Subtotal: Rp {(book.price * quantity).toLocaleString("id-ID")}</p>
                  {shippingMethod === 'delivery' && shippingCost > 0 && (
                    <p className="text-sm text-gray-500">Ongkir: Rp {shippingCost.toLocaleString("id-ID")}</p>
                  )}
                  <p className="text-xl font-bold text-indigo-600">
                    Total: Rp {getTotalWithShipping().toLocaleString("id-ID")}
                  </p>
                </div>

                {/* Tombol Aksi */}
                <div className="flex gap-3">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 text-gray-700 bg-gray-100 hover:bg-gray-200 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600"
                  >
                    <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 6M18 13l1.5 6M9 21h6M12 18v3" />
                    </svg>
                    Tambah ke Keranjang
                  </button>
                  <button
                    onClick={handleBuyNow}
                    disabled={buying}
                    className="flex-1 text-white bg-indigo-600 hover:bg-indigo-700 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50"
                  >
                    {buying ? "Memproses..." : "Beli Sekarang"}
                  </button>
                </div>
              </div>
            )}

            <div className="mt-6">
              <Link to="/books" className="inline-flex items-center text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">
                <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Kembali ke Daftar Buku
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}