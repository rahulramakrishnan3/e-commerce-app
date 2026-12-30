import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axiosInstance from '../api/axiosInstance.js'
import { getErrorMessage } from '../utils/getErrorMessage.js'

const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))

const statusCopy = {
  new: 'Received',
  contacted: 'Our team has contacted you',
  completed: 'Consultation completed',
  closed: 'Request closed',
}

function ConciergeRequests() {
  const [requests, setRequests] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const loadRequests = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get('/concierge/mine')
      setRequests(data.requests)
      setError('')
      setStatus('succeeded')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Your concierge requests could not be loaded.'))
      setStatus('failed')
    }
  }, [])

  useEffect(() => {
    const timeout = window.setTimeout(loadRequests, 0)
    return () => window.clearTimeout(timeout)
  }, [loadRequests])

  return (
    <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
      <p className="text-xs uppercase tracking-[0.2em] text-[#526553]">Your account</p>
      <h1 className="mt-3 font-serif text-4xl text-[#292b25] sm:text-5xl">Custom fit requests</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#66645b]">Follow your tailoring and concierge requests here. New requests appear in your profile until our team contacts you.</p>

      {status === 'loading' && <p aria-live="polite" className="mt-8 text-sm text-taupe">Loading your requests...</p>}
      {status === 'failed' && (
        <div className="mt-8 bg-[#f7ebe7] p-5 text-sm text-[#8b3c2d]" role="alert">
          <p>{error}</p>
          <button className="mt-3 underline" onClick={loadRequests} type="button">Try again</button>
        </div>
      )}
      {status === 'succeeded' && requests.length === 0 && (
        <div className="mt-8 border border-parchment p-7 text-center">
          <p className="font-serif text-2xl text-[#292b25]">No custom fit requests yet.</p>
          <Link className="mt-4 inline-block text-sm text-[#526553] underline" to="/shop">Explore the collection</Link>
        </div>
      )}
      {requests.length > 0 && (
        <div className="mt-8 space-y-5">
          {requests.map((request) => (
            <article className="border border-parchment bg-white p-5 sm:p-7" key={request._id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#526553]">{request.product?.name || request.productName}</p>
                  <p className="mt-2 text-xs text-taupe">Request {request._id.slice(-8).toUpperCase()} · {formatDate(request.createdAt)}</p>
                </div>
                <span className={`px-3 py-2 text-xs font-semibold capitalize ${request.status === 'new' ? 'bg-[#f5eee0] text-[#785f2d]' : 'bg-[#edf1ea] text-[#405444]'}`}>
                  {statusCopy[request.status] || request.status}
                </span>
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

export default ConciergeRequests
