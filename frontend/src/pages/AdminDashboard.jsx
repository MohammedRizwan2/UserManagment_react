import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axiosInstance';
import { setUsers, userAdded, userUpdated } from '../features/admin/adminSlice';
import { logout } from '../features/auth/authSlice';

const AdminDashboard = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { users } = useSelector((state) => state.admin);
    const { user: currentUser } = useSelector((state) => state.auth);

    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
    const [selectedUser, setSelectedUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        isAdmin: false,
    });
    const [params, setParams] = useState("")

    useEffect(() => {
        if (!currentUser || !currentUser.isAdmin) {
            navigate('/admin/login');
        } else {
            fetchUsers(params);
        }
    }, [currentUser, navigate, params]);

    const fetchUsers = async (searchTerm = '') => {
        try {
            const res = await axios.get(`/admin/users?search=${searchTerm}`);
            dispatch(setUsers(res.data));
        } catch (err) {
            console.error(err);
        }
    };

    const handleSearch = (e) => {
        setSearch(e.target.value);
        // Basic debounce could be added here
        setParams(e.target.value)
    };

    const handleLogout = () => {
        dispatch(logout());
        navigate('/admin/login');
    };

    const openCreateModal = () => {
        setModalMode('create');
        setFormData({ name: '', email: '', password: '', isAdmin: false });
        setIsModalOpen(true);
    };

    const openEditModal = (user) => {
        setModalMode('edit');
        setSelectedUser(user);
        setFormData({
            name: user.name,
            email: user.email,
            password: '', // Leave blank to keep current
            isAdmin: user.isAdmin,
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedUser(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalMode === 'create') {
                const res = await axios.post('/admin/users', formData);
                dispatch(userAdded(res.data));
            } else {
                const res = await axios.put(`/admin/users/${selectedUser._id}`, formData);
                dispatch(userUpdated(res.data));
            }
            closeModal();
            fetchUsers(params); // Refresh list to be sure
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Operation failed');
        }
    };

    const handleBlock = async (user) => {
        if (window.confirm(`Are you sure you want to ${user.isBlocked ? 'unblock' : 'block'} ${user.name}?`)) {
            try {
                // DELETE endpoint is used for soft-delete/block in our backend
                const res = await axios.delete(`/admin/users/${user._id}`);
                // Use the returned status to update UI optimistically or refetch
                // Our backend returns { message, isBlocked }
                // We need to update the specific user in the store
                const updatedUser = { ...user, isBlocked: res.data.isBlocked };
                dispatch(userUpdated(updatedUser));
                toast.success(`User ${user.isBlocked ? 'unblocked' : 'blocked'} successfully`);
            } catch (err) {
                toast.error(err?.response?.data?.message || 'Block failed');
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
            {/* Header */}
            <div className="bg-gray-800 shadow-md p-4 flex justify-between items-center bg-opacity-90 backdrop-blur-sm sticky top-0 z-10">
                <h1 className="text-2xl font-bold text-indigo-400">Admin Dashboard</h1>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-400">Welcome, {currentUser?.name}</span>
                    <button
                        onClick={handleLogout}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm transition"
                    >
                        Logout
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="container mx-auto p-6">
                {/* Controls */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                    <div className="relative w-full md:w-1/3">
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={search}
                            onChange={handleSearch}
                            className="w-full bg-gray-800 border border-gray-700 rounded-full py-2 px-4 pl-10 focus:outline-none focus:border-indigo-500 transition text-gray-200"
                        />
                        <svg className="w-5 h-5 absolute left-3 top-2.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                        </svg>
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-full font-semibold shadow-lg transform hover:scale-105 transition"
                    >
                        + Create New User
                    </button>
                </div>

                {/* Table */}
                <div className="overflow-x-auto bg-gray-800 rounded-xl shadow-xl border border-gray-700">
                    <table className="min-w-full text-left">
                        <thead className="bg-gray-700 text-gray-300 uppercase text-xs tracking-wider">
                            <tr>
                                <th className="px-6 py-3">User</th>
                                <th className="px-6 py-3">Email</th>
                                <th className="px-6 py-3">Role</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {users.map((user) => (
                                <tr key={user._id} className="hover:bg-gray-750 transition duration-150">
                                    <td className="px-6 py-4 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold overflow-hidden shadow-sm">
                                            {user.profileImage ? (
                                                <img
                                                    src={user.profileImage.startsWith('http') ? user.profileImage : user.profileImage}
                                                    alt={user.name}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${user.name}&background=random`; }}
                                                />
                                            ) : (
                                                user.name.charAt(0).toUpperCase()
                                            )}
                                        </div>
                                        <span className="font-medium">{user.name}</span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-400">{user.email}</td>
                                    <td className="px-6 py-4">
                                        {user.isAdmin ? (
                                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-900 text-green-300">Admin</span>
                                        ) : (
                                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-900 text-blue-300">User</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        {user.isBlocked ? (
                                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-900 text-red-300">Blocked</span>
                                        ) : (
                                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-900 text-green-300">Active</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 flex justify-center gap-2">
                                        <button onClick={() => openEditModal(user)} className="text-indigo-400 hover:text-indigo-300 font-medium px-2 py-1">Edit</button>
                                        <button
                                            onClick={() => handleBlock(user)}
                                            className={`${user.isBlocked ? 'text-green-400 hover:text-green-300' : 'text-red-400 hover:text-red-300'} font-medium px-2 py-1`}
                                        >
                                            {user.isBlocked ? 'Unblock' : 'Block'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {users.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-6 py-10 text-center text-gray-500">
                                        No users found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
                    <div className="bg-gray-800 rounded-lg shadow-2xl p-6 w-full max-w-md border border-gray-700 transform transition-all scale-100">
                        <h2 className="text-xl font-bold mb-4 text-white">
                            {modalMode === 'create' ? 'Create New User' : 'Edit User'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white focus:border-indigo-500 focus:outline-none"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white focus:border-indigo-500 focus:outline-none"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">
                                    {modalMode === 'create' ? 'Password' : 'New Password (exclude to keep current)'}
                                </label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white focus:border-indigo-500 focus:outline-none"
                                    required={modalMode === 'create'}
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={formData.isAdmin}
                                    onChange={(e) => setFormData({ ...formData, isAdmin: e.target.checked })}
                                    id="isAdmin"
                                    className="rounded bg-gray-700 border-gray-600 text-indigo-600 focus:ring-indigo-500"
                                />
                                <label htmlFor="isAdmin" className="text-sm text-gray-300">Is Admin?</label>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2 rounded text-gray-300 hover:text-white hover:bg-gray-700 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 transition font-semibold"
                                >
                                    {modalMode === 'create' ? 'Create' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
