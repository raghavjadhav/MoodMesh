import { useState, useRef, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Canvas, useFrame } from '@react-three/fiber'
import { MeshDistortMaterial } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import * as THREE from 'three'
import PageTransition from '@/components/PageTransition'
import { moodEmojis } from '@/data/mockData'
import { createCheckin, getPublicOptions } from '@/lib/api'
import { cn, generateSessionToken } from '@/lib/utils'

interface MorphingSphereProps {
  mood: number
}

function MorphingSphere({ mood }: MorphingSphereProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const targetColor = useRef(new THREE.Color(getMoodColor(mood)))
  const currentColor = useRef(new THREE.Color(getMoodColor(mood)))

  function getMoodColor(m: number): string {
    if (m >= 5) return '#0D9488'
    if (m >= 4) return '#10B981'
    if (m >= 3) return '#7C3AED'
    if (m >= 2) return '#F59E0B'
    return '#EF4444'
  }

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.1
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.15

      targetColor.current.set(getMoodColor(mood))
      currentColor.current.lerp(targetColor.current, 0.05)
    }
  })

  const distortion = mood <= 2 ? 0.5 : mood <= 3 ? 0.3 : 0.2

  return (
    <mesh ref={meshRef} position={[3, 0, -2]} scale={1.5}>
      <icosahedronGeometry args={[1, 4]} />
      <MeshDistortMaterial
        color={currentColor.current}
        distort={distortion}
        speed={2}
        roughness={0.2}
        metalness={0.8}
        emissive={currentColor.current}
        emissiveIntensity={0.2}
        transparent
        opacity={0.6}
      />
    </mesh>
  )
}

