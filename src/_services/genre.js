import API from "../_api";

// Get all genres
export const getGenres = async () => {
  try {
    const { data } = await API.get("/genres");
    return data.data || [];
  } catch (error) {
    console.log("Error fetching genres:", error);
    throw error;
  }
};

// Get genre by ID
export const getGenreById = async (id) => {
  try {
    const { data } = await API.get(`/genres/${id}`);
    return data.data;
  } catch (error) {
    console.log(`Error fetching genre ${id}:`, error);
    throw error;
  }
};

// Create new genre
export const createGenre = async (genreData) => {
  try {
    const response = await API.post("/genres", genreData);
    return response.data;
  } catch (error) {
    console.log("Error creating genre:", error);
    throw error;
  }
};

// Update genre
export const updateGenre = async (id, genreData) => {
  try {
    const response = await API.put(`/genres/${id}`, genreData);
    return response.data;
  } catch (error) {
    console.log(`Error updating genre ${id}:`, error);
    throw error;
  }
};

// Delete genre
export const deleteGenre = async (id) => {
  try {
    const response = await API.delete(`/genres/${id}`);
    return response.data;
  } catch (error) {
    console.log(`Error deleting genre ${id}:`, error);
    throw error;
  }
}; 