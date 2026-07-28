import { useRef, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import PageTransition from '@/components/PageTransition'
import ParticleField from '@/components/ParticleField'

gsap.registerPlugin(ScrollTrigger)

const features = [
  {
    title: 'No Login',
    description: 'We never ask for identity. No accounts, no tracking.',
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
  },
  {
    title: 'Zero Data',
    description: 'No personal information stored. Ever.',
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    title: 'Group Only',
    description: 'Only aggregate data shown. Individuals are never visible.',
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
]

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const featuresRef = useRef<HTMLDivElement>(null)
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  useEffect(() => {
    // Hero text animation
    if (headingRef.current) {
      const words = headingRef.current.querySelectorAll('.word')
      gsap.fromTo(
        words,
        { y: 60, opacity: 0, clipPath: 'inset(100% 0 0 0)' },
        {
          y: 0,
          opacity: 1,
          clipPath: 'inset(0% 0 0 0)',
          stagger: 0.15,
          duration: 0.8,
          ease: 'power3.out',
          delay: 0.3,
        }
      )
    }

    // Feature cards scroll animation
    if (featuresRef.current) {
      const cards = featuresRef.current.querySelectorAll('.feature-card')
      gsap.fromTo(
        cards,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.2,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: featuresRef.current,
            start: 'top 80%',
          },
        }
      )
    }
  }, [])

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        {/* Ambient blobs */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute w-[600px] h-[600px] rounded-full opacity-30 animate-blob"
            style={{
              background: 'radial-gradient(circle, rgba(124, 58, 237, 0.4) 0%, transparent 70%)',
              top: '10%',
              left: '10%',
            }}
          />
          <div
            className="absolute w-[500px] h-[500px] rounded-full opacity-20 animate-blob animation-delay-2000"
            style={{
              background: 'radial-gradient(circle, rgba(13, 148, 136, 0.3) 0%, transparent 70%)',
              bottom: '10%',
              right: '10%',
            }}
          />
        </div>

        {/* 3D Background */}
        <div className="fixed inset-0 z-0">
          <Canvas camera={{ position: [0, 0, 8], fov: 60 }}>
            <ambientLight intensity={0.5} />
            <ParticleField count={200} mousePosition={mousePos} />
          </Canvas>
        </div>

        {/* Hero Section */}
        <section
          ref={heroRef}
          className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 pt-20"
        >
          {/* Privacy pill */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="glass px-4 py-2 rounded-full mb-8"
          >
            <span className="text-sm text-text-secondary">
              100% Anonymous · Zero Personal Data
            </span>
          </motion.div>

          {/* Main heading */}
          <h1
            ref={headingRef}
            className="font-sora text-5xl md:text-7xl lg:text-8xl font-bold text-center leading-tight mb-6"
            style={{ letterSpacing: '-0.03em' }}
          >
            <span className="word inline-block opacity-0 text-text-primary">Share</span>{' '}
            <span className="word inline-block opacity-0 text-text-primary">your</span>{' '}
            <span className="word inline-block opacity-0 text-text-primary">mood.</span>
            <br />
            <span className="word inline-block opacity-0 text-text-primary">Stay</span>{' '}
            <span className="word inline-block opacity-0 text-primary">anonymous.</span>
          </h1>

          {/* Subtext */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="font-inter text-lg md:text-xl text-text-secondary text-center max-w-xl mb-10"
          >
            A safe space for every student. No identity. No judgment. Just how you feel today.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.5 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link to="/checkin">
              <motion.button
                whileTap={{ scale: 0.96 }}
                className="btn-gradient px-8 py-4 rounded-full text-white font-semibold text-lg"
              >
                Start Check-in →
              </motion.button>
            </Link>
            <Link to="/privacy">
              <motion.button
                whileTap={{ scale: 0.96 }}
                className="px-8 py-4 rounded-full border-2 border-primary text-primary font-semibold text-lg hover:bg-primary/10 transition-colors"
              >
                How is this safe?
              </motion.button>
            </Link>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 0.5 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2"
          >
            <div className="w-6 h-10 border-2 border-text-secondary/30 rounded-full flex justify-center pt-2">
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="w-1.5 h-1.5 bg-primary rounded-full"
              />
            </div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section ref={featuresRef} className="relative z-10 py-32 px-6">
          <div className="max-w-6xl mx-auto">
            <h2 className="font-sora text-3xl md:text-4xl font-semibold text-center text-text-primary mb-16">
              Built on trust
            </h2>

            <div className="grid md:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="feature-card glass rounded-2xl p-8 opacity-0 group hover:border-primary/30 transition-all duration-300"
                >
                  <div className="text-primary mb-4 group-hover:text-glow-violet transition-all">
                    {feature.icon}
                  </div>
                  <h3 className="font-sora text-xl font-semibold text-text-primary mb-2">
                    {feature.title}
                  </h3>
                  <p className="font-inter text-text-secondary">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer CTA */}
        <section className="relative z-10 py-20 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-sora text-3xl md:text-4xl font-semibold text-text-primary mb-6">
              Ready to share how you feel?
            </h2>
            <p className="font-inter text-text-secondary mb-8">
              It takes 30 seconds. You stay completely anonymous.
            </p>
            <Link to="/checkin">
              <motion.button
                whileTap={{ scale: 0.96 }}
                className="btn-gradient px-8 py-4 rounded-full text-white font-semibold text-lg"
              >
                Begin Check-in →
              </motion.button>
            </Link>
          </div>
        </section>
      </div>
    </PageTransition>
  )
}
