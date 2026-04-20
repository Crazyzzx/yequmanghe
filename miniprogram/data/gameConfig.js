// 装备品质配置
const QUALITY = {
  WHITE:  { key: 'white',  name: '普通', color: '#ffffff', attrMult: 1.0,  dropWeight: 50 },
  GREEN:  { key: 'green',  name: '优秀', color: '#00e676', attrMult: 1.5,  dropWeight: 25 },
  BLUE:   { key: 'blue',   name: '精良', color: '#40c4ff', attrMult: 2.2,  dropWeight: 12 },
  BLACK:  { key: 'black',  name: '史诗', color: '#b39ddb', attrMult: 3.5,  dropWeight:  7 },
  YELLOW: { key: 'yellow', name: '传说', color: '#ffd740', attrMult: 6.0,  dropWeight:  4 },
  RED:    { key: 'red',    name: '神器', color: '#ff1744', attrMult: 12.0, dropWeight:  2 },
}

// 装备部位配置
const EQUIP_SLOT = {
  WEAPON:  { key: 'weapon',  name: '武器',  icon: '🗡️',  dropWeight: 15, mainAttr: ['atk', 'crit'] },
  HELMET:  { key: 'helmet',  name: '头盔',  icon: '⛑️',  dropWeight: 12, mainAttr: ['def', 'hp'] },
  CHEST:   { key: 'chest',   name: '胸甲',  icon: '🛡️',  dropWeight: 13, mainAttr: ['def', 'hp'] },
  LEGS:    { key: 'legs',    name: '腿甲',  icon: '🦺',  dropWeight: 11, mainAttr: ['def', 'agi'] },
  GLOVES:  { key: 'gloves',  name: '手套',  icon: '🧤',  dropWeight: 11, mainAttr: ['atk', 'crit'] },
  BOOTS:   { key: 'boots',   name: '靴子',  icon: '👢',  dropWeight: 10, mainAttr: ['agi', 'spd'] },
  NECKLACE:{ key: 'necklace',name: '项链',  icon: '📿',  dropWeight:  8, mainAttr: ['luk', 'allAttr'] },
  RING:    { key: 'ring',    name: '戒指',  icon: '💍',  dropWeight:  8, mainAttr: ['atk', 'def'] },
  WINGS:   { key: 'wings',   name: '翅膀',  icon: '🪽',  dropWeight:  7, mainAttr: ['dodge', 'spd'] },
  MOUNT:   { key: 'mount',   name: '坐骑',  icon: '🐉',  dropWeight:  5, mainAttr: ['spd'] },
}

// 怪物类型配置
const MONSTER_TYPE = {
  NORMAL:  { key: 'normal',  name: '普通怪', hpMult: 1,   dropChance: 0.15, qualityBonus: 0    },
  ELITE:   { key: 'elite',   name: '精英怪', hpMult: 5,   dropChance: 0.40, qualityBonus: 0.10 },
  BOSS:    { key: 'boss',    name: 'Boss',   hpMult: 20,  dropChance: 1.00, qualityBonus: 0.30 },
}

