import axios from 'axios'
import React, { useEffect } from 'react'
import { review_url } from '../../components/utlis'
import { useSelector } from 'react-redux';

const QrPage = () => {
  const { token } = useSelector((state) => state.token);


const fetchQrCode = async()=>{
    try {
        const response = await axios.get(`${review_url}/crm/review/whatsapp/status`,{ headers: {
            Authorization: `Bearer ${token}`,
          },})
          const data = await response.data;
          console.log(data)
    } catch (error) {
        
    }
}

useEffect(()=>{
fetchQrCode()
},[])

  return (
    <div>QrPage</div>
  )
}

export default QrPage