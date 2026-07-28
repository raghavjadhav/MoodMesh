import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Canvas, useFrame } from '@react-three/fiber'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import * as THREE from 'three'
import PageTransition from '@/components/PageTransition'
import { getDashboard, listCheckins } from '@/lib/api'

function PadlockMesh() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.3
    }
  })

  return (
    <group ref={groupRef}>
      {/* Lock body */}
      <mesh position={[0, -0.3, 0]}>
        <boxGeometry args={[1.2, 1, 0.5]} />
        <meshBasicMaterial color="#7C3AED" wireframe />
      </mesh>
      {/* Lock shackle */}
      <mesh position={[0, 0.5, 0]}>
        <torusGeometry args={[0.4, 0.08, 16, 32, Math.PI]} />
        <meshBasicMaterial color="#7C3AED" wireframe />
      </mesh>
      {/* Shackle sides */}
      <mesh position={[-0.4, 0.1, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.8, 16]} />
        <meshBasicMaterial color="#7C3AED" wireframe />
      </mesh>
      <mesh position={[0.4, 0.1, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.8, 16]} />
        <meshBasicMaterial color="#7C3AED" wireframe />
      </mesh>
    </group>
  )
}

export default function PrivacyGuardPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const progressRef = useRef<HTMLDivElement>(null)
  const [batchName, setBatchName] = useState(searchParams.get('batch') || 'Selected batch')
  const [currentResponses, setCurrentResponses] = useState(() => Math.max(0, Number(searchParams.get('responses') || 0)))
  const [requiredResponses, setRequiredResponses] = useState(() => Math.max(1, Number(searchParams.get('required') || 10)))
  const [loadingCount, setLoadingCount] = useState(true)

  const progressPercentage = Math.min(100, (currentResponses / requiredResponses) * 100)

  useEffect(() => {
    let isMounted = true

    const loadLiveProgress = async () => {
      setLoadingCount(true)

      const queryBatch = (searchParams.get('batch') || '').trim()
      const queryRequired = Number(searchParams.get('required') || 0)

      try {
        const dashboard = await getDashboard()

        if (!isMounted) return

        const minRequired = Math.max(1, dashboard.meta?.minKAnonymity || 10)
        setRequiredResponses(queryRequired > 0 ? queryRequired : minRequired)

        const normalizedQuery = queryBatch.toLowerCase()
        const matchedBatch = queryBatch
          ? dashboard.batchData.find((item) => item.batch.toLowerCase() === normalizedQuery)
          : null

        const topBatchByResponses = dashboard.batchData.length
          ? [...dashboard.batchData].sort((a, b) => b.responses - a.responses)[0].batch
          : null

        const selectedBatch = matchedBatch?.batch || queryBatch || topBatchByResponses || 'Selected batch'
        setBatchName(selectedBatch)

        if (selectedBatch !== 'Selected batch') {
          const countResult = await listCheckins({ page: 1, pageSize: 1, batch: selectedBatch })
          if (!isMounted) return
          setCurrentResponses(Math.max(0, countResult.total || 0))
        }
      } catch {
        if (!isMounted) return
        const fallbackBatch = (searchParams.get('batch') || 'Selected batch').trim() || 'Selected batch'
        const fallbackResponses = Math.max(0, Number(searchParams.get('responses') || 0))
        const fallbackRequired = Math.max(1, Number(searchParams.get('required') || 10))
        setBatchName(fallbackBatch)
        setCurrentResponses(fallbackResponses)
        setRequiredResponses(fallbackRequired)
      } finally {
        if (isMounted) {
          setLoadingCount(false)
        }
      }
    }

    loadLiveProgress()

    return () => {
      isMounted = false
    }
  }, [searchParams])

  useEffect(() => {
    if (progressRef.current) {
      gsap.fromTo(
        progressRef.current,
        { width: '0%' },
        {
          width: `${progressPercentage}%`,
          duration: 1.5,
          delay: 0.5,
          ease: 'power2.out',
        }
      )
    }
  }, [progressPercentage])

  return (
    <PageTransition>
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        {/* 3D Background */}
        <div className="fixed inset-0 z-0 opacity-40">
          <Canvas camera={{ position: [0, 0, 4] }}>
            <ambientLight intensity={0.5} />
            <PadlockMesh />
          </Canvas>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 glass rounded-3xl p-10 max-w-lg w-full text-center"
        >
          {/* Lock Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="w-24 h-24 mx-auto mb-6 rounded-full bg-primary/20 flex items-center justify-center glow-violet"
          >
            <motion.svg
              className="w-12 h-12 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </motion.svg>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="font-sora text-2xl font-bold text-text-primary mb-2"
          >
            Data protected by K-Anonymity
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-text-secondary mb-8"
          >
            <span className="text-primary font-semibold">{batchName}</span> has{' '}
            <span className="text-text-primary font-semibold">{currentResponses}</span> responses.
            <br />
            Minimum required: <span className="text-text-primary font-semibold">{requiredResponses}</span>.
          </motion.p>

          {loadingCount && (
            <p className="text-xs text-text-secondary mb-6">Refreshing latest submitted response count...</p>
          )}

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-text-secondary text-sm mb-8"
          >
            Displaying data would risk de-anonymizing students.
          </motion.p>

          {/* Progress Bar */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mb-8"
          >
            <div className="flex justify-between text-sm mb-2">
              <span className="text-text-secondary">Progress</span>
              <span className="text-text-primary font-mono">
                {currentResponses}/{requiredResponses}
              </span>
            </div>
            <div className="h-3 bg-surface-elevated rounded-full overflow-hidden">
              <div
                ref={progressRef}
                className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
                style={{ width: '0%' }}
              />
            </div>
          </motion.div>

          {/* Explanation chip */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-secondary/10 border border-secondary/30 rounded-xl p-4 mb-8"
          >
            <p className="text-secondary text-sm">
              This is not an error — it is the privacy system working correctly.
            </p>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col gap-3"
          >
            <button
              onClick={() => navigate(`/checkin?batch=${encodeURIComponent(batchName)}`)}
              className="w-full py-3 rounded-full btn-gradient text-white font-medium"
            >
              Encourage more check-ins →
            </button>
            <Link to="/dashboard">
              <button className="w-full py-3 rounded-full glass hover:bg-white/10 transition-colors text-text-primary font-medium">
                Back to Dashboard
              </button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </PageTransition>
  )
}
