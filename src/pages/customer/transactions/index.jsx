import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyTransactions } from "../../../_services/transaction";
import API from "../../../_api";

export default function CustomerTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState(null);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const data = await getMyTransactions();
      setTransactions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("ERROR TRANSACTION:", error);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleContinuePayment = async (transactionId, snapToken) => {
    setProcessingPayment(transactionId);
    
    if (!window.snap) {
      alert("Midtrans Snap belum siap, coba refresh halaman.");
      setProcessingPayment(null);
      return;
    }
    
    window.snap.pay(snapToken, {
      onSuccess: () => {
        alert("Pembayaran berhasil!");
        fetchTransactions();
      },
      onPending: () => {
        alert("Pembayaran pending, silakan selesaikan pembayaran.");
        fetchTransactions();
      },
      onError: (result) => {
        alert("Pembayaran gagal: " + result.status_message);
      },
      onClose: () => {
        setProcessingPayment(null);
      }
    });
  };

  const handleCancelTransaction = async (id) => {
    if (confirm("Yakin ingin membatalkan transaksi ini?")) {
      setUpdating(id);
      try {
        const token = localStorage.getItem('authToken');
        await API.put(`/transactions/${id}`, {
          payment_status: 'failed'
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        alert("Transaksi dibatalkan!");
        fetchTransactions();
      } catch (error) {
        console.error(error);
        alert("Gagal membatalkan transaksi");
      } finally {
        setUpdating(null);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-semibold mb-2 dark:text-white">Belum Ada Transaksi</h2>
        <p className="text-gray-500 mb-6">Kamu belum melakukan pembelian buku</p>
        <Link to="/books" className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700">
          Belanja Sekarang
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6 dark:text-white">Riwayat Transaksi</h1>

      <div className="space-y-4">
        {transactions.map((trx) => (
          <div key={trx.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex justify-between items-start mb-4 flex-wrap gap-4">
              <div>
                <p className="font-mono text-sm dark:text-gray-300">{trx.order_number}</p>
                <p className="text-sm text-gray-500">
                  {new Date(trx.created_at).toLocaleDateString("id-ID")}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-indigo-600">
                  Rp {Number(trx.total_amount).toLocaleString("id-ID")}
                </p>
                <p className="text-sm mt-1">
                  {trx.payment_status === "paid" && (
                    <span className="text-green-600">✓ Lunas</span>
                  )}
                  {trx.payment_status === "pending" && (
                    <span className="text-yellow-600">⏳ Pending</span>
                  )}
                  {trx.payment_status === "failed" && (
                    <span className="text-red-600">✗ Gagal</span>
                  )}
                </p>
              </div>
            </div>

            {/* ✅ UPDATE: Tampilkan multiple items */}
            <div className="space-y-4">
              {trx.items && trx.items.length > 0 ? (
                trx.items.map((item, idx) => (
                  <div key={idx} className="flex gap-4 border-b dark:border-gray-700 pb-3 last:border-0 last:pb-0">
                    <img
                      src={`http://127.0.0.1:8000/storage/books/${item.book?.cover_photo}`}
                      alt={item.book?.title}
                      className="w-16 h-20 object-cover rounded"
                      onError={(e) => {
                        e.target.src = "https://placehold.co/64x80";
                      }}
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold dark:text-white">{item.book?.title}</h3>
                      <p className="text-sm text-gray-500">Jumlah: {item.quantity}</p>
                      <p className="text-sm text-gray-500">Harga: Rp {Number(item.price).toLocaleString("id-ID")}</p>
                    </div>
                  </div>
                ))
              ) : (
                // Fallback untuk transaksi lama
                <div className="flex gap-4">
                  <img
                    src={`http://127.0.0.1:8000/storage/books/${trx.book?.cover_photo}`}
                    alt={trx.book?.title}
                    className="w-16 h-20 object-cover rounded"
                    onError={(e) => {
                      e.target.src = "https://placehold.co/64x80";
                    }}
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold dark:text-white">{trx.book?.title}</h3>
                    <p className="text-sm text-gray-500">Jumlah: {trx.quantity || 1}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-3">
              <p className="text-sm text-gray-500">
                Metode: {trx.payment_method === "cash" ? "💵 Cash" : "🏦 Midtrans"}
              </p>
              {trx.shipping_method === "delivery" && (
                <>
                  <p className="text-sm text-gray-500 mt-1">
                    Ongkir: Rp {Number(trx.shipping_cost).toLocaleString("id-ID")} ({trx.distance_km} km)
                  </p>
                  <p className="text-sm text-gray-500">
                    Alamat: {trx.shipping_address}
                  </p>
                </>
              )}
              {trx.shipping_method === "pickup" && (
                <p className="text-sm text-green-600 mt-1">✅ Ambil di Toko</p>
              )}
            </div>

            {/* Tombol Aksi untuk transaksi pending */}
            {trx.payment_method === "midtrans" && trx.payment_status === "pending" && (
              <div className="mt-4 pt-4 border-t dark:border-gray-700 flex flex-wrap gap-2">
                {trx.snap_token && (
                  <button
                    onClick={() => handleContinuePayment(trx.id, trx.snap_token)}
                    disabled={processingPayment === trx.id}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
                  >
                    {processingPayment === trx.id ? "Memproses..." : "💳 Lanjutkan Pembayaran"}
                  </button>
                )}
                <button
                  onClick={() => handleCancelTransaction(trx.id)}
                  disabled={updating === trx.id}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm"
                >
                  ✗ Batalkan
                </button>
              </div>
            )}

            {trx.payment_method === "midtrans" && trx.payment_status === "paid" && (
              <div className="mt-4 pt-4 border-t dark:border-gray-700">
                <span className="text-green-600 text-sm">✓ Transaksi sudah lunas</span>
              </div>
            )}
            {trx.payment_status === "failed" && (
              <div className="mt-4 pt-4 border-t dark:border-gray-700">
                <span className="text-red-600 text-sm">✗ Transaksi dibatalkan</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}