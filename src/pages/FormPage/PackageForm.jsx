
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiX,
  FiSave,
  FiPackage,
  FiFileText,
  FiLayers,
  FiDollarSign,
  FiCheckCircle,
  FiRefreshCw,
  FiToggleLeft,
  FiToggleRight,
} from "react-icons/fi";

import { review_url } from "../../components/utlis";

const PackageForm = () => {
  const { token } = useSelector((state) => state.token);

  const [allPackage, setAllPackage] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editPackage, setEditPackage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `${review_url}/crm/review/form-package/get`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = response.data;

      if (data.success) {
        setAllPackage(data.allpackage || []);
      } else {
        setAllPackage([]);
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to fetch packages"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this package?")) {
      return;
    }

    try {
      setDeleting(id);

      // Change this endpoint according to your backend route.
      const response = await axios.delete(
        `${review_url}/crm/review/form-package/delete/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setAllPackage((prev) => prev.filter((item) => item._id !== id));
        toast.success(response.data.message || "Package deleted");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to delete package"
      );
    } finally {
      setDeleting(null);
    }
  };

  const handleStatus = async (pkg) => {
    try {
      // Change this endpoint according to your backend route.
      const response = await axios.put(
        `${review_url}/crm/review/form-package/status/${pkg._id}`,
        { active: !pkg.active },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setAllPackage((prev) =>
          prev.map((item) =>
            item._id === pkg._id
              ? { ...item, active: !pkg.active }
              : item
          )
        );

        toast.success("Package status updated");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Status update failed"
      );
    }
  };

  const closeModal = () => {
    setShowCreate(false);
    setEditPackage(null);
  };



  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-7">

      {/* Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Form Packages
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Create and manage your form subscription packages.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchData}
            className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100"
          >
            <FiRefreshCw /> Refresh
          </button>

          <button
            onClick={() => {
              setEditPackage(null);
              setShowCreate(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <FiPlus size={18} />
            Create Package
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={<FiPackage />}
          title="Total Packages"
          value={allPackage.length}
        />

        <StatCard
          icon={<FiCheckCircle />}
          title="Active Packages"
          value={allPackage.filter((p) => p.active).length}
        />

        <StatCard
          icon={<FiX />}
          title="Inactive Packages"
          value={allPackage.filter((p) => !p.active).length}
        />
      </div>

      {/* Packages */}
      {loading ? (
        <div className="flex justify-center py-20">
          <FiRefreshCw className="animate-spin text-3xl text-blue-600" />
        </div>
      ) : allPackage.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-white py-20 text-center">
          <FiPackage className="mx-auto mb-3 text-4xl text-gray-300" />
          <h3 className="font-semibold text-gray-700">
            No packages found
          </h3>
          <p className="mt-1 text-sm text-gray-400">
            Create your first form package.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {allPackage.map((pkg) => (
            <div
              key={pkg._id}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-start justify-between border-b p-5">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
                      <FiPackage size={20} />
                    </span>

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        pkg.active
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {pkg.active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold capitalize text-gray-800">
                    {pkg.title}
                  </h2>

                  <p className="mt-1 text-xs text-gray-400">
                    ID: {pkg._id}
                  </p>
                </div>

                <button
                  onClick={() => handleStatus(pkg)}
                  title="Toggle status"
                  className="text-2xl text-gray-500 hover:text-blue-600"
                >
                  {pkg.active ? (
                    <FiToggleRight />
                  ) : (
                    <FiToggleLeft />
                  )}
                </button>
              </div>

              <div className="p-5">
                <div className="mb-5">
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    Package Price
                  </p>

                  <div className="mt-1 flex items-center gap-1">
                    <span className="text-3xl font-bold text-gray-800">
                      ₹{Number(pkg.price || 0).toLocaleString("en-IN")}
                    </span>
                    <span className="text-sm text-gray-400">/ package</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <InfoItem
                    icon={<FiFileText />}
                    label="Form Limit"
                    value={pkg.formLimit}
                  />

                  <InfoItem
                    icon={<FiLayers />}
                    label="Field Limit"
                    value={pkg.fields}
                  />
                </div>

                {pkg.description && (
                  <div className="mt-4 rounded-lg bg-gray-50 p-3">
                    <p className="text-xs font-medium text-gray-400">
                      Description
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      {pkg.description}
                    </p>
                  </div>
                )}

                <div className="mt-5 flex gap-2 border-t pt-4">
                  <button
                    onClick={() => {
                      setEditPackage(pkg);
                      setShowCreate(true);
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-100"
                  >
                    <FiEdit2 /> Edit
                  </button>

                  <button
                    onClick={() => handleDelete(pkg._id)}
                    disabled={deleting === pkg._id}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                  >
                    <FiTrash2 />
                    {deleting === pkg._id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {showCreate && (
        <CreatePackage
          token={token}
          editPackage={editPackage}
          onClose={closeModal}
        
          fetchData={fetchData}
        />
      )}
    </div>
  );
};


// Reusable stat card
const StatCard = ({ icon, title, value }) => (
  <div className="flex items-center gap-4 rounded-xl border bg-white p-5">
    <div className="rounded-lg bg-blue-50 p-3 text-xl text-blue-600">
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500">{title}</p>
      <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
    </div>
  </div>
);


// Reusable info item
const InfoItem = ({ icon, label, value }) => (
  <div className="rounded-lg border bg-gray-50 p-3">
    <div className="flex items-center gap-2 text-gray-400">
      {icon}
      <span className="text-xs">{label}</span>
    </div>
    <p className="mt-2 text-lg font-bold text-gray-800">
      {value}
    </p>
  </div>
);







const CreatePackage = ({ token, editPackage, onClose,fetchData }) => {
  const isEdit = Boolean(editPackage);

  const [formData, setFormData] = useState({
    title: "",
    formLimit: 1,
    fields: 4,
    price: 0,
    description: "",
    defaultPackage: false,
  });

  const [submitting, setSubmitting] = useState(false);

       
  useEffect(() => {
    if (editPackage) {
      setFormData({
        title: editPackage.title || "",
        formLimit: editPackage.formLimit ?? 1,
        fields: editPackage.fields ?? 4,
        price: editPackage.price ?? 0,
        description: editPackage.description || "",
        defaultPackage: editPackage.defaultPackage ?? false,
      });
    } else {
      setFormData({
        title: "",
        formLimit: 1,
        fields: 4,
        price: 0,
        description: "",
        defaultPackage: false,
      });
    }
  }, [editPackage]);

  // Handle inputs
  const handleInput = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle default package checkbox
  const handleDefaultPackage = (e) => {
    setFormData((prev) => ({
      ...prev,
      defaultPackage: e.target.checked,
    }));
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      return toast.error("Package title is required");
    }

    try {
      setSubmitting(true);

      const payload = {
        ...formData,
        title: formData.title.trim(),
        formLimit: Number(formData.formLimit),
        fields: Number(formData.fields),
        price: Number(formData.price),
        defaultPackage: Boolean(formData.defaultPackage),
      };

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const response = isEdit
        ? await axios.put(
            `${review_url}/crm/review/form-package/update/${editPackage._id}`,
            payload,
            config
          )
        : await axios.post(
            `${review_url}/crm/review/form-package/create`,
            payload,
            config
          );

      if (response.data.success) {
          await fetchData()

        toast.success(
          response.data.message ||
            (isEdit ? "Package updated" : "Package created")
        );

        onClose()
      }
    } catch (error) {
      console.log(error)
      toast.error(
        error?.response?.data?.message || "Something went wrong"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">

      <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900">

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-700">

          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">
              {isEdit ? "Edit Package" : "Create Package"}
            </h2>

            <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">
              Configure your form package details.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <FiX size={22} />
          </button>

        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6">

          {/* Package Title */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-300">
              Package Title *
            </label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInput}
              placeholder="e.g. Basic, Premium, Enterprise"
              required
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:ring-blue-900"
            />
          </div>

          {/* Form Limit & Field Limit */}
          <div className="grid grid-cols-2 gap-4">

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Form Limit *
              </label>

              <input
                type="number"
                name="formLimit"
                min="1"
                value={formData.formLimit}
                onChange={handleInput}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Field Limit *
              </label>

              <input
                type="number"
                name="fields"
                
                value={formData.fields}
                onChange={handleInput}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

          </div>

          {/* Package Price */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-300">
              Package Price (₹) *
            </label>

            <div className="relative">
              <FiDollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

              <input
                type="number"
                name="price"
                min="0"
                value={formData.price}
                onChange={handleInput}
                required
                className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>

          {/* Default Package */}
          <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/60">

            <div>
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                Set as Default Package
              </p>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Make this the default package for new users.
              </p>
            </div>

            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                checked={formData.defaultPackage}
                onChange={handleDefaultPackage}
                className="peer sr-only"
              />

              <div className="h-6 w-11 rounded-full bg-gray-300 transition-colors peer-checked:bg-blue-600 peer-focus:ring-4 peer-focus:ring-blue-100 dark:bg-gray-600 dark:peer-focus:ring-blue-900 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform after:content-[''] peer-checked:after:translate-x-5" />
            </label>

          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-300">
              Description *
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleInput}
              placeholder="Describe your package..."
              rows={3}
              required
              className="w-full resize-none rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex gap-3 border-t border-gray-200 pt-5 dark:border-gray-700">

            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-300 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <FiRefreshCw className="animate-spin" />
              ) : (
                <FiSave />
              )}

              {submitting
                ? "Saving..."
                : isEdit
                ? "Update Package"
                : "Create Package"}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
};


export default PackageForm;