// 地图配置
const MAPS = [
  {
    id: 'newbie_village',
    name: '新手村',
    minLevel: 1,   maxLevel: 10,
    equipLvRange: [1, 15],
    pvpEnabled: false,
    monsters: [
      { name: '史莱姆',   type: 'normal', baseAtk: 5,  baseDef: 2,  baseHp: 50,  exp: 10, gold: 3  },
      { name: '野狼',     type: 'normal', baseAtk: 8,  baseDef: 3,  baseHp: 80,  exp: 16, gold: 5  },
      { name: '森林熊',   type: 'elite',  baseAtk: 15, baseDef: 8,  baseHp: 400, exp: 60, gold: 20 },
    ]
  },
  {
    id: 'black_forest',
    name: '黑森林',
    minLevel: 11,  maxLevel: 25,
    equipLvRange: [10, 30],
    pvpEnabled: true,
    monsters: [
      { name: '骷髅兵',   type: 'normal', baseAtk: 18, baseDef: 8,  baseHp: 160,  exp: 30,  gold: 10  },
      { name: '树妖',     type: 'normal', baseAtk: 22, baseDef: 12, baseHp: 200,  exp: 38,  gold: 14  },
      { name: '暗黑骑士', type: 'elite',  baseAtk: 50, baseDef: 30, baseHp: 1200, exp: 150, gold: 60  },
      { name: '森林之王', type: 'boss',   baseAtk: 80, baseDef: 50, baseHp: 5000, exp: 600, gold: 200 },
    ]
  },
  {
    id: 'lava_cave',
    name: '熔岩洞穴',
    minLevel: 26,  maxLevel: 45,
    equipLvRange: [25, 50],
    pvpEnabled: true,
    monsters: [
      { name: '火蜥蜴',   type: 'normal', baseAtk: 40,  baseDef: 20, baseHp: 350,  exp: 70,  gold: 25  },
      { name: '岩石巨人', type: 'elite',  baseAtk: 90,  baseDef: 60, baseHp: 2500, exp: 300, gold: 120 },
      { name: '熔岩龙',   type: 'boss',   baseAtk: 150, baseDef: 90, baseHp: 9000, exp: 1200,gold: 500 },
    ]
  },
  {
    id: 'ice_ruins',
    name: '冰原废墟',
    minLevel: 46,  maxLevel: 70,
    equipLvRange: [45, 75],
    pvpEnabled: true,
    monsters: [
      { name: '冰魔',     type: 'normal', baseAtk: 70,  baseDef: 35, baseHp: 600,   exp: 130,  gold: 50  },
      { name: '霜龙',     type: 'elite',  baseAtk: 160, baseDef: 90, baseHp: 4000,  exp: 600,  gold: 250 },
      { name: '冰原霸主', type: 'boss',   baseAtk: 260, baseDef:150, baseHp: 16000, exp: 2400, gold: 1000},
    ]
  },
  {
    id: 'demon_fortress',
    name: '魔王要塞',
    minLevel: 71,  maxLevel: 99,
    equipLvRange: [65, 100],
    pvpEnabled: true,
    monsters: [
      { name: '精英恶魔', type: 'normal', baseAtk: 120, baseDef: 60,  baseHp: 1000,  exp: 220,  gold: 90   },
      { name: '魔王近卫', type: 'elite',  baseAtk: 280, baseDef: 140, baseHp: 7000,  exp: 1000, gold: 450  },
      { name: '魔王',     type: 'boss',   baseAtk: 500, baseDef: 250, baseHp: 30000, exp: 5000, gold: 2000 },
    ]
  },
  {
    id: 'holy_domain',
    name: '神圣圣域',
    minLevel: 100, maxLevel: 999,
    equipLvRange: [1, 100],
    pvpEnabled: true,
    monsters: [
      { name: '堕落天使', type: 'elite',  baseAtk: 450, baseDef: 200, baseHp: 12000, exp: 2000, gold: 800  },
      { name: '神域守护者',type: 'boss',  baseAtk: 800, baseDef: 400, baseHp: 60000, exp: 10000,gold: 5000 },
    ]
  },
]

// 职业配置
const CLASSES = {
  WARRIOR: {
    key: 'warrior', name: '战士', icon: '⚔️',
    desc: '坚若磐石的近战坦克，血厚抗打',
    baseStats: { hp: 200, atk: 30, def: 20, agi: 10, luk: 5, crit: 5 },
    growPerLevel: { hp: 15, atk: 4, def: 8, agi: 2, luk: 1, crit: 0.1 },
    skills: ['shield_bash', 'war_cry', 'charge', 'invincible'],
    weaponTypes: ['sword', 'axe'],
    armorTypes: ['heavy', 'light'],
  },
  MAGE: {
    key: 'mage', name: '法师', icon: '🔮',
    desc: '高爆发远程输出，幸运值高',
    baseStats: { hp: 100, atk: 50, def: 8,  agi: 15, luk: 20, crit: 8 },
    growPerLevel: { hp: 6, atk: 10, def: 2, agi: 3, luk: 3, crit: 0.15 },
    skills: ['fireball', 'ice_freeze', 'magic_shield', 'meteor'],
    weaponTypes: ['staff'],
    armorTypes: ['robe'],
  },
  ASSASSIN: {
    key: 'assassin', name: '刺客', icon: '🗡️',
    desc: '极高爆发，PvP先手优势',
    baseStats: { hp: 120, atk: 45, def: 10, agi: 35, luk: 10, crit: 15 },
    growPerLevel: { hp: 8, atk: 9, def: 3, agi: 10, luk: 2, crit: 0.2 },
    skills: ['backstab', 'smoke_bomb', 'combo_slash', 'assassinate'],
    weaponTypes: ['dagger', 'sword'],
    armorTypes: ['light'],
  },
  ARCHER: {
    key: 'archer', name: '弓手', icon: '🏹',
    desc: '持续稳定输出，高闪避',
    baseStats: { hp: 130, atk: 42, def: 12, agi: 30, luk: 12, crit: 10 },
    growPerLevel: { hp: 9, atk: 8, def: 4, agi: 8, luk: 2, crit: 0.15 },
    skills: ['pierce_arrow', 'poison_arrow', 'rapid_fire', 'eagle_eye'],
    weaponTypes: ['bow', 'dagger'],
    armorTypes: ['light'],
  },
  PALADIN: {
    key: 'paladin', name: '圣骑士', icon: '🛡️',
    desc: '攻守兼备，新手友好',
    baseStats: { hp: 160, atk: 35, def: 16, agi: 18, luk: 10, crit: 7 },
    growPerLevel: { hp: 12, atk: 6, def: 6, agi: 4, luk: 2, crit: 0.1 },
    skills: ['holy_slash', 'holy_shield', 'judgment', 'revive_aura'],
    weaponTypes: ['sword', 'axe'],
    armorTypes: ['heavy', 'light'],
  },
}

