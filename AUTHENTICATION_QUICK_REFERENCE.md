# Authentication Services - Quick Reference Guide

## 🎯 Key Improvements Summary

### Backend Authentication Flow
```
Client Request → Auth Middleware (Token Validation) → Route Handler → Controller → Service → Database
```

### Validation Layers
```
Frontend Validation → API Validation → Backend Controller Validation → Service Layer Validation
```

---

## 🔑 Critical Security Features

### 1. Email Validation
- **Format:** Standard email regex pattern
- **Location:** authService.validateEmail()
- **Usage:** Registration and password reset

### 2. Password Requirements
- **Minimum Length:** 6 characters
- **Validation:** Both frontend and backend
- **Hashing:** bcryptjs with salt rounds 10-12

### 3. Account Types
- **Valid Types:** USER, OWNER, STATIONMASTER
- **Validation:** Strict enum checking
- **Usage:** Role-based navigation

### 4. Token Management
- **Expiration:** 24 hours
- **Storage:** JWT with userId, name, email, accountType
- **Security:** httpOnly cookies in production

### 5. OTP Security
- **Expiration:** 15 minutes
- **Usage:** Single use only
- **Validation:** Verified before password reset

---

## 📊 API Endpoints Reference

### Authentication Endpoints

| Endpoint | Method | Auth | Response |
|----------|--------|------|----------|
| `/auth/register` | POST | ❌ | User object + success flag |
| `/auth/login` | POST | ❌ | User object + token |
| `/auth/logout` | POST | ✅ | Success message |
| `/auth/forgot-password` | POST | ❌ | OTP sent confirmation |
| `/auth/reset-password` | POST | ❌ | Password updated message |
| `/auth/update-profile` | PUT | ✅ | Updated user object |
| `/auth/change-password` | PUT | ✅ | Success message |

### Request Body Examples

#### Register
```javascript
{
  name: "John Doe",
  email: "john@example.com",
  password: "secure123",
  confirmPassword: "secure123",
  accountType: "USER", // USER, OWNER, or STATIONMASTER
  gender: "Male",
  contactNumber: "9999999999"
}
```

#### Login
```javascript
{
  email: "john@example.com",
  password: "secure123"
}
```

#### Change Password
```javascript
{
  currentPassword: "oldPassword123",
  newPassword: "newPassword456",
  confirmPassword: "newPassword456"
}
```

#### Update Profile
```javascript
{
  name: "Jane Doe",
  email: "jane@example.com",
  gender: "Female",
  contactNumber: "9999999988",
  dateOfBirth: "1999-01-15",
  about: "EV enthusiast",
  address: "123 Main St",
  city: "Mumbai",
  state: "Maharashtra",
  zipCode: "400001"
}
```

---

## 🛡️ Error Handling

### Common Error Responses

| Status | Message | Cause | Solution |
|--------|---------|-------|----------|
| 400 | "Missing required fields" | Incomplete request | Check all required fields in request |
| 400 | "Passwords do not match" | Password mismatch | Ensure password and confirmPassword match |
| 400 | "Invalid email format" | Bad email | Use valid email format (user@domain.com) |
| 401 | "User not found" | Wrong email | Check email is registered |
| 401 | "Invalid credentials" | Wrong password | Verify password is correct |
| 401 | "Token missing" | No authentication | Include token in headers |
| 401 | "Token expired" | Session expired | Request new login |
| 401 | "Token is invalid" | Corrupted token | Clear cache and re-login |

---

## 🧪 Testing Checklist

### Registration Flow
- [ ] Valid registration completes
- [ ] Duplicate email rejected
- [ ] Password mismatch validation works
- [ ] Account type validation enforced
- [ ] Email format validation works

### Login Flow
- [ ] Valid login succeeds
- [ ] Invalid email shows error
- [ ] Invalid password shows error
- [ ] Token stored in localStorage
- [ ] User redirected to correct dashboard

### Logout Flow
- [ ] Logout API called
- [ ] Token cleared from localStorage
- [ ] User redirected to homepage
- [ ] Navigation to protected routes blocked

### Password Reset Flow
- [ ] OTP sent to email
- [ ] OTP validation works
- [ ] OTP expiration enforced
- [ ] Password reset completes
- [ ] Can login with new password

---

## 🚨 Common Issues & Solutions

### Issue: "Token missing" on protected routes
**Solution:** 
- Clear localStorage and re-login
- Verify token is stored in localStorage
- Check Authorization header format: `Bearer <token>`

### Issue: "Invalid credentials" after registration
**Solution:**
- Verify you're using registered email
- Check for typos in email/password
- Ensure password is at least 6 characters

### Issue: "OTP not received"
**Solution:**
- Check email inbox and spam folder
- Verify email service is configured
- Check EMAIL_* environment variables

### Issue: CORS errors
**Solution:**
- Verify frontend URL in CORS_ORIGIN
- Check if running on different port
- Clear browser cache

---

## 📈 Performance Tips

1. **Token Reuse:**
   - Don't request new token on every API call
   - Use interceptor to add token to headers

2. **Error Handling:**
   - Batch related validations
   - Show specific error messages to user

3. **Database Queries:**
   - Use indexed fields (email, userId)
   - Include only necessary fields in select

4. **API Calls:**
   - Implement request debouncing
   - Cancel pending requests on unmount

---

## 🔄 Integration Points

### Frontend (React)
```javascript
// Import auth functions
import { login, logout, signUp } from '../services/operations/authAPI';

// Dispatch auth actions in components
dispatch(login(email, password, navigate));
dispatch(logout(navigate));
```

### Redux Store
```javascript
// Auth slice manages token
authSlice.js - setToken, setSignupData

// Profile slice manages user
profileSlice.js - setUser, setLoading
```

### Middleware Usage
```javascript
// Apply to protected routes
const { auth } = require('../middlewares/Auth');
router.put('/update-profile', auth, updateProfile);
```

---

## 📚 Environment Variables Required

```bash
JWT_SECRET=your-secret-key
JWT_COOKIE_EXPIRY=30
JWT_TOKEN_EXPIRY=24h

# Email configuration (for OTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@evconnect.com

# Database
DATABASE_URL=your-database-url

# Frontend
VITE_API_URL=http://localhost:4000/api
```

---

## 🎓 Best Practices

1. **Never store passwords** in plain text
2. **Always validate** both frontend and backend
3. **Use HTTPS** in production
4. **Rotate tokens** periodically
5. **Clear sensitive data** from responses
6. **Log errors** for debugging (not in production)
7. **Implement rate limiting** on auth endpoints
8. **Use secure cookies** in production
9. **Test all edge cases**
10. **Monitor for suspicious activity**

