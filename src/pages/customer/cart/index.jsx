import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCart, removeFromCart, updateCartQuantity } from "../../../_services/cart";
import { createTransaction } from "../../../_services/transaction";
import { authAPI } from "../../../_api";

export default function CustomerCart() {
  const [cart, setCart] = useState([]);
  const [selectedItems, setSelectedItems] = useState({});
  const [processing, setProcessing] = useState(false);
  const [shippingMethod, setShippingMethod] = useState("pickup");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCost, setShippingCost] = useState(0);
  const [distance, setDistance] = useState(0);
  const [location, setLocation] = useState({ lat: null, lng: null });
  const [loadingLocation, setLoadingLocation] = useState(false);
  const navigate = useNavigate();

  // ALAMAT TOKO
  const storeLocation = {
    name: "Toko Buku Jaya Raya",
    address: "Jalan Mendut Regency 68416 Banyuwangi, East Java",
    lat: -8.2186,
    lng: 114.3669,
    phone: "(0333) 123456"
  };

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
    loadCart();
  }, []);

  const loadCart = () => {
    const cartData = getCart();
    setCart(cartData);
    
    const initialSelected = {};
    cartData.forEach(item => {
      initialSelected[item.book_id] = true;
    });
    setSelectedItems(initialSelected);
  };

  const handleRemoveItem = (bookId) => {
    if (confirm("Hapus item ini?")) {
      removeFromCart(bookId);
      loadCart();
    }
  };

  const handleUpdateQuantity = (bookId, newQuantity) => {
    if (newQuantity < 1) return;
    updateCartQuantity(bookId, newQuantity);
    loadCart();
  };

  const handleToggleSelect = (bookId) => {
    setSelectedItems(prev => ({
      ...prev,
      [bookId]: !prev[bookId]
    }));
  };

  const handleSelectAll = () => {
    const allSelected = cart.length > 0 && cart.every(item => selectedItems[item.book_id]);
    const newSelected = {};
    cart.forEach(item => {
      newSelected[item.book_id] = !allSelected;
    });
    setSelectedItems(newSelected);
  };

  const isAllSelected = cart.length > 0 && cart.every(item => selectedItems[item.book_id]);
  const isAnySelected = Object.values(selectedItems).some(v => v === true);

  const getSelectedTotal = () => {
    return cart.reduce((total, item) => {
      if (selectedItems[item.book_id]) {
        return total + (item.price * item.quantity);
      }
      return total;
    }, 0);
  };

  const getSelectedItemsList = () => {
    return cart.filter(item => selectedItems[item.book_id]);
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
        
        alert(`📍 Dari Toko: ${storeLocation.address}\n📍 Ke Alamat: ${shippingAddress}\n📏 Jarak: ${distanceKm.toFixed(2)} km\n💰 Ongkir: Rp ${cost.toLocaleString("id-ID")}`);
      } else {
        alert("Alamat tidak ditemukan. Coba lebih spesifik (contoh: Jalan, Kota, Provinsi)");
      }
    } catch (error) {
      console.error("Error geocoding:", error);
      alert("Gagal mendapatkan lokasi. Coba gunakan alamat yang lebih lengkap.");
    } finally {
      setLoadingLocation(false);
    }
  };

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
    let subtotal = getSelectedTotal();
    if (shippingMethod === 'delivery') {
      return subtotal + shippingCost;
    }
    return subtotal;
  };

  // ✅ UPDATE: Kirim items array (multiple books in 1 transaction)
  const handleCheckout = async (paymentMethod) => {
    if (!authAPI.isAuthenticated()) {
      if (confirm("Silakan login terlebih dahulu.")) navigate("/login");
      return;
    }
    
    const selected = getSelectedItemsList();
    if (selected.length === 0) {
      alert("Pilih minimal satu buku untuk checkout!");
      return;
    }

    if (shippingMethod === 'delivery' && !shippingAddress) {
      alert("Masukkan alamat pengiriman!");
      return;
    }
    
    setProcessing(true);
    try {
      // Buat items array untuk 1 transaksi (bukan per item)
      const items = selected.map(item => ({
        book_id: item.book_id,
        quantity: item.quantity
      }));
      
      const response = await createTransaction({ 
        items: items,
        payment_method: paymentMethod,
        shipping_method: shippingMethod,
        shipping_address: shippingAddress,
        latitude: location.lat,
        longitude: location.lng
      });
      
      // Hapus semua item yang dipilih dari cart
      for (const item of selected) {
        removeFromCart(item.book_id);
      }
      
      if (paymentMethod === 'cash') {
        alert("Checkout berhasil! Silakan bayar ke kasir.");
        navigate("/customer/transactions");
      } else {
        const token = localStorage.getItem('authToken');
        const paymentRes = await fetch(`http://127.0.0.1:8000/api/transactions/${response.data.id}/payment`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        const paymentData = await paymentRes.json();
        
        if (!paymentData.snap_token) {
          throw new Error("Snap token tidak ditemukan");
        }
        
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
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Gagal checkout: " + (error.response?.data?.message || error.message));
    } finally {
      setProcessing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <svg className="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 6M18 13l1.5 6M9 21h6M12 18v3" />
        </svg>
        <h2 className="text-2xl font-semibold mb-2">Keranjang Kosong</h2>
        <Link to="/books" className="bg-indigo-600 text-white px-6 py-2 rounded-lg inline-block">Mulai Belanja</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Keranjang Belanja</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={handleSelectAll}
              className="w-5 h-5 text-indigo-600 rounded"
            />
            <span className="text-sm font-medium">Pilih Semua</span>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-4 py-3 text-center w-10">Pilih</th>
                  <th className="px-6 py-3 text-left">Buku</th>
                  <th className="px-6 py-3 text-left">Harga</th>
                  <th className="px-6 py-3 text-left">Jumlah</th>
                  <th className="px-6 py-3 text-left">Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item) => (
                  <tr key={item.book_id} className="border-b dark:border-gray-700">
                    <td className="px-4 py-4 text-center">
                      <input
                        type="checkbox"
                        checked={selectedItems[item.book_id] || false}
                        onChange={() => handleToggleSelect(item.book_id)}
                        className="w-4 h-4 text-indigo-600 rounded"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={`http://127.0.0.1:8000/storage/books/${item.cover_photo}`} className="w-12 h-12 object-cover rounded" onError={(e) => e.target.src = 'https://placehold.co/64x64'} />
                        <span>{item.title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">Rp {Number(item.price).toLocaleString("id-ID")}</td>
                    <td className="px-6 py-4">
                      <input type="number" value={item.quantity} onChange={(e) => handleUpdateQuantity(item.book_id, parseInt(e.target.value))} min="1" className="w-16 text-center border rounded px-2 py-1" />
                    </td>
                    <td className="px-6 py-4">Rp {(item.price * item.quantity).toLocaleString("id-ID")}</td>
                    <td className="px-6 py-4">
                      <button onClick={() => handleRemoveItem(item.book_id)} className="text-red-600">Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="mb-6 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                Pengiriman dari
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">{storeLocation.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{storeLocation.address}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">📞 {storeLocation.phone}</p>
            </div>

            <h2 className="text-lg font-semibold mb-4">Metode Pengiriman</h2>
            
            <div className="space-y-3 mb-4">
              <label className="flex items-center gap-2">
                <input type="radio" name="shipping" value="pickup" checked={shippingMethod === "pickup"} onChange={() => setShippingMethod("pickup")} />
                <span>Ambil di Toko (Gratis)</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name="shipping" value="delivery" checked={shippingMethod === "delivery"} onChange={() => setShippingMethod("delivery")} />
                <span>Kirim ke Alamat (Rp 1.000/km)</span>
              </label>
            </div>

            {shippingMethod === "delivery" && (
              <div className="space-y-3 mb-4">
                <textarea 
                  rows="3"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Contoh: Jl. Sudirman No.1, Baluran, Banyuwangi"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                />
                <div className="flex gap-2">
                  <button onClick={getLocationFromAddress} disabled={loadingLocation} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg text-sm">
                    📍 Cari Alamat
                  </button>
                  <button onClick={getCurrentLocation} disabled={loadingLocation} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg text-sm">
                    📱 Gunakan Lokasi Saya
                  </button>
                </div>
                {loadingLocation && <p className="text-center text-gray-500 text-sm">Mendapatkan lokasi...</p>}
                {distance > 0 && shippingMethod === "delivery" && (
                  <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      📍 Dari: {storeLocation.address}
                    </p>
                    <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                      📍 Tujuan: {shippingAddress.substring(0, 50)}...
                    </p>
                    <p className="text-sm font-semibold text-indigo-600 mt-2">
                      📏 Jarak: {distance.toFixed(2)} km | 💰 Ongkir: Rp {shippingCost.toLocaleString("id-ID")}
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>Rp {getSelectedTotal().toLocaleString("id-ID")}</span>
              </div>
              {shippingMethod === "delivery" && shippingCost > 0 && (
                <div className="flex justify-between">
                  <span>Ongkir</span>
                  <span>Rp {shippingCost.toLocaleString("id-ID")}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-indigo-600">Rp {getTotalWithShipping().toLocaleString("id-ID")}</span>
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              <button 
                onClick={() => handleCheckout('cash')} 
                disabled={processing || !isAnySelected}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg disabled:opacity-50"
              >
                {processing ? "Memproses..." : "Bayar Tunai"}
              </button>
              <button 
                onClick={() => handleCheckout('midtrans')} 
                disabled={processing || !isAnySelected}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg disabled:opacity-50"
              >
                {processing ? "Memproses..." : "Bayar Midtrans"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}