import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface ParticleFieldProps {
  count?: number
  mousePosition?: { x: number; y: number }
}

export default function ParticleField({ count = 200, mousePosition }: ParticleFieldProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const particles = useMemo(() => {
    const temp = []
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 20
      const y = (Math.random() - 0.5) * 20
      const z = (Math.random() - 0.5) * 10
      const speed = 0.01 + Math.random() * 0.02
      const color = Math.random() > 0.5 ? '#7C3AED' : '#0D9488'
      temp.push({ x, y, z, speed, color, originalY: y })
    }
    return temp
  }, [count])

  const colors = useMemo(() => {
    const colorArray = new Float32Array(count * 3)
    particles.forEach((particle, i) => {
      const color = new THREE.Color(particle.color)
      colorArray[i * 3] = color.r
      colorArray[i * 3 + 1] = color.g
      colorArray[i * 3 + 2] = color.b
    })
    return colorArray
  }, [particles, count])

  useFrame((state) => {
    if (!meshRef.current) return

    const time = state.clock.elapsedTime

    // Mouse influence
    const mouseX = mousePosition ? (mousePosition.x - 0.5) * 2 : 0
    const mouseY = mousePosition ? (mousePosition.y - 0.5) * 2 : 0

    particles.forEach((particle, i) => {
      // Float upward and reset
      particle.y += particle.speed
      if (particle.y > 10) {
        particle.y = -10
      }

      // Apply mouse influence to tilt the field
      const tiltX = mouseY * 0.3
      const tiltY = mouseX * 0.3

      dummy.position.set(
        particle.x + Math.sin(time + i) * 0.1,
        particle.y,
        particle.z + Math.cos(time + i) * 0.1
      )
      dummy.rotation.set(tiltX, tiltY, 0)
      dummy.updateMatrix()
      meshRef.current!.setMatrixAt(i, dummy.matrix)
    })

    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.03, 8, 8]} />
      <meshBasicMaterial vertexColors />
      <instancedBufferAttribute
        attach="geometry-attributes-color"
        args={[colors, 3]}
      />
    </instancedMesh>
  )
}
