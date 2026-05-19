import { BrowserRouter, Route, Routes, Link } from 'react-router-dom'
import Home from './pages/public'
import PublicLayout from './layouts/public'
import BooksIndex from './pages/public/books/index'
import BookShow from './pages/public/books/show'
import About from './pages/public/about'  // 👈 TAMBAHKAN IMPORT
import CustomerChat from './pages/customer/chat'
import AdminChat from './pages/admin/chat'
import Login from './pages/auth/login'
import Register from './pages/auth/register'
import Profile from './pages/profile'
import AdminLayout from './layouts/admin'
import Dashboard from './pages/admin'
import AdminUsers from './pages/admin/users'
import AdminBooks from './pages/admin/books'
import BookCreate from './pages/admin/books/create'
import BookEdit from './pages/admin/books/edit'
import AdminGenres from './pages/admin/genres'
import GenreCreate from './pages/admin/genres/create'
import GenreEdit from './pages/admin/genres/edit'
import AdminAuthors from './pages/admin/authors'
import AuthorCreate from './pages/admin/authors/create'
import AuthorEdit from './pages/admin/authors/edit'
import AdminTransactions from './pages/admin/transactions'
import CustomerCart from './pages/customer/cart'
import CustomerTransactions from './pages/customer/transactions'
import ProtectedRoute from './components/protectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/*  PUBLIC ROUTES  */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/books" element={<BooksIndex />} />
          <Route path="/books/:id" element={<BookShow />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/about" element={<About />} />  {/* 👈 SUDAH BENAR */}
          
          {/* Profile - hanya untuk user yang sudah login */}
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
          
          {/* CUSTOMER ROUTES - pakai PublicLayout juga */}
          <Route 
            path="/customer/cart" 
            element={
              <ProtectedRoute>
                <CustomerCart />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/customer/chat" 
            element={
              <ProtectedRoute>
                <CustomerChat />
              </ProtectedRoute>
            } 
          />

          
          <Route 
            path="/customer/transactions" 
            element={
              <ProtectedRoute>
                <CustomerTransactions />
              </ProtectedRoute>
            } 
          />
        </Route>

        {/*  ADMIN ROUTES  */}
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          
          <Route path="users" element={<AdminUsers />} />
          <Route path="chat" element={<AdminChat />} />
          
          <Route path="books">
            <Route index element={<AdminBooks />} />
            <Route path="create" element={<BookCreate />} />
            <Route path=":id/edit" element={<BookEdit />} />
          </Route>
          
          <Route path="genres">
            <Route index element={<AdminGenres />} />
            <Route path="create" element={<GenreCreate />} />
            <Route path=":id/edit" element={<GenreEdit />} />
          </Route>
          
          <Route path="authors">
            <Route index element={<AdminAuthors />} />
            <Route path="create" element={<AuthorCreate />} />
            <Route path=":id/edit" element={<AuthorEdit />} />
          </Route>
          
          <Route path="transactions" element={<AdminTransactions />} />
        </Route>

        {/* 404 Not Found Route */}
        <Route 
          path="*" 
          element={
            <PublicLayout>
              <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                <h1 className="text-6xl font-bold text-gray-900 dark:text-white mb-4">404</h1>
                <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
                  Halaman yang Anda cari tidak ditemukan
                </p>
                <Link 
                  to="/" 
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
                >
                  Kembali ke Beranda
                </Link>
              </div>
            </PublicLayout>
          } 
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App