export default function CheckinPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [selectedMood, setSelectedMood] = useState<number | null>(null)
  const [note, setNote] = useState('')
  const [selectedBatch, setSelectedBatch] = useState('')
  const [selectedHostel, setSelectedHostel] = useState('')
  const [availableBatches, setAvailableBatches] = useState<string[]>([])
  const [availableHostels, setAvailableHostels] = useState<string[]>([])
  const [showPrivacyModal, setShowPrivacyModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const submitBtnRef = useRef<HTMLButtonElement>(null)

  const isFormValid = selectedMood !== null && selectedBatch && selectedHostel

  useEffect(() => {
    getPublicOptions()
      .then((payload) => {
        setAvailableBatches(payload.batches)
        setAvailableHostels(payload.hostels)

        const requestedBatch = (searchParams.get('batch') || '').trim()
        if (requestedBatch && payload.batches.includes(requestedBatch)) {
          setSelectedBatch(requestedBatch)
        }
      })
      .catch(() => {
        setAvailableBatches([])
        setAvailableHostels([])
      })
  }, [searchParams])

  useEffect(() => {
    if (isFormValid && submitBtnRef.current) {
      // Add shimmer animation when form becomes valid
      gsap.to(submitBtnRef.current, {
        backgroundPosition: '200% 0',
        duration: 2,
        repeat: -1,
        ease: 'none',
      })
    }
  }, [isFormValid])

  const handleSubmit = async () => {
    if (!isFormValid) return
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      let sessionToken = localStorage.getItem('moodmesh_session_token')
      if (!sessionToken) {
        sessionToken = generateSessionToken()
        localStorage.setItem('moodmesh_session_token', sessionToken)
      }

      await createCheckin({
        mood: selectedMood ?? 3,
        batch: selectedBatch,
        hostel: selectedHostel,
        note,
        sessionToken,
      })

      navigate('/success')
    } catch (error) {
      setSubmitError((error as Error).message || 'Failed to submit your check-in. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <PageTransition>
      <div
        className="min-h-screen pt-24 pb-16 px-6 relative"
        style={{
          background: 'linear-gradient(to bottom, #0A0A0F, #0F0A1E)',
        }}
      >
        {/* 3D Background */}
        <div className="fixed inset-0 z-0 opacity-60">
          <Canvas camera={{ position: [0, 0, 5] }}>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} />
            <MorphingSphere mood={selectedMood || 3} />
          </Canvas>
        </div>

        {/* Main Content */}
        <div className="relative z-10 max-w-lg mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-3xl p-8"
          >
            {/* Step indicator */}
            <div className="text-sm text-text-secondary mb-2">
              Step 1 of 2 — How are you feeling?
            </div>

            <h2 className="font-sora text-2xl md:text-3xl font-semibold text-text-primary mb-2">
              How are you feeling today?
            </h2>
            <p className="text-text-secondary text-sm mb-8">
              30 seconds. Completely anonymous.
            </p>

            {/* Mood Selector */}
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              {moodEmojis.map((mood) => (
                <motion.button
                  key={mood.value}
                  onClick={() => setSelectedMood(mood.value)}
                  whileTap={{ scale: 0.95 }}
                  className={cn(
                    'glass rounded-2xl p-4 flex flex-col items-center gap-2 min-w-[80px] transition-all duration-300',
                    selectedMood === mood.value
                      ? 'border-primary glow-violet scale-105'
                      : 'hover:border-white/20 hover:-translate-y-1'
                  )}
                >
                  <motion.span
                    className="text-4xl"
                    animate={
                      selectedMood === mood.value
                        ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }
                        : {}
                    }
                    transition={{ duration: 0.5 }}
                  >
                    {mood.emoji}
                  </motion.span>
                  <span className="text-xs text-text-secondary">{mood.label}</span>
                </motion.button>
              ))}
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-8" />

            {/* Optional Note */}
            <div className="mb-6">
              <label className="block text-sm text-text-secondary mb-2">
                Want to share more? (optional)
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Exams, workload... it&apos;s safe here"
                className="w-full bg-surface border border-white/10 rounded-xl p-4 text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-secondary/50 resize-none h-24 font-inter"
              />
            </div>

            {/* Selects */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm text-text-secondary mb-2">
                  Batch
                </label>
                <select
                  value={selectedBatch}
                  onChange={(e) => setSelectedBatch(e.target.value)}
                  className="w-full bg-surface border border-white/10 rounded-xl p-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none cursor-pointer"
                >
                  <option value="">Select batch</option>
                  {availableBatches.map((batch) => (
                    <option key={batch} value={batch}>
                      {batch}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-2">
                  Hostel
                </label>
                <select
                  value={selectedHostel}
                  onChange={(e) => setSelectedHostel(e.target.value)}
                  className="w-full bg-surface border border-white/10 rounded-xl p-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none cursor-pointer"
                >
                  <option value="">Select hostel</option>
                  {availableHostels.map((hostel) => (
                    <option key={hostel} value={hostel}>
                      {hostel}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Privacy note */}
            <p className="text-xs text-secondary mb-6 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Only group averages are shown. You are never identified.
            </p>

            {/* Submit Button */}
            {submitError && (
              <p className="text-sm text-danger mb-3">{submitError}</p>
            )}

            <motion.button
              ref={submitBtnRef}
              onClick={handleSubmit}
              disabled={!isFormValid || isSubmitting}
              whileTap={{ scale: isFormValid ? 0.98 : 1 }}
              className={cn(
                'w-full py-4 rounded-full font-semibold text-lg transition-all duration-300',
                isFormValid
                  ? 'btn-gradient text-white'
                  : 'bg-surface-elevated text-text-secondary cursor-not-allowed'
              )}
              style={
                isFormValid
                  ? {
                      backgroundImage:
                        'linear-gradient(90deg, #7C3AED, #9333EA, #7C3AED)',
                      backgroundSize: '200% 100%',
                    }
                  : undefined
              }
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Submitting...
                </span>
              ) : (
                'Submit Anonymously →'
              )}
            </motion.button>
          </motion.div>
        </div>

        {/* Privacy Help Button */}
        <button
          onClick={() => setShowPrivacyModal(true)}
          className="fixed bottom-6 right-6 z-20 w-12 h-12 rounded-full glass flex items-center justify-center text-text-secondary hover:text-primary transition-colors"
        >
          <span className="text-xl font-bold">?</span>
        </button>

        {/* Privacy Modal */}
        <AnimatePresence>
          {showPrivacyModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowPrivacyModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="glass rounded-2xl p-8 max-w-md"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="font-sora text-xl font-semibold text-text-primary mb-4">
                  Your Privacy is Protected
                </h3>
                <ul className="space-y-3 text-text-secondary text-sm mb-6">
                  <li className="flex items-start gap-2">
                    <span className="text-secondary">✓</span>
                    No login or account required
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary">✓</span>
                    No personal data is ever stored
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary">✓</span>
                    Only group averages are displayed (K=10)
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary">✓</span>
                    Notes are processed for keywords only
                  </li>
                </ul>
                <button
                  onClick={() => setShowPrivacyModal(false)}
                  className="w-full py-3 rounded-full glass hover:bg-white/10 transition-colors text-text-primary font-medium"
                >
                  Got it
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  )
}
