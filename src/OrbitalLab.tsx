import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { DoubleSide, type Group } from 'three'

type Props = { skill: number; playing: boolean; ready: () => void }
function Crystal({ skill, playing, ready }: Props) {
  const group = useRef<Group>(null)
  const tint = ['#78ffe2', '#78caff', '#abff94', '#d6a5ff'][skill]
  useEffect(ready, [ready])
  useFrame((state, dt) => {
    const object = group.current
    if (!object || !playing) return
    object.rotation.y += Math.min(dt, 0.05) * 0.39
    object.rotation.x += (0.3 + state.pointer.y * 0.32 - object.rotation.x) * 0.06
    object.rotation.z += (-0.2 + state.pointer.x * 0.24 - object.rotation.z) * 0.06
  })
  return (
    <>
      <ambientLight intensity={1.3} />
      <directionalLight position={[4, 5, 3]} intensity={3} />
      <group ref={group} rotation={[0.3, 0, -0.2]}>
        <mesh>
          <octahedronGeometry args={[0.67, 1]} />
          <meshStandardMaterial color={tint} metalness={0.55} roughness={0.23} flatShading />
        </mesh>
        {[-1, 1].map((sign) => (
          <group
            key={sign}
            position={[0, sign * 0.86, 0]}
            rotation={[sign === 1 ? 0 : Math.PI, 0, 0]}
          >
            <mesh>
              <coneGeometry args={[1.55, 1.72, [6, 4, 8, 5][skill]]} />
              <meshStandardMaterial
                color={tint}
                transparent
                opacity={0.2}
                side={DoubleSide}
                depthWrite={false}
              />
            </mesh>
            <mesh>
              <coneGeometry args={[1.55, 1.72, [6, 4, 8, 5][skill], 1, true]} />
              <meshBasicMaterial color={tint} wireframe transparent opacity={0.72} />
            </mesh>
          </group>
        ))}
        {[0, 1].map((i) => (
          <mesh key={i} rotation={[1.3 + i * 0.55, 0, i]}>
            <torusGeometry args={[1.88 + i * 0.17, 0.006, 6, 96]} />
            <meshBasicMaterial color={tint} transparent opacity={0.53} />
          </mesh>
        ))}
      </group>
    </>
  )
}
export default function OrbitalLab(props: Props) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 43 }}
      frameloop={props.playing ? 'always' : 'demand'}
    >
      <Crystal {...props} />
    </Canvas>
  )
}
