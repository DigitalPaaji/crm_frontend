
import axios from "axios";
import React, { useState } from "react";
import {
  FaSearch,
  FaWallet,
  FaUser,
  FaPhone,
  FaEnvelope,
  FaCalendarAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaCoins,
  FaPlus,
  FaSpinner,
  FaRedo,
} from "react-icons/fa";
import { track_url } from "../../components/utlis";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

const RechagePage = () => {
  const { token } = useSelector((state) => state.token);

  const [searchNumber, setSearchNumber] = useState("");
  const [getUser, setGetUser] = useState(null);
  const [amount, setAmount] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [rechargeLoading, setRechargeLoading] = useState(false);

  const handelSearch = async (e) => {
    e?.preventDefault();

    if (!/^\d{10}$/.test(searchNumber.trim())) {
      return toast.error("Enter a valid 10 digit mobile number");
    }

    try {
      setSearchLoading(true);
      setGetUser(null);
      setAmount("");

      const response = await axios.get(
        `${track_url}/trackley/users/getbyphone/${searchNumber.trim()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setGetUser(response.data.user);
        toast.success("User found successfully");
      } else {
        toast.error(response.data.message || "User not found");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Unable to find user"
      );
    } finally {
      setSearchLoading(false);
    }
  };

  const handleRecharge = async () => {
    const rechargeAmount = Number(amount);

    if (!getUser) {
      return toast.error("Please search a user first");
    }

    if (!Number.isFinite(rechargeAmount) || rechargeAmount <= 0) {
      return toast.error("Enter a valid recharge amount");
    }

    if (!Number.isSafeInteger(rechargeAmount)) {
      return toast.error("Enter amount in whole rupees");
    }

    try {
      setRechargeLoading(true);

      // Replace this URL with your actual recharge API endpoint.
      const response = await axios.post(
        `${track_url}/trackley/users/recharge/${getUser._id}`,
        {
          amount: rechargeAmount,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        toast.success(response.data.message || "Wallet recharged successfully");

        // Update balance from backend response if available.
        if (response.data.user) {
          setGetUser(response.data.user);
        } else {
          // Fetch latest user balance.
          const updated = await axios.get(
            `${track_url}/trackley/users/getbyphone/${searchNumber.trim()}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (updated.data.success) {
            setGetUser(updated.data.user);
          }
        }

        setAmount("");
      } else {
        toast.error(response.data.message || "Recharge failed");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Recharge failed"
      );
    } finally {
      setRechargeLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-7">

      {/* Header */}
      <div className="mb-7">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
            <FaWallet size={21} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Wallet Recharge
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Search users and add money to their wallet.
            </p>
          </div>
        </div>
      </div>

      {/* Search Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">

        <h2 className="mb-2 text-lg font-bold text-slate-800">
          Find User
        </h2>

        <p className="mb-5 text-sm text-slate-500">
          Enter the registered mobile number to find user details.
        </p>

        <form
          onSubmit={handelSearch}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

            <input
              type="tel"
              value={searchNumber}
              maxLength={10}
              placeholder="Enter 10 digit mobile number"
              onChange={(e) =>
                setSearchNumber(e.target.value.replace(/\D/g, ""))
              }
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
          </div>

          <button
            type="submit"
            disabled={searchLoading}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {searchLoading ? (
              <FaSpinner className="animate-spin" />
            ) : (
              <FaSearch />
            )}

            {searchLoading ? "Searching..." : "Search User"}
          </button>
        </form>
      </div>

      {/* User Details */}
      {getUser && (
        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* Profile */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">

              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-xl font-bold uppercase text-indigo-600">
                  {getUser.name?.charAt(0) || "U"}
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    {getUser.name}
                  </h2>

                  <p className="text-sm text-slate-500">
                    User ID: {getUser._id}
                  </p>
                </div>
              </div>

        
            </div>

            {/* User Information */}
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">

              <InfoItem
                icon={<FaUser />}
                label="Full Name"
                value={getUser.name}
              />

              <InfoItem
                icon={<FaPhone />}
                label="Mobile Number"
                value={getUser.phone}
              />

              <InfoItem
                icon={<FaEnvelope />}
                label="Email Address"
                value={getUser.email}
              />

              <InfoItem
                icon={<FaUser />}
                label="Account Role"
                value={getUser.role}
              />

              <InfoItem
                icon={<FaCalendarAlt />}
                label="Account Created"
                value={formatDate(getUser.createdAt)}
              />

              <InfoItem
                icon={<FaCalendarAlt />}
                label="Account Validity"
                value={formatDate(getUser.validity)}
              />

              <InfoItem
                icon={<FaCoins />}
                label="Business Category"
                value={getUser.bizcategory}
              />

              <InfoItem
                icon={<FaWallet />}
                label="Form Count"
                value={getUser.formCount}
              />

            </div>

            {/* Account Limits */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Field Count
                </p>
                <h3 className="mt-1 text-xl font-bold text-slate-800">
                  {getUser.fieldscount ?? 0}
                </h3>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Selected Package
                </p>
                <h3 className="mt-1 text-xl font-bold text-slate-800">
                  {getUser.selectPackage?.title || "No Package"}
                </h3>
              </div>
            </div>
          </div>

          {/* Wallet Recharge */}
          <div className="h-fit overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-indigo-100">
                  Current Wallet Balance
                </span>
                <FaWallet size={23} />
              </div>

              <h2 className="mt-3 text-4xl font-extrabold">
                ₹{Number(getUser.wallet || 0).toLocaleString("en-IN")}
              </h2>

              <p className="mt-2 text-xs text-indigo-100">
                Available wallet balance
              </p>
            </div>

            <div className="p-6">

              <h3 className="text-lg font-bold text-slate-800">
                Add Wallet Balance
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Enter the amount you want to add.
              </p>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Recharge Amount (₹)
                </label>

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-500">
                    ₹
                  </span>

                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-xl font-bold text-slate-800 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  />
                </div>
              </div>

              {/* Quick Amount */}
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold text-slate-500">
                  QUICK AMOUNT
                </p>

                <div className="grid grid-cols-3 gap-2">
                  {[100, 500, 1000].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setAmount(String(value))}
                      className={`rounded-lg border py-2 text-sm font-semibold transition ${
                        amount === String(value)
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 text-slate-600 hover:border-indigo-400"
                      }`}
                    >
                      ₹{value}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Current Balance</span>
                  <span className="font-semibold text-slate-800">
                    ₹{Number(getUser.wallet || 0).toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="mt-3 flex justify-between text-sm">
                  <span className="text-slate-500">Recharge Amount</span>
                  <span className="font-semibold text-green-600">
                    +₹{Number(amount || 0).toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="my-3 border-t border-dashed border-slate-300" />

                <div className="flex justify-between">
                  <span className="text-sm font-bold text-slate-700">
                    New Balance
                  </span>
                  <span className="text-lg font-extrabold text-indigo-700">
                    ₹{(
                      Number(getUser.wallet || 0) +
                      (Number(amount) || 0)
                    ).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRecharge}
                disabled={
                  rechargeLoading ||
                  !amount ||
                  Number(amount) <= 0
                }
                className="mt-5 flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3.5 font-bold text-white shadow-lg shadow-green-100 transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {rechargeLoading ? (
                  <FaSpinner className="animate-spin" />
                ) : (
                  <FaPlus />
                )}

                {rechargeLoading ? "Adding Balance..." : "Add Balance"}
              </button>

              <p className="mt-3 text-center text-xs text-slate-400">
                Verify the user and amount before recharging.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!getUser && !searchLoading && (
        <div className="mt-7 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-2xl text-indigo-500">
            <FaSearch />
          </div>

          <h3 className="mt-4 font-bold text-slate-800">
            Search for a User
          </h3>

          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Enter a registered mobile number above to view account details
            and recharge the user's wallet.
          </p>
        </div>
      )}

    </div>
  );
};

const InfoItem = ({ icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
      {icon}
    </div>

    <div className="min-w-0">
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold capitalize text-slate-700">
        {value || "N/A"}
      </p>
    </div>
  </div>
);

export default RechagePage;
