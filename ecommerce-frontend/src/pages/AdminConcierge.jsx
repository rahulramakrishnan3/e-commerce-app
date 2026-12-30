import { useCallback, useEffect, useState } from 'react'
import axiosInstance from '../api/axiosInstance.js'
import { getErrorMessage } from '../utils/getErrorMessage.js'

const statusOptions = ['new', 'contacted', 'completed', 'closed']

const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))

function AdminConcierge() {
  const [requests, setRequests] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [savingId, setSavingId] = useState('')

  const loadRequests = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get('/concierge')
      setRequests(data.requests)
      setError('')
      setStatus('succeeded')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Concierge requests could not be loaded.'))
      setStatus('failed')
    }
  }, [])

  useEffect(() => {
    const timeout = window.setTimeout(loadRequests, 0)
    return () => window.clearTimeout(timeout)
  }, [loadRequests])

  const updateStatus = async (requestId, nextStatus) => {
    setSavingId(requestId)
    setError('')
    try {
      const { data } = await axiosInstance.patch(`/concierge/${requestId}/status`, { status: nextStatus })
      setRequests((current) => current.map((request) => request._id === requestId ? data.request : request))
      window.dispatchEvent(new Event('concierge-requests-updated'))
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Request status could not be updated.'))
    } finally {
      setSavingId('')
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <p className="text-xs uppercase tracking-[0.2em] text-[#526553]">Admin tools</p>
      <h1 className="mt-3 font-serif text-4xl text-[#292b25] sm:text-5xl">Concierge requests</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#66645b]">Review customer fit requests and update each request as your team follows up.</p>

      {error && <p className="mt-6 bg-[#f7ebe7] p-4 text-sm text-[#8b3c2d]" role="alert">{error}</p>}
      {status === 'loading' && <p aria-live="polite" className="mt-8 text-sm text-taupe">Loading concierge requests...</p>}
      {status === 'failed' && <button className="mt-5 text-sm text-[#526553] underline" onClick={loadRequests} type="button">Try again</button>}
      {status === 'succeeded' && requests.length === 0 && <p className="mt-8 border border-parchment p-6 text-sm text-taupe">No concierge requests have been submitted.</p>}

      {requests.length > 0 && (
        <div className="mt-8 space-y-5">
          {requests.map((request) => (
            <article className="border border-parchment bg-white p-5 sm:p-7" key={request._id}>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#526553]">{request.product?.name || request.productName}</p>
                  <h2 className="mt-1 font-serif text-2xl text-[#292b25]">{request.name}</h2>
                  <p className="mt-2 text-sm text-taupe">{request.email} · {request.phone}</p>
                  <p className="mt-2 text-xs text-taupe">Submitted {formatDate(request.createdAt)}</p>
                </div>
                <label className="text-xs font-medium text-[#625f57]">Request status
                  <select
                    className="mt-2 block min-h-11 border border-parchment bg-ivory px-3 text-sm capitalize"
                    disabled={savingId === request._id}
                    onChange={(event) => updateStatus(request._id, event.target.value)}
                    value={request.status}
                  >
                    {statusOptions.map((option) => <option className="capitalize" key={option} value={option}>{option}</option>)}
                  </select>
                </label>
              </div>
              {request.preferredColor && <p className="mt-5 text-sm text-[#34362f]">Preferred color: {request.preferredColor}</p>}
              <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-parchment pt-5 text-sm sm:grid-cols-3">
                {Object.entries(request.measurements || {}).filter(([field, value]) => field !== '_id' && value).map(([field, value]) => (
                  <div key={field}><dt className="text-xs capitalize text-taupe">{field}</dt><dd className="mt-1 text-[#34362f]">{value}</dd></div>
                ))}
              </dl>
              {request.fitDetails && <p className="mt-5 whitespace-pre-wrap border-t border-parchment pt-5 text-sm leading-6 text-[#625f57]">{request.fitDetails}</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default AdminConcierge
