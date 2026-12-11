
import axios from "axios";
import React, { useEffect, useState, useCallback } from "react";
import {
  FiX,
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiEye,
  FiEyeOff,
  FiShield,
  FiCheckCircle,
  FiPlus,
  FiUsers,
  FiUserPlus,
  FiCalendar,
  FiRefreshCw,
  FiSearch,
  FiAlertCircle,
  FiKey,
  FiClock,
  FiStar,
} from "react-icons/fi";
import { useSelector } from "react-redux";
import { track_url } from "../../components/utlis";
import { toast } from "react-toastify";

// ================= CREATE POPUP =================

const CreateSuperAdminPopup = ({ onClose, onSubmit }) => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    defaultadmin: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      await onSubmit(form);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
              <FiShield size={24} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Create Super Admin
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Add a new administrator account
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <FiX size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">

          {[
            {
              label: "Full Name",
              name: "name",
              icon: FiUser,
              placeholder: "Enter full name",
              type: "text",
            },
            {
              label: "Email Address",
              name: "email",
              icon: FiMail,
              placeholder: "Enter email address",
              type: "email",
            },
            {
              label: "Phone Number",
              name: "phone",
              icon: FiPhone,
              placeholder: "Enter phone number",
              type: "tel",
            },
          ].map((field) => {
            const Icon = field.icon;

            return (
              <div key={field.name}>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  {field.label} *
                </label>

                <div className="relative">
                  <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                  <input
                    type={field.type}
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    className={inputClass}
                    required
                  />
                </div>
              </div>
            );
          })}

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Password *
            </label>

            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Create a secure password"
                className={`${inputClass} pr-12`}
                minLength={8}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            <p className="mt-1.5 text-xs text-gray-400">
              Password must contain at least 8 characters.
            </p>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4">
            <input
              type="checkbox"
              name="defaultadmin"
              checked={form.defaultadmin}
              onChange={handleChange}
              className="h-4 w-4 accent-indigo-600"
            />

            <div className="flex-1">
              <p className="text-sm font-bold text-gray-800">
                Set as Default Admin
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Make this the default Super Admin account.
              </p>
            </div>

            <FiCheckCircle className="text-indigo-600" size={22} />
          </label>

          <div className="flex gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading ? (
                <FiRefreshCw className="animate-spin" />
              ) : (
                <FiPlus />
              )}
              {loading ? "Creating..." : "Create Admin"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


// ================= STAT CARD =================

const StatCard = ({ title, value, icon: Icon, color, description }) => (
  <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="mt-2 text-3xl font-bold text-gray-900">{value}</h3>
        <p className="mt-2 text-xs text-gray-400">{description}</p>
      </div>

      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}>
        <Icon size={23} />
      </div>
    </div>
  </div>
);


// ================= MAIN PAGE =================

