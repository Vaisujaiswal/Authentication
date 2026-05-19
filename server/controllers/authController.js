import userModel from "../models/userModel.js";
import jwt from 'jsonwebtoken';
import bcrypt, { hash } from 'bcryptjs'
import transpoter from '../config/nodemailer.js'
import { Email_Verify_Template, Password_Reset_Template } from "../config/emailTemplate.js";


// created register controller
export const register = async (req, res) => {

    // taking name email password from req.body
    const { name, email, password } = req.body;

    // if name email and password is not available than this happen
    if (!name || !email || !password) {
        return res.json({ success: false, message: 'Missing Details' })
    }

    // if user available than
    try {

        // than finding email from userModel in DB 
        const existingUser = await userModel.findOne({ email })

        // if user exist than
        if (existingUser) {
            return res.json({ success: false, message: 'User Already exist' })
        }

        // if user not available than password hashed
        const hashedPassword = await bcrypt.hash(password, 10)

        // we create a new user
        const user = new userModel({
            name, email, password: hashedPassword
        })

        await user.save();

        // here we created token and it will expired in 7 days
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })

        res.cookie('token', token, {
            httpOnly: true,     // this cookie only accepted by http request
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        // sending email with welcome
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: email,
            subject: 'Welcome to MYSIDE',
            text: `Welcome to MYSIDE website, Your account as been created with email id ${email}`
        }

        await transpoter.sendMail(mailOptions)

        return res.json({ success: true });

    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

// creating login controller
export const login = async (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.json({ success: false, message: 'Email and Password are required' })
    }

    try {

        // finding user email in db
        const user = await userModel.findOne({ email });

        if (!user) {
            return res.json({ success: false, message: 'Invalide Email' })
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.json({ success: false, message: 'Invalide Password' })
        }

        // After email and password is match than we create a cookie
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })

        res.cookie('token', token, {
            httpOnly: true,     // this cookie only accepted by http request
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.json({ success: true });

    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

// creating logout controller
export const logout = async (req, res) => {
    try {

        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        })

        return res.json({ success: true, message: 'logged out' })

    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

// send verification OTP to usersemail
export const sendVerifyOTP = async (req, res) => {
    try {

        const userId = req.user.id;

        const user = await userModel.findById(userId);

        if (user.isAccountVerified) {
            return res.json({ success: false, message: 'Account already verified' })
        }

        // generating OTP
        const otp = String(Math.floor(100000 + Math.random() * 900000))

        // it store the otp in database in vefifyOtp
        user.verifyOtp = otp;

        // OTP expire at 24hr
        user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000;

        await user.save();

        // sending email for Account verified
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'Account Verification OTP',
            // text: `Your OTP is ${otp}. verify your account with this OTP`,
            html: Email_Verify_Template.replace('{{otp}}', otp).replace('{{email}}', user.email)
        }

        await transpoter.sendMail(mailOptions)

        return res.json({ success: true, message: 'Verification OTP send on email' });


    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

// verify email using otp
export const verifyEmail = async (req, res) => {

    const { otp } = req.body
    const userId = req.user.id;

    if (!userId || !otp) {
        return res.json({ success: false, message: 'Missing Details' })
    }

    try {

        const user = await userModel.findById(req.user.id);

        if (!user) {
            return res.json({ success: false, message: 'User not found' })
        }

        if (user.verifyOtp === '' || user.verifyOtp !== otp) {
            return res.json({ success: false, message: 'Invalid OTP' })
        }

        // OTP already expired 
        if (user.verifyOtpExpireAt < Date.now()) {
            return res.json({ success: false, message: 'OTP Expired' })
        }

        user.isAccountVerified = true;
        user.verifyOtp = '';
        user.verifyOtpExpireAt = 0;

        await user.save();
        return res.json({ success: true, message: 'Email is Verified Succesfully' })

    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

// check if user is authenticated or not
export const isAuthenticated = async (req, res) => {

    try {
        return res.json({ success: true })

    } catch (error) {
        return res.json({ success: false, message: error.message })
    }

}

// send rest otp 
export const sendRestOtp = async (req, res) => {

    const { email } = req.body;

    if (!email) {
        return res.json({ success: false, message: 'Email is required' })
    }

    try {

        const user = await userModel.findOne({ email });

        if (!user) {
            return res.json({ success: true, message: 'User not found' })
        }

        // generating OTP
        const otp = String(Math.floor(100000 + Math.random() * 900000))

        // it store the otp in database in vefifyOtp
        user.resetOtp = otp;

        // OTP expire at 24hr
        user.resetOtpExpiresAt = Date.now() + 15 * 60 * 1000;

        await user.save();

        // sending email for Account verified
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'Password Reset OTP',
            // text: `Your OTP for Resetting password is ${otp} use this OTP for proceed with resetting your password`,
            html: Password_Reset_Template.replace('{{otp}}', otp).replace('{{email}}', user.email)
        }

        await transpoter.sendMail(mailOptions)

        return res.json({ success: true, message: 'OTP send to your email' })

    } catch (error) {
        return res.json({ success: false, message: error.message })
    }

}

export const resetPassword = async (req, res) => {
    const { email, otp, newpassword } = req.body;

    if (!email || !newpassword || !otp) {
        return res.json({ success: false, message: 'email, OTP and newpassword is required' })
    }

    try {

        const user = await userModel.findOne({ email });

        if (!user) {
            return res.json({ success: false, message: 'User not found' })
        }

        console.log("Saved OTP:", user.resetOtp)
        console.log("Received OTP:", otp)

        if (
            user.resetOtp === '' ||
            user.resetOtp.toString() !== otp.toString()
        ) {
            return res.json({
                success: false,
                message: 'Invalid OTP'
            })
        }

        // OTP already expired 
        if (user.resetOtpExpiresAt < Date.now()) {
            return res.json({ success: false, message: 'OTP Expired' })
        }

        const hashedPassword = await bcrypt.hash(newpassword, 10)

        user.password = hashedPassword;
        user.resetOtp = '';
        user.resetOtpExpiresAt = 0;

        await user.save();

        return res.json({ success: true, message: 'Password has been reset succesfully' })

    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}