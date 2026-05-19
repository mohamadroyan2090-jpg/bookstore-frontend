import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

//----------------------login/register----------------------
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);


export const authAPI = {
  // Register user
  register: async (userData) => {
    try {
      const response = await apiClient.post('/register', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Login user
  login: async (credentials) => {
    try {
      const response = await apiClient.post('/login', credentials);
      if (response.data.token) {
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Logout user
  logout: async () => {
    try {
      const response = await apiClient.post('/logout');
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get current user
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('authToken');
  },

  // Get auth token
  getToken: () => {
    return localStorage.getItem('authToken');
  },
};


//----------------------books----------------------
export const booksAPI = {
  // Get all books
  getBooks: async (params = {}) => {
    try {
      const response = await apiClient.get('/books', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get book by ID
  getBook: async (id) => {
    try {
      const response = await apiClient.get(`/books/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Create book (admin only)
  createBook: async (bookData) => {
    try {
      const response = await apiClient.post('/books', bookData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Update book (admin only)
  updateBook: async (id, bookData) => {
    try {
      const response = await apiClient.put(`/books/${id}`, bookData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Delete book (admin only)
  deleteBook: async (id) => {
    try {
      const response = await apiClient.delete(`/books/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

// Similar structure for authorsAPI, genresAPI, transactionsAPI
export const authorsAPI = {
  // Get all authors
  getAuthors: async (params = {}) => {
    try {
      const response = await apiClient.get('/authors', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get author by ID
  getAuthor: async (id) => {
    try {
      const response = await apiClient.get(`/authors/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Create author (admin only)
  createAuthor: async (authorData) => {
    try {
      const response = await apiClient.post('/authors', authorData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Update author (admin only)
  updateAuthor: async (id, authorData) => {
    try {
      const response = await apiClient.put(`/authors/${id}`, authorData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Delete author (admin only)
  deleteAuthor: async (id) => {
    try {
      const response = await apiClient.delete(`/authors/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

//-----------------------genres----------------------
export const genresAPI = {
  // Get all genres
  getGenres: async (params = {}) => {
    try {
      const response = await apiClient.get('/genres', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get genre by ID
  getGenre: async (id) => {
    try {
      const response = await apiClient.get(`/genres/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Create genre (admin only)
  createGenre: async (genreData) => {
    try {
      const response = await apiClient.post('/genres', genreData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Update genre (admin only)
  updateGenre: async (id, genreData) => {
    try {
      const response = await apiClient.put(`/genres/${id}`, genreData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Delete genre (admin only)
  deleteGenre: async (id) => {
    try {
      const response = await apiClient.delete(`/genres/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export const transactionsAPI = {
  // Get all transactions (admin only)
  getTransactions: async (params = {}) => {
    try {
      const response = await apiClient.get('/transactions', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get transaction by ID
  getTransaction: async (id) => {
    try {
      const response = await apiClient.get(`/transactions/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Create transaction (customer/cs)
  createTransaction: async (transactionData) => {
    try {
      const response = await apiClient.post('/transactions', transactionData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Update transaction (customer/cs)
  updateTransaction: async (id, transactionData) => {
    try {
      const response = await apiClient.put(`/transactions/${id}`, transactionData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Delete transaction (admin only)
  deleteTransaction: async (id) => {
    try {
      const response = await apiClient.delete(`/transactions/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

// Default export for apiClient
export default apiClient;