// 技能配置
const SKILLS = {
  shield_bash:   { name: '盾击',     cost: 20, cooldown: 3, effect: 'stun',     desc: '眩晕敌人1回合' },
  war_cry:       { name: '战吼',     cost: 25, cooldown: 4, effect: 'debuff_atk',desc: '降低敌方攻击力20%' },
  charge:        { name: '猛冲',     cost: 30, cooldown: 3, effect: 'damage',    desc: '造成150%攻击伤害' },
  invincible:    { name: '无敌',     cost: 50, cooldown: 8, effect: 'immune',    desc: '2回合免疫所有伤害' },
  fireball:      { name: '火球术',   cost: 30, cooldown: 2, effect: 'damage',    desc: '造成200%法术伤害' },
  ice_freeze:    { name: '冰冻术',   cost: 35, cooldown: 4, effect: 'freeze',    desc: '冻结敌人2回合' },
  magic_shield:  { name: '法术护盾', cost: 40, cooldown: 5, effect: 'shield',    desc: '吸收300%攻击的伤害' },
  meteor:        { name: '陨石术',   cost: 60, cooldown: 8, effect: 'damage_aoe',desc: '造成300%伤害，无视50%防御' },
  backstab:      { name: '背刺',     cost: 25, cooldown: 3, effect: 'crit_up',   desc: '必定暴击，造成180%伤害' },
  smoke_bomb:    { name: '烟雾弹',   cost: 20, cooldown: 4, effect: 'miss_up',   desc: '敌方命中率降低40%' },
  combo_slash:   { name: '连斩',     cost: 35, cooldown: 3, effect: 'multi_hit', desc: '连续攻击3次' },
  assassinate:   { name: '暗杀',     cost: 50, cooldown: 7, effect: 'ignore_def',desc: '无视防御造成250%伤害' },
  pierce_arrow:  { name: '穿透箭',   cost: 25, cooldown: 3, effect: 'pierce',    desc: '穿透30%防御' },
  poison_arrow:  { name: '毒箭',     cost: 20, cooldown: 2, effect: 'poison',    desc: '持续3回合每回合掉血' },
  rapid_fire:    { name: '急速射',   cost: 40, cooldown: 4, effect: 'multi_hit', desc: '连续射击4次' },
  eagle_eye:     { name: '鹰眼',     cost: 30, cooldown: 5, effect: 'crit_up',   desc: '暴击率提升50%，持续3回合' },
  holy_slash:    { name: '圣光斩',   cost: 25, cooldown: 2, effect: 'drain',     desc: '造成130%伤害并回复15%血量' },
  holy_shield:   { name: '圣盾',     cost: 30, cooldown: 4, effect: 'defense_up',desc: '防御提升40%，持续2回合' },
  judgment:      { name: '制裁',     cost: 40, cooldown: 5, effect: 'execute',   desc: '对高血量敌人伤害增加50%' },
  revive_aura:   { name: '复活光环', cost: 0,  cooldown: 99,effect: 'revive',    desc: '濒死时自动复活一次（每战限1次）' },
}

// 等级经验表（前20级示例）
const EXP_TABLE = [
  0, 100, 250, 450, 700, 1050, 1500, 2100, 2900, 4000,
  5400, 7200, 9600, 12600, 16400, 21000, 26800, 33800, 42600, 53200
]

// 词缀池
const AFFIXES = {
  common: [
    { key: 'atk_pct',  name: '攻击提升',   effect: 'atk',  type: 'percent', min: 3,  max: 8  },
    { key: 'def_pct',  name: '防御提升',   effect: 'def',  type: 'percent', min: 3,  max: 8  },
    { key: 'hp_flat',  name: '生命提升',   effect: 'hp',   type: 'flat',    min: 20, max: 80 },
    { key: 'agi_flat', name: '敏捷提升',   effect: 'agi',  type: 'flat',    min: 2,  max: 6  },
  ],
  rare: [
    { key: 'crit_pct', name: '暴击提升',   effect: 'crit', type: 'percent', min: 2,  max: 5  },
    { key: 'drain',    name: '吸血',       effect: 'drain',type: 'percent', min: 1,  max: 3  },
    { key: 'luk_flat', name: '幸运提升',   effect: 'luk',  type: 'flat',    min: 3,  max: 10 },
    { key: 'dodge',    name: '闪避提升',   effect: 'dodge',type: 'percent', min: 1,  max: 4  },
  ],
  legendary: [
    { key: 'ignore_def',   name: '无视防御',   effect: 'ignore_def',  type: 'percent', min: 5,  max: 15 },
    { key: 'skill_boost',  name: '技能强化',   effect: 'skill_dmg',   type: 'percent', min: 10, max: 20 },
    { key: 'revive_once',  name: '生命意志',   effect: 'revive',      type: 'special', min: 1,  max: 1  },
    { key: 'exp_boost',    name: '经验加成',   effect: 'exp',         type: 'percent', min: 10, max: 20 },
  ]
}

module.exports = { QUALITY, EQUIP_SLOT, MONSTER_TYPE, MAPS, CLASSES, SKILLS, EXP_TABLE, AFFIXES }
