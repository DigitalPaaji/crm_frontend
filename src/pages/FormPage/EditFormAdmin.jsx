import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { base_url, review_url } from '../../components/utlis'
import {
  FiEdit2,
  FiCheck,
  FiX,
  FiUser,
  FiPhone,
  FiSend,
  FiShield,
  FiToggleRight,
  FiFileText,
  FiCreditCard,
  FiCalendar,
  FiHash,
  FiLoader,
} from 'react-icons/fi'
import { toast } from 'react-toastify'

const SEND_LEAD_OPTIONS = ['null', 'email', 'whatsapp', 'SMS']
const STATUS_OPTIONS = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED']

const STATUS_STYLES = {
  PENDING: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  APPROVED: 'bg-green-100 text-green-700 border-green-300',
  REJECTED: 'bg-red-100 text-red-700 border-red-300',
  SUSPENDED: 'bg-gray-200 text-gray-700 border-gray-400',
}

const formatDate = (d) => (d ? new Date(d).toLocaleString() : '-')

/* ---------- Reusable single-field row (view + edit) ---------- */
const EditableField = ({
  icon: Icon,
  label,
  field,
  value,
  type = 'text', // text | number | select | boolean
  options = [],
  onSave,
  readOnly = false,
}) => {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setDraft(value)
  }, [value])

  const handleCancel = () => {
    setDraft(value)
    setError('')
    setEditing(false)
  }

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      let finalValue = draft
      if (type === 'number') finalValue = Number(draft)
      if (type === 'boolean') finalValue = draft === true || draft === 'true'
      await onSave(field, finalValue)
      setEditing(false)
    } catch (err) {
      setError(err?.response?.data?.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  const renderView = () => {
    if (field === 'status') {
      return (
        <span
          className={`px-3 py-1 text-xs font-semibold rounded-full border ${
            STATUS_STYLES[value] || 'bg-gray-100 text-gray-600'
          }`}
        >
          {value}
        </span>
      )
    }
    if (type === 'boolean') {
      return (
        <span
          className={`px-3 py-1 text-xs font-semibold rounded-full ${
            value ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {value ? 'Active' : 'Inactive'}
        </span>
      )
    }
    if (field === 'sendLead') {
      return (
        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700 uppercase">
          {value === 'null' || !value ? 'None' : value}
        </span>
      )
    }
    return <span className="text-gray-800 font-medium">{value ?? '-'}</span>
  }

  const renderInput = () => {
    if (type === 'select') {
      return (
        <select
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      )
    }
    if (type === 'boolean') {
      return (
        <select
          value={String(draft)}
          onChange={(e) => setDraft(e.target.value === 'true')}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      )
    }
    return (
      <input
        type={type}
        value={draft ?? ''}
        onChange={(e) => setDraft(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
    )
  }

  return (
    <div className="flex items-start justify-between gap-4 py-4 border-b border-gray-100 last:border-none">
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 mt-0.5">
          <Icon size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">{label}</p>
          {editing ? renderInput() : <div className="break-words">{renderView()}</div>}
          {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
        </div>
      </div>

      {!readOnly && (
        <div className="flex items-center gap-2 pt-5">
          {editing ? (
            <>
              <button
                onClick={handleSave}
                disabled={saving}
                className="p-2 rounded-lg bg-green-500 text-white hover:bg-green-600 disabled:opacity-60"
                title="Save"
              >
                {saving ? <FiLoader className="animate-spin" size={16} /> : <FiCheck size={16} />}
              </button>
              <button
                onClick={handleCancel}
                disabled={saving}
                className="p-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300"
                title="Cancel"
              >
                <FiX size={16} />
              </button>
            </>
          ) : (
            <button
              onClick={() => setEditing(true)}
              className="p-2 rounded-lg text-gray-500 hover:bg-indigo-50 hover:text-indigo-600"
              title="Edit"
            >
              <FiEdit2 size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/* ---------- Main page ---------- */
const EditFormAdmin = () => {
  const { id } = useParams()
  const { token } = useSelector((state) => state.token)

  const [client, setClient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState({ type: '', text: '' })
   const navigate = useNavigate();
  const headers = { Authorization: `Bearer ${token}` }

  const fetchData = async () => {
    try {
      setLoading(true)
      const response = await axios.get(
        `${review_url}/crm/review/form-user/getsingle/${id}`,
        { headers }
      )
      setClient(response.data.client)
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to load data' })
    } finally {
      setLoading(false)
    }
  }

  
  

  const handleFieldSave = async (field, value) => {
    



    const response = await axios.put(
      `${review_url}/crm/review/form-user/update/${id}`,
      { [field]: value },
      { headers }
    )

    setClient((prev) => ({ ...prev, [field]: value }))
    setMessage({ type: 'success', text: `${field} updated successfully` })
    setTimeout(() => setMessage({ type: '', text: '' }), 3000)
    return response.data
  }

  useEffect(() => {
    fetchData()
  }, [id])

const handelDeleteAccount = async()=>{
  try {
    const response = await axios.delete(`${review_url}/crm/review/form-user/delete/${id}`,{ headers })
     const data = await response.data;
     if(data.success){
      toast.success(data.message)
      navigate(-1)
    }else{
       toast.error(data.message)
      }
  } catch (error) {
    toast.error(error?.response?.data?.message)
  }
}






  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-indigo-600">
        <FiLoader className="animate-spin mr-2" size={22} /> Loading...
      </div>
    )
  }

  if (!client) {
    return <div className="p-6 text-center text-red-500">{message.text || 'No data found'}</div>
  }

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="w-14 h-14 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xl font-bold uppercase">
          {client.name?.charAt(0)}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 capitalize">{client.name}</h1>
          <p className="text-sm text-gray-500">Client details · view & edit</p>
        </div>
      </div>

      {/* Toast message */}
      {message.text && (
        <div
          className={`mb-4 px-4 py-3 rounded-lg text-sm ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 px-5">
        <EditableField
          icon={FiUser}
          label="Name"
          field="name"
          value={client.name}
          onSave={handleFieldSave}
        />
        <EditableField
          icon={FiPhone}
          label="Phone"
          field="phone"
          value={client.phone}
          onSave={handleFieldSave}
        />
        <EditableField
          icon={FiSend}
          label="Send Lead"
          field="sendLead"
          type="select"
          options={SEND_LEAD_OPTIONS}
          value={client.sendLead}
          onSave={handleFieldSave}
        />
        <EditableField
          icon={FiShield}
          label="Status"
          field="status"
          type="select"
          options={STATUS_OPTIONS}
          value={client.status}
          onSave={handleFieldSave}
        />
        <EditableField
          icon={FiToggleRight}
          label="Active"
          field="active"
          type="boolean"
          value={client.active}
          onSave={handleFieldSave}
        />
        <EditableField
          icon={FiFileText}
          label="Form Page Limit"
          field="formpageLimit"
          type="number"
          value={client.formpageLimit}
          onSave={handleFieldSave}
        />
        <EditableField
          icon={FiCreditCard}
          label="Wallet Amount"
          field="wallet_amount"
          type="number"
          value={client.wallet_amount}
          onSave={handleFieldSave}
        />

        {/* Read-only fields */}
        <EditableField
          icon={FiFileText}
          label="Form Pages Created"
          field="formPage"
          value={client.formPage?.length ?? 0}
          readOnly
        />
        <EditableField
          icon={FiHash}
          label="Client ID"
          field="_id"
          value={client._id}
          readOnly
        />
        <EditableField
          icon={FiCalendar}
          label="Created At"
          field="createdAt"
          value={formatDate(client.createdAt)}
          readOnly
        />
        <EditableField
          icon={FiCalendar}
          label="Updated At"
          field="updatedAt"
          value={formatDate(client.updatedAt)}
          readOnly
        />
        <div className='text-center p-5'>
          
              <button onClick={handelDeleteAccount} className='bg-red-600 text-white px-3 py-1   cursor-pointer rounded-xl '> 
                Delete Account

          </button>
          </div>
        <div>
          
        </div>
      </div>
    </div>
  )
}

export default EditFormAdmin