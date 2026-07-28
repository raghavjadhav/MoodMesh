import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'

interface Alert {
  id: string
  batch: string
  severity: 'critical' | 'warning'
  message: string
  triggeredAt: string
  rollingAvg3Day: number
  baseline30Day: number
  stdDev: number
  dropInStdDevs: number
  threshold: number
  responses: number
}

interface AlertCardProps {
  alert: Alert
}

export default function AlertCard({ alert }: AlertCardProps) {
  const [showCalculation, setShowCalculation] = useState(false)

  const isCritical = alert.severity === 'critical'
  const borderColor = isCritical ? '#EF4444' : '#F59E0B'
  const glowColor = isCritical ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)'

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="glass rounded-2xl overflow-hidden relative"
      style={{
        borderLeft: `4px solid ${borderColor}`,
        boxShadow: `0 0 40px ${glowColor}`,
      }}
    >
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {/* Pulsing severity dot */}
            <span
              className="w-3 h-3 rounded-full animate-pulse"
              style={{ backgroundColor: borderColor }}
            />
            <span
              className="text-xs font-mono uppercase tracking-wider px-2 py-1 rounded"
              style={{
                backgroundColor: `${borderColor}20`,
                color: borderColor,
              }}
            >
              {alert.severity}
            </span>
            <span className="font-sora font-semibold text-text-primary">
              {alert.batch}
            </span>
          </div>
          <span className="text-xs text-text-secondary">{alert.triggeredAt}</span>
        </div>

        {/* Message */}
        <p className="text-lg font-inter text-text-primary mb-6">{alert.message}</p>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-surface rounded-lg p-3">
            <p className="text-xs text-text-secondary mb-1">3-Day Avg</p>
            <p className="font-mono text-text-primary">{alert.rollingAvg3Day}</p>
          </div>
          <div className="bg-surface rounded-lg p-3">
            <p className="text-xs text-text-secondary mb-1">30-Day Baseline</p>
            <p className="font-mono text-text-primary">{alert.baseline30Day}</p>
          </div>
          <div className="bg-surface rounded-lg p-3">
            <p className="text-xs text-text-secondary mb-1">Drop in Std Devs</p>
            <p
              className="font-mono"
              style={{ color: alert.dropInStdDevs > 1.5 ? '#EF4444' : '#F1F0FF' }}
            >
              {alert.dropInStdDevs.toFixed(2)}
            </p>
          </div>
          <div className="bg-surface rounded-lg p-3">
            <p className="text-xs text-text-secondary mb-1">Responses</p>
            <p className="font-mono text-text-primary">{alert.responses}</p>
          </div>
        </div>

        {/* Show Calculation Toggle */}
        <button
          onClick={() => setShowCalculation(!showCalculation)}
          className="text-sm text-secondary hover:text-primary transition-colors mb-4"
        >
          {showCalculation ? 'Hide Calculation' : 'Show Calculation'}
        </button>

        {/* Calculation Panel */}
        <AnimatePresence>
          {showCalculation && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="terminal p-4 font-mono text-sm mb-4 overflow-hidden"
            >
              <pre className="text-text-secondary whitespace-pre-wrap">
{`┌─────────────────────────────────────┐
│ 3-day avg = (2.4+2.5+2.6)/3 = ${alert.rollingAvg3Day.toFixed(2)}  │
│ Baseline  = ${alert.baseline30Day.toFixed(2)}                     │
│ Std Dev   = ${alert.stdDev.toFixed(2)}                     │
│ Z-score   = (${alert.baseline30Day}-${alert.rollingAvg3Day})/${alert.stdDev} = ${alert.dropInStdDevs.toFixed(2)} │
│ Threshold = ${alert.threshold} SD                   │
│ Status    = ⚠ ALERT TRIGGERED        │
└─────────────────────────────────────┘`}
              </pre>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Button */}
        <Link
          to={`/insight?batch=${encodeURIComponent(alert.batch)}`}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors text-sm font-medium"
        >
          View Full Insight
          <span>→</span>
        </Link>
      </div>
    </motion.div>
  )
}
