
import React, { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { review_url } from "../../components/utlis";

import {
  FiUsers,
  FiSearch,
  FiRefreshCw,
  FiChevronLeft,
  FiChevronRight,
  FiChevronDown,
  FiPhone,
  FiShield,
  FiCheckCircle,
  FiXCircle,
  FiUserCheck,
  FiUserX,
  FiFilter,
  FiAlertCircle,
  FiMoreVertical,
  FiFileText,
  FiInbox,
  FiX,
} from "react-icons/fi";
import { IoIosArrowForward } from "react-icons/io";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { TbScanEye } from "react-icons/tb";

const FormPageUser = () => {
  const { token } = useSelector((state) => state.token);

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [active, setActive] = useState("ALL");
  const [limit, setLimit] = useState(20);

  // Debounce search
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch users
  const fetchFormUser = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page: pagination.page,
        limit,
      };

      if (debouncedSearch) params.search = debouncedSearch;
      if (status !== "ALL") params.status = status;
      if (active !== "ALL") params.active = active;

      const response = await axios.get(
        `${review_url}/crm/review/form-user/get`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params,
        }
      );

      const data = response.data;

      if (data.success) {
        setUsers(data.formUser || []);
        setPagination((prev) => ({
          ...prev,
          ...data.pagination,
        }));
      }
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
        "Unable to fetch form users. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [
    token,
    pagination.page,
    limit,
    debouncedSearch,
    status,
    active,
  ]);

  useEffect(() => {
    if (token) fetchFormUser();
  }, [fetchFormUser, token]);

  // Reset page when filters change
  useEffect(() => {
    setPagination((prev) => ({
      ...prev,
      page: 1,
    }));
  }, [debouncedSearch, status, active, limit]);

