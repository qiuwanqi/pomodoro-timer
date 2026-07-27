import React, { useState, useEffect } from 'react'
import { useBosses, useBossDispatch } from '../../contexts/BossContext'
import type { Boss } from '../../types'
import './BossPanel.css'

const HP_PRESETS = [
  { label: '小怪', hp: 50, icon: '👾' },
  { label: '精英', hp: 100, icon: '👹' },
  { label: 'BOSS', hp: 200, icon: '🐉' },
  { label: '魔王', hp: 500, icon: '💀' }
]

const BossPanel: React.FC = () => {
  const { bosses, activeBoss } = useBosses()
  const dispatch = useBossDispatch()

  const [showForm, setShowForm] = useState(false)
  const [bossName, setBossName] = useState('')
  const [hpPreset, setHpPreset] = useState(100)
  const [damage, setDamage] = useState(10)
  const [victoryBoss, setVictoryBoss] = useState<Boss | null>(null)
  const [shakeId, setShakeId] = useState<string | null>(null)

  // Trigger shake animation when HP changes
  useEffect(() => {
    if (activeBoss && activeBoss.totalPomodorosDealt > 0) {
      setShakeId(activeBoss.id)
      const timer = setTimeout(() => setShakeId(null), 500)
      return () => clearTimeout(timer)
    }
  }, [activeBoss?.currentHP])

  // Check for newly defeated boss
  useEffect(() => {
    const justDefeated = bosses.find(
      (b) => b.defeated && b.defeatedAt && Date.now() - b.defeatedAt < 5000
    )
    if (justDefeated && victoryBoss?.id !== justDefeated.id) {
      setVictoryBoss(justDefeated)
      const timer = setTimeout(() => setVictoryBoss(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [bosses])

  const handleCreate = () => {
    if (!bossName.trim()) return
    dispatch({
      type: 'ADD_BOSS',
      name: bossName.trim(),
      maxHP: hpPreset,
      damagePerPomodoro: damage
    })
    setBossName('')
    setShowForm(false)
  }

  const handleDelete = (id: string) => {
    dispatch({ type: 'DELETE_BOSS', id })
  }

  const handleReset = (id: string) => {
    dispatch({ type: 'RESET_BOSS', id })
  }

  const hpPercent = activeBoss
    ? Math.max(0, (activeBoss.currentHP / activeBoss.maxHP) * 100)
    : 0

  const hpColor =
    hpPercent > 50 ? 'var(--boss-hp-high)' :
    hpPercent > 20 ? 'var(--boss-hp-mid)' :
    'var(--boss-hp-low)'

  const activePreset = HP_PRESETS.find((p) => p.hp === hpPreset)

  return (
    <div className="boss-panel">
      {/* Victory overlay */}
      {victoryBoss && (
        <div className="boss-victory">
          <div className="boss-victory__content">
            <div className="boss-victory__emoji">🎉</div>
            <h2>BOSS 击败！</h2>
            <p className="boss-victory__name">「{victoryBoss.name}」</p>
            <p className="boss-victory__stats">
              造成 {victoryBoss.totalPomodorosDealt} 次攻击 · 累计 {victoryBoss.totalPomodorosDealt * (victoryBoss.damagePerPomodoro || 10)} 点伤害
            </p>
          </div>
        </div>
      )}

      {/* Active boss HP bar */}
      {activeBoss && (
        <div className={`boss-card ${shakeId === activeBoss.id ? 'boss-card--shake' : ''}`}>
          <div className="boss-card__header">
            <span className="boss-card__icon">
              {activePreset?.icon || '👾'}
            </span>
            <div className="boss-card__info">
              <span className="boss-card__name">{activeBoss.name}</span>
              <span className="boss-card__hp-text">
                HP {activeBoss.currentHP} / {activeBoss.maxHP}
              </span>
            </div>
            <span className="boss-card__attacks">
              ⚔️ ×{activeBoss.totalPomodorosDealt}
            </span>
          </div>

          <div className="boss-hp-bar">
            <div
              className="boss-hp-bar__fill"
              style={{
                width: `${hpPercent}%`,
                backgroundColor: hpColor
              }}
            />
            <div className="boss-hp-bar__shine" />
          </div>

          <div className="boss-card__footer">
            <span className="boss-card__dmg">
              每🍅 = {activeBoss.damagePerPomodoro} 伤害
            </span>
            <span className="boss-card__pct">
              {hpPercent.toFixed(0)}%
            </span>
          </div>
        </div>
      )}

      {/* Create boss button / form */}
      {!showForm ? (
        <div className="boss-actions">
          <button
            className="btn btn--primary"
            onClick={() => setShowForm(true)}
          >
            {activeBoss ? '🔄 更换 BOSS' : '⚔️ 创建 BOSS 任务'}
          </button>
          {activeBoss && (
            <button
              className="btn btn--ghost btn--small"
              onClick={() => handleDelete(activeBoss.id)}
            >
              放弃挑战
            </button>
          )}
        </div>
      ) : (
        <div className="boss-form">
          <h3 className="boss-form__title">创建新的 BOSS 任务</h3>
          <p className="boss-form__desc">
            给大任务起个名字，每完成一个番茄钟造成固定伤害
          </p>

          <div className="boss-form__group">
            <label>BOSS 名称</label>
            <input
              type="text"
              className="boss-form__input"
              placeholder="例如：写完毕业论文"
              value={bossName}
              onChange={(e) => setBossName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              autoFocus
            />
          </div>

          <div className="boss-form__group">
            <label>HP（总血量 = 需要完成的番茄数 × 伤害）</label>
            <div className="boss-form__presets">
              {HP_PRESETS.map((p) => (
                <button
                  key={p.hp}
                  className={`boss-preset ${hpPreset === p.hp ? 'boss-preset--active' : ''}`}
                  onClick={() => setHpPreset(p.hp)}
                >
                  <span className="boss-preset__icon">{p.icon}</span>
                  <span className="boss-preset__label">{p.label}</span>
                  <span className="boss-preset__hp">{p.hp} HP</span>
                </button>
              ))}
            </div>
          </div>

          <div className="boss-form__group">
            <label>每个番茄钟造成伤害</label>
            <div className="boss-form__damage-row">
              <input
                type="range"
                min={5}
                max={100}
                step={5}
                value={damage}
                onChange={(e) => setDamage(parseInt(e.target.value))}
              />
              <span className="boss-form__damage-value">{damage} 点</span>
            </div>
            <span className="boss-form__hint">
              需要约 {Math.ceil(hpPreset / damage)} 个番茄钟击败此 BOSS
            </span>
          </div>

          <div className="boss-form__buttons">
            <button className="btn btn--primary" onClick={handleCreate}>
              开始挑战！
            </button>
            <button className="btn btn--ghost" onClick={() => setShowForm(false)}>
              取消
            </button>
          </div>
        </div>
      )}

      {/* Defeated bosses graveyard */}
      {bosses.filter((b) => b.defeated).length > 0 && (
        <div className="boss-graveyard">
          <h4 className="boss-graveyard__title">💀 已击败的 BOSS</h4>
          {bosses
            .filter((b) => b.defeated)
            .map((b) => (
              <div key={b.id} className="boss-graveyard__item">
                <span className="boss-graveyard__name">☠️ {b.name}</span>
                <span className="boss-graveyard__stats">
                  ⚔️ ×{b.totalPomodorosDealt}
                </span>
                <button
                  className="btn btn--ghost btn--small"
                  onClick={() => handleReset(b.id)}
                >
                  再战
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}

export default BossPanel
