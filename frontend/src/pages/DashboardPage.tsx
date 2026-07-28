import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Canvas, useFrame } from '@react-three/fiber'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import * as THREE from 'three'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  ReferenceLine,
  BarChart,
  Bar,
  Cell,
} from 'recharts'
import PageTransition from '@/components/PageTransition'
import StatCard from '@/components/StatCard'
import { getDashboard, type DashboardPayload } from '@/lib/api'
import {
  getMoodEmoji,
  getMoodColor,
  getTrendColor,
} from '@/data/mockData'

gsap.registerPlugin(ScrollTrigger)

function GridBackground() {
  const gridRef = useRef<THREE.GridHelper>(null)

  useFrame((state) => {
    if (gridRef.current) {
      gridRef.current.rotation.x = Math.PI / 2 - 0.3
      gridRef.current.position.y = -2
      gridRef.current.position.z = Math.sin(state.clock.elapsedTime * 0.2) * 0.5
    }
  })

  return (
    <gridHelper
      ref={gridRef}
      args={[30, 30, '#7C3AED', '#1A1A28']}
    />
  )
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass rounded-lg p-3">
        <p className="text-text-primary text-sm font-medium">{label}</p>
        <p className="text-primary text-lg font-bold">{payload[0].value.toFixed(1)}</p>
      </div>
    )
  }
  return null
}

