import { useEffect, useState } from "react";
import { getGenres } from "../../../_services/genre";
import { getAuthors } from "../../../_services/author";
import { useNavigate, useParams } from "react-router-dom";
import { getBookById, updateBook } from "../../../_services/book";
import axios from "axios";

export default function BookEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [genres, setGenres] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [existingCover, setExistingCover] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    price: "",
    stock: "",
    genre_id: "",
    author_id: "",
    cover_photo: null,
    description: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [genresData, authorsData, bookData] = await Promise.all([
          getGenres(),
          getAuthors(),
          getBookById(id),
        ]);

        setGenres(genresData);
        setAuthors(authorsData);
        setExistingCover(bookData.cover_photo);
        
        setFormData({
          title: bookData.title || "",
          price: bookData.price || "",
          stock: bookData.stock || "",
          genre_id: bookData.genre_id || "",
          author_id: bookData.author_id || "",
          cover_photo: null,
          description: bookData.description || "",
        });
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        alert("Error fetching data");
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "cover_photo") {
      setFormData({ ...formData, cover_photo: files[0] });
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
      formDataToSend.append("title", formData.title);
      formDataToSend.append("price", formData.price);
      formDataToSend.append("stock", formData.stock);
      formDataToSend.append("genre_id", formData.genre_id);
      formDataToSend.append("author_id", formData.author_id);
      formDataToSend.append("description", formData.description);
      
      if (formData.cover_photo) {
        formDataToSend.append("cover_photo", formData.cover_photo);
      }

      // Laravel PUT via POST with _method
      formDataToSend.append("_method", "PUT");

      const response = await axios.post(`http://127.0.0.1:8000/api/books/${id}`, formDataToSend, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
          'Accept': 'application/json',
        }
      });
      
      console.log("Success:", response.data);
      navigate("/admin/books");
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
        <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">Edit Book</h2>
        
        {existingCover && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">Current Cover:</p>
            <img src={`http://127.0.0.1:8000/storage/books/${existingCover}`} alt="Current cover" className="w-32 h-32 object-cover rounded mt-2" />
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 mb-4 sm:grid-cols-2 sm:gap-6 sm:mb-5">
            <div className="sm:col-span-2">
              <label htmlFor="title" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Title</label>
              <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-600 focus:border-indigo-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
            </div>
            <div className="w-full">
              <label htmlFor="price" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Price</label>
              <input type="number" name="price" id="price" value={formData.price} onChange={handleChange} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-600 focus:border-indigo-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
            </div>
            <div className="w-full">
              <label htmlFor="stock" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Stock</label>
              <input type="number" name="stock" id="stock" value={formData.stock} onChange={handleChange} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-600 focus:border-indigo-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
            </div>
            <div>
              <label htmlFor="genre_id" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Categories</label>
              <select id="genre_id" name="genre_id" value={formData.genre_id} onChange={handleChange} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" required>
                <option value="">--select categories--</option>
                {genres.map((genre) => (<option key={genre.id} value={genre.id}>{genre.name}</option>))}
              </select>
            </div>
            <div>
              <label htmlFor="author_id" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Author</label>
              <select id="author_id" name="author_id" value={formData.author_id} onChange={handleChange} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" required>
                <option value="">--select author--</option>
                {authors.map((author) => (<option key={author.id} value={author.id}>{author.name}</option>))}
              </select>
            </div>
            <div className="w-full">
              <label htmlFor="cover_photo" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Cover Photo (leave empty to keep current)</label>
              <input type="file" name="cover_photo" id="cover_photo" onChange={handleChange} accept="image/jpeg,image/jpg,image/png" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm file:bg-gray-900 file:text-white rounded-lg block w-full cursor-pointer dark:bg-gray-700 dark:border-gray-600" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="description" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Description</label>
              <textarea id="description" name="description" value={formData.description} onChange={handleChange} rows="8" className="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button type="submit" disabled={submitting} className="text-white bg-indigo-700 hover:bg-indigo-800 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50">
              {submitting ? "Updating..." : "Update Book"}
            </button>
            <button type="button" onClick={() => navigate("/admin/books")} className="text-gray-600 border border-gray-600 hover:bg-gray-600 hover:text-white font-medium rounded-lg text-sm px-5 py-2.5">Cancel</button>
          </div>
        </form>
      </div>
    </section>
  );
}