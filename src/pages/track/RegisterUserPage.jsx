
import axios from "axios";
import React, { useEffect, useState } from "react";
import { track_url } from "../../components/utlis";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaCheckCircle, FaTimes } from "react-icons/fa";

const RegisterUserPage = () => {
  const { token } = useSelector((state) => state.token);
  const [searchParams, setSearchParams] = useSearchParams();

  const status = searchParams.get("status") || "processing";
  const page = Number(searchParams.get("page")) || 1;
  const limit = Number(searchParams.get("limit")) || 25;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [updating, setUpdating] = useState(null);
  const [superAdminId,setSuperAdminId]=useState("")
  const [userId,setUserId]=useState(undefined)
  const [allSuperAdmin,setAllSuperAdmin]=useState([])
 



  const fetchUsers = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      params.set("status", status);
      params.set("page", page);
      params.set("limit", limit);

      const response = await axios.get(
        `${track_url}/trackley/register_user/get?${params}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setUsers(response.data.data || []);
        setTotalPages(response.data.pagination?.totalPages || 1);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };


  const fetchAllSuperAdmin = async () => {
    try {
     

      const response = await axios.get(
        `${track_url}/trackley/super_admin/get`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setAllSuperAdmin(response.data.superAdmins || []);
    

      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };



useEffect(()=>{
  fetchAllSuperAdmin()
},[])

  useEffect(() => {
    fetchUsers();
  }, [status, page, limit, token]);

  // Change status tab
  const handleTabChange = (newStatus) => {
    setSearchParams({
      status: newStatus,
      page: "1",
      limit: String(limit),
    });
  };

 
  const handleUpdateStatus = async (userId, newStatus) => {
    let reject_reson = "";

    if (newStatus === "rejected") {
      reject_reson = window.prompt("Enter rejection reason:");

      if (!reject_reson || !reject_reson.trim()) {
        return;
      }
    }

    try {
      setUpdating(userId);

      // Replace this URL with your actual backend update-status route.
      const response = await axios.put(
        `${track_url}/trackley/register_user/update-status`,
        {
          userId,
          status: newStatus,
          reject_reson,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        fetchUsers();
      } else {
        alert(response.data.message || "Status update failed");
      }
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    } finally {
      setUpdating(null);
    }
  };

  // Pagination
  const handlePageChange = (newPage) => {
    setSearchParams({
      status,
      page: String(newPage),
      limit: String(limit),
    });
  };




   const setasSuperAdmin= async(userID)=>{
    try {
      const response = await axios.put(`${track_url}/trackley/set/superadmin/${userID}`,{},{ headers: {
            Authorization: `Bearer ${token}`,
          },})
          const data = await  response.data;
      if(data.success){
        fetchUsers()
        fetchAllSuperAdmin()
        toast.success(data.message)
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      
      toast.error(error?.response?.data?.message)
    }
   }
const handelAproveUser = async()=>{
  try {
    const response = await axios.put(`${track_url}/trackley/approve/user`,{
      adminId:superAdminId,userId:userId
    }, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
    
        

    const data = await response.data;
     
      if(data.success){
        toast.success(data.message)
        fetchUsers()
        setUserId("")
        setSuperAdminId("")
      }
else{
  toast.error(data.message)
}



} catch (error) {
    toast.error(error?.response?.data?.message)
    
  }
}


  return (
    <div className="p-5 bg-gray-50 min-h-screen">

      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Registered Users
          </h1>
          <p className="text-sm text-gray-500">
            Manage user registrations and approvals
          </p>
        </div>
      </div>


      <div className="flex gap-3 mb-5">
        <button
          onClick={() => handleTabChange("processing")}
          className={`px-5 py-2 rounded-lg font-medium ${
            status === "processing"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-600 border"
          }`}
        >
          Processing
        </button>

        <button
          onClick={() => handleTabChange("rejected")}
          className={`px-5 py-2 rounded-lg font-medium ${
            status === "rejected"
              ? "bg-red-600 text-white"
              : "bg-white text-gray-600 border"
          }`}
        >
          Rejected
        </button>
      </div>
{userId && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
    <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">

      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 p-5">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Select Super Admin
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Choose an admin for this user
          </p>
        </div>

        <button
          onClick={() => setUserId("")}
          className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
        >
          <FaTimes />
        </button>
      </div>

      {/* Admin List */}
      <div className="max-h-[350px] space-y-3 overflow-y-auto p-5">
       {allSuperAdmin?.map((item) => (
    <label
    key={item._id}
       onClick={() => setSuperAdminId(item._id)}
    className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition ${
      superAdminId === item._id
        ? "border-indigo-500 bg-indigo-50"
        : "border-gray-200 hover:border-indigo-400 hover:bg-indigo-50"
    }`}
  >
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 font-bold uppercase text-indigo-600">
        {item.name?.charAt(0)}
      </div>

      <div>
        <h3 className="font-semibold text-gray-800">
          {item.name}
        </h3>
        <p className="text-xs text-gray-500">
          {item.email}
        </p>
      </div>
    </div>

    {superAdminId === item._id && (
      <FaCheckCircle className="text-xl text-indigo-600" />
    )}
  </label>
))}
      </div>

      {/* Footer */}
      <div className="flex justify-end gap-3 border-t border-gray-100 bg-gray-50 p-5">
        <button
          onClick={() => setUserId("")}
          className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100"
        >
          Cancel
        </button>

        <button
        onClick={handelAproveUser}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Assign Super Admin
        </button>
      </div>

    </div>
  </div>
)}



      <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">

        <table className="w-full text-left min-w-[750px]">

          <thead className="bg-gray-100 text-gray-600 text-sm">
            <tr>
              <th className="p-4">S.No</th>
              <th className="p-4">User Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Phone</th>
              <th className="p-4">Status</th>
              {status === "rejected" && (
                <th className="p-4">Rejection Reason</th>
              )}
              {status === "processing" && (
                <th className="p-4">Action</th>
              )}
               
               <th>Super Admin</th>

            </tr>
          </thead>

          <tbody className="divide-y">

            {loading ? (
              <tr>
                <td colSpan="7" className="text-center p-8">
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center p-8 text-gray-500">
                  No users found
                </td>
              </tr>
            ) : (
              users.map((user, index) => (
                <tr key={user._id} className="hover:bg-gray-50">

                  <td className="p-4">
                    {(page - 1) * limit + index + 1}
                  </td>

                  <td className="p-4 font-medium text-gray-800">
                    {user.name || user.username || "N/A"}
                  </td>

                  <td className="p-4 text-gray-600">
                    {user.email || "N/A"}
                  </td>

                  <td className="p-4 text-gray-600">
                    {user.phone || user.mobile || "N/A"}
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        user.status === "processing"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>

                  {status === "rejected" && (
                    <td className="p-4 text-red-600 max-w-xs">
                      {user.reject_reson || "No reason provided"}
                    </td>
                  )}

                  {status === "processing" && (
                    <td className="p-4">
                      <div className="flex gap-2">

                        <button
                          disabled={updating === user._id}
                          onClick={()=>setUserId(user._id)}
                          // onClick={() =>
                          //   handleUpdateStatus(user._id, "approved")
                          // }
                          className="px-3 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 disabled:opacity-50"
                        >
                          {updating === user._id ? "Updating..." : "Approve"}
                        </button>

                        <button
                          disabled={updating === user._id}
                          onClick={() =>
                            handleUpdateStatus(user._id, "rejected")
                          }
                          className="px-3 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 disabled:opacity-50"
                        >
                          Reject
                        </button>

                      </div>
                    </td>
                    
                  )}
<td>
     <button
                        
                          onClick={() => setasSuperAdmin(user._id)}
                          className="px-3 py-2 cursor-pointer bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50"
                        >
                          Set as Super Admin
                        </button>
                      
                    </td>
                </tr>
              ))
            )}

          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-5">

        <p className="text-sm text-gray-500">
          Page {page} of {totalPages}
        </p>

        <div className="flex gap-2">

          <button
            disabled={page <= 1 || loading}
            onClick={() => handlePageChange(page - 1)}
            className="px-4 py-2 border rounded-lg disabled:opacity-40"
          >
            Previous
          </button>

          <button
            disabled={page >= totalPages || loading}
            onClick={() => handlePageChange(page + 1)}
            className="px-4 py-2 border rounded-lg disabled:opacity-40"
          >
            Next
          </button>

        </div>
      </div>

    </div>
  );
};

export default RegisterUserPage;