const handelLoginuser = async(id)=>{
    try {
        const response = await axios.get(
        `${review_url}/crm/review/form-user/get/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          }});
  const data = await response.data;
  if(data.success){

 window.open(data.url, "_blank", "noopener,noreferrer");
 
  }else{
    toast.error(data.message)
}
} catch (error) {
        toast.error(error?.response?.data?.message)
        
    }
}



  const changePage = (page) => {
    if (page < 1 || page > pagination.totalPages) return;

    setPagination((prev) => ({
      ...prev,
      page,
    }));
  };

  const resetFilters = () => {
    setSearch("");
    setStatus("ALL");
    setActive("ALL");
    setLimit(20);
    setPagination((prev) => ({
      ...prev,
      page: 1,
    }));
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "APPROVED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";

      case "PENDING":
        return "bg-amber-50 text-amber-700 border-amber-200";

      case "REJECTED":
        return "bg-red-50 text-red-700 border-red-200";

      case "BLOCKED":
        return "bg-slate-100 text-slate-700 border-slate-200";

      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  const getInitials = (name = "") => {
    return name
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const startRecord =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) * pagination.limit + 1;

  const endRecord = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  );

  // Statistics for current fetched page
  const activeCount = users.filter((u) => u.active).length;
  const inactiveCount = users.filter((u) => !u.active).length;
  const approvedCount = users.filter(
    (u) => u.status === "APPROVED"
  ).length;

  return (
    <div className="min-h-screen bg-[#f7f8fc] p-4 sm:p-6 lg:p-8">

      <div className="max-w-[1500px] mx-auto space-y-6">

        {/* HEADER */}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 mb-2">
              <FiUsers size={14} />
              USER MANAGEMENT
              <span className="text-slate-300">/</span>
              <span className="text-slate-400">Form Users</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
              Form Page Users
            </h1>

            <p className="text-sm text-slate-500 mt-1">
              Manage users, access permissions and account status.
            </p>
          </div>

          <button
            onClick={fetchFormUser}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 shadow-sm transition disabled:opacity-50"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

        </div>

        {/* SUMMARY CARDS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

          <SummaryCard
            title="Total Users"
            value={pagination.total}
            icon={<FiUsers />}
            color="indigo"
            description="All registered users"
          />

          <SummaryCard
            title="Approved Users"
            value={approvedCount}
            icon={<FiUserCheck />}
            color="emerald"
            description="On current page"
          />

          <SummaryCard
            title="Active Users"
            value={activeCount}
            icon={<FiCheckCircle />}
            color="blue"
            description="On current page"
          />

          <SummaryCard
            title="Inactive Users"
            value={inactiveCount}
            icon={<FiUserX />}
            color="orange"
            description="On current page"
          />

        </div>

        {/* MAIN TABLE */}

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

          {/* TABLE HEADER */}

          <div className="p-5 sm:p-6 border-b border-slate-100">

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  All Form Users
                </h2>

                <p className="text-xs text-slate-400 mt-1">
                  View and manage registered form users.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg">
                <FiUsers className="text-indigo-500" />
                {pagination.total} Total Records
              </div>

            </div>

            {/* FILTERS */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mt-6">

              {/* SEARCH */}

              <div className="relative">
                <FiSearch
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={17}
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or phone..."
                  className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition"
                />

                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <FiX />
                  </button>
                )}
              </div>

              {/* APPROVAL FILTER */}

              <div className="relative">
                <FiShield
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />

                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="appearance-none w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 outline-none focus:border-indigo-400 cursor-pointer"
                >
                  <option value="ALL">All Approval Status</option>
                  <option value="APPROVED">Approved</option>
                  <option value="PENDING">Pending</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="BLOCKED">Blocked</option>
                </select>

                <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>

              {/* ACTIVE FILTER */}

              <div className="relative">
                <FiFilter
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />

                <select
                  value={active}
                  onChange={(e) => setActive(e.target.value)}
                  className="appearance-none w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 outline-none focus:border-indigo-400 cursor-pointer"
                >
                  <option value="ALL">All Account Status</option>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>

                <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>

              {/* RESET */}

              <button
                onClick={resetFilters}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl text-sm font-semibold hover:bg-indigo-100 transition"
              >
                <FiRefreshCw size={15} />
                Reset Filters
              </button>

            </div>
          </div>

          {/* ERROR */}

          {error && (
            <div className="m-5 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-red-600">
                <FiAlertCircle size={18} />
                {error}
              </div>

              <button
                onClick={fetchFormUser}
                className="text-sm font-semibold text-red-700 underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* TABLE */}

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left">

              <thead className="bg-slate-50/80 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    User
                  </th>

                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Phone Number
                  </th>

                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Form Limit
                  </th>

                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Approval Status
                  </th>

                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Account Status
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    View  Forms
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {loading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index}>
                      {[1, 2, 3, 4, 5].map((item) => (
                        <td key={item} className="px-6 py-5">
                          <div className="h-5 bg-slate-100 rounded-lg animate-pulse w-24" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : users.length > 0 ? (
                  users.map((user) => (
                    <tr
                      key={user._id}
                      className="hover:bg-indigo-50/30 transition"
                    >

                      {/* USER */}

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">

                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center text-xs font-bold shadow-sm shadow-indigo-200">
                            {getInitials(user.name)}
                          </div>

                          <div>
                            <p className="text-sm font-bold text-slate-800 capitalize">
                              {user.name}
                            </p>

                            <p className="text-[11px] text-slate-400 mt-0.5">
                              ID: {user._id.slice(-8)}
                            </p>
                          </div>

                        </div>
                      </td>

                      {/* PHONE */}

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <FiPhone className="text-slate-400" size={14} />
                          {user.phone}
                        </div>
                      </td>

                      {/* LIMIT */}

                      <td className="px-6 py-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-violet-50 text-violet-700 border border-violet-100">
                          <FiFileText size={14} />
                          <span className="text-sm font-bold">
                            {user.formpageLimit ?? 0}
                          </span>
                          <span className="text-xs">Forms</span>
                        </div>
                      </td>

                      {/* APPROVAL */}

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold ${getStatusStyle(user.status)}`}
                        >
                          {user.status === "APPROVED" ? (
                            <FiCheckCircle />
                          ) : user.status === "REJECTED" ||
                            user.status === "BLOCKED" ? (
                            <FiXCircle />
                          ) : (
                            <FiShield />
                          )}

                          {user.status}
                        </span>
                      </td>


 
                      {/* ACCOUNT */}

                      <td className="px-6 py-4">
                        {user.active ? (
                          <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 text-xs font-semibold text-red-600">
                            <span className="w-2 h-2 rounded-full bg-red-500" />
                            Inactive
                          </span>
                        )}
                      </td>

                       <td className="px-6 py-4  ">
                        {/* {user.active ? (
                          <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 text-xs font-semibold text-red-600">
                            <span className="w-2 h-2 rounded-full bg-red-500" />
                            Inactive
                          </span>
                        )} */}


<div className="flex items-center justify-center">
  <Link to={`/admin/forms/all/${user._id}`} > <TbScanEye  className="cursor-pointer text-green-700 text-2xl" />
  </Link>
</div>
                      </td>




 <td className="px-6 py-4 flex items-center gap-2 ">
 <Link to={`/admin/forms/edit/${user._id}`}   className="bg-blue-800 rounded-sm px-2 text-white">Edit</Link>

                        <div onClick={()=>handelLoginuser(user._id)} className="bg-green-400/40 flex justify-center cursor-pointer   py-1 gap-1  text-green-900 font-bold rounded-xl "> <IoIosArrowForward  /></div> 
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-20 text-center">

                      <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 mb-4">
                        <FiInbox size={30} />
                      </div>

                      <h3 className="text-base font-bold text-slate-700">
                        No users found
                      </h3>

                      <p className="text-sm text-slate-400 mt-1">
                        Try changing your search or filters.
                      </p>

                      <button
                        onClick={resetFilters}
                        className="mt-4 text-sm text-indigo-600 font-semibold hover:underline"
                      >
                        Clear all filters
                      </button>

                    </td>
                  </tr>
                )}

              </tbody>
            </table>

          </div>

          {/* PAGINATION */}

          <div className="px-5 sm:px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">

            <div className="flex flex-col sm:flex-row items-center gap-3">

              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-bold text-slate-700">
                  {startRecord}-{endRecord}
                </span>{" "}
                of{" "}
                <span className="font-bold text-slate-700">
                  {pagination.total}
                </span>{" "}
                users
              </p>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">
                  Rows:
                </span>

                <select
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                  className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 outline-none focus:border-indigo-400 bg-white"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>

            </div>

            {/* PAGE BUTTONS */}

            <div className="flex items-center gap-2">

              <button
                disabled={!pagination.hasPrevPage || loading}
                onClick={() => changePage(pagination.page - 1)}
                className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <FiChevronLeft />
              </button>

              {Array.from(
                { length: pagination.totalPages },
                (_, i) => i + 1
              )
                .filter((page) => {
                  return (
                    page === 1 ||
                    page === pagination.totalPages ||
                    Math.abs(page - pagination.page) <= 1
                  );
                })
                .reduce((acc, page, index, arr) => {
                  if (index > 0 && page - arr[index - 1] > 1) {
                    acc.push("...");
                  }
                  acc.push(page);
                  return acc;
                }, [])
                .map((page, index) =>
                  page === "..." ? (
                    <span
                      key={`dots-${index}`}
                      className="px-1 text-slate-400"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => changePage(page)}
                      disabled={loading}
                      className={`w-9 h-9 rounded-lg text-xs font-bold transition ${
                        pagination.page === page
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                          : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}

              <button
                disabled={!pagination.hasNextPage || loading}
                onClick={() => changePage(pagination.page + 1)}
                className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <FiChevronRight />
              </button>

            </div>

          </div>

        </div>

        <div className="text-center text-xs text-slate-400 pb-2">
          Form User Management · Admin Panel
        </div>

      </div>
    </div>
  );
};


// SUMMARY CARD COMPONENT

const SummaryCard = ({
  title,
  value,
  icon,
  color,
  description,
}) => {
  const styles = {
    indigo: {
      bg: "bg-indigo-50",
      text: "text-indigo-600",
      bar: "bg-indigo-500",
    },
    emerald: {
      bg: "bg-emerald-50",
      text: "text-emerald-600",
      bar: "bg-emerald-500",
    },
    blue: {
      bg: "bg-blue-50",
      text: "text-blue-600",
      bar: "bg-blue-500",
    },
    orange: {
      bg: "bg-orange-50",
      text: "text-orange-600",
      bar: "bg-orange-500",
    },
  };

  const style = styles[color];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 relative overflow-hidden hover:shadow-md transition">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="text-3xl font-bold text-slate-800 mt-2">
            {value.toLocaleString("en-IN")}
          </h3>

          <p className="text-xs text-slate-400 mt-2">
            {description}
          </p>
        </div>

        <div className={`w-12 h-12 rounded-xl ${style.bg} ${style.text} flex items-center justify-center text-xl`}>
          {icon}
        </div>
      </div>

      <div className={`absolute bottom-0 left-0 h-1 w-full ${style.bar} opacity-70`} />
    </div>
  );
};

export default FormPageUser;
