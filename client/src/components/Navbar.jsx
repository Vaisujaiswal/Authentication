import React, { useContext } from 'react'
import logo from '../assets/logo.png'
import { FaLongArrowAltRight } from "react-icons/fa";
import { data, useNavigate } from 'react-router-dom'
import { AppContent } from '../contex/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const Navbar = () => {

  const navigate = useNavigate();
  const { userData, backendUrl, setUserData, setIsLoggedin } = useContext(AppContent)

  const sendVerificationOtp = async () => {
    try {

      axios.defaults.withCredentials = true

      const { data } = await axios.post(backendUrl + '/api/auth/send-verify-otp')

      if (data.success) {
        navigate('/email-verify')
        toast.success(data.message)
      } else {
        toast.error(data.message)
      }


    } catch (error) {
      toast.error(error.message)
    }
  }

  const logout = async () => {
    try {

      axios.defaults.withCredentials = true
      const { data } = await axios.post(backendUrl + '/api/auth/logout')
      console.log("Logout response:", data);
      data.success && setIsLoggedin(false)
      data.success && setUserData(false)
      navigate('/')
      console.log("Logout clicked");


    } catch (error) {
      console.error("Logout error:", error);
      toast.error(error.message)
    }
  }

  return (
    <div className='w-full justify-between flex items-center p-5 sm:p-8 absolute top-0'>
      <h1 className='text-xl text-indigo-500 font-serif font-bold sm:text-3xl'>Authentication</h1>

      {userData ?
        <div className='w-10 h-10 flex justify-center items-center rounded-full bg-black text-white relative group font-bold'>
          {userData?.name?.[0]?.toUpperCase()}
          <div className='hidden absolute group-hover:block top-0 right-0 z-10 w-48 text-black rounded pt-10'>
            <ul className='list-none m-0 p-3 bg-gray-100 text-sm'>
              {userData?.isAccountVerified === false && (
  <li onClick={sendVerificationOtp} className='px-4 py-1 hover:bg-gray-200 cursor-pointer'>
    Verify Email
  </li>
)}
              <li onClick={logout} className='px-4 py-1 hover:bg-gray-200 cursor-pointer pr-10'>Logout</li>
            </ul>
          </div>
        </div> :
        <button onClick={() => navigate('/login')}
          className='text-indigo-500 border p-3 border-indigo-500 rounded-full sm:px-6 px-4 py-2 hover:bg-indigo-50 flex items-center gap-2'>Login <FaLongArrowAltRight /></button>}

    </div>
  )
}

export default Navbar