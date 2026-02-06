import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { setCredentials } from '../features/auth/authSlice';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { user } = useSelector((state) => state.auth);

    useEffect(() => {
        if (user && user.isAdmin) {
            navigate('/admin/dashboard');
        } else if (user && !user.isAdmin) {
          
            navigate('/');
        }
    }, [navigate, user]);

    const submitHandler = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/api/admin/auth', { email, password });
            dispatch(setCredentials({ ...res.data }));
            navigate('/admin/dashboard');
        } catch (err) {
            setError(err?.response?.data?.message || err.message || 'Login Failed');
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-900 px-4">
            <div className="w-full max-w-md rounded-lg bg-gray-800 p-8 shadow-lg border border-gray-700">
                <h2 className="mb-6 text-center text-3xl font-bold text-white">Admin Portal</h2>
                {error && <div className="mb-4 p-2 bg-red-600 text-white rounded text-center">{error}</div>}
                <form onSubmit={submitHandler} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Email Address</label>
                        <input
                            type="email"
                            className="mt-1 w-full rounded-md border border-gray-600 bg-gray-700 p-2 text-white focus:border-indigo-500 focus:outline-none placeholder-gray-400"
                            placeholder="admin@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Password</label>
                        <input
                            type="password"
                            className="mt-1 w-full rounded-md border border-gray-600 bg-gray-700 p-2 text-white focus:border-indigo-500 focus:outline-none placeholder-gray-400"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="w-full rounded-md bg-indigo-600 py-2 text-white hover:bg-indigo-700 transition font-semibold">
                        Login as Admin
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;
