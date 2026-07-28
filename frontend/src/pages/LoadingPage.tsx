import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Canvas, useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { generateSessionToken } from '@/lib/utils'

function RotatingTorusKnot() {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.3
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2
    }
  })

  return (
    <mesh ref={meshRef}>
      <torusKnotGeometry args={[1, 0.3, 128, 32]} />
      <meshBasicMaterial color="#7C3AED" wireframe />
    </mesh>
  )
}

export default function LoadingPage() {
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const subtitleRef = useRef<HTMLParagraphElement>(null)
  const tokenRef = useRef<HTMLSpanElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const [sessionToken] = useState(generateSessionToken())
  const [typedText, setTypedText] = useState('')

  const subtitleText = 'Initializing anonymous session...'

  useEffect(() => {
    const tl = gsap.timeline()

    // Animate title letters
    if (titleRef.current) {
      const letters = titleRef.current.querySelectorAll('span')
      tl.fromTo(
        letters,
        { y: -60, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.06, duration: 0.5, ease: 'power3.out' }
      )
    }

    // Typewriter effect for subtitle
    let charIndex = 0
    const typeInterval = setInterval(() => {
      if (charIndex < subtitleText.length) {
        setTypedText(subtitleText.slice(0, charIndex + 1))
        charIndex++
      } else {
        clearInterval(typeInterval)
      }
    }, 40)

    // Fade in session token
    tl.fromTo(
      tokenRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.5 },
      '+=0.3'
    )

    // Animate progress bar
    tl.fromTo(
      progressRef.current,
      { width: '0%' },
      { width: '100%', duration: 2.5, ease: 'power2.inOut' },
      '+=0.2'
    )

    // Exit animation
    tl.to(canvasRef.current, {
      scale: 1.05,
      opacity: 0,
      duration: 0.4,
      ease: 'power2.in',
    })

    tl.to(
      containerRef.current,
      {
        filter: 'blur(8px)',
        opacity: 0,
        duration: 0.3,
        onComplete: () => navigate('/'),
      },
      '-=0.2'
    )

    return () => {
      clearInterval(typeInterval)
      tl.kill()
    }
  }, [navigate])

  return (
    <motion.div
      ref={containerRef}
      exit={{ opacity: 0 }}
      transition={{ duration: 0 }}
      className="fixed inset-0 bg-background flex items-center justify-center overflow-hidden"
    >
      {/* 3D Background */}
      <div ref={canvasRef} className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 4] }}>
          <ambientLight intensity={0.5} />
          <RotatingTorusKnot />
        </Canvas>
      </div>

      {/* UI Layer */}
      <div className="relative z-10 text-center">
        <h1
          ref={titleRef}
          className="font-sora text-5xl md:text-6xl font-bold text-text-primary mb-4"
        >
          {'MoodMesh'.split('').map((letter, index) => (
            <span key={index} className="inline-block opacity-0">
              {letter}
            </span>
          ))}
        </h1>

        <p
          ref={subtitleRef}
          className="font-inter text-text-secondary text-lg mb-6 h-6"
        >
          {typedText}
          <span className="animate-pulse">|</span>
        </p>

        <span
          ref={tokenRef}
          className="font-mono text-sm text-secondary opacity-0 block mb-8"
        >
          SESSION {sessionToken}
        </span>

        {/* Progress Bar */}
        <div className="w-64 h-1 bg-surface-elevated rounded-full mx-auto overflow-hidden">
          <div
            ref={progressRef}
            className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
            style={{ width: '0%' }}
          />
        </div>
      </div>
    </motion.div>
  )
}
