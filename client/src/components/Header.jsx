import React from 'react'
import person from '../assets/person.png'
import { useContext } from 'react'
import { AppContent } from '../contex/AppContext'


const Header = () => {

  const {userData} = useContext(AppContent)
  
  return (
    <div className='flex items-center flex-col mt-20 text-center text-gray-700'>
        <img src={person} className='w-52'/>

        <h1 className='text-xl flex items-center sm:text-3xl mb-3'>Hey {userData ? userData.name : 'Developer'}!</h1>

        <h2 className='text-3xl font-semibold sm:text-5xl mb-4'>Welcome to our App</h2>

        <p className='mb-8 max-w-md'>This is my Authentication Application, I made using MERN stack</p>

        <button 
        className='border px-8 py-2 rounded-full border-gray-500 hover:bg-gray-100 transition-all'>Get started</button>
    </div>
  )
}

export default Header