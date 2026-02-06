import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { logout } from './features/auth/authSlice';
import axiosInstance from './api/axiosInstance';

// Components & Routes
import Navbar from './components/Navbar';
import PrivateRoute from './routes/PrivateRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';

const Layout = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
};


function App() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    const checkSession = async () => {
      if (user) {
        try {
          await axiosInstance.get('/users/profile');
        } catch (error) {
          console.error("Session check failed, logging out:", error);
          // The interceptor might handle logout, but explicit dispatch is safer here if 401
          if (error.response?.status === 401) {
            dispatch(logout());
          }
        }
      }
    };

    checkSession();
  }, [dispatch, user]); // Re-run if user state changes (e.g. login) effectively acts as a persistent check

  return (
    <Router>
      {/* ToastContainer for nice notifications */}
      <ToastContainer position="top-right" autoClose={3000} />

      <Routes>
        {/* Admin Routes - Fullscreen / Custom Layout */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />

        {/* User Routes - with Navbar and standard layout */}
        <Route element={<Layout />}>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Private Routes */}
          <Route path="" element={<PrivateRoute />}>
            <Route path="/" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* 404 Catch All */}
          <Route path="*" element={<div className="text-center mt-20">404 - Page Not Found</div>} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;