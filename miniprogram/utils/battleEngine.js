/**
 * 战斗计算系统（服务端同构，前端可引用）
 */
const { SKILLS } = require('../data/gameConfig')

/**
 * 计算角色实际属性（基础属性 + 装备加成）
 */
function calcFinalStats(role) {
  const base = { ...role.stats }
  const equips = role.equips || {}

  Object.values(equips).forEach(equip => {
    if (!equip) return
    // 主属性
    Object.entries(equip.attrs || {}).forEach(([attr, val]) => {
      if (base[attr] !== undefined) base[attr] += val
      else base[attr] = val
    })
    // 词缀
    ;(equip.affixes || []).forEach(affix => {
      if (affix.type === 'flat') {
        base[affix.effect] = (base[affix.effect] || 0) + affix.value
      } else if (affix.type === 'percent') {
        base[affix.effect] = (base[affix.effect] || 0) * (1 + affix.value / 100)
      }
    })
  })

  // 属性下限
  base.hp   = Math.max(1, Math.floor(base.hp))
  base.atk  = Math.max(1, Math.floor(base.atk))
  base.def  = Math.max(0, Math.floor(base.def))
  base.agi  = Math.max(0, Math.floor(base.agi))
  base.crit = Math.min(75, Math.max(0, Math.floor(base.crit))) // 暴击上限75%
  base.dodge= Math.min(60, Math.max(0, Math.floor(base.dodge || 0))) // 闪避上限60%
  base.luk  = Math.max(0, Math.floor(base.luk))

  return base
}

/**
 * 计算单次普通攻击伤害
 */
function calcDamage(attackerStats, defenderStats, ignoreDefPct = 0) {
  const isCrit   = Math.random() * 100 < attackerStats.crit
  const isDodge  = Math.random() * 100 < (defenderStats.dodge || 0)

  if (isDodge) return { damage: 0, isCrit: false, isDodge: true }

  const effectiveDef = defenderStats.def * (1 - ignoreDefPct / 100)
  const rawDmg = attackerStats.atk * (0.85 + Math.random() * 0.3)
  let damage = Math.max(1, Math.floor(rawDmg - effectiveDef * 0.6))
  if (isCrit) damage = Math.floor(damage * 1.8)

  return { damage, isCrit, isDodge: false }
}

/**
 * 使用技能
 */
