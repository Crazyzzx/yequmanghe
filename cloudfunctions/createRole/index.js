// 云函数 createRole/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// 引入角色创建逻辑（云函数中直接内联，避免模块依赖问题）
const CLASSES = {
  WARRIOR:  { key: 'warrior',  name: '战士',   icon: '⚔️',  baseStats: { hp:200, atk:30, def:20, agi:10, luk:5,  crit:5  }, skills: ['shield_bash','war_cry','charge','invincible'] },
  MAGE:     { key: 'mage',     name: '法师',   icon: '🔮',  baseStats: { hp:100, atk:50, def:8,  agi:15, luk:20, crit:8  }, skills: ['fireball','ice_freeze','magic_shield','meteor'] },
  ASSASSIN: { key: 'assassin', name: '刺客',   icon: '🗡️', baseStats: { hp:120, atk:45, def:10, agi:35, luk:10, crit:15 }, skills: ['backstab','smoke_bomb','combo_slash','assassinate'] },
  ARCHER:   { key: 'archer',   name: '弓手',   icon: '🏹',  baseStats: { hp:130, atk:42, def:12, agi:30, luk:12, crit:10 }, skills: ['pierce_arrow','poison_arrow','rapid_fire','eagle_eye'] },
  PALADIN:  { key: 'paladin',  name: '圣骑士', icon: '🛡️', baseStats: { hp:160, atk:35, def:16, agi:18, luk:10, crit:7  }, skills: ['holy_slash','holy_shield','judgment','revive_aura'] },
}

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const { name, classKey } = event

  // 校验
  if (!name || name.length < 2 || name.length > 8) {
    return { success: false, msg: '角色名需2-8字符' }
  }
  const cls = CLASSES[classKey.toUpperCase()]
  if (!cls) return { success: false, msg: '无效职业' }

  try {
    // 检查名字唯一性
    const nameCheck = await db.collection('roles').where({ name }).limit(1).get()
    if (nameCheck.data.length > 0) return { success: false, msg: '角色名已被使用' }

    // 检查是否已有角色
    const existing = await db.collection('roles').where({ openid: OPENID }).limit(1).get()
    if (existing.data.length > 0) return { success: false, msg: '已有角色，请勿重复创建' }

    const role = {
      openid: OPENID,
      name,
      classKey: cls.key,
      className: cls.name,
      classIcon: cls.icon,
      level: 1,
      exp: 0,
      gold: 100,
      diamond: 0,
      mapId: 'newbie_village',
      posX: 5, posY: 5,
      stats: { ...cls.baseStats },
      skills: cls.skills.slice(0, 2),
      equips: { weapon:null,helmet:null,chest:null,legs:null,gloves:null,boots:null,necklace:null,ring1:null,ring2:null,wings:null,mount:null },
      bag: [],
      maxBagSize: 50,
      hp: cls.baseStats.hp,
      mp: 100,
      maxMp: 100,
      killCount: 0,
      deathCount: 0,
      infamy: 0,
      pvpProtect: {},
      createdAt: Date.now(),
      lastLogin: Date.now(),
    }

    const addRes = await db.collection('roles').add({ data: role })
    role._id = addRes._id
    return { success: true, role }
  } catch (e) {
    return { success: false, msg: e.message }
  }
}
