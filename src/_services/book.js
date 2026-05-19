import API from "../_api";

export const getBooks = async () => {
  try {
    const { data } = await API.get("/books");
    return data.data || [];
  } catch (error) {
    console.log("Error fetching books:", error);
    throw error;
  }
};

export const getBookById = async (id) => {
  try {
    const { data } = await API.get(`/books/${id}`);
    return data.data;
  } catch (error) {
    console.log(`Error fetching book ${id}:`, error);
    throw error;
  }
};

export const createBook = async (bookData) => {
  try {
    const response = await API.post("/books", bookData);
    return response.data;
  } catch (error) {
    console.log("Error creating book:", error.response?.data);
    throw error;
  }
};

export const updateBook = async (id, bookData) => {
  try {
    const response = await API.post(`/books/${id}?_method=PUT`, bookData);
    return response.data;
  } catch (error) {
    console.log(`Error updating book ${id}:`, error);
    throw error;
  }
};

export const deleteBook = async (id) => {
  try {
    const response = await API.delete(`/books/${id}`);
    return response.data;
  } catch (error) {
    console.log(`Error deleting book ${id}:`, error);
    throw error;
  }
};