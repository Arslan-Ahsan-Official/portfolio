
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const jwt = require("jsonwebtoken");
const {
    authenticateUser,
    authorizeAdmin
} = require("./middleware/auth");

// Load environment variables first
dotenv.config();

// Initialize Express
const app = express();

// CORS: allow local development and configured frontend domains.
const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL,
    ...(process.env.FRONTEND_URLS || "").split(",")
]
    .map((origin) => origin && origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

const corsOptions = {
    origin: (origin, callback) => {
        // Requests without an Origin header (e.g. curl/Postman) are allowed.
        if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
            return callback(null, true);
        }
        return callback(new Error("Origin is not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));

// Import configurations and models
const connectDB = require("./config/db");
const Website = require("./models/Website");
const upload = require("./config/upload");
const cloudinary = require("./config/cloudinary");

// Basic health endpoint (does not require a database connection).
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Website Management API is running",
        status: "ok"
    });
});

// Connect to MongoDB before handling routes that use database models.
// The connection is cached in config/db.js for serverless reuse.
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        res.status(503).json({
            message: "Database connection unavailable"
        });
    }
});


// Register User

app.post("/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validate required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        // Normalize input
        const normalizedName = name.trim();
        const normalizedEmail = email.toLowerCase().trim();

        // Validate name
        if (!normalizedName) {
            return res.status(400).json({
                message: "Name cannot be empty"
            });
        }

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            });
        }

        // Validate password
        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long"
            });
        }

        // Check existing user
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            name: normalizedName,
            email: normalizedEmail,
            password: hashedPassword,
            role: "user"
        });

        // Success response
        res.status(201).json({
            message: "User registered successfully",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        // Handle duplicate email race condition
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
});



 // Login User

app.post("/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Find user
        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT Token
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );

        // Send Response
        res.status(200).json({
            message: "Login successful",
            token,
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
});

// Create Website

app.post(
    "/websites",
    authenticateUser,
    authorizeAdmin,
    upload.single("image"),
    async (req, res) => {
        try {
            // Check image
            if (!req.file) {
                return res.status(400).json({
                    message: "Please upload an image"
                });
            }

            // Parse categories and tags
            let categories;
            let tags;

            try {
                categories = JSON.parse(req.body.categories);
                tags = JSON.parse(req.body.tags);
            } catch (error) {
                return res.status(400).json({
                    message: "Invalid categories or tags format"
                });
            }

            // Upload image to Cloudinary
            const imageBase64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

            const uploadedImage = await cloudinary.uploader.upload(
                imageBase64,
                {
                    folder: "portfolio-websites"
                }
            );

            // Save website in MongoDB
            const website = await Website.create({
                ...req.body,
                categories,
                tags,
                image: uploadedImage.secure_url,
                imagePublicId: uploadedImage.public_id
            });

            res.status(201).json({
                message: "Website and image uploaded successfully",
                data: website
            });

        } catch (error) {
            res.status(500).json({
                message: "Upload failed",
                error: error.message
            });
        }
    }
);


// Get All Websites
app.get("/websites", async (req, res) => {
    try {
        const websites = await Website.find();

        res.status(200).json({
            message: "Websites fetched successfully",
            total: websites.length,
            data: websites
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching websites",
            error: error.message
        });
    }
});

// Get Single Website
app.get("/websites/:id", async (req, res) => {
    try {
        const website = await Website.findById(req.params.id);

        if (!website) {
            return res.status(404).json({
                message: "Website not found"
            });
        }

        res.status(200).json({
            message: "Website fetched successfully",
            data: website
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching website",
            error: error.message
        });
    }
});

// Update Website

app.put(
    "/websites/:id",
    authenticateUser,
    authorizeAdmin,
    upload.single("image"),
    async (req, res) => {
        try {
            // Find existing website
            const website = await Website.findById(req.params.id);

            if (!website) {
                return res.status(404).json({
                    message: "Website not found"
                });
            }

            // Prepare update data
            const updateData = { ...req.body };

            // Parse categories
            if (req.body.categories !== undefined) {
                try {
                    updateData.categories = JSON.parse(req.body.categories);
                } catch (error) {
                    return res.status(400).json({
                        message: "Invalid categories format"
                    });
                }
            }

            // Parse tags
            if (req.body.tags !== undefined) {
                try {
                    updateData.tags = JSON.parse(req.body.tags);
                } catch (error) {
                    return res.status(400).json({
                        message: "Invalid tags format"
                    });
                }
            }

            // Upload new image if provided
            if (req.file) {
                const imageBase64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

                const uploadedImage = await cloudinary.uploader.upload(
                    imageBase64,
                    {
                        folder: "portfolio-websites"
                    }
                );

                // Delete old image from Cloudinary
                if (website.imagePublicId) {
                    try {
                        await cloudinary.uploader.destroy(
                            website.imagePublicId
                        );
                    } catch (error) {
                        console.error("Old image deletion failed:", error.message);
                    }
                }

                updateData.image = uploadedImage.secure_url;
                updateData.imagePublicId = uploadedImage.public_id;
            }

            // Update website
            const updatedWebsite = await Website.findByIdAndUpdate(
                req.params.id,
                updateData,
                {
                    new: true,
                    runValidators: true
                }
            );

            res.status(200).json({
                message: "Website updated successfully",
                data: updatedWebsite
            });

        } catch (error) {
            res.status(500).json({
                message: "Error updating website",
                error: error.message
            });
        }
    }
);


// Delete Website

app.delete(
    "/websites/:id",
    authenticateUser,
    authorizeAdmin,
    async (req, res) => {
        try {
            const deletedWebsite = await Website.findById(
                req.params.id
            );

            if (!deletedWebsite) {
                return res.status(404).json({
                    message: "Website not found"
                });
            }

            // Delete image from Cloudinary
            if (deletedWebsite.imagePublicId) {
                try {
                    await cloudinary.uploader.destroy(
                        deletedWebsite.imagePublicId
                    );
                } catch (error) {
                    console.error(
                        "Cloudinary image deletion failed:",
                        error.message
                    );
                }
            }

            // Delete website from MongoDB
            await Website.findByIdAndDelete(req.params.id);

            res.status(200).json({
                message: "Website and image deleted successfully",
                data: deletedWebsite
            });

        } catch (error) {
            res.status(500).json({
                message: "Error deleting website",
                error: error.message
            });
        }
    }
);


// Local development uses app.listen(); Vercel imports the Express app.
if (require.main === module) {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;



/* Keep this error handler after all routes. */
app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    console.error("Request error:", error.message);

    if (error.name === "MulterError") {
        return res.status(400).json({
            message: error.code === "LIMIT_FILE_SIZE"
                ? "Image must be 5MB or smaller"
                : error.message
        });
    }

    if (error.message === "Origin is not allowed by CORS") {
        return res.status(403).json({ message: error.message });
    }

    return res.status(500).json({
        message: "An unexpected server error occurred"
    });
});
