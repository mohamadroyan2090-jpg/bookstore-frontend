import API from "../_api";

// Get all transactions (admin)
export const getTransactions = async () => {
  try {
    const { data } = await API.get("/transactions");
    return data.data || [];
  } catch (error) {
    console.log("Error fetching transactions:", error);
    throw error;
  }
};

// Get transaction by ID
export const getTransactionById = async (id) => {
  try {
    const { data } = await API.get(`/transactions/${id}`);
    return data.data;
  } catch (error) {
    console.log(`Error fetching transaction ${id}:`, error);
    throw error;
  }
};

// Create transaction (buy book)
export const createTransaction = async (transactionData) => {
  try {
    const response = await API.post("/transactions", transactionData);
    return response.data;
  } catch (error) {
    console.log("Error creating transaction:", error);
    throw error;
  }
};

// Update transaction (customer update quantity)
export const updateTransaction = async (id, transactionData) => {
  try {
    const response = await API.put(`/transactions/${id}`, transactionData);
    return response.data;
  } catch (error) {
    console.log(`Error updating transaction ${id}:`, error);
    throw error;
  }
};

// Update payment status (admin only)
export const updatePaymentStatus = async (id, paymentStatus) => {
  try {
    const response = await API.put(`/transactions/${id}`, { payment_status: paymentStatus });
    return response.data;
  } catch (error) {
    console.log(`Error updating payment status ${id}:`, error);
    throw error;
  }
};

// Delete transaction
export const deleteTransaction = async (id) => {
  try {
    const response = await API.delete(`/transactions/${id}`);
    return response.data;
  } catch (error) {
    console.log(`Error deleting transaction ${id}:`, error);
    throw error;
  }
};

// Get my transactions (customer)
export const getMyTransactions = async () => {
  try {
    const { data } = await API.get("/my-transactions");
    return data.data || [];
  } catch (error) {
    console.log("Error fetching my transactions:", error);
    throw error;
  }
};