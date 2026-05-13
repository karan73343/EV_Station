// controllers/authController.js
const authService = require("../services/authService");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

class AuthController {
    // Register a new user
    async createUser(req, res) {
        try {
            const { name, email, password, confirmPassword, accountType, gender, contactNumber, dateOfBirth } = req.body;

            // Input validation
            if (!name || !email || !password || !confirmPassword || !accountType) {
                return res.status(400).json({
                    success: false,
                    message: "Missing required fields"
                });
            }

            if (password !== confirmPassword) {
                return res.status(400).json({
                    success: false,
                    message: "Passwords do not match"
                });
            }

            const newUser = await authService.createUser(
                name,
                email,
                password,
                accountType,
                gender,
                contactNumber,
                dateOfBirth
            );

            return res.status(201).json({
                success: true,
                message: "User created successfully",
                data: newUser
            });
        } catch (error) {
            console.error("Error creating user:", error);
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    // Login a user
    async loginUser(req, res) {
        try {
            const { email, password } = req.body;

            // Input validation
            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "Email and password are required"
                });
            }

            const { user, token } = await authService.loginUser(email, password);

            // Set the token in the cookie
            res.cookie("token", token, {
                expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production', // Use HTTPS in production
                sameSite: "Lax",
            });

            // Set the token in the response header (optional)
            res.setHeader("Authorization", `Bearer ${token}`);

            // Send response
            return res.status(200).json({
                success: true,
                message: "Login successful",
                user,
                token,
            });
        } catch (error) {
            console.error("Error logging in:", error);
            return res.status(401).json({
                success: false,
                message: error.message
            });
        }
    }

    // Forgot password
    async forgotPassword(req, res) {
        try {
            const { email } = req.body;

            if (!email) {
                return res.status(400).json({
                    success: false,
                    message: "Email is required"
                });
            }

            await authService.forgotPassword(email);
            return res.status(200).json({
                success: true,
                message: "OTP sent successfully. Please check your email."
            });
        } catch (error) {
            console.error("Error in forgot password:", error);
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    // Reset password
    async resetPassword(req, res) {
        try {
            const { email, otp, newPassword, confirmPassword } = req.body;

            if (!email || !otp || !newPassword || !confirmPassword) {
                return res.status(400).json({
                    success: false,
                    message: "All fields are required"
                });
            }

            if (newPassword !== confirmPassword) {
                return res.status(400).json({
                    success: false,
                    message: "Passwords do not match"
                });
            }

            await authService.resetPassword(email, otp, newPassword);
            return res.status(200).json({
                success: true,
                message: "Password updated successfully"
            });
        } catch (error) {
            console.error("Error resetting password:", error);
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    // Update user profile
    async updateProfile(req, res) {
        try {
            const userId = req.user.userId;

            if (!userId) {
                return res.status(401).json({
                    success: false,
                    message: "User not authenticated"
                });
            }

            const updateData = req.body;

            // Basic validation
            if (!updateData || Object.keys(updateData).length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "No data provided for update"
                });
            }

            const updatedUser = await authService.updateProfile(userId, updateData);

            return res.status(200).json({
                success: true,
                message: "Profile updated successfully",
                user: updatedUser
            });
        } catch (error) {
            console.error("Error updating profile:", error);
            return res.status(400).json({
                success: false,
                message: error.message || "Failed to update profile"
            });
        }
    }

    // Change password
    async changePassword(req, res) {
        try {
            const userId = req.user.userId;
            const { currentPassword, newPassword, confirmPassword } = req.body;

            // Input validation
            if (!currentPassword || !newPassword || !confirmPassword) {
                return res.status(400).json({
                    success: false,
                    message: "All password fields are required"
                });
            }

            if (newPassword !== confirmPassword) {
                return res.status(400).json({
                    success: false,
                    message: "New passwords do not match"
                });
            }

            await authService.changePassword(userId, currentPassword, newPassword);

            return res.status(200).json({
                success: true,
                message: "Password changed successfully"
            });
        } catch (error) {
            console.error("Error changing password:", error);
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    // Logout user
    async logout(req, res) {
        try {
            const userId = req.user ? req.user.userId : null;

            if (userId) {
                await authService.logoutUser(userId);
            }

            // Clear cookie
            res.clearCookie("token", {
                httpOnly: true,
                secure: false,
                sameSite: "Lax",
            });

            return res.status(200).json({
                success: true,
                message: "Logout successful"
            });
        } catch (error) {
            console.error("Error logging out:", error);
            return res.status(400).json({
                success: false,
                message: error.message || "Logout failed"
            });
        }
    }
}

module.exports = new AuthController();