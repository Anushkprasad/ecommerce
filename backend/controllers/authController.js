import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const createToken = (userId) => {
    return jwt.sign(
        {id: userId},
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

//Signup User
export const signupUser = async (req, res) => {
    try{
        const { name, email, phone, password } = req.body;

        // Require at least email or phone
        if (!email && !phone) {
            return res.status(400).json({ message: "Email or phone is required" });
        }

        // Check if user already exists by email or phone
        const existing = await User.findOne({ $or: [{ email }, { phone }] });
        if (existing) {
            return res.status(400).json({ message: "User already exists with provided email or phone" });
        }

        // password required for local auth
        if (!password) {
            return res.status(400).json({ message: "Password is required" });
        }

        //Hash password
        const hashPassword = await bcrypt.hash(password, 10);

        //Create User
        await User.create({
            name,
            email,
            phone,
            password: hashPassword
        });

        res.json({ message: "User registered successfully" });
        
    } catch (error) {
        res.status(500).json({ message: "Server error", error });
    }
};

//Login User
export const loginUser = async (req, res) => {
    try{
        const { identifier, password } = req.body; // identifier can be email or phone
        console.log('Login attempt identifier:', identifier ? identifier.toString() : identifier);

        if (!identifier || !password) {
            return res.status(400).json({ message: "Identifier and password are required" });
        }

        // Find by email or phone
        const user = await User.findOne({ $or: [{ email: identifier }, { phone: identifier }] });
        if(!user){
            console.log('User not found for identifier:', identifier);
            return res.status(400).json({ message: "User not found" });
        } else {
            console.log('Found user id:', user._id.toString());
        }

        // Compare password
        const match = await bcrypt.compare(password, user.password);
        if(!match){
            return res.status(400).json({ message: "Invalid credentials" });
        }

        //Genrate JWT Token
        const token = createToken(user._id);
        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error });
    }
};

// Login with Google
export const googleLogin = async (req, res) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({ message: "Google credential is required" });
        }

        if (!process.env.GOOGLE_CLIENT_ID) {
            return res.status(500).json({ message: "Google login is not configured" });
        }

        const googleRes = await fetch(
            `https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`
        );
        const googleUser = await googleRes.json();

        if (!googleRes.ok) {
            return res.status(401).json({ message: "Invalid Google credential" });
        }

        if (googleUser.aud !== process.env.GOOGLE_CLIENT_ID) {
            return res.status(401).json({ message: "Invalid Google client" });
        }

        if (googleUser.email_verified !== "true") {
            return res.status(401).json({ message: "Google email is not verified" });
        }

        let user = await User.findOne({ email: googleUser.email });

        if (!user) {
            user = await User.create({
                name: googleUser.name || googleUser.email.split("@")[0],
                email: googleUser.email,
                authProvider: "google",
                googleId: googleUser.sub
            });
        } else if (!user.googleId) {
            user.googleId = googleUser.sub;
            user.authProvider = user.authProvider || "google";
            await user.save();
        }

        const token = createToken(user._id);

        res.json({
            message: "Google login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// DEBUG: list users (temporary)
export const listUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json({ users });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// DEBUG: find user by identifier (email or phone)
export const findUserByIdentifier = async (req, res) => {
    try {
        const { identifier } = req.query;
        if (!identifier) return res.status(400).json({ message: 'identifier query required' });
        const user = await User.findOne({ $or: [{ email: identifier }, { phone: identifier }] }).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