const SuperAdminsPage = () => {
  const [showCreate, setShowCreate] = useState(false);
  const [superAdmins, setSuperAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const { token } = useSelector((state) => state.token);

  const getAllSuperAdmin = useCallback(async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `${track_url}/trackley/superadmin/get`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response.data;

      if (data.success) {
        setSuperAdmins(data.super_admin || []);
      } else {
        toast.error(data.message || "Unable to fetch Super Admins");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) getAllSuperAdmin();
  }, [token, getAllSuperAdmin]);

  const onSubmit = async (formData) => {
    try {
      const response = await axios.post(
        `${track_url}/trackley/superadmin/create`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response.data;

      if (data.success) {
        toast.success(data.message || "Super Admin created successfully");
        setShowCreate(false);
        await getAllSuperAdmin();
      } else {
        toast.error(data.message || "Unable to create Super Admin");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Something went wrong"
      );
    }
  };

  const filteredAdmins = superAdmins.filter((admin) => {
    const value = search.toLowerCase();

    return (
      admin.name?.toLowerCase().includes(value) ||
      admin.email?.toLowerCase().includes(value) ||
      admin.phone?.includes(value)
    );
  });

  const defaultCount = superAdmins.filter(
    (admin) => admin.defaule === true || admin.defaultadmin === true
  ).length;

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const isExpired = (date) => date && new Date(date) < new Date();

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-7">

      {showCreate && (
        <CreateSuperAdminPopup
          onClose={() => setShowCreate(false)}
          onSubmit={onSubmit}
        />
      )}

      <div className="mx-auto max-w-7xl space-y-7">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <FiShield />
              System Management
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
              Super Admin Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your Super Admin accounts, permissions and validity.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={getAllSuperAdmin}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 shadow-sm hover:bg-gray-50"
            >
              <FiRefreshCw className={loading ? "animate-spin" : ""} />
              Refresh
            </button>

            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
            >
              <FiPlus size={19} />
              Create Super Admin
            </button>
          </div>
        </div>

        {/* STATISTICS */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Total Super Admins"
            value={superAdmins.length}
            icon={FiShield}
            color="bg-indigo-50 text-indigo-600"
            description="All registered administrators"
          />

          <StatCard
            title="Default Admin"
            value={defaultCount}
            icon={FiStar}
            color="bg-amber-50 text-amber-600"
            description="Primary system administrator"
          />

          <StatCard
            title="Total Admin Limit"
            value={superAdmins.reduce(
              (total, admin) => total + (Number(admin.createAdmins) || 0),
              0
            )}
            icon={FiUserPlus}
            color="bg-emerald-50 text-emerald-600"
            description="Combined admin creation limit"
          />

          <StatCard
            title="Total User Limit"
            value={superAdmins.reduce(
              (total, admin) => total + (Number(admin.createUser) || 0),
              0
            )}
            icon={FiUsers}
            color="bg-purple-50 text-purple-600"
            description="Combined user creation limit"
          />

        </div>

        {/* ADMIN LIST */}

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 md:flex-row md:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                All Super Admins
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                {superAdmins.length} accounts registered
              </p>
            </div>

            <div className="relative w-full md:max-w-xs">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email or phone..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <FiRefreshCw className="animate-spin text-3xl text-indigo-600" />
              <p className="mt-3 text-sm text-gray-500">
                Loading Super Admins...
              </p>
            </div>
          ) : filteredAdmins.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                <FiAlertCircle size={28} />
              </div>

              <h3 className="mt-4 text-lg font-bold text-gray-800">
                No Super Admin Found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {search
                  ? "Try searching with another keyword."
                  : "Create your first Super Admin account."}
              </p>

              {!search && (
                <button
                  onClick={() => setShowCreate(true)}
                  className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  + Create Super Admin
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-gray-50">
                  <tr className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    <th className="px-6 py-4">Administrator</th>
                    <th className="px-6 py-4">Contact</th>
                    <th className="px-6 py-4">Admin Limit</th>
                    <th className="px-6 py-4">User Limit</th>
                    <th className="px-6 py-4">Validity</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredAdmins.map((admin) => {
                    const isDefault =
                      admin.defaule === true ||
                      admin.defaultadmin === true;

                    const expired = isExpired(admin.validity);

                    return (
                      <tr
                        key={admin._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 font-bold text-indigo-700">
                              {admin.name?.charAt(0)?.toUpperCase() || "A"}
                            </div>

                            <div>
                              <p className="font-bold text-gray-900">
                                {admin.name}
                              </p>

                              <p className="mt-1 text-xs text-gray-400">
                                ID: {admin._id?.slice(-8)}
                              </p>

                              {isDefault && (
                                <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
                                  <FiStar size={11} />
                                  DEFAULT ADMIN
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <p className="flex items-center gap-2 text-sm text-gray-700">
                            <FiMail className="text-gray-400" />
                            {admin.email}
                          </p>

                          <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                            <FiPhone className="text-gray-400" />
                            {admin.phone}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2">
                            <FiUserPlus className="text-indigo-500" />
                            <span className="font-bold text-gray-800">
                              {admin.createAdmins ?? 0}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2">
                            <FiUsers className="text-purple-500" />
                            <span className="font-bold text-gray-800">
                              {admin.createUser ?? 0}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <p className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                            <FiCalendar className="text-gray-400" />
                            {formatDate(admin.validity)}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {expired ? "Expired" : "Account validity"}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                              expired
                                ? "bg-red-50 text-red-600"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                expired ? "bg-red-500" : "bg-emerald-500"
                              }`}
                            />
                            {expired ? "Expired" : "Active"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50 px-5 py-4">
            <p className="text-xs text-gray-500">
              Showing {filteredAdmins.length} of {superAdmins.length} accounts
            </p>

            <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-500">
              <FiShield className="text-indigo-500" />
              Secure Admin Management
            </span>
          </div>

        </div>

      </div>
    </div>
  );
};

export default SuperAdminsPage;
