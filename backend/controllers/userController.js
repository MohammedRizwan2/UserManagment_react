import User from '../models/userModel.js';


export const updateUserProfile = async (req, res) => {
  try {
    console.log("jello");

    console.log(req.user);
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;


      if (req.file) {
        user.profileImage = `/uploads/${req.file.filename}`;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        profileImage: updatedUser.profileImage,
        isAdmin: updatedUser.isAdmin,
        // We don't need to send a new token here, 
        // the current access token is still valid.
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        isAdmin: user.isAdmin,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};