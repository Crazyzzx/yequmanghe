/**
 * 装备生成系统
 * 负责随机生成装备，包含品质、部位、属性、词缀
 */
const { QUALITY, EQUIP_SLOT, AFFIXES } = require('../data/gameConfig')

// 加权随机选择
function weightedRandom(items) {
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0)
  let rand = Math.random() * totalWeight
  for (const item of items) {
    rand -= item.weight
    if (rand <= 0) return item.value
  }
  return items[items.length - 1].value
}

// 随机整数
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/**
 * 随机选择装备品质
 * @param {number} qualityBonus - 品质加成（来自精英/Boss怪）
 */
function rollQuality(qualityBonus = 0) {
  const pool = Object.values(QUALITY).map(q => ({
    weight: Math.max(0.5, q.dropWeight + (q.dropWeight < 10 ? qualityBonus * 10 : 0)),
    value: q.key
  }))
  return weightedRandom(pool)
}

/**
 * 随机选择装备部位
 */
function rollSlot() {
  const pool = Object.values(EQUIP_SLOT).map(s => ({
    weight: s.dropWeight,
    value: s.key
  }))
  return weightedRandom(pool)
}

/**
 * 根据品质和等级计算基础属性
 */
function calcBaseAttrs(slotKey, qualityKey, level) {
  const slot = Object.values(EQUIP_SLOT).find(s => s.key === slotKey)
  const quality = Object.values(QUALITY).find(q => q.key === qualityKey)
  const mult = quality.attrMult
  const base = Math.floor(10 + level * 2.5)

  const attrs = {}
  slot.mainAttr.forEach(attr => {
    attrs[attr] = Math.floor(base * mult * (0.9 + Math.random() * 0.2))
  })
  return attrs
}

/**
 * 随机生成词缀
 */
function rollAffixes(qualityKey) {
  const affixCount = {
    white: 0, green: 1, blue: 2, black: 2, yellow: 3, red: 3
  }[qualityKey] || 0

  const pool = [...AFFIXES.common]
  if (['blue', 'black', 'yellow', 'red'].includes(qualityKey)) pool.push(...AFFIXES.rare)
  if (['yellow', 'red'].includes(qualityKey)) pool.push(...AFFIXES.legendary)

  const selected = []
  const used = new Set()
  for (let i = 0; i < affixCount; i++) {
    const available = pool.filter(a => !used.has(a.key))
    if (!available.length) break
    const affix = available[Math.floor(Math.random() * available.length)]
    used.add(affix.key)
    selected.push({
      key: affix.key,
      name: affix.name,
      effect: affix.effect,
      type: affix.type,
      value: affix.type === 'special' ? affix.min : randInt(affix.min, affix.max)
    })
  }
  return selected
}

/**
 * 生成装备名称
 */
function generateName(slotKey, qualityKey, level) {
  const slotNames = {
    weapon: ['破旧之剑', '铁剑', '精钢剑', '魔法之剑', '传说神剑', '神器天剑'],
    helmet: ['铁头盔', '皮革帽', '精钢头盔', '魔法头盔', '传说冠冕', '神圣光环'],
    chest:  ['布甲', '皮甲', '锁甲', '精钢胸甲', '传说战甲', '神圣圣甲'],
    legs:   ['布裤', '皮革腿甲', '锁甲裤', '精钢腿甲', '传说腿甲', '神圣腿甲'],
    gloves: ['棉手套', '皮手套', '铁手套', '魔法手套', '传说手套', '神圣手套'],
    boots:  ['旧靴子', '皮靴', '铁靴', '魔法靴', '传说战靴', '神圣踏云履'],
    necklace:['贝壳项链', '银项链', '宝石项链', '魔晶项链', '传说项链', '神圣圣链'],
    ring:   ['铜戒指', '银戒指', '宝石戒指', '魔法戒指', '传说戒指', '神圣戒指'],
    wings:  ['羽翼', '灵翼', '魔翼', '暗翼', '传说之翼', '神圣天翼'],
    mount:  ['普通马', '疾风马', '暗影战马', '魔龙', '传说神兽', '神圣龙骑'],
  }
  const qualityIndex = { white: 0, green: 1, blue: 2, black: 3, yellow: 4, red: 5 }
  const names = slotNames[slotKey] || ['神秘装备']
  return `${names[qualityIndex[qualityKey] || 0]}(Lv.${level})`
}

/**
 * 主函数：生成一件装备
 * @param {number} level - 装备等级范围的怪物等级
 * @param {number} qualityBonus - 品质加成
 * @param {string} forceSlot - 强制指定部位（可选）
 * @param {string} forceQuality - 强制指定品质（可选）
 */
function generateEquipment(level, qualityBonus = 0, forceSlot = null, forceQuality = null) {
  const qualityKey = forceQuality || rollQuality(qualityBonus)
  const slotKey = forceSlot || rollSlot()
  const equipLevel = Math.max(1, level + randInt(-3, 3))

  const attrs = calcBaseAttrs(slotKey, qualityKey, equipLevel)
  const affixes = rollAffixes(qualityKey)
  const name = generateName(slotKey, qualityKey, equipLevel)

  const quality = Object.values(require('../data/gameConfig').QUALITY).find(q => q.key === qualityKey)
  const slot = Object.values(require('../data/gameConfig').EQUIP_SLOT).find(s => s.key === slotKey)

  return {
    id: `equip_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    name,
    slotKey,
    slotName: slot.name,
    slotIcon: slot.icon,
    qualityKey,
    qualityName: quality.name,
    qualityColor: quality.color,
    level: equipLevel,
    attrs,
    affixes,
    createdAt: Date.now(),
  }
}

/**
 * 判断是否触发掉落
 * @param {string} monsterType - 怪物类型
 */
function shouldDrop(monsterType) {
  const { MONSTER_TYPE } = require('../data/gameConfig')
  const config = Object.values(MONSTER_TYPE).find(m => m.key === monsterType)
  return Math.random() < (config ? config.dropChance : 0.15)
}

/**
 * 怪物击杀后尝试掉落装备
 */
function tryDropEquipment(monster, mapConfig) {
  const { MONSTER_TYPE } = require('../data/gameConfig')
  const monsterConfig = Object.values(MONSTER_TYPE).find(m => m.key === monster.type)
  if (!monsterConfig) return null

  if (!shouldDrop(monster.type)) return null

  const [minLv, maxLv] = mapConfig.equipLvRange
  const level = randInt(minLv, maxLv)

  return generateEquipment(level, monsterConfig.qualityBonus)
}

module.exports = { generateEquipment, tryDropEquipment, rollQuality, rollSlot, weightedRandom }
