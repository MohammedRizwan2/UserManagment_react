import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import axiosInstance from '../api/axiosInstance';
import { setCredentials } from '../features/auth/authSlice';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(user?.profileImage || '');

  const dispatch = useDispatch();


  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const submitHandler = async (e) => {
    e.preventDefault();

  
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    if (image) formData.append('profileImage', image);

    try {
      const res = await axiosInstance.put('/users/profile', formData);

      dispatch(setCredentials({ ...res.data }));
      dispatch(setCredentials({ ...res.data }));
      toast.success('Profile Updated Successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">User Profile</h2>

      <form onSubmit={submitHandler} className="space-y-4">
        {/* Profile Image Preview */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-indigo-500 mb-4 bg-gray-200 flex items-center justify-center">
            {preview ? (
              <img
                src={
                  preview.startsWith('blob:')
                    ? preview
                    : preview.startsWith('http')
                      ? preview
                      : preview
                }
                alt="Profile"
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = 'https://ui-avatars.com/api/?name=' + name + '&background=random'; }}
              />
            ) : (
              <span className="text-4xl font-bold text-gray-500">{name?.charAt(0)?.toUpperCase()}</span>
            )}
          </div>
          <input type="file" onChange={handleImageChange} className="text-sm text-gray-500" />
        </div>

        <div>
          <label className="block text-gray-700">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border p-2 rounded mt-1 focus:ring-2 focus:ring-indigo-400 outline-none"
          />
        </div>

        <div>
          <label className="block text-gray-700">Email (Cannot Change)</label>
          <input
            type="email"
            value={email}
            disabled
            className="w-full border p-2 rounded mt-1 bg-gray-100 cursor-not-allowed"
          />
        </div>

        <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 transition">
          Update Profile
        </button>
      </form>
    </div>
  );
};

export default Profile;