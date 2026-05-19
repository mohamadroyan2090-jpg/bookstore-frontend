import API from "../_api";

// Get all users (admin only)
export const getUsers = async () => {
  try {
    const { data } = await API.get("/users");
    return data.data || [];
  } catch (error) {
    console.log("Error fetching users:", error);
    throw error;
  }
};

// Delete user (admin only)
export const deleteUser = async (id) => {
  try {
    const response = await API.delete(`/users/${id}`);
    return response.data;
  } catch (error) {
    console.log(`Error deleting user ${id}:`, error);
    throw error;
  }
};