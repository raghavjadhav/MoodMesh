import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { motion, AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import * as THREE from 'three'
import PageTransition from '@/components/PageTransition'

gsap.registerPlugin(ScrollTrigger)

function NetworkGraph() {
  const groupRef = useRef<THREE.Group>(null)
  const nodesRef = useRef<THREE.Mesh[]>([])
  const linesRef = useRef<THREE.Line[]>([])

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.1
    }
    // Pulse nodes
    nodesRef.current.forEach((node, i) => {
      if (node) {
        const scale = 1 + Math.sin(state.clock.elapsedTime * 2 + i) * 0.1
        node.scale.setScalar(scale)
      }
    })
  })

  const nodes = [
    { pos: [0, 0, 0], color: '#7C3AED', label: 'Group Pool' },
    { pos: [-2, 1, 0], color: '#0D9488', label: 'Student' },
    { pos: [2, 1, 0], color: '#0D9488', label: 'Student' },
    { pos: [-1, -1.5, 0], color: '#0D9488', label: 'Student' },
    { pos: [1, -1.5, 0], color: '#0D9488', label: 'Student' },
    { pos: [3, 0, 0], color: '#10B981', label: 'Dashboard' },
  ]

  const connections = [
    [1, 0],
    [2, 0],
    [3, 0],
    [4, 0],
    [0, 5],
  ]

  return (
    <group ref={groupRef}>
      {nodes.map((node, i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) nodesRef.current[i] = el
          }}
          position={node.pos as [number, number, number]}
        >
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshBasicMaterial color={node.color} />
        </mesh>
      ))}
      {connections.map((conn, i) => {
        const start = new THREE.Vector3(...(nodes[conn[0]].pos as [number, number, number]))
        const end = new THREE.Vector3(...(nodes[conn[1]].pos as [number, number, number]))
        const points = [start, end]
        const geometry = new THREE.BufferGeometry().setFromPoints(points)
        return (
          <line
            key={i}
            ref={(el) => {
              if (el) linesRef.current[i] = el as unknown as THREE.Line
            }}
          >
            <bufferGeometry attach="geometry" {...geometry} />
            <lineBasicMaterial attach="material" color="#7C3AED" opacity={0.3} transparent />
          </line>
        )
      })}
    </group>
  )
}

const privacyPrinciples = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    title: 'No Login',
    description: 'We never ask for identity. No accounts, no passwords, no tracking cookies.',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    ),
    title: 'Session Tokens Only',
    description: 'Random hex token generated each session. Deleted when you close the browser.',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    title: 'K-Anonymity (K=10)',
    description: 'Groups with fewer than 10 responses are completely hidden from view.',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: 'Time Abstraction',
    description: 'Only time windows (morning/afternoon/evening) are stored, never exact timestamps.',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    title: 'Notes Not Searchable',
    description: 'Only keyword frequency is analyzed. Raw text is never persisted or searchable.',
  },
]

const faqs = [
  {
    question: 'Can counselors see what I wrote?',
    answer:
      'No. Counselors only see aggregate keyword frequencies (like "exams" appeared 18 times). Your actual text is never stored or viewable.',
  },
  {
    question: 'Can anyone trace a mood back to me?',
    answer:
      'No. There is no identifier linking you to your response. We store only: mood score, batch, hostel, and time window.',
  },
  {
    question: 'What happens to data after 30 days?',
    answer:
      'Individual responses are aggregated into historical averages and then deleted. Only statistical summaries remain.',
  },
]

export default function PrivacyPage() {
  const cardsRef = useRef<HTMLDivElement>(null)
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  useEffect(() => {
    if (cardsRef.current) {
      const cards = cardsRef.current.querySelectorAll('.privacy-card')
      gsap.fromTo(
        cards,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.15,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: cardsRef.current,
            start: 'top 80%',
          },
        }
      )
    }
  }, [])

  return (
    <PageTransition>
      <div className="min-h-screen bg-background pt-24 pb-20 px-6">
        {/* 3D Background */}
        <div className="fixed inset-0 z-0 opacity-40">
          <Canvas camera={{ position: [0, 0, 6] }}>
            <ambientLight intensity={0.5} />
            <NetworkGraph />
          </Canvas>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto">
          {/* Hero */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="font-sora text-4xl md:text-5xl font-bold text-text-primary mb-4">
              Privacy isn&apos;t a promise.
              <br />
              <span className="text-primary">It&apos;s enforced by math.</span>
            </h1>
            <p className="text-text-secondary text-lg max-w-xl mx-auto">
              Every design decision protects your anonymity. Here&apos;s exactly how.
            </p>
          </motion.div>

          {/* Privacy Principles */}
          <div ref={cardsRef} className="space-y-4 mb-16">
            {privacyPrinciples.map((principle, index) => (
              <div
                key={index}
                className="privacy-card glass rounded-2xl p-6 flex items-start gap-4 opacity-0 border-l-4 border-primary"
              >
                <div className="text-primary flex-shrink-0">{principle.icon}</div>
                <div>
                  <h3 className="font-sora text-lg font-semibold text-text-primary mb-1">
                    {principle.title}
                  </h3>
                  <p className="text-text-secondary text-sm">{principle.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Data Flow Diagram */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass rounded-2xl p-8 mb-16"
          >
            <h3 className="font-sora text-xl font-semibold text-text-primary mb-6 text-center">
              How Your Data Flows
            </h3>
            <div className="flex flex-col md:flex-row items-center justify-center gap-4">
              {['Your Input', 'Anonymization', 'Group Pool', 'Dashboard'].map((step, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="bg-surface rounded-xl p-4 text-center min-w-[120px]">
                    <span className="text-text-primary font-medium text-sm">{step}</span>
                  </div>
                  {i < 3 && (
                    <svg
                      className="w-6 h-6 text-primary hidden md:block"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                      />
                    </svg>
                  )}
                </div>
              ))}
            </div>
          </motion.div>

          {/* K-Anonymity Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="flex justify-center mb-16"
          >
            <div className="glass rounded-2xl p-8 text-center glow-teal">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-secondary/20 flex items-center justify-center">
                <svg
                  className="w-10 h-10 text-secondary"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <h3 className="font-sora text-2xl font-bold text-secondary mb-2">K=10 Enforced</h3>
              <p className="text-text-secondary text-sm">
                Groups with fewer than 10 responses are never displayed
              </p>
            </div>
          </motion.div>

          {/* FAQ */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h3 className="font-sora text-2xl font-semibold text-text-primary mb-6 text-center">
              Frequently Asked Questions
            </h3>
            <div className="space-y-3">
              {faqs.map((faq, index) => (
                <div key={index} className="glass rounded-xl overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full p-4 text-left flex items-center justify-between"
                  >
                    <span className="font-medium text-text-primary">{faq.question}</span>
                    <motion.span
                      animate={{ rotate: openFaq === index ? 180 : 0 }}
                      className="text-text-secondary"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </motion.span>
                  </button>
                  <AnimatePresence>
                    {openFaq === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <p className="px-4 pb-4 text-text-secondary text-sm">{faq.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  )
}
