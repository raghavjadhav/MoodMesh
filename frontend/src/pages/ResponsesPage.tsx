import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import PageTransition from '@/components/PageTransition'
import { getPublicOptions, listCheckins, type CheckinItem } from '@/lib/api'

const moodLabel = (score: number) => {
  if (score <= 1) return 'Very Low'
  if (score <= 2) return 'Low'
  if (score <= 3) return 'Neutral'
  if (score <= 4) return 'Good'
  return 'Great'
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

export default function ResponsesPage() {
  const [items, setItems] = useState<CheckinItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(12)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [batchFilter, setBatchFilter] = useState('')
  const [hostelFilter, setHostelFilter] = useState('')
  const [batches, setBatches] = useState<string[]>([])
  const [hostels, setHostels] = useState<string[]>([])
  const [refreshTick, setRefreshTick] = useState(0)

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total, pageSize])

  useEffect(() => {
    let isMounted = true

    getPublicOptions()
      .then((options) => {
        if (!isMounted) return
        setBatches(options.batches || [])
        setHostels(options.hostels || [])
      })
      .catch(() => {
        // Keep UI usable even if options endpoint fails.
      })

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    let isMounted = true
    setLoading(true)
    setError(null)

    listCheckins({
      page,
      pageSize,
      batch: batchFilter || undefined,
      hostel: hostelFilter || undefined,
    })
      .then((response) => {
        if (!isMounted) return
        setItems(response.items)
        setTotal(response.total)
      })
      .catch((err: unknown) => {
        if (!isMounted) return
        setError(err instanceof Error ? err.message : 'Unable to load responses')
        setItems([])
        setTotal(0)
      })
      .finally(() => {
        if (!isMounted) return
        setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [page, pageSize, batchFilter, hostelFilter, refreshTick])

  useEffect(() => {
    const timer = globalThis.window.setInterval(() => {
      setRefreshTick((value) => value + 1)
    }, 10000)

    return () => {
      globalThis.window.clearInterval(timer)
    }
  }, [])

  return (
    <PageTransition>
      <div className="min-h-screen bg-background pt-24 pb-20 px-6">
        <div className="relative z-10 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="font-sora text-3xl font-bold text-text-primary mb-2">Student Responses</h1>
            <p className="text-text-secondary">View individual anonymous submissions in a protected counselor view.</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="glass rounded-2xl p-4 mb-6 grid grid-cols-1 md:grid-cols-3 gap-3"
          >
            <div>
              <label htmlFor="responses-batch-filter" className="text-xs text-text-secondary block mb-1">
                Filter by Batch
              </label>
              <select
                id="responses-batch-filter"
                value={batchFilter}
                onChange={(e) => {
                  setBatchFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-xl bg-surface-elevated border border-white/10 px-3 py-2 text-sm text-text-primary"
              >
                <option value="">All batches</option>
                {batches.map((batch) => (
                  <option key={batch} value={batch}>
                    {batch}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="responses-hostel-filter" className="text-xs text-text-secondary block mb-1">
                Filter by Hostel
              </label>
              <select
                id="responses-hostel-filter"
                value={hostelFilter}
                onChange={(e) => {
                  setHostelFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-xl bg-surface-elevated border border-white/10 px-3 py-2 text-sm text-text-primary"
              >
                <option value="">All hostels</option>
                {hostels.map((hostel) => (
                  <option key={hostel} value={hostel}>
                    {hostel}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <div className="w-full rounded-xl bg-surface-elevated border border-white/10 px-3 py-2 text-sm text-text-secondary flex items-center justify-between gap-3">
                <span>
                  Showing <span className="text-text-primary font-semibold">{items.length}</span> of{' '}
                  <span className="text-text-primary font-semibold">{total}</span> responses
                </span>
                <button
                  type="button"
                  onClick={() => setRefreshTick((value) => value + 1)}
                  className="px-3 py-1 rounded-full border border-white/15 text-xs text-text-primary hover:bg-white/10 transition-colors"
                >
                  Refresh
                </button>
              </div>
            </div>
          </motion.div>

          {loading && (
            <div className="glass rounded-2xl p-6 text-text-secondary">Loading student responses...</div>
          )}

          {!loading && error && (
            <div className="glass rounded-2xl p-6 border border-danger/40 text-danger">{error}</div>
          )}

          {!loading && !error && items.length === 0 && (
            <div className="glass rounded-2xl p-6 text-text-secondary">No responses found for current filters.</div>
          )}

          {!loading && !error && items.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {items.map((item) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-text-secondary">Response ID</span>
                    <span className="font-mono text-xs text-secondary">{item.id.slice(0, 8)}...</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="rounded-xl bg-surface-elevated p-3">
                      <p className="text-xs text-text-secondary mb-1">Mood</p>
                      <p className="text-text-primary font-semibold">
                        {item.mood_score}/5 ({moodLabel(item.mood_score)})
                      </p>
                    </div>
                    <div className="rounded-xl bg-surface-elevated p-3">
                      <p className="text-xs text-text-secondary mb-1">Submitted</p>
                      <p className="text-text-primary text-sm font-semibold">{formatDate(item.created_at)}</p>
                    </div>
                    <div className="rounded-xl bg-surface-elevated p-3">
                      <p className="text-xs text-text-secondary mb-1">Batch</p>
                      <p className="text-text-primary font-semibold">{item.batch}</p>
                    </div>
                    <div className="rounded-xl bg-surface-elevated p-3">
                      <p className="text-xs text-text-secondary mb-1">Hostel</p>
                      <p className="text-text-primary font-semibold">{item.hostel}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-text-secondary mb-2">Extracted keywords</p>
                    <div className="flex flex-wrap gap-2">
                      {(item.note_keywords || []).length === 0 && (
                        <span className="text-xs text-text-secondary">No keyword terms captured</span>
                      )}
                      {(item.note_keywords || []).map((keyword) => (
                        <span
                          key={`${item.id}-${keyword}`}
                          className="px-2 py-1 rounded-full text-xs bg-secondary/10 border border-secondary/20 text-secondary"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}

          {!loading && !error && totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={page <= 1}
                className="px-4 py-2 rounded-full glass text-text-primary disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-text-secondary">
                Page <span className="text-text-primary font-semibold">{page}</span> of{' '}
                <span className="text-text-primary font-semibold">{totalPages}</span>
              </span>
              <button
                type="button"
                onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                disabled={page >= totalPages}
                className="px-4 py-2 rounded-full glass text-text-primary disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  )
}
