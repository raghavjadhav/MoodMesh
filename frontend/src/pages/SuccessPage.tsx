import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Canvas, useFrame } from '@react-three/fiber'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import * as THREE from 'three'
import PageTransition from '@/components/PageTransition'

function RotatingRings() {
  const group = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.x = state.clock.elapsedTime * 0.1
      group.current.rotation.y = state.clock.elapsedTime * 0.15
    }
  })

  return (
    <group ref={group}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2, 0.02, 16, 100]} />
        <meshBasicMaterial color="#7C3AED" transparent opacity={0.3} />
      </mesh>
      <mesh rotation={[Math.PI / 3, Math.PI / 4, 0]}>
        <torusGeometry args={[2.5, 0.02, 16, 100]} />
        <meshBasicMaterial color="#0D9488" transparent opacity={0.2} />
      </mesh>
      <mesh rotation={[Math.PI / 4, Math.PI / 3, 0]}>
        <torusGeometry args={[3, 0.02, 16, 100]} />
        <meshBasicMaterial color="#10B981" transparent opacity={0.15} />
      </mesh>
    </group>
  )
}

function ConfettiParticles() {
  const particlesRef = useRef<THREE.Points>(null)
  const particleCount = 100

  const positions = useRef(new Float32Array(particleCount * 3))
  const velocities = useRef(
    Array.from({ length: particleCount }, () => ({
      x: (Math.random() - 0.5) * 0.1,
      y: Math.random() * 0.05 + 0.02,
      z: (Math.random() - 0.5) * 0.1,
    }))
  )

  useEffect(() => {
    // Initialize positions at center
    for (let i = 0; i < particleCount; i++) {
      positions.current[i * 3] = 0
      positions.current[i * 3 + 1] = 0
      positions.current[i * 3 + 2] = 0
    }
  }, [])

  useFrame(() => {
    if (!particlesRef.current) return

    for (let i = 0; i < particleCount; i++) {
      positions.current[i * 3] += velocities.current[i].x
      positions.current[i * 3 + 1] += velocities.current[i].y
      positions.current[i * 3 + 2] += velocities.current[i].z

      // Slow down over time
      velocities.current[i].y -= 0.001

      // Reset if fallen too far
      if (positions.current[i * 3 + 1] < -3) {
        positions.current[i * 3] = 0
        positions.current[i * 3 + 1] = 0
        positions.current[i * 3 + 2] = 0
        velocities.current[i] = {
          x: (Math.random() - 0.5) * 0.1,
          y: Math.random() * 0.05 + 0.02,
          z: (Math.random() - 0.5) * 0.1,
        }
      }
    }

    particlesRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions.current}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#10B981" transparent opacity={0.8} />
    </points>
  )
}

export default function SuccessPage() {
  const checkmarkRef = useRef<SVGPathElement>(null)
  const countRef1 = useRef<HTMLSpanElement>(null)
  const countRef2 = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    // Animate checkmark stroke
    if (checkmarkRef.current) {
      const length = checkmarkRef.current.getTotalLength()
      gsap.set(checkmarkRef.current, {
        strokeDasharray: length,
        strokeDashoffset: length,
      })
      gsap.to(checkmarkRef.current, {
        strokeDashoffset: 0,
        duration: 1,
        ease: 'power2.out',
        delay: 0.3,
      })
    }

    // Count up animations
    const counter1 = { value: 0 }
    gsap.to(counter1, {
      value: 47,
      duration: 1.5,
      delay: 0.5,
      ease: 'power2.out',
      onUpdate: () => {
        if (countRef1.current) {
          countRef1.current.textContent = Math.round(counter1.value).toString()
        }
      },
    })

    const counter2 = { value: 0 }
    gsap.to(counter2, {
      value: 100,
      duration: 1.5,
      delay: 0.7,
      ease: 'power2.out',
      onUpdate: () => {
        if (countRef2.current) {
          countRef2.current.textContent = Math.round(counter2.value).toString() + '%'
        }
      },
    })
  }, [])

  return (
    <PageTransition>
      <div className="min-h-screen bg-background flex items-center justify-center px-6 relative overflow-hidden">
        {/* 3D Background */}
        <div className="fixed inset-0 z-0">
          <Canvas camera={{ position: [0, 0, 6] }}>
            <ambientLight intensity={0.5} />
            <RotatingRings />
            <ConfettiParticles />
          </Canvas>
        </div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 glass rounded-3xl p-10 max-w-md w-full text-center"
        >
          {/* Animated Checkmark */}
          <div className="w-20 h-20 mx-auto mb-6 relative">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#10B981"
                strokeWidth="2"
                opacity="0.2"
              />
              <path
                ref={checkmarkRef}
                d="M30 50 L45 65 L70 35"
                fill="none"
                stroke="#10B981"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="font-sora text-2xl font-semibold text-text-primary mb-2"
          >
            Response recorded
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-text-secondary mb-8"
          >
            Your mood joined the group pool anonymously.
          </motion.p>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-2 gap-4 mb-8"
          >
            <div className="bg-surface rounded-xl p-4">
              <span ref={countRef1} className="text-2xl font-bold text-text-primary">
                0
              </span>
              <p className="text-xs text-text-secondary mt-1">students checked in today</p>
            </div>
            <div className="bg-surface rounded-xl p-4">
              <span ref={countRef2} className="text-2xl font-bold text-text-primary">
                0%
              </span>
              <p className="text-xs text-text-secondary mt-1">group average updated</p>
            </div>
          </motion.div>

          {/* Privacy Receipt */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="border border-secondary/30 rounded-xl p-4 mb-8 text-left"
          >
            <h4 className="text-sm font-medium text-secondary mb-3">Privacy Receipt</h4>
            <div className="space-y-2 text-xs">
              <div>
                <span className="text-text-secondary">What was stored: </span>
                <span className="text-text-primary">
                  Mood score (1-5), batch, hostel, time window
                </span>
              </div>
              <div>
                <span className="text-text-secondary">What was NOT stored: </span>
                <span className="text-text-primary">
                  Name, device ID, IP, raw note text
                </span>
              </div>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <Link to="/checkin" className="flex-1">
              <button className="w-full py-3 rounded-full glass hover:bg-white/10 transition-colors text-text-primary font-medium">
                Submit Another
              </button>
            </Link>
            <Link to="/" className="flex-1">
              <button className="w-full py-3 rounded-full btn-gradient text-white font-medium">
                Back to Home
              </button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </PageTransition>
  )
}
