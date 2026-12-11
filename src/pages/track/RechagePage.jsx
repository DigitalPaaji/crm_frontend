import React, { useState } from 'react'
import { FaSearch } from 'react-icons/fa'

const RechagePage = () => {
 const [searchNumber,setSearchNumber]=useState("")

  const handelSearch = async()=>{
    try {
        
    } catch (error) {
        
    }
  }

  return (
    <div>
 <div>
      <input type="search"  value={searchNumber} placeholder='Number' minLength={10}  onChange={(e)=>setSearchNumber(e.target.value)} className='border' />
          <button onClick={handelSearch}><FaSearch  /></button>
 </div>

    





    </div>
  )
}

export default RechagePage