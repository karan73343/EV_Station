// services/authService.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../config/database");

class AuthService {
    // Validate email format
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Validate password strength
    validatePassword(password) {
        if (password.length < 6) {
            throw new Error("Password must be at least 6 characters long");
        }
        return true;
    }

    // Register user
    async createUser(name, email, password, accountType, gender, contactNumber, dateOfBirth) {
        // Input validation
        if (!name || !email || !password || !accountType) {
            throw new Error("Missing required fields: name, email, password, accountType");
        }

        if (!this.validateEmail(email)) {
            throw new Error("Invalid email format");
        }

        this.validatePassword(password);

        const validAccountTypes = ["USER", "OWNER", "ADMIN"];
        if (!validAccountTypes.includes(accountType)) {
            throw new Error("Invalid account type");
        }

        if (gender && !["Male", "Female", "Other"].includes(gender)) {
            throw new Error("Invalid gender value");
        }

        if (contactNumber && !/^\d{10}$/.test(contactNumber.replace(/\D/g, ""))) {
            throw new Error("Invalid contact number format");
        }

        //check if user already exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            throw new Error("User with this email already exists");
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        try {
            const newUser = await prisma.user.create({
                data: {
                    name,
                    email,
                    password: hashedPassword,
                    accountType,
                    gender: gender || null,
                    contactNumber: contactNumber || null,
                    dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
                },
            });

            // Remove password from response
            const { password: _, ...userResponse } = newUser;
            return userResponse;

        } catch (error) {
            // Check duplicate contact number - FIXED: no spaces between ? and .
            if (error.code === 'P2002' && error.meta && error.meta.target && error.meta.target.includes('contactNumber')) {
                console.log('Duplicate contact number detected');

                // Create user again without contact number
                const newUser = await prisma.user.create({
                    data: {
                        name,
                        email,
                        password: hashedPassword,
                        accountType,
                        gender: gender || null,
                        contactNumber: null,
                        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
                    },
                });

                // Remove password before sending response
                const { password: _, ...userResponse } = newUser;
                return userResponse;
            }

            // Check duplicate email - FIXED: no spaces between ? and .
            if (error.code === 'P2002' && error.meta && error.meta.target && error.meta.target.includes('email')) {
                throw new Error("Email already exists");
            }

            // Other errors
            console.error("User creation error:", error);
            throw error;
        }
    }

    // Login user
    async loginUser(email, password) {
        // Input validation
        if (!email || !password) {
            throw new Error("Email and password are required");
        }

        if (!this.validateEmail(email)) {
            throw new Error("Invalid email format");
        }

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw new Error("User not found. Please check your email or create an account");
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            throw new Error("Invalid credentials. Please check your password");
        }

        const token = jwt.sign({ userId: user.id, name: user.name, email: user.email, accountType: user.accountType },
            process.env.JWT_SECRET, { expiresIn: "24h" }
        );

        await prisma.user.update({
            where: { email },
            data: { token },
        });

        // Remove password from response
        const { password: _, ...userResponse } = user;
        return { user: userResponse, token };
    }

    // Forgot password (send reset email with OTP)
    async forgotPassword(email) {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new Error("User not found");
        }

        const otp = Math.floor(100000 + Math.random() * 900000);

        await prisma.oTP.create({
            data: {
                otp: String(otp),
                userId: user.id,
                expiresAt: new Date(Date.now() + 15 * 60 * 1000),
                isUsed: false,
            },
        });

        console.log(`OTP for password reset: ${otp}`);
        return true;
    }

    // Reset password with the OTP
    async resetPassword(email, otp, newPassword) {
        try {
            // Input validation
            if (!email || !otp || !newPassword) {
                throw new Error("Email, OTP, and new password are required");
            }

            if (!this.validateEmail(email)) {
                throw new Error("Invalid email format");
            }

            this.validatePassword(newPassword);

            const user = await prisma.user.findFirst({
                where: { email },
            });

            if (!user) {
                throw new Error("User not found");
            }

            const otpRecord = await prisma.oTP.findFirst({
                where: {
                    userId: user.id,
                    otp: otp,
                    expiresAt: {
                        gte: new Date(),
                    },
                },
            });

            if (!otpRecord) {
                throw new Error("Invalid or expired OTP");
            }

            if (otpRecord.isUsed) {
                throw new Error("OTP already used");
            }

            await prisma.oTP.update({
                where: { id: otpRecord.id },
                data: { isUsed: true },
            });

            // Hash new password
            const hashedPassword = await bcrypt.hash(newPassword, 10);

            // Update user password
            await prisma.user.update({
                where: { email },
                data: { password: hashedPassword },
            });

            return true;
        } catch (error) {
            throw new Error(error.message || "Invalid or expired token");
        }
    }

    // Update user profile
    async updateProfile(userId, updateData) {
        try {
            const { name, email, contactNumber, dateOfBirth, gender, about, address, city, state, zipCode } = updateData;

            // Update user basic info
            const updatedUser = await prisma.user.update({
                where: { id: userId },
                data: {
                    ...(name && { name }),
                    ...(email && { email }),
                    ...(contactNumber && { contactNumber }),
                    ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }),
                    ...(gender && { gender }),
                    ...(about !== undefined && { about }),
                },
                include: {
                    userDetails: true
                }
            });

            // Update or create user details
            if (address || city || state || zipCode) {
                await prisma.userDetails.upsert({
                    where: { userId },
                    update: {
                        ...(address !== undefined && { address }),
                        ...(city && { city }),
                        ...(state && { state }),
                        ...(zipCode && { zipCode }),
                    },
                    create: {
                        userId,
                        address: address || '',
                        city: city || '',
                        state: state || '',
                        zipCode: zipCode || '',
                    }
                });
            }

            // Fetch updated user with details
            const userWithDetails = await prisma.user.findUnique({
                where: { id: userId },
                include: {
                    userDetails: true
                }
            });

            // Remove password from response
            const { password, ...userResponse } = userWithDetails;
            return userResponse;

        } catch (error) {
            console.error("Error updating profile:", error);
            throw new Error("Failed to update profile");
        }
    }

    // Change password
    async changePassword(userId, currentPassword, newPassword) {
        try {
            // Get user with current password
            const user = await prisma.user.findUnique({
                where: { id: userId }
            });

            if (!user) {
                throw new Error("User not found");
            }

            // Verify current password
            const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
            if (!isCurrentPasswordValid) {
                throw new Error("Current password is incorrect");
            }

            // Validate new password strength
            this.validatePassword(newPassword);

            // Hash new password
            const hashedNewPassword = await bcrypt.hash(newPassword, 12);

            // Update password
            await prisma.user.update({
                where: { id: userId },
                data: { password: hashedNewPassword }
            });

            return true;

        } catch (error) {
            console.error("Error changing password:", error);
            throw new Error(error.message || "Failed to change password");
        }
    }

    // Logout user
    async logoutUser(userId) {
        try {
            // Clear token from database
            await prisma.user.update({
                where: { id: userId },
                data: { token: null },
            });

            return true;
        } catch (error) {
            console.error("Error logging out:", error);
            throw new Error("Failed to logout");
        }
    }
}

module.exports = new AuthService();