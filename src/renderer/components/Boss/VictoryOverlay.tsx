import React, { useEffect, useState } from 'react'
import { useBosses, useBossDispatch } from '../../contexts/BossContext'
import './VictoryOverlay.css'

interface ConfettiPiece {
  id: number
  x: number
  color: string
  delay: number
  size: number
  rotation: number
}

interface Spark {
  id: number
  x: number
  y: number
  color: string
  size: number
  delay: number
}

let _id = 0
const COLORS = ['#ff6b6b', '#ffd93d', '#ff8c42', '#51cf66', '#339af0', '#cc5de8', '#fff']

const VictoryOverlay: React.FC = () => {
  const { victoryBoss } = useBosses()
  const dispatch = useBossDispatch()
  const [visible, setVisible] = useState(false)
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([])
  const [sparks, setSparks] = useState<Spark[]>([])
  const [phase, setPhase] = useState<'in' | 'show' | 'out'>('in')

  useEffect(() => {
    if (!victoryBoss) {
      setVisible(false)
      return
    }

    setVisible(true)
    setPhase('in')

    // Generate confetti
    const pieces: ConfettiPiece[] = []
    for (let i = 0; i < 60; i++) {
      pieces.push({
        id: ++_id,
        x: Math.random() * 100,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        delay: Math.random() * 0.5,
        size: 6 + Math.random() * 10,
        rotation: Math.random() * 360
      })
    }
    setConfetti(pieces)

    // Generate spark explosions
    const sparkList: Spark[] = []
    for (let i = 0; i < 30; i++) {
      sparkList.push({
        id: ++_id,
        x: 20 + Math.random() * 60,
        y: 30 + Math.random() * 40,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: 3 + Math.random() * 6,
        delay: Math.random() * 0.8
      })
    }
    setSparks(sparkList)

    // Phase transitions
    const t1 = setTimeout(() => setPhase('show'), 600)
    const t2 = setTimeout(() => setPhase('out'), 5000)
    const t3 = setTimeout(() => {
      setVisible(false)
      dispatch({ type: 'CLEAR_VICTORY' })
    }, 5800)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [victoryBoss?.id])

  if (!visible || !victoryBoss) return null

  return (
    <div className={`victory-overlay ${phase}`} onClick={() => {
      setVisible(false)
      dispatch({ type: 'CLEAR_VICTORY' })
    }}>
      {/* Confetti */}
      {confetti.map((c) => (
        <div
          key={c.id}
          className="victory-confetti"
          style={{
            left: `${c.x}%`,
            backgroundColor: c.color,
            animationDelay: `${c.delay}s`,
            width: c.size,
            height: c.size * 0.6,
            transform: `rotate(${c.rotation}deg)`
          }}
        />
      ))}

      {/* Spark bursts */}
      {sparks.map((s) => (
        <div
          key={s.id}
          className="victory-spark"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            backgroundColor: s.color,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`
          }}
        />
      ))}

      {/* Center content */}
      <div className="victory-center">
        <div className="victory-emblem">🏆</div>
        <h1 className="victory-title">BOSS 击败！</h1>
        <p className="victory-boss-name">「{victoryBoss.name}」</p>

        <div className="victory-stats">
          <div className="victory-stat">
            <span className="victory-stat__value">⚔️ {victoryBoss.totalPomodorosDealt}</span>
            <span className="victory-stat__label">攻击次数</span>
          </div>
          <div className="victory-stat">
            <span className="victory-stat__value">
              💥 {victoryBoss.totalPomodorosDealt * victoryBoss.damagePerPomodoro}
            </span>
            <span className="victory-stat__label">总伤害</span>
          </div>
          <div className="victory-stat">
            <span className="victory-stat__value">🍅 {victoryBoss.totalPomodorosDealt}</span>
            <span className="victory-stat__label">番茄数</span>
          </div>
        </div>

        <p className="victory-hint">点击任意处关闭</p>
      </div>
    </div>
  )
}

export default VictoryOverlay
