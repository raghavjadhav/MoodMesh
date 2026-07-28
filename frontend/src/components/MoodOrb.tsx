import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshDistortMaterial } from '@react-three/drei'
import * as THREE from 'three'

interface MoodOrbProps {
  mood: number
  position?: [number, number, number]
  scale?: number
}

const getMoodColor = (mood: number): string => {
  if (mood >= 5) return '#0D9488' // teal - great
  if (mood >= 4) return '#10B981' // green - good
  if (mood >= 3) return '#7C3AED' // violet - okay
  if (mood >= 2) return '#F59E0B' // amber - low
  return '#EF4444' // red - struggling
}

export default function MoodOrb({ mood, position = [0, 0, 0], scale = 1 }: MoodOrbProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const targetColor = useRef(new THREE.Color(getMoodColor(mood)))
  const currentColor = useRef(new THREE.Color(getMoodColor(mood)))

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.2
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3

      // Lerp color
      targetColor.current.set(getMoodColor(mood))
      currentColor.current.lerp(targetColor.current, 0.05)
    }
  })

  const distortion = mood <= 2 ? 0.6 : mood <= 3 ? 0.4 : 0.3

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      <icosahedronGeometry args={[1, 4]} />
      <MeshDistortMaterial
        color={currentColor.current}
        distort={distortion}
        speed={2}
        roughness={0.2}
        metalness={0.8}
        emissive={currentColor.current}
        emissiveIntensity={0.3}
      />
    </mesh>
  )
}
