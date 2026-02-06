import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const Home = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <h1 className="text-4xl font-extrabold text-gray-800 mb-4">
        Welcome to UserMangment 
      </h1>
      {user ? (
        <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
          <p className="text-xl text-gray-600 mb-6">
            Hello, <span className="font-bold text-indigo-600">{user.name}</span>! 
            You are successfully logged in.
          </p>
          <Link 
            to="/profile" 
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition shadow-lg"
          >
            Go to Your Profile
          </Link>
        </div>
      ) : (
        <div className="max-w-md">
          <p className="text-lg text-gray-600 mb-8">
            This is a secure User Management System. Please login to manage your profile.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/login" className="text-indigo-600 font-semibold border border-indigo-600 px-6 py-2 rounded-lg hover:bg-indigo-50">
              Login
            </Link>
            <Link to="/register" className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700">
              Register
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;