function useSkill(skillKey, user, target, userStats, targetStats) {
  const skill = SKILLS[skillKey]
  if (!skill) return { success: false }

  if (user.mp < skill.cost) return { success: false, reason: 'MP不足' }
  if ((user.skillCooldowns || {})[skillKey] > 0) return { success: false, reason: '技能冷却中' }

  user.mp -= skill.cost
  const cooldowns = user.skillCooldowns || {}
  cooldowns[skillKey] = skill.cooldown
  user.skillCooldowns = cooldowns

  const result = { success: true, skillName: skill.name, effect: skill.effect, logs: [] }

  switch (skill.effect) {
    case 'damage': {
      const dmg = Math.floor(calcDamage(userStats, targetStats).damage * 1.5)
      target.currentHp -= dmg
      result.damage = dmg
      result.logs.push(`使用【${skill.name}】，造成 ${dmg} 点伤害`)
      break
    }
    case 'damage_aoe': {
      const dmg = Math.floor(calcDamage(userStats, targetStats, 50).damage * 3)
      target.currentHp -= dmg
      result.damage = dmg
      result.logs.push(`使用【${skill.name}】，无视50%防御造成 ${dmg} 点伤害`)
      break
    }
    case 'multi_hit': {
      const hits = skillKey === 'rapid_fire' ? 4 : 3
      let total = 0
      for (let i = 0; i < hits; i++) {
        const dmg = Math.floor(calcDamage(userStats, targetStats).damage * 0.5)
        total += dmg
        target.currentHp -= dmg
      }
      result.damage = total
      result.logs.push(`使用【${skill.name}】，${hits}段攻击共造成 ${total} 点伤害`)
      break
    }
    case 'crit_up': {
      user.buffCrit = (user.buffCrit || 0) + 50
      user.buffCritTurns = 3
      const dmg = Math.floor(calcDamage(userStats, targetStats).damage * 1.8)
      target.currentHp -= dmg
      result.damage = dmg
      result.logs.push(`使用【${skill.name}】，必定暴击造成 ${dmg} 点伤害`)
      break
    }
    case 'stun': {
      target.stunTurns = 1
      const dmg = Math.floor(calcDamage(userStats, targetStats).damage * 1.2)
      target.currentHp -= dmg
      result.damage = dmg
      result.logs.push(`使用【${skill.name}】，造成 ${dmg} 伤害并眩晕敌人1回合`)
      break
    }
    case 'freeze': {
      target.freezeTurns = 2
      result.logs.push(`使用【${skill.name}】，冻结敌人2回合`)
      break
    }
    case 'immune': {
      user.immuneTurns = 2
      result.logs.push(`使用【${skill.name}】，进入无敌状态2回合`)
      break
    }
    case 'shield': {
      user.shield = userStats.atk * 3
      result.logs.push(`使用【${skill.name}】，获得 ${user.shield} 点护盾`)
      break
    }
    case 'debuff_atk': {
      target.debuffAtk = 0.2
      target.debuffAtkTurns = 3
      result.logs.push(`使用【${skill.name}】，降低敌方攻击力20%，持续3回合`)
      break
    }
    case 'drain': {
      const dmg = Math.floor(calcDamage(userStats, targetStats).damage * 1.3)
      target.currentHp -= dmg
      const heal = Math.floor(dmg * 0.15)
      user.currentHp = Math.min(user.maxHp, user.currentHp + heal)
      result.damage = dmg
      result.heal = heal
      result.logs.push(`使用【${skill.name}】，造成 ${dmg} 伤害并回复 ${heal} 点血量`)
      break
    }
    case 'poison': {
      target.poison = Math.floor(userStats.atk * 0.3)
      target.poisonTurns = 3
      result.logs.push(`使用【${skill.name}】，使敌人中毒，每回合损失 ${target.poison} 点血量`)
      break
    }
    case 'miss_up': {
      target.missPenalty = 40
      target.missPenaltyTurns = 4
      result.logs.push(`使用【${skill.name}】，降低敌方命中率40%`)
      break
    }
    case 'ignore_def': {
      const dmg = Math.floor(calcDamage(userStats, targetStats, 100).damage * 2.5)
      target.currentHp -= dmg
      result.damage = dmg
      result.logs.push(`使用【${skill.name}】，无视防御造成 ${dmg} 点伤害`)
      break
    }
    case 'pierce': {
      const dmg = Math.floor(calcDamage(userStats, targetStats, 30).damage)
      target.currentHp -= dmg
      result.damage = dmg
      result.logs.push(`使用【${skill.name}】，穿透30%防御造成 ${dmg} 点伤害`)
      break
    }
    case 'defense_up': {
      user.buffDef = (user.buffDef || 0) + userStats.def * 0.4
      user.buffDefTurns = 2
      result.logs.push(`使用【${skill.name}】，防御提升40%，持续2回合`)
      break
    }
    case 'execute': {
      const bonus = target.currentHp / target.maxHp > 0.5 ? 1.5 : 1.0
      const dmg = Math.floor(calcDamage(userStats, targetStats).damage * bonus)
      target.currentHp -= dmg
      result.damage = dmg
      result.logs.push(`使用【${skill.name}】，造成 ${dmg} 点伤害${bonus > 1 ? '（制裁加成）' : ''}`)
      break
    }
    default:
      result.logs.push(`使用【${skill.name}】`)
  }

  return result
}

/**
 * 执行一个回合
 */
