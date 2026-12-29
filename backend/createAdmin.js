
const dotenv = require("dotenv");
dotenv.config();

const bcrypt = require("bcryptjs");

const connectDB = require("./config/db");
const User = require("./models/User");

const createAdmin = async () => {
    try {
        // Check environment variables
        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error("Admin credentials are missing in .env");
        }

        if (ADMIN_PASSWORD.length < 12) {
            throw new Error("Admin password must be at least 12 characters");
        }

        // Connect MongoDB
        await connectDB();

        // Check existing admin
        const existingAdmin = await User.findOne({
            email: ADMIN_EMAIL.toLowerCase().trim()
        });

        if (existingAdmin) {
            console.log("An account with this email already exists.");
            return;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

        // Create admin
        const admin = await User.create({
            name: ADMIN_NAME.trim(),
            email: ADMIN_EMAIL.toLowerCase().trim(),
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin account created successfully!");
        console.log("Admin Email:", admin.email);
        console.log("Admin Role:", admin.role);

    } catch (error) {
        console.error("Admin creation failed:", error.message);

    } finally {
        process.exit();
    }
};

createAdmin();
