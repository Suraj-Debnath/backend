const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const mongoURI = "mongodb+srv://suraj_user18:Surajshop2026@cluster0.no3dqrn.mongodb.net/RoniShop?retryWrites=true&w=majority";

mongoose.connect(mongoURI)
  .then(() => {
    console.log("MongoDB Connected Successfully! 🎉");
    seedProducts();
  })
  .catch(err => console.log("Database connection error: ", err));

// ==========================================
// 📝 ১. ডাটাবেস মডেলসমূহ (Database Models)
// ==========================================

// আপনার আগের প্রোডাক্ট স্কিমা
const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  image: String
});
const Product = mongoose.model('Product', productSchema);

// 🆕 নতুন যুক্ত হওয়া ইউজার স্কিমা (সাইন-আপের জন্য)
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true, unique: true },
  password: { type: String, required: true }, 
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', userSchema);

// ==========================================
// 🛒 ২. প্রোডাক্ট সিডিং (Product Seeding)
// ==========================================
async function seedProducts() {
  try {
    await Product.deleteMany({});
    const sampleProducts = [
      { name: "Masoor Dal (মসুর ডাল) - 1kg", price: 130, image: "https://placehold.co/150" },
      { name: "Moog Dal (মুগ ডাল) - 1kg", price: 160, image: "https://placehold.co/150" },
      { name: "Oreo Biscuit (ওরিও বিস্কুট)", price: 40, image: "https://placehold.co/150" }
    ];
    await Product.insertMany(sampleProducts);
    console.log("Sample Products Added to Database! 🛒");
  } catch (error) {
    console.log("Error seeding products: ", error);
  }
}

// ==========================================
// 🌐 ৩. এপিআই রাউটস (API Routes)
// ==========================================

// আপনার আগের প্রোডাক্ট গেট এপিআই
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// 🆕 সাইন-আপ API (নতুন অ্যাকাউন্ট তৈরি করে ডেটা মঙ্গোডিবি-তে সেভ করার জন্য)
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;
        
        // ইমেইল বা ফোন আগে থেকেই ডাটাবেসে আছে কিনা চেক করা
        const userExists = await User.findOne({ $or: [{ email }, { phone }] });
        if (userExists) {
            return res.status(400).json({ success: false, message: "এই ইমেইল বা ফোন নাম্বার দিয়ে ইতিমধ্যেই অ্যাকাউন্ট আছে!" });
        }

        // নতুন ইউজার ডাটাবেসে সেভ করা
        const newUser = new User({ name, email, phone, password });
        await newUser.save();

        res.status(201).json({ success: true, message: "অ্যাকাউন্ট তৈরি সফল হয়েছে!" });
    } catch (error) {
        res.status(500).json({ success: false, message: "সার্ভার এরর!", error: error.message });
    }
});

// 🆕 লগইন API (ডাটাবেস থেকে ইউজার যাচাই করার জন্য)
app.post('/api/auth/login', async (req, res) => {
    try {
        const { emailOrPhone, password } = req.body;
        
        // ইমেইল অথবা ফোন এবং পাসওয়ার্ড ম্যাচ করছে কিনা দেখা
        const user = await User.findOne({
            $or: [{ email: emailOrPhone }, { phone: emailOrPhone }],
            password: password 
        });

        if (!user) {
            return res.status(400).json({ success: false, message: "ভুল ইউজারনেম বা পাসওয়ার্ড!" });
        }

        // লগইন সফল হলে ইউজারের নাম ও ইমেইল ফ্রন্টএন্ডে পাঠানো
        res.status(200).json({ 
            success: true, 
            message: "লগইন সফল হয়েছে!", 
            user: { name: user.name, email: user.email } 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "সার্ভার এরর!" });
    }
});

// ==========================================
// 🚀 ৪. সার্ভার লিসেনার (Server Listener)
// ==========================================
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});