import { useEffect, useRef, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Canvas, useFrame } from '@react-three/fiber'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import * as THREE from 'three'
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  BarChart,
  Bar,
  Cell,
} from 'recharts'
import PageTransition from '@/components/PageTransition'
import { getInsight, type Alert } from '@/lib/api'

gsap.registerPlugin(ScrollTrigger)

function OrbitingRing() {
  const ringRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.x = state.clock.elapsedTime * 0.2
      ringRef.current.rotation.y = state.clock.elapsedTime * 0.15
    }
  })

  return (
    <mesh ref={ringRef} position={[0, 0, -3]}>
      <torusGeometry args={[3, 0.02, 16, 100]} />
      <meshBasicMaterial color="#F59E0B" transparent opacity={0.3} />
    </mesh>
  )
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; dataKey: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass rounded-lg p-3">
        <p className="text-text-primary text-sm font-medium">{label}</p>
        {payload.map((entry, index) => (
          <p
            key={index}
            className="text-sm"
            style={{ color: entry.dataKey === 'mood' ? '#7C3AED' : '#8B8BA8' }}
          >
            {entry.dataKey}: {entry.value.toFixed(2)}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function InsightPage() {
  const [searchParams] = useSearchParams()
  const batchName = searchParams.get('batch') || 'SY BTech'
  const keywordChartRef = useRef<HTMLDivElement>(null)
  const [trendData, setTrendData] = useState<Array<{ date: string; mood: number }>>([])
  const [keywordFrequency, setKeywordFrequency] = useState<Array<{ word: string; count: number }>>([])
  const [alert, setAlert] = useState<Alert | null>(null)

  useEffect(() => {
    getInsight(batchName)
      .then((payload) => {
        setTrendData(payload.trend)
        setKeywordFrequency(payload.keywordFrequency)
        setAlert(payload.alert)
      })
      .catch(() => {
        setTrendData([])
        setKeywordFrequency([])
        setAlert(null)
      })
  }, [batchName])

  useEffect(() => {
    if (keywordChartRef.current) {
      gsap.fromTo(
        keywordChartRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: keywordChartRef.current,
            start: 'top 85%',
          },
        }
      )
    }
  }, [])

  const actionCards = [
    {
      title: `Schedule group check-in for ${batchName}`,
      description: 'Arrange a wellness session with the batch counselor',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      title: 'Consider deadline redistribution',
      description: 'Review upcoming assignment and exam schedules',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      title: 'Send anonymous wellness resource',
      description: 'Share mental health resources with the batch',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
    },
  ]

  return (
    <PageTransition>
      <div className="min-h-screen bg-background pt-24 pb-20 px-6">
        {/* 3D Background */}
        <div className="fixed inset-0 z-0 opacity-30">
          <Canvas camera={{ position: [0, 0, 6] }}>
            <ambientLight intensity={0.5} />
            <OrbitingRing />
          </Canvas>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-text-secondary hover:text-text-primary mb-4 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </Link>
            <div className="flex items-center gap-4">
              <h1 className="font-sora text-3xl font-bold text-text-primary">
                {batchName} Insight
              </h1>
              {alert && (
                <span
                  className="px-3 py-1 rounded-full text-sm font-medium"
                  style={{
                    backgroundColor: alert.severity === 'critical' ? '#EF444420' : '#F59E0B20',
                    color: alert.severity === 'critical' ? '#EF4444' : '#F59E0B',
                  }}
                >
                  {alert.severity.toUpperCase()}
                </span>
              )}
            </div>
          </motion.div>

          {/* Trend Comparison Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass rounded-2xl p-6 mb-8"
          >
            <h2 className="font-sora text-xl font-semibold text-text-primary mb-6">
              30-Day Trend Analysis
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={trendData}>
                  <defs>
                    <linearGradient id="baselineGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B8BA8" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8B8BA8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1A1A28" />
                  <XAxis dataKey="date" stroke="#8B8BA8" fontSize={12} />
                  <YAxis domain={[1, 5]} stroke="#8B8BA8" fontSize={12} />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceArea
                    x1="D-6"
                    x2="Today"
                    fill="#EF4444"
                    fillOpacity={0.1}
                  />
                  <Area
                    type="monotone"
                    dataKey="mood"
                    fill="url(#baselineGradient)"
                    stroke="#8B8BA8"
                    strokeWidth={1}
                    strokeDasharray="5 5"
                  />
                  <Line
                    type="monotone"
                    dataKey="mood"
                    stroke="#7C3AED"
                    strokeWidth={3}
                    dot={{ fill: '#7C3AED', strokeWidth: 2 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Math Panel */}
          {alert && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="terminal p-6 mb-8"
            >
              <h2 className="font-sora text-lg font-semibold text-text-primary mb-4">
                Statistical Analysis
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
                <div>
                  <p className="text-text-secondary text-xs mb-1">Rolling Avg (3-day)</p>
                  <p className="font-mono text-text-primary text-lg">{alert.rollingAvg3Day}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-xs mb-1">Baseline (30-day)</p>
                  <p className="font-mono text-text-primary text-lg">{alert.baseline30Day}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-xs mb-1">Std Deviation</p>
                  <p className="font-mono text-text-primary text-lg">{alert.stdDev}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-xs mb-1">Z-Score</p>
                  <p className="font-mono text-danger text-lg">{alert.dropInStdDevs.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-xs mb-1">Threshold</p>
                  <p className="font-mono text-text-primary text-lg">{alert.threshold} SD</p>
                </div>
                <div>
                  <p className="text-text-secondary text-xs mb-1">Status</p>
                  <span
                    className="inline-block px-2 py-1 rounded text-xs font-medium"
                    style={{
                      backgroundColor: alert.severity === 'critical' ? '#EF444420' : '#F59E0B20',
                      color: alert.severity === 'critical' ? '#EF4444' : '#F59E0B',
                    }}
                  >
                    ALERT TRIGGERED
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Keyword Frequency */}
          <motion.div
            ref={keywordChartRef}
            initial={{ opacity: 0 }}
            className="glass rounded-2xl p-6 mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-sora text-xl font-semibold text-text-primary">
                Keyword Frequency
              </h2>
              <span className="text-xs text-text-secondary">
                Keyword frequency only — raw notes are never stored
              </span>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={keywordFrequency} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#1A1A28" />
                  <XAxis type="number" stroke="#8B8BA8" fontSize={12} />
                  <YAxis type="category" dataKey="word" stroke="#8B8BA8" fontSize={12} width={80} />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(18, 18, 26, 0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {keywordFrequency.map((_, index) => (
                      <Cell
                        key={index}
                        fill={`rgba(13, 148, 136, ${0.4 + (index / Math.max(keywordFrequency.length, 1)) * 0.6})`}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Counselor Action Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="font-sora text-xl font-semibold text-text-primary mb-6">
              Recommended Actions
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              {actionCards.map((card, index) => (
                <motion.div
                  key={index}
                  whileHover={{ y: -4 }}
                  className="glass rounded-2xl p-6 cursor-pointer hover:border-secondary/30 transition-all duration-300 group"
                >
                  <div className="text-secondary mb-4 group-hover:text-teal-400 transition-colors">
                    {card.icon}
                  </div>
                  <h3 className="font-sora font-semibold text-text-primary mb-2">
                    {card.title}
                  </h3>
                  <p className="text-text-secondary text-sm">{card.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  )
}
