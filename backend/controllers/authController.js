import User from "../models/userModel.js";
import { hashPassword, comparePassword } from '../services/hashSevice.js';
import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken
} from '../services/jwtService.js';

export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const userExist = await User.findOne({ email });

        if (userExist) {
            return res.status(400).json({ message: "User alredy exists" })
        };


        const hashedPassword = await hashPassword(password);
        const user = await User.create({ name, email, password: hashedPassword });


        if (user) {
            const accessToken = generateAccessToken(user._id);
            const refreshToken = generateRefreshToken(user._id);

            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                secure: false,
                sameSite: 'lax',
                path: '/',
                maxAge: 7 * 24 * 60 * 60 * 1000
            })


            res.status(201).json({
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                accessToken,
            });
        }
    } catch (error) {
        res.status(500).json({ message: error.message })
    }

};


export const authUser = async (req, res) => {

    try {
        console.log("inside")
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (user && user.isBlocked) {
            return res.status(401).json({ message: 'User is blocked' });
        }


        if (user && await comparePassword(password, user.password)) {
            const accessToken = generateAccessToken(user._id);
            const refreshToken = generateRefreshToken(user._id);

            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                secure: false, // Set to true in production
                sameSite: 'lax',
                path: '/',
                maxAge: 7 * 24 * 60 * 60 * 1000
            })


            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                profileImage: user.profileImage,
                accessToken,
            });
        } else {
            res.status(401).json({ message: 'invalid email or password' })
        }
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}


export const refresh = async (req, res) => {
    try {


        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            console.log("no refresh token")
            return res.status(401).json({ message: 'not authenticated' })
        }

        const decoded = verifyRefreshToken(refreshToken);

        const user = await User.findById(decoded.id);

        if (!user || user.isBlocked) {
            return res.status(401).json({ message: 'User is blocked or not found' });
        }

        const accessToken = generateAccessToken(decoded.id);

        res.json({ accessToken })
    } catch (error) {
        res.status(403).json({ message: 'invalid refresh token' });
    }
}

export const logoutUser = (req, res) => {
    res.cookie('refreshToken', "", {
        httpOnly: true,
        expires: new Date(0),
    })
    res.status(200).json({ message: 'logged out successfully' })
}