function executeTurn(attacker, defender, attackerStats, defenderStats) {
  const logs = []

  // 状态效果处理
  if (attacker.stunTurns > 0) {
    attacker.stunTurns--
    return { logs: ['被眩晕，跳过行动'], skip: true }
  }
  if (attacker.freezeTurns > 0) {
    attacker.freezeTurns--
    return { logs: ['被冻结，跳过行动'], skip: true }
  }

  // 中毒伤害
  if (attacker.poison > 0) {
    attacker.currentHp -= attacker.poison
    logs.push(`中毒，损失 ${attacker.poison} 点血量`)
    if (--attacker.poisonTurns <= 0) attacker.poison = 0
  }

  // 护盾消耗
  if (attacker.immuneTurns > 0) {
    attacker.immuneTurns--
  }

  // 普通攻击
  const atkStats = { ...attackerStats }
  if (attacker.buffCrit) {
    atkStats.crit = 100
    if (--attacker.buffCritTurns <= 0) delete attacker.buffCrit
  }
  if (attacker.debuffAtk) {
    atkStats.atk = Math.floor(atkStats.atk * (1 - attacker.debuffAtk))
    if (--attacker.debuffAtkTurns <= 0) delete attacker.debuffAtk
  }

  const defStats = { ...defenderStats }
  if (attacker.buffDef) {
    defStats.def = Math.floor(defStats.def * (1 + attacker.buffDef / defStats.def))
    if (--attacker.buffDefTurns <= 0) delete attacker.buffDef
  }

  // 计算伤害
  const isMiss = (attacker.missPenalty || 0) > 0 && Math.random() * 100 < attacker.missPenalty
  if (isMiss) {
    if (--attacker.missPenaltyTurns <= 0) delete attacker.missPenalty
    logs.push('攻击未命中！')
    return { logs, damage: 0, isMiss: true }
  }

  const { damage, isCrit, isDodge } = calcDamage(atkStats, defStats)

  if (isDodge) {
    logs.push('攻击被闪避！')
    return { logs, damage: 0, isDodge: true }
  }

  // 护盾抵消
  let actualDamage = damage
  if (defender.shield > 0) {
    const absorbed = Math.min(defender.shield, damage)
    defender.shield -= absorbed
    actualDamage = damage - absorbed
    logs.push(`护盾吸收 ${absorbed} 点伤害`)
  }

  // 无敌判断
  if (defender.immuneTurns > 0) {
    actualDamage = 0
    logs.push('无敌状态，伤害免疫！')
  }

  // 吸血词缀
  const drainAffix = (attackerStats.affixEffects || []).find(e => e.effect === 'drain')
  if (drainAffix && actualDamage > 0) {
    const heal = Math.floor(actualDamage * drainAffix.value / 100)
    attacker.currentHp = Math.min(attacker.maxHp, attacker.currentHp + heal)
    logs.push(`吸血回复 ${heal} 点`)
  }

  defender.currentHp -= actualDamage
  logs.push(`造成 ${actualDamage} 点${isCrit ? '【暴击】' : ''}伤害`)

  return { logs, damage: actualDamage, isCrit }
}

/**
 * 模拟完整PvE战斗
 */
