import { useEffect, useState } from "react";
import { getTransactions } from "../../../_services/transaction";
import API from "../../../_api";

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    fetchTransactions();
    const interval = setInterval(() => {
      fetchTransactions(false);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchTransactions = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const response = await getTransactions();
      let transactionData = [];
      if (response?.data?.data) {
        transactionData = response.data.data;
      } else if (response?.data) {
        transactionData = response.data;
      } else if (Array.isArray(response)) {
        transactionData = response;
      }
      setTransactions(transactionData);
    } catch (error) {
      console.error("ERROR FETCH:", error);
      setTransactions([]);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const handleConfirmPayment = async (id) => {
    setUpdating(id);
    try {
      const token = localStorage.getItem('authToken');
      await API.put(`/transactions/${id}/payment-status`,
        { payment_status: 'paid' },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      alert("Pembayaran berhasil dikonfirmasi!");
      fetchTransactions(false);
    } catch (error) {
      console.error(error);
      alert("Gagal konfirmasi: " + (error.response?.data?.message || error.message));
    } finally {
      setUpdating(null);
    }
  };

  const getStatusBadge = (status) => {
    if (status === "paid") {
      return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">✓ Lunas</span>;
    }
    if (status === "pending") {
      return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">⏳ Pending</span>;
    }
    if (status === "failed") {
      return <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">✗ Gagal</span>;
    }
    return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">-</span>;
  };

  const filteredTransactions = transactions.filter((transaction) => {
    const search = searchTerm.toLowerCase();
    const shippingAddress = transaction.shipping_address || "";
    const matchSearch =
      transaction.order_number?.toLowerCase().includes(search) ||
      transaction.user?.name?.toLowerCase().includes(search) ||
      transaction.book?.title?.toLowerCase().includes(search) ||
      shippingAddress.toLowerCase().includes(search);
    const matchStatus = statusFilter === "all" || transaction.payment_status === statusFilter;
    return matchSearch && matchStatus;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="px-4 py-8">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manajemen Transaksi</h1>
        <div className="flex gap-4 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white"
          >
            <option value="all">Semua Status</option>
            <option value="pending">⏳ Pending</option>
            <option value="paid">✓ Lunas</option>
            <option value="failed">✗ Gagal</option>
          </select>
          <input
            type="text"
            placeholder="Cari order/customer/buku/alamat..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 border rounded-lg w-64 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
          />
        </div>
      </div>

      {filteredTransactions.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-10 text-center">
          <p className="text-gray-500 dark:text-gray-400">Belum ada transaksi</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-100 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3">No</th>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Buku</th>
                  <th className="px-6 py-3">Qty</th>
                  <th className="px-6 py-3">Metode Kirim</th>
                  <th className="px-6 py-3">Alamat</th>
                  <th className="px-6 py-3">Total</th>
                  <th className="px-6 py-3">Ongkir</th>
                  <th className="px-6 py-3">Metode Bayar</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Aksi</th>
                  <th className="px-6 py-3">Tanggal</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((transaction, index) => (
                  <tr key={transaction.id} className="border-b dark:border-gray-700">
                    <td className="px-6 py-4">{index + 1}</td>
                    <td className="px-6 py-4 font-semibold">{transaction.order_number}</td>
                    <td className="px-6 py-4">{transaction.user?.name || "-"}</td>
                    <td className="px-6 py-4">{transaction.book?.title || "-"}</td>
                    <td className="px-6 py-4">{transaction.quantity || 1}</td>
                    <td className="px-6 py-4">
                      {transaction.shipping_method === "pickup" ? (
                        <span className="text-green-600 text-xs font-semibold">✅ Ambil di Toko</span>
                      ) : (
                        <span className="text-blue-600 text-xs font-semibold">🚚 Kirim ke Alamat</span>
                      )}
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      {transaction.shipping_method === "delivery" ? (
                        <div>
                          <p className="text-sm text-gray-700 dark:text-gray-300">{transaction.shipping_address || "-"}</p>
                          {transaction.distance_km > 0 && (
                            <p className="text-xs text-gray-500 mt-1">📏 Jarak: {transaction.distance_km} km</p>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-semibold text-indigo-600">
                      Rp {Number(transaction.total_amount - (transaction.shipping_cost || 0)).toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4">
                      {transaction.shipping_cost > 0 ? `Rp ${Number(transaction.shipping_cost).toLocaleString("id-ID")}` : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {transaction.payment_method === "cash" ? "💵 Cash" : "🏦 Midtrans"}
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(transaction.payment_status)}</td>
                    <td className="px-6 py-4">
                      {transaction.payment_status === "pending" && transaction.payment_method === "cash" && (
                        <button
                          onClick={() => handleConfirmPayment(transaction.id)}
                          disabled={updating === transaction.id}
                          className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700"
                        >
                          {updating === transaction.id ? "Loading..." : "Konfirmasi"}
                        </button>
                      )}
                      {transaction.payment_method === "midtrans" && transaction.payment_status === "pending" && (
                        <span className="text-yellow-600 text-xs">⏳ Menunggu Pembayaran</span>
                      )}
                      {transaction.payment_status === "paid" && (
                        <span className="text-green-600 text-xs">✓ Terkonfirmasi</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {new Date(transaction.created_at).toLocaleDateString("id-ID")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}