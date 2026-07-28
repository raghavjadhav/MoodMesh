import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'

interface StatCardProps {
  title: string
  value: number
  suffix?: string
  icon?: React.ReactNode
  accentColor?: string
  trend?: 'up' | 'down' | 'stable'
  delay?: number
}

export default function StatCard({
  title,
  value,
  suffix = '',
  icon,
  accentColor = '#7C3AED',
  trend,
  delay = 0,
}: StatCardProps) {
  const countRef = useRef<HTMLSpanElement>(null)
  const [hasAnimated, setHasAnimated] = useState(false)

  useEffect(() => {
    if (countRef.current && !hasAnimated) {
      const counter = { value: 0 }
      gsap.to(counter, {
        value: value,
        duration: 1.5,
        delay: delay,
        ease: 'power2.out',
        onUpdate: () => {
          if (countRef.current) {
            countRef.current.textContent = Number.isInteger(value)
              ? Math.round(counter.value).toString()
              : counter.value.toFixed(1)
          }
        },
        onComplete: () => setHasAnimated(true),
      })
    }
  }, [value, delay, hasAnimated])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="glass rounded-2xl p-6 relative overflow-hidden group hover:border-white/20 transition-all duration-300"
    >
      {/* Accent dot */}
      <div
        className="absolute top-4 left-4 w-2 h-2 rounded-full"
        style={{ backgroundColor: accentColor }}
      />

      <div className="flex items-start justify-between">
        <div>
          <p className="text-text-secondary text-sm font-inter mb-2">{title}</p>
          <div className="flex items-baseline gap-1">
            <span
              ref={countRef}
              className="text-4xl font-sora font-bold text-text-primary"
            >
              0
            </span>
            {suffix && (
              <span className="text-text-secondary text-lg">{suffix}</span>
            )}
          </div>
        </div>

        {icon && (
          <div className="text-text-secondary opacity-50 group-hover:opacity-100 transition-opacity">
            {icon}
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-3 flex items-center gap-1">
          <span
            className={`text-sm ${
              trend === 'up'
                ? 'text-success'
                : trend === 'down'
                ? 'text-danger'
                : 'text-text-secondary'
            }`}
          >
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
          </span>
          <span className="text-xs text-text-secondary">
            {trend === 'up' ? 'Improving' : trend === 'down' ? 'Declining' : 'Stable'}
          </span>
        </div>
      )}

      {/* Hover glow effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${accentColor}20 0%, transparent 70%)`,
        }}
      />
    </motion.div>
  )
}
