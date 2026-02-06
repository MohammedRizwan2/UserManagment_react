import express from "express";
import { authUser, logoutUser, refresh, registerUser } from "../controllers/authController.js";
import { updateUserProfile, getUserProfile } from "../controllers/userController.js";
import upload from "../middleware/uploadMiddleware.js";
import { protect } from "../middleware/authmiddleware.js";
const router = express.Router();

router.post("/register", registerUser);
router.post("/auth", authUser);
router.post("/refresh", refresh);
router.post("/logout", logoutUser)



router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, upload.single('profileImage'), updateUserProfile);

export default router;
