import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import PageTransition from '@/components/PageTransition'
import AlertCard from '@/components/AlertCard'
import { getAlerts, type Alert } from '@/lib/api'

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([])

  useEffect(() => {
    getAlerts()
      .then((payload) => {
        setAlerts(payload.alerts)
      })
      .catch(() => {
        setAlerts([])
      })
  }, [])

  const hasAlerts = alerts.length > 0

  return (
    <PageTransition>
      <div className="min-h-screen bg-background pt-24 pb-20 px-6 relative overflow-hidden">
        {/* Ambient gradient blobs for urgency */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute w-[600px] h-[600px] rounded-full opacity-20 animate-blob"
            style={{
              background: 'radial-gradient(circle, rgba(239, 68, 68, 0.3) 0%, transparent 70%)',
              top: '0%',
              right: '10%',
            }}
          />
          <div
            className="absolute w-[500px] h-[500px] rounded-full opacity-15 animate-blob animation-delay-2000"
            style={{
              background: 'radial-gradient(circle, rgba(245, 158, 11, 0.3) 0%, transparent 70%)',
              bottom: '10%',
              left: '10%',
            }}
          />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center gap-4 mb-2">
              <h1 className="font-sora text-3xl font-bold text-text-primary">Active Alerts</h1>
              {hasAlerts && (
                <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-danger/20">
                  <span className="w-2 h-2 rounded-full bg-danger animate-pulse" />
                  <span className="text-danger text-sm font-medium">{alerts.length}</span>
                </span>
              )}
            </div>
            <p className="text-text-secondary">
              Alerts are triggered when group mood drops significantly below baseline.
            </p>
          </motion.div>

          {/* Alert Cards */}
          {hasAlerts ? (
            <div className="space-y-6">
              {alerts.map((alert, index) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <AlertCard alert={alert} />
                </motion.div>
              ))}
            </div>
          ) : (
            /* Empty State */
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass rounded-2xl p-12 text-center"
            >
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-success/20 flex items-center justify-center">
                <svg
                  className="w-10 h-10 text-success"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h2 className="font-sora text-2xl font-semibold text-text-primary mb-2">
                All groups within normal range
              </h2>
              <p className="text-text-secondary">
                No alerts have been triggered. Student wellness metrics are stable.
              </p>
            </motion.div>
          )}

          {/* Legend */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 glass rounded-xl p-6"
          >
            <h3 className="font-sora font-semibold text-text-primary mb-4">
              Alert Severity Levels
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <span className="w-3 h-3 rounded-full bg-danger flex-shrink-0 mt-1" />
                <div>
                  <p className="text-text-primary font-medium">Critical</p>
                  <p className="text-text-secondary text-sm">
                    Mood dropped more than 2 standard deviations below baseline
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-3 h-3 rounded-full bg-warning flex-shrink-0 mt-1" />
                <div>
                  <p className="text-text-primary font-medium">Warning</p>
                  <p className="text-text-secondary text-sm">
                    Mood dropped 1.5-2 standard deviations below baseline
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  )
}
