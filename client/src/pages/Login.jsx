import React, { useContext, useState } from 'react'
import { IoIosPerson } from "react-icons/io";
import { MdEmail } from "react-icons/md";
import { RiLockPasswordFill } from "react-icons/ri";
import { useNavigate } from 'react-router-dom';
import { AppContent } from '../contex/AppContext';
import axios from 'axios'
import { toast } from 'react-toastify';
import '../../src/index.css'

const Login = () => {

  const {backendUrl, setIsLoggedin, getUserData} = useContext(AppContent)

  const navigate = useNavigate();
  const [state, setState] = useState('Sign Up');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const onSumbitHandler = async(e) => {
    try {
      
      e.preventDefault();  // it will help use to reloading browser
      axios.defaults.withCredentials = true; // it will send the cookies also

      if(state === 'Sign Up'){
        const {data} = await axios.post(backendUrl + '/api/auth/register', {name, email, password})

        if(data.success){
          setIsLoggedin(true)
          getUserData()
          navigate('/')
        }else{
          toast.error(data.message)
        }
      }else{
        const {data} = await axios.post(backendUrl + '/api/auth/login', {email, password})

        if(data.success){
          setIsLoggedin(true)
          getUserData()
          navigate('/')
        }else{
          toast.error(data.message)
        }
      }

    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className='flex items-center justify-center min-h-screen px-6 sm:px-0 bg-gradient-to-br from-blue-100 to-indigo-500'>

      <h1 onClick={() => navigate('/')} className='text-xl text-indigo-500 font-serif font-bold sm:text-3xl absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer'>Authentication</h1>

      <div className='bg-slate-900 p-10 rounded-lg shadow-lg w-full sm:w-96 text-indigo-300 text-sm'>

        <h2 className='text-3xl font-semibold text-white text-center mb-3'>{state === 'Sign Up' ? 'Create Account' : 'Login'}</h2>

        <p className='text-center text-sm mb-6'>{state === 'Sign Up' ? 'Create Your Account' : 'Login to Your Account'}</p>

        <form onSubmit={onSumbitHandler}>

          {state === 'Sign Up' && (
            <div className='mb-4 flex items-center gap-3 w-full px-5 py-2 rounded-full bg-[#333A56]'>
              <IoIosPerson className='text-gray-400 text-2xl' />
              <input 
              className='bg-transparent outline-none text-white focus:bg-[#333A56] autofill:bg-[#333A56] ' type='text' placeholder='Full Name' required 
              onChange={(e) => setName(e.target.value)} value={name} />
            </div>
          )}

          <div className='mb-4 flex items-center gap-3 w-full px-5 py-2 rounded-full bg-[#333A56]'>
            <MdEmail className='text-gray-400 text-2xl' />
            <input className='bg-transparent outline-none text-white focus:bg-[#333A56] autofill:bg-[#333A56]' type='email' placeholder='Email id' required 
            onChange={(e) => setEmail(e.target.value)} value={email}/>
          </div>

          <div className='mb-4 flex items-center gap-3 w-full px-5 py-2 rounded-full bg-[#333A56]'>
            <RiLockPasswordFill className='text-gray-400 text-2xl' />
            <input className='bg-transparent outline-none focus:bg-[#333A56] autofill:bg-[#333A56] text-white' type='password' placeholder='Password' required 
            onChange={(e) => setPassword(e.target.value)} value={password} />
          </div>

          <p onClick={() => {navigate('/reset-password')}} className='mb-5 text-indigo-500 cursor-pointer'>Forgot password?</p>

          <button className='bg-gradient-to-br from-blue-300 to-indigo-700 w-full py-2.5 rounded-full text-white font-medium'>{state}</button>

          {state === 'Sign Up' ? (
            <p className='mt-4 text-center text-xs text-gray-400'>Already have a account? <span onClick={() => setState('Login')} className='text-indigo-400 cursor-pointer underline'>Login here</span></p>
            ) : (
            <p className='mt-4 text-center text-xs text-gray-400'>Don't have a account? <span onClick={() => setState('Sign Up')} className='text-indigo-400 cursor-pointer underline'>Sign Up here</span></p>
            )}

        </form>
      </div>
    </div>
  )
}

export default Login