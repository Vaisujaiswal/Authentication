import React, { useContext, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MdEmail, MdPassword } from "react-icons/md";
import { RiLockPasswordFill } from "react-icons/ri";
import { AppContent } from '../contex/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const ResetPassword = () => {

  const navigate = useNavigate()

  const { backendUrl } = useContext(AppContent)  // to make api call
  axios.defaults.withCredentials = true;  // to sed the cookies

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isEmailSent, setIsEmailSent] = useState('');
  const [otp, setOtp] = useState(0);
  const [isOtpSubmit, setIsOtpSubmit] = useState(false);

  const inputRefs = React.useRef([])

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

  const onSubmitEmail = async (e) => {

    e.preventDefault();
    try {

      const { data } = await axios.post(backendUrl + '/api/auth/send-rest-otp', { email })
      data.success ? toast.success(data.message) : toast.error(data.message)
      data.success && setIsEmailSent(true)

    } catch (error) {
      toast.error(error.message)
    }

  }

  const onSubmitOtp = async (e) => {
    e.preventDefault();

    const otpArray = inputRefs.current.map((e) => e.value);
    const enteredOtp = otpArray.join('');

    setOtp(enteredOtp);

    console.log("OTP Entered:", enteredOtp);

    setIsOtpSubmit(true);
  };


 const onSubmitNewPass = async (e) => {

  e.preventDefault();

  try {

    const { data } = await axios.post(
      backendUrl + '/api/auth/reset-password',
      {
        email,
        otp,
        newpassword: newPassword
      }
    )

    data.success
      ? toast.success(data.message)
      : toast.error(data.message)

    data.success && navigate('/login')

  } catch (error) {
    toast.error(error.message)
  }
}



  return (
    <div className='flex items-center justify-center min-h-screen px-6 sm:px-0 bg-gradient-to-br from-blue-100 to-indigo-500'>

      <h1 onClick={() => navigate('/')} className='text-xl text-indigo-500 font-serif font-bold sm:text-3xl absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer'>Authentication</h1>


      {/* For Enter Email Id */}
      {!isEmailSent &&
        <form onSubmit={onSubmitEmail} className='bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm' >

          <h1 className=' text-white font-semibold text-center mb-4 text-2xl'>Reset Password</h1>
          <p className='text-center mb-6 text-indigo-300'>Enter your register Email id</p>

          <div className='mb-8 flex items-center gap-3 w-full px-5 py-2 rounded-full bg-[#333A56]'>
            <MdEmail className='text-gray-400 text-2xl' />
            <input className='bg-transparent outline-none text-white focus:bg-[#333A56] autofill:bg-[#333A56]' type='email' placeholder='Email id' required onChange={(e) => setEmail(e.target.value)} value={email} />
          </div>

          <button className='bg-gradient-to-br from-blue-300 to-indigo-700 w-full py-2.5 rounded-full text-white font-medium'>Submit</button>

        </form>
      }

      {/* For OTP  */}
      {!isOtpSubmit && isEmailSent &&
        <form onSubmit={onSubmitOtp} className='bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm'>
          <h1 className=' text-white font-semibold text-center mb-4 text-2xl'>Reset password OTP</h1>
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
          <button className='w-full text-white rounded-full bg-gradient-to-br from-blue-300 to-indigo-700 py-2.5'>Submit</button>
        </form>
      }

      {/* For reset password */}
      {isEmailSent && isOtpSubmit &&
        <form onSubmit={onSubmitNewPass} className='bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm' >

          <h1 className=' text-white font-semibold text-center mb-4 text-2xl'>New password</h1>
          <p className='text-center mb-6 text-indigo-300'>Enter new password below</p>

          <div className='mb-8 flex items-center gap-3 w-full px-5 py-2 rounded-full bg-[#333A56]'>
            <RiLockPasswordFill className='text-gray-400 text-2xl' />
            <input className='bg-transparent outline-none text-white focus:bg-[#333A56] autofill:bg-[#333A56]' type='password' placeholder='New password' required onChange={(e) => setNewPassword(e.target.value)} value={newPassword} />
          </div>

          <button className='bg-gradient-to-br from-blue-300 to-indigo-700 w-full py-2.5 rounded-full text-white font-medium'>Submit</button>

        </form>
      }

    </div>
  )
}

export default ResetPassword