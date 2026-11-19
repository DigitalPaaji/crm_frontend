
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { review_url } from "../../components/utlis";

const initialData = {
  leadRateName: "",
  amount: "",
};

const rateOptions = [
  { value: "null", label: "Default" },
  { value: "email", label: "Email" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "SMS", label: "SMS" },
];

const LeadRate = () => {
  const { token } = useSelector((state) => state.token);

  const [leadRate, setLeadRate] = useState([]);
  const [leadData, setLeadData] = useState(initialData);

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Get all lead rates
  const getLeadRate = async () => {
    try {
      setLoading(true);

      const { data } = await axios.get(
        `${review_url}/crm/review/form-leadrate/get`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (data.success) {
        setLeadRate(data.allLead || []);
      } else {
        setLeadRate([]);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to fetch lead rates");
      setLeadRate([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) getLeadRate();
  }, [token]);

  // Input handler
  const handleChange = (e) => {
    const { name, value } = e.target;

    setLeadData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setLeadData(initialData);
    setEditingId(null);
  };

  // Add / Update
  const handleSave = async (e) => {
    e.preventDefault();

    if (!leadData.leadRateName) {
      return toast.error("Please select lead type");
    }

    if (leadData.amount === "" || Number(leadData.amount) < 0) {
      return toast.error("Please enter a valid amount");
    }

    const duplicate = leadRate.find(
      (item) =>
        item.leadRateName.toLowerCase() ===
          leadData.leadRateName.toLowerCase() &&
        item._id !== editingId
    );

    if (duplicate) {
      return toast.error("This lead type already exists");
    }

    try {
      setSaving(true);

      const payload = {
        leadRateName: leadData.leadRateName,
        amount: Number(leadData.amount),
      };

      let response;

      if (editingId) {
        // Update API - adjust URL/method according to your backend
        response = await axios.put(
          `${review_url}/crm/review/form-leadrate/update/${editingId}`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      } else {
        response = await axios.post(
          `${review_url}/crm/review/form-leadrate/create`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      }

      const data = response.data;

      if (data.success) {
        toast.success(data.message || "Saved successfully");
        resetForm();
        getLeadRate();
      } else {
        toast.error(data.message || "Something went wrong");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Unable to save lead rate"
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit
  const handleEdit = (item) => {
    setEditingId(item._id);

    setLeadData({
      leadRateName: item.leadRateName,
      amount: String(item.amount),
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this lead rate?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);

      // Delete API - adjust URL according to your backend
      const { data } = await axios.delete(
        `${review_url}/crm/review/form-leadrate/delete/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (data.success) {
        setLeadRate((prev) => prev.filter((item) => item._id !== id));

        if (editingId === id) {
          resetForm();
        }

        toast.success(data.message || "Deleted successfully");
      } else {
        toast.error(data.message || "Unable to delete");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Unable to delete lead rate"
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Lead Rate Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage the amount charged for each lead type.
          </p>
        </div>

        {/* Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                {editingId ? "Edit Lead Rate" : "Add New Lead Rate"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Enter lead type and its price.
              </p>
            </div>

            {editingId && (
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                Editing
              </span>
            )}
          </div>

          <form onSubmit={handleSave}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {/* Lead Type */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Lead Type
                </label>

                <select
                  name="leadRateName"
                  value={leadData.leadRateName}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-100"
                >
                  <option value="">Select lead type</option>

                  {rateOptions.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Amount Per Lead (₹)
                </label>

                <input
                  type="number"
                  name="amount"
                  min="0"
                  step="0.01"
                  placeholder="Enter amount"
                  value={leadData.amount}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-100"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Lead Rate"
                  : "Save Lead Rate"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* List */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-semibold text-slate-800">
                All Lead Rates
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {leadRate.length} lead rates configured
              </p>
            </div>

            <button
              onClick={getLeadRate}
              disabled={loading}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    #
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Lead Type
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Amount
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Created At
                  </th>
                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-5 py-12 text-center text-sm text-slate-500">
                      Loading lead rates...
                    </td>
                  </tr>
                ) : leadRate.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-5 py-12 text-center">
                      <p className="font-medium text-slate-700">
                        No lead rates found
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Add your first lead rate using the form above.
                      </p>
                    </td>
                  </tr>
                ) : (
                  leadRate.map((item, index) => (
                    <tr
                      key={item._id}
                      className={`transition hover:bg-slate-50 ${
                        editingId === item._id ? "bg-blue-50/50" : ""
                      }`}
                    >
                      <td className="px-5 py-4 text-sm text-slate-500">
                        {index + 1}
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-semibold capitalize text-blue-700">
                          {item.leadRateName === "null"
                            ? "Default"
                            : item.leadRateName}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                        ₹{Number(item.amount).toFixed(2)}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-500">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString("en-IN")
                          : "-"}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleEdit(item)}
                            disabled={saving || deletingId === item._id}
                            className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-50 disabled:opacity-50"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(item._id)}
                            disabled={deletingId === item._id || saving}
                            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            {deletingId === item._id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LeadRate;
