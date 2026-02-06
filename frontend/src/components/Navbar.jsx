import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../features/auth/authSlice';
import axiosInstance from '../api/axiosInstance';

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const logoutHandler = async () => {
    try {
      await axiosInstance.post('/users/logout');
      dispatch(logout());
      navigate('/login');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <nav className="bg-indigo-600 p-4 text-white flex justify-between items-center shadow-md">
      <Link to="/" className="text-xl font-bold">UserApp</Link>
      <div className="space-x-4 flex items-center">
        {user ? (
          <>
            <Link to="/profile" className="hover:text-indigo-200">Profile</Link>
            {user.isAdmin && <Link to="/admin" className="bg-red-500 px-3 py-1 rounded">Admin Dashboard</Link>}
            <button onClick={logoutHandler} className="bg-indigo-800 px-4 py-1 rounded hover:bg-indigo-900">Logout</button>
            <span className="font-semibold ml-2">Hi, {user.name}</span>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="bg-white text-indigo-600 px-4 py-1 rounded">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;