import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import cookieParser from 'cookie-parser'
import connectDB from './config/mongodb.js'
import authRouter from './routes/authRout.js'
import userRouter from './routes/userRout.js'

const app = express()
const port = process.env.PORT || 3000;
connectDB().catch(err => console.log("❌ DB Error:", err.message))

const allwordOrigin = ['http://localhost:5173']

// ✅ This line tells Express to use JSON parser
app.use(express.json());
app.use(cookieParser());
app.use(cors({origin: allwordOrigin, credentials: true})); // so we can send the cookies in the response

// API Endpoints
app.get('/', (req,res) => res.send("API Working"))
app.use('/api/auth', authRouter)
app.use('/api/user', userRouter)

app.listen(port, () => console.log(`Server is running in port: ${port}`));