import axios from 'axios'
import React, { useCallback, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { FaWhatsapp } from 'react-icons/fa'
import { FiAlertCircle, FiCheckCircle, FiLoader, FiLogOut } from 'react-icons/fi'
import { review_url } from '../../components/utlis'

const BASE = `${review_url}/crm/review/whatsapp`

const BADGES = {
  connected: ['Connected', 'bg-emerald-100 text-emerald-800'],
  qr: ['Waiting for scan', 'bg-amber-100 text-amber-800'],
  connecting: ['Starting', 'bg-sky-100 text-sky-800'],
  disconnected: ['Not connected', 'bg-slate-100 text-slate-700'],
}

const STEPS = [
  'Open WhatsApp on the sender phone',
  'Tap Menu or Settings, then Linked devices',
  'Tap Link a device and scan this code',
]

const QrPage = () => {
  const { token } = useSelector((state) => state.token)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const fetchStatus = useCallback(async () => {
    try {
      const res = await axios.get(`${BASE}/status`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setData(res.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot reach the server. Retrying.')
    }
  }, [token])

  useEffect(() => {
    fetchStatus()
    const timer = setInterval(fetchStatus, 3000)
    return () => clearInterval(timer)
  }, [fetchStatus])

  const runAction = async (action) => {
    setBusy(true)
    try {
      await axios.post(`${BASE}/${action}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setConfirming(false)
      await fetchStatus()
    } catch (err) {
      setError(err.response?.data?.message || `Could not ${action}. Try again.`)
    } finally {
      setBusy(false)
    }
  }

  const status = data?.status
  const [label, badgeClass] = BADGES[status] || ['Checking', BADGES.disconnected[1]]

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <header className="flex items-center gap-3 bg-[#075E54] p-5 text-white">
          <FaWhatsapp className="shrink-0 text-3xl" aria-hidden="true" />
          <h1 className="flex-1 text-lg font-semibold">WhatsApp sender</h1>
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${badgeClass}`}>
            {label}
          </span>
        </header>

        <div className="p-6 text-center">
          {error && (
            <p role="alert" className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-left text-sm text-red-700">
              <FiAlertCircle className="shrink-0" /> {error}
            </p>
          )}

          {(!status && !error) || status === 'connecting' ? (
            <div className="py-12 text-slate-500">
              <FiLoader className="mx-auto mb-3 animate-spin text-4xl" />
              <p>{status ? 'Preparing your QR code…' : 'Checking status…'}</p>
            </div>
          ) : null}

          {status === 'disconnected' && (
            <div className="py-8">
              <p className="mb-6 text-slate-600">
                Connect a number to send messages to your customers.
              </p>
              <button
                onClick={() => runAction('connect')}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-6 py-3 font-medium text-white hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:opacity-60"
              >
                {busy ? <FiLoader className="animate-spin" /> : <FaWhatsapp />}
                Connect WhatsApp
              </button>
            </div>
          )}

          {status === 'qr' && data.qr && (
            <>
              <img
                src={data.qr}
                alt="WhatsApp login QR code"
                className="mx-auto w-64 max-w-full rounded-xl border-4 border-[#25D366] p-2"
              />
              <ol className="mt-5 list-inside list-decimal space-y-1 text-left text-sm text-slate-600">
                {STEPS.map((step) => <li key={step}>{step}</li>)}
              </ol>
            </>
          )}

          {status === 'connected' && (
            <div className="py-6">
              <FiCheckCircle className="mx-auto mb-3 text-5xl text-emerald-600" />
              <p className="text-sm text-slate-500">Messages are sent from</p>
              <p className="mb-6 text-2xl font-semibold text-slate-900">+{data.number}</p>

              {confirming ? (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600">
                    Disconnect this number? Messages will stop until you scan again.
                  </p>
                  <div className="flex justify-center gap-3">
                    <button onClick={() => setConfirming(false)} disabled={busy} className="rounded-lg border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50">
                      Keep connected
                    </button>
                    <button onClick={() => runAction('disconnect')} disabled={busy} className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-60">
                      {busy ? 'Disconnecting…' : 'Disconnect'}
                    </button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setConfirming(true)} className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-red-600 hover:bg-red-50">
                  <FiLogOut /> Disconnect
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default QrPage