function simulatePvEBattle(role, monster, mapConfig) {
  const roleStats  = calcFinalStats(role)
  const monsterStats = {
    hp:    monster.baseHp,
    atk:   monster.baseAtk,
    def:   monster.baseDef,
    agi:   5,
    crit:  5,
    dodge: 0,
  }

  const roleState = {
    currentHp: roleStats.hp,
    maxHp: roleStats.hp,
    mp: role.mp || 100,
    maxMp: role.maxMp || 100,
    skillCooldowns: {},
    shield: 0,
    immuneTurns: 0,
    reviveUsed: false,
  }
  const monsterState = {
    currentHp: monsterStats.hp,
    maxHp: monsterStats.hp,
    shield: 0,
    immuneTurns: 0,
  }

  const battleLog = []
  let turn = 0
  const MAX_TURNS = 50

  while (roleState.currentHp > 0 && monsterState.currentHp > 0 && turn < MAX_TURNS) {
    turn++
    battleLog.push(`--- 第${turn}回合 ---`)

    // 玩家行动
    const roleResult = executeTurn(roleState, monsterState, roleStats, monsterStats)
    battleLog.push(...roleResult.logs)
    if (monsterState.currentHp <= 0) break

    // 怪物行动
    const monsterResult = executeTurn(monsterState, roleState, monsterStats, roleStats)
    battleLog.push(`[${monster.name}] ${monsterResult.logs.join('')}`)

    // 圣骑士复活光环
    if (roleState.currentHp <= 0 && !roleState.reviveUsed &&
        role.classKey === 'paladin' && role.skills && role.skills.includes('revive_aura')) {
      roleState.currentHp = Math.floor(roleStats.hp * 0.3)
      roleState.reviveUsed = true
      battleLog.push('【复活光环】触发，以30%血量复活！')
    }
  }

  const win = roleState.currentHp > 0
  let droppedEquip = null
  let expGain = 0
  let goldGain = 0

  if (win) {
    const { tryDropEquipment } = require('./equipmentGenerator')
    droppedEquip = tryDropEquipment(monster, mapConfig)
    expGain  = monster.exp
    goldGain = monster.gold + Math.floor(Math.random() * monster.gold * 0.3)
    battleLog.push(`战斗胜利！获得 ${expGain} 经验，${goldGain} 金币`)
    if (droppedEquip) {
      battleLog.push(`爆出装备：【${droppedEquip.qualityName}】${droppedEquip.name}！`)
    }
  } else {
    battleLog.push('战斗失败，回到安全区...')
  }

  return {
    win,
    turns: turn,
    remainHp: Math.max(0, roleState.currentHp),
    maxHp: roleStats.hp,
    droppedEquip,
    expGain,
    goldGain,
    battleLog,
  }
}

/**
 * 模拟PvP战斗
 */
function simulatePvPBattle(attackerRole, defenderRole) {
  const atkStats  = calcFinalStats(attackerRole)
  const defStats  = calcFinalStats(defenderRole)

  const atkState = {
    currentHp: atkStats.hp, maxHp: atkStats.hp,
    mp: 100, maxMp: 100,
    skillCooldowns: {}, shield: 0, immuneTurns: 0, reviveUsed: false,
  }
  const defState = {
    currentHp: defStats.hp, maxHp: defStats.hp,
    mp: 100, maxMp: 100,
    skillCooldowns: {}, shield: 0, immuneTurns: 0, reviveUsed: false,
  }

  // 刺客先手优势（先攻）
  let firstAttacker = attackerRole
  let firstState = atkState
  let firstStats = atkStats
  let secondAttacker = defenderRole
  let secondState = defState
  let secondStats = defStats

  if (defenderRole.classKey === 'assassin' && attackerRole.classKey !== 'assassin') {
    [firstAttacker, firstState, firstStats, secondAttacker, secondState, secondStats] =
    [defenderRole, defState, defStats, attackerRole, atkState, atkStats]
  }

  const battleLog = []
  let turn = 0

  while (atkState.currentHp > 0 && defState.currentHp > 0 && turn < 30) {
    turn++
    battleLog.push(`--- 第${turn}回合 ---`)

    const r1 = executeTurn(firstState, secondState, firstStats, secondStats)
    battleLog.push(`[${firstAttacker.name}] ${r1.logs.join('')}`)
    if (secondState.currentHp <= 0) break

    const r2 = executeTurn(secondState, firstState, secondStats, firstStats)
    battleLog.push(`[${secondAttacker.name}] ${r2.logs.join('')}`)

    // 圣骑士复活
    for (const [role, state, stats] of [[attackerRole, atkState, atkStats], [defenderRole, defState, defStats]]) {
      if (state.currentHp <= 0 && !state.reviveUsed &&
          role.classKey === 'paladin' && (role.skills || []).includes('revive_aura')) {
        state.currentHp = Math.floor(stats.hp * 0.3)
        state.reviveUsed = true
        battleLog.push(`[${role.name}]【复活光环】触发！`)
      }
    }
  }

  const attackerWin = atkState.currentHp > 0
  return {
    attackerWin,
    turns: turn,
    battleLog,
    attackerRemainHp: Math.max(0, atkState.currentHp),
    defenderRemainHp: Math.max(0, defState.currentHp),
  }
}

module.exports = { calcFinalStats, calcDamage, useSkill, executeTurn, simulatePvEBattle, simulatePvPBattle }
