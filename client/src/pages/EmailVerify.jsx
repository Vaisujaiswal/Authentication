import React, { useContext } from 'react'
import { AppContent } from '../contex/AppContext'
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

const EmailVerify = () => {

  axios.defaults.withCredentials = true;
  const { backendUrl, isLoggedin, userData, getUserData } = useContext(AppContent);
  const inputRefs = React.useRef([])

  const navigate = useNavigate()

  // this fun help to automatically move focus when entering number
  const handleInput = (e, index) => {
    if (e.target.value.length > 0 && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1].focus()
    }
  }

  // this fun help to automatically move focus when we press backspace
  const handleKeyDrow = (e, index) => {
    if (e.key === 'Backspace' && e.target.value == '' && index > 0) {
      inputRefs.current[index - 1].focus()
    }
  }

  const handlePaste = (e) => {

    const paste = e.clipboardData.getData('text').trim();
    const chars = paste.split('');

    inputRefs.current.forEach((input, index) => {
      if (input) input.value = ''; // Clear previous values
    });

    chars.forEach((char, index) => {
      if (inputRefs.current[index]) {
        inputRefs.current[index].value = char;
      }
    });

  };

  const onSumbitHandler = async(e) => {
    try {

      e.preventDefault();
      const otpArray = inputRefs.current.map(e => e.value)
      const otp = otpArray.join('')

      const{data} = await axios.post(backendUrl + '/api/auth/verify-account', {otp})

      if(data.success){
        toast.success(data.message)
        getUserData()
        navigate('/')
      }else{
        toast.error(data.message)
      }
      
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(() => {
    isLoggedin && userData && userData.isAccountVerified && navigate('/')
  }, [isLoggedin, userData])

  return (
    <div className='flex items-center justify-center min-h-screen px-6 sm:px-0 bg-gradient-to-br from-blue-100 to-indigo-500'>

      <h1 onClick={() => navigate('/')} className='text-xl text-indigo-500 font-serif font-bold sm:text-3xl absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer'>Authentication</h1>

      <form onSubmit={onSumbitHandler} className='bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm'>
        <h1 className=' text-white font-semibold text-center mb-4 text-2xl'>Email Verify OTP</h1>
        <p className='text-center mb-6 text-indigo-300'>Enter the 6-digit code send to your Email id</p>
        <div className='flex justify-between mb-8' onPaste={handlePaste} >
          {
            Array(6).fill(0).map((_, index) => (
              <input type='text' maxLength={1} key={index} required
                className='w-12 h-12 bg-[#333C5C] text-white text-center text-xl rounded-md'
                ref={e => inputRefs.current[index] = e}
                onInput={(e) => handleInput(e, index)}
                onKeyDown={(e) => handleKeyDrow(e, index)}
              />
            ))
          }
        </div>
        <button className='w-full text-white rounded-full bg-gradient-to-br from-blue-300 to-indigo-700 py-2.5'>Verify Email</button>
      </form>

    </div>
  )
}

export default EmailVerify

