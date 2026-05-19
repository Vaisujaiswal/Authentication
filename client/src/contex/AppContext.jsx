import axios from 'axios';
import { createContext, useEffect, useState } from 'react';
import { data } from 'react-router-dom';
import { toast } from 'react-toastify';

export const AppContent = createContext(); 

export const AppContextProvider = (props) => {

    axios.defaults.withCredentials = true;   // after refer it will stay in same (cookies)

    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    const [isLoggedin , setIsLoggedin] = useState(false)
    const [userData , setUserData] = useState(null)

    const getAuthStates = async() => {
        try {

            const {data} = await axios.get(backendUrl + '/api/auth/is-auth')
            if(data.success){
                setIsLoggedin(true),
                getUserData()
            }
            
        } catch (error) {
            toast.error(error.message)
        }
    }

    // const getUserData = async() => {
    //     try {

    //         const {data} = await axios.get(backendUrl + '/api/user/data')
    //         data.success ? setUserData(data.userData) : toast.error(data.message)
            
    //     } catch (error) {
    //         toast.error(error.message)
    //     }
    // }

    const getUserData = async () => {
  try {
    const { data } = await axios.get(backendUrl + '/api/user/data')
    if (data.success) {
      console.log("User data received:", data.userData); // ✅ Add this
      setUserData(data.userData)
    } else {
      toast.error(data.message)
    }
  } catch (error) {
    toast.error(error.message)
  }
}

    useEffect( () => {
        getAuthStates()
    }, [])

    const value = {
        backendUrl,
        isLoggedin, setIsLoggedin,
        userData, setUserData,
        getUserData
    }

    return(
        <AppContent.Provider value={value}>
            {props.children}
        </AppContent.Provider>
    )
}