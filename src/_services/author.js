import API from "../_api";

export const getAuthors = async () => {
  try {
    const { data } = await API.get("/authors");
    return data.data || [];
  } catch (error) {
    console.log("Error fetching authors:", error);
    throw error;
  }
};

export const getAuthorById = async (id) => {
  try {
    const { data } = await API.get(`/authors/${id}`);
    return data.data;
  } catch (error) {
    console.log(`Error fetching author ${id}:`, error);
    throw error;
  }
};

export const createAuthor = async (authorData) => {
  try {
    const response = await API.post("/authors", authorData);
    return response.data;
  } catch (error) {
    console.log("Error creating author:", error.response?.data);
    throw error;
  }
};

export const updateAuthor = async (id, authorData) => {
  try {
    const response = await API.post(`/authors/${id}?_method=PUT`, authorData);
    return response.data;
  } catch (error) {
    console.log(`Error updating author ${id}:`, error);
    throw error;
  }
};

export const deleteAuthor = async (id) => {
  try {
    const response = await API.delete(`/authors/${id}`);
    return response.data;
  } catch (error) {
    console.log(`Error deleting author ${id}:`, error);
    throw error;
  }
};