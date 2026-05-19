import express from 'express'
import { isAuthenticated, login, logout, register, resetPassword, sendRestOtp, sendVerifyOTP, verifyEmail } from '../controllers/authController.js';
import userAuth from '../middleware/userAuth.js';

const authRouter = express.Router();

// actual endpoint is /api/auth/register
authRouter.post('/register', register)
authRouter.post('/login', login)
authRouter.post('/logout', logout)
authRouter.post('/send-verify-otp', userAuth, sendVerifyOTP)
authRouter.post('/verify-account', userAuth, verifyEmail)
authRouter.get('/is-auth', userAuth, isAuthenticated)
authRouter.post('/send-rest-otp', sendRestOtp)
authRouter.post('/reset-password', resetPassword)

export default authRouter;

