import axios from "axios";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { review_url } from "../../components/utlis";
import { useSelector } from "react-redux";

import {
  FiMessageCircle,
  FiEdit3,
  FiEye,
  FiEyeOff,
  FiSave,
  FiX,
  FiRefreshCw,
  FiCheckCircle,
  FiAlertCircle,
  FiFileText,
  FiSend,
} from "react-icons/fi";

const AllForms = () => {
  const { id } = useParams();
  const { token } = useSelector((state) => state.token);

  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedForm, setSelectedForm] = useState(null);
  const [showKey, setShowKey] = useState(false);

  const [editData, setEditData] = useState({
    wid_id: "",
    sendKey: "",
  });

  const [error, setError] = useState("");

  // GET ALL FORMS
  const getFormData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${review_url}/crm/review/form-user/all/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response.data;

      if(data.success){
       setForms(data.allForms)
      }
    //   const formList = Array.isArray(data)
    //     ? data
    //     : data.forms || data.data || [];

    //   setForms(formList);
    } catch (error) {
      console.error(error);
      setError(
        error.response?.data?.message || "Unable to load forms."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id && token) {
      getFormData();
    }
  }, [id, token]);

  // OPEN EDIT MODAL
  const handleEdit = (form) => {
    setSelectedForm(form);

    setEditData({
      wid_id: form.whatsappval?.wid_id || "",
      sendKey: form.whatsappval?.sendKey || "",
    });

    setShowKey(false);
  };

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setEditData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // SAVE WHATSAPP SETTINGS
  const handleSave = async () => {
    if (!selectedForm) return;

    try {
      setSaving(true);

      // Replace this URL with your actual backend update route.
      const response = await axios.put(
        `${review_url}/crm/review/form-user/whatsapp/${selectedForm._id}`,
        {
          whatsappval: {
            wid_id: editData.wid_id.trim() || null,
            sendKey: editData.sendKey.trim() || null,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Update local state
      setForms((prev) =>
        prev.map((form) =>
          form._id === selectedForm._id
            ? {
                ...form,
                whatsappval: {
                  wid_id: editData.wid_id.trim() || null,
                  sendKey: editData.sendKey.trim() || null,
                },
              }
            : form
        )
      );

      setSelectedForm(null);
      setShowKey(false);

      alert(response.data?.message || "WhatsApp settings updated!");
    } catch (error) {
      console.error(error);
      alert(
        error.response?.data?.message ||
          "Unable to update WhatsApp settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const configuredForms = forms.filter(
    (form) =>
      form.whatsappval?.wid_id &&
      form.whatsappval?.sendKey
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-600">
              <FiMessageCircle />
              WhatsApp Integration
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              All Forms
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage WhatsApp API credentials for your forms.
            </p>
          </div>

          <button
            onClick={getFormData}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* STATISTICS */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Forms
                </p>
                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {forms.length}
                </h2>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <FiFileText size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  WhatsApp Connected
                </p>
                <h2 className="mt-2 text-3xl font-bold text-emerald-600">
                  {configuredForms}
                </h2>
              </div>

              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <FiCheckCircle size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Not Configured
                </p>
                <h2 className="mt-2 text-3xl font-bold text-orange-500">
                  {forms.length - configuredForms}
                </h2>
              </div>

              <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                <FiAlertCircle size={24} />
              </div>
            </div>
          </div>

        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* FORM LIST */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">
            Your Forms
          </h2>

          <span className="text-sm text-slate-500">
            {forms.length} Forms
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <div className="flex items-center gap-3 text-slate-500">
              <FiRefreshCw className="animate-spin" size={22} />
              Loading forms...
            </div>
          </div>
        ) : forms.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
            <FiFileText
              size={40}
              className="mx-auto mb-3 text-slate-300"
            />
            <h3 className="font-semibold text-slate-800">
              No Forms Found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              No forms are available for this account.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {forms.map((form) => {
              const isConfigured =
                form.whatsappval?.wid_id &&
                form.whatsappval?.sendKey;

              return (
                <div
                  key={form._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  {/* CARD HEADER */}
                  <div className="flex items-center gap-4 border-b border-slate-100 p-5">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                      <img
                        src={
                          form.logo
                            ? `${import.meta.env.VITE_Review_URL}${form.logo}`
                            : "/placeholder.png"
                        }
                        alt={form.title}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-bold text-slate-900">
                        {form.title}
                      </h3>

                      <p className="mt-1 text-xs text-slate-400">
                        ID: {form._id}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        form.status === "published"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {form.status}
                    </span>
                  </div>

                  {/* CARD BODY */}
                  <div className="space-y-4 p-5">

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">
                        Submissions
                      </span>

                      <span className="font-bold text-slate-800">
                        {form.submitCount || 0}
                      </span>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <FiMessageCircle className="text-emerald-600" />
                          WhatsApp Settings
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            isConfigured
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {isConfigured ? "Connected" : "Not Set"}
                        </span>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-500">
                            WID ID
                          </span>

                          <span className="max-w-[65%] truncate font-medium text-slate-700">
                            {form.whatsappval?.wid_id || "Not configured"}
                          </span>
                        </div>

                        <div className="flex justify-between gap-2">
                          <span className="text-slate-500">
                            Send Key
                          </span>

                          <span className="font-medium text-slate-700">
                            {form.whatsappval?.sendKey
                              ? "••••••••••••"
                              : "Not configured"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleEdit(form)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <FiEdit3 size={16} />
                      {isConfigured
                        ? "Edit WhatsApp Settings"
                        : "Configure WhatsApp"}
                    </button>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* EDIT MODAL */}
      {selectedForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">

          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <div className="flex items-center gap-2 text-emerald-600">
                  <FiMessageCircle size={20} />
                  <span className="text-sm font-semibold">
                    WhatsApp Integration
                  </span>
                </div>

                <h2 className="mt-1 text-lg font-bold text-slate-900">
                  Configure Settings
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {selectedForm.title}
                </p>
              </div>

              <button
                onClick={() => setSelectedForm(null)}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <FiX size={22} />
              </button>
            </div>

            {/* MODAL BODY */}
            <div className="space-y-5 p-5">

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  WhatsApp WID ID
                </label>

                <input
                  type="text"
                  name="wid_id"
                  value={editData.wid_id}
                  onChange={handleChange}
                  placeholder="Enter your WhatsApp WID ID"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Enter the WhatsApp API WID ID.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  WhatsApp Send Key
                </label>

                <div className="relative">
                  <input
                    type={showKey ? "text" : "password"}
                    name="sendKey"
                    value={editData.sendKey}
                    onChange={handleChange}
                    placeholder="Enter your WhatsApp Send Key"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-12 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showKey ? (
                      <FiEyeOff size={19} />
                    ) : (
                      <FiEye size={19} />
                    )}
                  </button>
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Keep your API key private and secure.
                </p>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex gap-3">
                  <FiAlertCircle
                    className="mt-0.5 shrink-0 text-blue-600"
                    size={18}
                  />

                  <p className="text-xs leading-5 text-blue-800">
                    Make sure both credentials are correct before saving.
                    These credentials will be used for WhatsApp integration
                    with this form.
                  </p>
                </div>
              </div>

            </div>

            {/* MODAL FOOTER */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 p-5 sm:flex-row sm:justify-end">

              <button
                onClick={() => setSelectedForm(null)}
                disabled={saving}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <FiRefreshCw className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <FiSave />
                    Save Settings
                  </>
                )}
              </button>

            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default AllForms;