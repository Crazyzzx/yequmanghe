/**
 * 角色管理工具
 */
const { CLASSES, EXP_TABLE } = require('../data/gameConfig')

/**
 * 创建新角色
 */
function createRole(openid, name, classKey) {
  const cls = CLASSES[classKey.toUpperCase()]
  if (!cls) throw new Error('无效职业')

  return {
    openid,
    name,
    classKey: cls.key,
    className: cls.name,
    classIcon: cls.icon,
    level: 1,
    exp: 0,
    gold: 100,
    diamond: 0,
    mapId: 'newbie_village',
    posX: 5,
    posY: 5,
    stats: { ...cls.baseStats },
    skills: cls.skills.slice(0, 2), // 初始2个技能，升级解锁
    equips: {
      weapon: null, helmet: null, chest: null, legs: null,
      gloves: null, boots: null, necklace: null,
      ring1: null, ring2: null, wings: null, mount: null,
    },
    bag: [],          // 背包（最多50格）
    maxBagSize: 50,
    hp: cls.baseStats.hp,
    mp: 100,
    maxMp: 100,
    killCount: 0,       // 击杀玩家数
    deathCount: 0,
    infamy: 0,          // 恶名值
    pvpProtect: {},     // 被同一玩家击杀次数 { openid: count }
    createdAt: Date.now(),
    lastLogin: Date.now(),
  }
}

/**
 * 获取升级所需经验
 */
function getExpRequired(level) {
  if (level <= EXP_TABLE.length) return EXP_TABLE[level - 1]
  // 超过预设表后用公式
  return Math.floor(EXP_TABLE[EXP_TABLE.length - 1] * Math.pow(1.15, level - EXP_TABLE.length))
}

/**
 * 给角色增加经验，处理升级
 */
function addExp(role, expAmount) {
  const logs = []
  role.exp += expAmount

  while (true) {
    const required = getExpRequired(role.level)
    if (role.exp < required) break

    role.exp -= required
    role.level++
    logs.push(`升级！当前等级：${role.level}`)

    // 升级属性成长
    const cls = CLASSES[role.classKey.toUpperCase()]
    if (cls) {
      const grow = cls.growPerLevel
      Object.entries(grow).forEach(([attr, val]) => {
        role.stats[attr] = (role.stats[attr] || 0) + val
      })
      role.stats.freePoints = (role.stats.freePoints || 0) + 2
    }

    // 升级解锁技能
    const cls2 = CLASSES[role.classKey.toUpperCase()]
    if (cls2) {
      const allSkills = cls2.skills
      const unlockLevels = [1, 10, 30, 60]
      unlockLevels.forEach((lv, i) => {
        if (role.level >= lv && allSkills[i] && !role.skills.includes(allSkills[i])) {
          role.skills.push(allSkills[i])
          logs.push(`解锁新技能：【${allSkills[i]}】`)
        }
      })
    }

    // HP MP恢复
    role.hp = role.stats.hp
    role.mp = role.maxMp
  }

  return logs
}

/**
 * 装备道具
 */
function equipItem(role, equipId) {
  const idx = role.bag.findIndex(e => e.id === equipId)
  if (idx === -1) return { success: false, msg: '背包中未找到该装备' }

  const equip = role.bag[idx]
  const slotKey = equip.slotKey

  // 判断职业是否可装备
  const cls = CLASSES[role.classKey.toUpperCase()]
  if (slotKey === 'weapon' && cls) {
    // 武器类型检查（简化）
  }

  // 确定实际槽位（戒指特殊处理）
  let actualSlot = slotKey
  if (slotKey === 'ring') {
    actualSlot = role.equips.ring1 ? 'ring2' : 'ring1'
  }

  // 卸下旧装备放回背包
  const oldEquip = role.equips[actualSlot]
  if (oldEquip) {
    if (role.bag.length >= role.maxBagSize) {
      return { success: false, msg: '背包已满，无法换装' }
    }
    role.bag.push(oldEquip)
  }

  // 穿上新装备
  role.equips[actualSlot] = equip
  role.bag.splice(idx, 1)

  return { success: true, msg: `成功装备 ${equip.name}`, oldEquip }
}

/**
 * 卸下装备
 */
function unequipItem(role, slotKey) {
  const equip = role.equips[slotKey]
  if (!equip) return { success: false, msg: '该槽位无装备' }
  if (role.bag.length >= role.maxBagSize) return { success: false, msg: '背包已满' }

  role.bag.push(equip)
  role.equips[slotKey] = null
  return { success: true, msg: `已卸下 ${equip.name}` }
}

/**
 * 丢弃装备
 */
function dropItem(role, equipId) {
  const idx = role.bag.findIndex(e => e.id === equipId)
  if (idx === -1) return { success: false, msg: '背包中未找到' }
  role.bag.splice(idx, 1)
  return { success: true }
}

/**
 * PvP胜利后获取战利品
 */
function lootFromDefeated(winner, loser, selectedEquipId) {
  if (!selectedEquipId) return { success: true, msg: '放弃拾取' }

  // 从败者背包查找
  let equipIdx = loser.bag.findIndex(e => e.id === selectedEquipId)
  let fromEquips = false
  let slotKey = null

  if (equipIdx === -1) {
    // 从败者装备槽查找
    for (const [slot, equip] of Object.entries(loser.equips)) {
      if (equip && equip.id === selectedEquipId) {
        fromEquips = true
        slotKey = slot
        break
      }
    }
    if (!fromEquips) return { success: false, msg: '装备不存在' }
  }

  if (winner.bag.length >= winner.maxBagSize) return { success: false, msg: '背包已满，无法拾取' }

  let equip
  if (fromEquips) {
    equip = loser.equips[slotKey]
    loser.equips[slotKey] = null // 从败者身上永久消失
  } else {
    equip = loser.bag[equipIdx]
    loser.bag.splice(equipIdx, 1)
  }

  winner.bag.push(equip)

  // 更新恶名值和击杀统计
  winner.killCount++
  winner.infamy += 10
  loser.deathCount++

  return { success: true, msg: `获得 ${equip.name}！`, equip }
}

module.exports = { createRole, addExp, equipItem, unequipItem, dropItem, lootFromDefeated, getExpRequired }
