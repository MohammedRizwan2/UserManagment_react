import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import path from 'path';
import { fileURLToPath } from 'url';
import { formatWithOptions } from 'util';
import cookieParser from 'cookie-parser'; 
import cors from 'cors';
import morgan from 'morgan'


dotenv.config();

const app = express();


const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

connectDB();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json());
app.use(cookieParser());
app.use(morgan())

app.use('/uploads', express.static('uploads'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));



app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);


const PORT = process.env.PORT

app.listen(PORT,()=>{
    console.log(`server is running on port ${process.env.PORT}`);
})