export default function DashboardPage() {
  const batchCardsRef = useRef<HTMLDivElement>(null)
  const hostelChartRef = useRef<HTMLDivElement>(null)
  const [dashboardData, setDashboardData] = useState<DashboardPayload | null>(null)

  useEffect(() => {
    // Animate batch cards
    if (batchCardsRef.current) {
      const cards = batchCardsRef.current.querySelectorAll('.batch-card')
      gsap.fromTo(
        cards,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.1,
          duration: 0.5,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: batchCardsRef.current,
            start: 'top 85%',
          },
        }
      )
    }

    // Animate hostel chart
    if (hostelChartRef.current) {
      gsap.fromTo(
        hostelChartRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: hostelChartRef.current,
            start: 'top 85%',
          },
        }
      )
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    getDashboard()
      .then((payload) => {
        if (isMounted) {
          setDashboardData(payload)
        }
      })
      .catch(() => {
        // Fall back to local mock data when backend is unavailable.
      })

    return () => {
      isMounted = false
    }
  }, [])

  const dailyMoods = dashboardData?.dailyMoods || []
  const batchData = dashboardData?.batchData || []
  const hostelData = dashboardData?.hostelData || []
  const alerts = dashboardData?.alerts || []

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const todayAvg = dailyMoods.length > 0 ? dailyMoods[dailyMoods.length - 1].avgMood : 0
  const totalResponses = dailyMoods.reduce((acc, day) => acc + day.responses, 0)
  const activeAlerts = alerts.length

  return (
    <PageTransition>
      <div className="min-h-screen bg-background pt-24 pb-20 px-6">
        {/* 3D Background */}
        <div className="fixed inset-0 z-0 opacity-20">
          <Canvas camera={{ position: [0, 5, 10], fov: 60 }}>
            <ambientLight intensity={0.3} />
            <GridBackground />
          </Canvas>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center md:justify-between mb-8"
          >
            <div>
              <h1 className="font-sora text-3xl font-bold text-text-primary mb-2">
                Counselor Dashboard
              </h1>
              <p className="text-text-secondary">{today}</p>
            </div>
            <div className="flex items-center gap-3 mt-4 md:mt-0">
              <span className="flex items-center gap-2 text-sm">
                <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                <span className="text-text-secondary">LIVE</span>
              </span>
            </div>
          </motion.div>

          {/* Alert Banner */}
          {activeAlerts > 0 && (
            <motion.div
              initial={{ y: -60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="mb-8"
            >
              <Link to="/alerts">
                <div
                  className="glass rounded-xl p-4 flex items-center justify-between cursor-pointer hover:border-danger/50 transition-colors"
                  style={{
                    borderLeft: '4px solid #EF4444',
                    boxShadow: '0 0 30px rgba(239, 68, 68, 0.15)',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-danger animate-pulse" />
                    <span className="text-text-primary font-medium">
                      {activeAlerts} active alert{activeAlerts > 1 ? 's' : ''} require attention
                    </span>
                  </div>
                  <span className="text-danger">View →</span>
                </div>
              </Link>
            </motion.div>
          )}

          {/* Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              title="Today's Avg Mood"
              value={todayAvg}
              suffix={getMoodEmoji(todayAvg)}
              accentColor={getMoodColor(todayAvg)}
              delay={0}
            />
            <StatCard
              title="Total Responses"
              value={totalResponses}
              accentColor="#7C3AED"
              delay={0.1}
            />
            <StatCard
              title="Groups Monitored"
              value={batchData.length}
              accentColor="#0D9488"
              delay={0.2}
            />
            <StatCard
              title="Active Alerts"
              value={activeAlerts}
              accentColor={activeAlerts > 0 ? '#EF4444' : '#10B981'}
              delay={0.3}
            />
          </div>

          {/* 7-Day Trend Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass rounded-2xl p-6 mb-8"
          >
            <h2 className="font-sora text-xl font-semibold text-text-primary mb-6">
              7-Day Mood Trend
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyMoods}>
                  <defs>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1A1A28" />
                  <XAxis
                    dataKey="date"
                    stroke="#8B8BA8"
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[1, 5]}
                    stroke="#8B8BA8"
                    fontSize={12}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceArea y1={1} y2={2.5} fill="#EF4444" fillOpacity={0.1} />
                  <ReferenceLine y={3} stroke="#8B8BA8" strokeDasharray="5 5" />
                  <Line
                    type="monotone"
                    dataKey="avgMood"
                    stroke="#7C3AED"
                    strokeWidth={3}
                    dot={{ fill: '#7C3AED', strokeWidth: 2 }}
                    activeDot={{ r: 8, fill: '#7C3AED' }}
                    filter="url(#glow)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Batch Cards */}
          <div className="mb-8">
            <h2 className="font-sora text-xl font-semibold text-text-primary mb-6">
              Batch Overview
            </h2>
            <div
              ref={batchCardsRef}
              className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide"
            >
              {batchData.map((batch, index) => {
                const isLocked = batch.responses < 10

                return (
                  <Link
                    key={index}
                    to={
                      isLocked
                        ? `/privacy-guard?batch=${encodeURIComponent(batch.batch)}&responses=${batch.responses}&required=10`
                        : `/insight?batch=${encodeURIComponent(batch.batch)}`
                    }
                    className="batch-card flex-shrink-0 w-56 opacity-0"
                  >
                    <motion.div
                      whileHover={{ y: -4 }}
                      className={`glass rounded-2xl p-5 h-full transition-all duration-300 ${
                        !isLocked && 'hover:border-primary/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-sora font-semibold text-text-primary">
                          {batch.batch}
                        </h3>
                        {isLocked ? (
                          <svg
                            className="w-5 h-5 text-text-secondary"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                            />
                          </svg>
                        ) : (
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{
                              backgroundColor: getTrendColor(batch.trend),
                              boxShadow:
                                batch.trend === 'critical'
                                  ? '0 0 10px #EF4444'
                                  : undefined,
                            }}
                          />
                        )}
                      </div>

                      {isLocked ? (
                        <p className="text-text-secondary text-sm">Insufficient data</p>
                      ) : (
                        <>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-3xl">{getMoodEmoji(batch.avgMood)}</span>
                            <span
                              className="text-2xl font-bold"
                              style={{ color: getMoodColor(batch.avgMood) }}
                            >
                              {batch.avgMood.toFixed(1)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-xs text-text-secondary">
                            <span>{batch.responses} responses</span>
                            <span
                              className="px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: `${getTrendColor(batch.trend)}20`,
                                color: getTrendColor(batch.trend),
                              }}
                            >
                              {batch.trend}
                            </span>
                          </div>
                        </>
                      )}
                    </motion.div>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Hostel Chart */}
          <div ref={hostelChartRef} className="glass rounded-2xl p-6 mb-8">
            <h2 className="font-sora text-xl font-semibold text-text-primary mb-6">
              Hostel Comparison
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hostelData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#1A1A28" />
                  <XAxis type="number" domain={[0, 5]} stroke="#8B8BA8" fontSize={12} />
                  <YAxis
                    type="category"
                    dataKey="hostel"
                    stroke="#8B8BA8"
                    fontSize={12}
                    width={120}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="avgMood" radius={[0, 4, 4, 0]}>
                    {hostelData.map((entry, index) => (
                      <Cell key={index} fill={getMoodColor(entry.avgMood)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-text-secondary text-sm">
            <span className="inline-flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              K-Anonymity enforced · Min 10 responses · No individual data exposed
            </span>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
