import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useBosses } from '../../contexts/BossContext'
import './BossBar.css'

const HP_ICONS: Record<number, string> = {
  50: '👾',
  100: '👹',
  200: '🐉',
  500: '💀'
}

interface DamageNum {
  id: number
  value: number
  x: number  // horizontal position %
}

interface Particle {
  id: number
  x: number
  y: number
  angle: number
  color: string
  size: number
}

let _dmgId = 0
let _particleId = 0

const BossBar: React.FC = () => {
  const { activeBoss } = useBosses()
  const prevHP = useRef(activeBoss?.currentHP ?? 0)
  const prevPomodoros = useRef(activeBoss?.totalPomodorosDealt ?? 0)
  const barRef = useRef<HTMLDivElement>(null)

  const [damageNums, setDamageNums] = useState<DamageNum[]>([])
  const [particles, setParticles] = useState<Particle[]>([])
  const [flash, setFlash] = useState(false)
  const [recoil, setRecoil] = useState(false)

  const spawnDamage = useCallback((dmg: number) => {
    // Floating damage number at random horizontal position
    const x = 20 + Math.random() * 60  // 20%-80% across the bar
    const num: DamageNum = { id: ++_dmgId, value: dmg, x }
    setDamageNums((prev) => [...prev, num])
    setTimeout(() => {
      setDamageNums((prev) => prev.filter((n) => n.id !== num.id))
    }, 2000)

    // Impact particles
    const colors = ['#ff6b6b', '#ffd93d', '#ff8c42', '#fff', '#ff4444']
    const newParticles: Particle[] = []
    for (let i = 0; i < 10; i++) {
      newParticles.push({
        id: ++_particleId,
        x,
        y: 50,
        angle: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 3 + Math.random() * 5
      })
    }
    setParticles((prev) => [...prev, ...newParticles])
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !newParticles.includes(p)))
    }, 1100)

    // Flash
    setFlash(true)
    setTimeout(() => setFlash(false), 500)

    // Recoil
    setRecoil(true)
    setTimeout(() => setRecoil(false), 500)
  }, [])

  useEffect(() => {
    if (!activeBoss) return

    const hpChanged = activeBoss.currentHP < prevHP.current
    const pomodorosIncreased = activeBoss.totalPomodorosDealt > prevPomodoros.current

    if (hpChanged && pomodorosIncreased) {
      const dmg = prevHP.current - activeBoss.currentHP
      if (dmg > 0) spawnDamage(dmg)
    }

    prevHP.current = activeBoss.currentHP
    prevPomodoros.current = activeBoss.totalPomodorosDealt
  }, [activeBoss?.currentHP, activeBoss?.totalPomodorosDealt])

  if (!activeBoss) return null

  const { name, maxHP, currentHP, damagePerPomodoro, totalPomodorosDealt } = activeBoss
  const pct = Math.max(0, (currentHP / maxHP) * 100)

  const hpColor =
    pct > 50 ? 'var(--boss-hp-high)' :
    pct > 20 ? 'var(--boss-hp-mid)' :
    'var(--boss-hp-low)'

  const icon = HP_ICONS[maxHP] || '👾'

  return (
    <div className={`bossbar ${flash ? 'bossbar--flash' : ''}`}>
      {/* Flash overlay */}
      {flash && <div className="bossbar__flash-overlay" />}

      {/* Damage numbers */}
      {damageNums.map((d) => (
        <div
          key={d.id}
          className="bossbar__dmg-num"
          style={{ left: `${d.x}%` }}
        >
          -{d.value}
        </div>
      ))}

      {/* Particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="bossbar__particle"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            '--angle': `${p.angle}rad`,
            '--size': `${p.size}px`,
            backgroundColor: p.color,
            width: p.size,
            height: p.size
          } as React.CSSProperties}
        />
      ))}

      <div className={`bossbar__header ${recoil ? 'bossbar__header--recoil' : ''}`}>
        <span className="bossbar__icon">{icon}</span>
        <span className="bossbar__name">{name}</span>
        <span className="bossbar__hp">
          {currentHP}/{maxHP} HP
        </span>
      </div>

      <div className="bossbar__bar" ref={barRef}>
        <div
          className="bossbar__fill"
          style={{ width: `${pct}%`, backgroundColor: hpColor }}
        />
        {/* HP bar glow when hit */}
        <div className={`bossbar__hit-glow ${flash ? 'bossbar__hit-glow--active' : ''}`} />
      </div>

      <div className="bossbar__meta">
        <span>每🍅 {damagePerPomodoro} 伤害</span>
        <span>已攻击 {totalPomodorosDealt} 次</span>
        <span>{pct.toFixed(0)}%</span>
      </div>
    </div>
  )
}

export default BossBar
