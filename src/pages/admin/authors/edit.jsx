import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getAuthorById } from "../../../_services/author";
import axios from "axios";

export default function AuthorEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [existingPhoto, setExistingPhoto] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    photo: null,
  });

  useEffect(() => {
    const fetchAuthor = async () => {
      try {
        const data = await getAuthorById(id);
        setFormData({
          name: data.name || "",
          bio: data.bio || "",
          photo: null,
        });
        setExistingPhoto(data.photo);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching author:", error);
        alert("Error fetching author");
        setLoading(false);
      }
    };
    fetchAuthor();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "photo") {
      setFormData({ ...formData, photo: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const token = localStorage.getItem('authToken');
      
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("bio", formData.bio || "");
      
      if (formData.photo) {
        formDataToSend.append("photo", formData.photo);
      }

      formDataToSend.append("_method", "PUT");

      const response = await axios.post(`http://127.0.0.1:8000/api/authors/${id}`, formDataToSend, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
          'Accept': 'application/json',
        }
      });
      
      console.log("Success:", response.data);
      navigate("/admin/authors");
    } catch (error) {
      console.error("ERROR:", error.response?.data);
      alert(JSON.stringify(error.response?.data, null, 2));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-700 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <section className="bg-white dark:bg-gray-900">
      <div className="max-w-2xl px-4 py-8 mx-auto lg:py-16">
        <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">Edit Author</h2>
        
        {existingPhoto && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">Current Photo:</p>
            <img src={`http://127.0.0.1:8000/storage/authors/${existingPhoto}`} alt={formData.name} className="w-32 h-32 object-cover rounded mt-2" />
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 mb-4">
            <div>
              <label htmlFor="name" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Name</label>
              <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-600 focus:border-indigo-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
            </div>
            <div>
              <label htmlFor="photo" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Photo (leave empty to keep current)</label>
              <input type="file" name="photo" id="photo" onChange={handleChange} accept="image/jpeg,image/jpg,image/png" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm file:bg-gray-900 file:text-white rounded-lg block w-full cursor-pointer dark:bg-gray-700 dark:border-gray-600" />
            </div>
            <div>
              <label htmlFor="bio" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Bio</label>
              <textarea name="bio" id="bio" rows="4" value={formData.bio} onChange={handleChange} className="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="Author bio..." />
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button type="submit" disabled={submitting} className="text-white bg-indigo-700 hover:bg-indigo-800 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50">
              {submitting ? "Updating..." : "Update Author"}
            </button>
            <button type="button" onClick={() => navigate("/admin/authors")} className="text-gray-600 border border-gray-600 hover:bg-gray-600 hover:text-white font-medium rounded-lg text-sm px-5 py-2.5">Cancel</button>
          </div>
        </form>
      </div>
    </section>
  );
}