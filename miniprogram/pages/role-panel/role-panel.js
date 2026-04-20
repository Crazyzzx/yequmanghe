// pages/role-panel/role-panel.js
const app = getApp()
const { CLASSES, SKILLS, MAPS } = require('../../data/gameConfig')
const { calcFinalStats } = require('../../utils/battleEngine')
const { getExpRequired } = require('../../utils/roleManager')

Page({
  data: {
    role: null,
    finalStats: null,
    cls: null,
    expRequired: 0,
    expPercent: 0,
    skillList: [],
    tab: 'stats',  // stats | skills | rank
    SLOTS: [
      { key: 'weapon', icon: '🗡️', name: '武器' },
      { key: 'helmet', icon: '⛑️', name: '头盔' },
      { key: 'chest',  icon: '🛡️', name: '胸甲' },
      { key: 'legs',   icon: '🦺', name: '腿甲' },
      { key: 'gloves', icon: '🧤', name: '手套' },
      { key: 'boots',  icon: '👢', name: '靴子' },
      { key: 'necklace',icon:'📿', name: '项链' },
      { key: 'ring1',  icon: '💍', name: '戒指1' },
      { key: 'ring2',  icon: '💍', name: '戒指2' },
      { key: 'wings',  icon: '🪽', name: '翅膀' },
      { key: 'mount',  icon: '🐉', name: '坐骑' },
    ],
  },

  onShow() {
    this.loadRole()
  },

  loadRole() {
    const role = app.globalData.role
    if (!role) return
    const finalStats = calcFinalStats(role)
    const cls = CLASSES[role.classKey.toUpperCase()]
    const expRequired = getExpRequired(role.level)
    const expPercent = Math.min(100, Math.floor((role.exp / expRequired) * 100))

    // 技能列表
    const skillList = (role.skills || []).map(key => ({
      ...SKILLS[key],
      key,
      locked: false,
    }))
    // 未解锁技能
    if (cls) {
      cls.skills.forEach(key => {
        if (!(role.skills || []).includes(key)) {
          skillList.push({ ...SKILLS[key], key, locked: true })
        }
      })
    }

    this.setData({ role, finalStats, cls, expRequired, expPercent, skillList })
  },

  onSwitchTab(e) {
    this.setData({ tab: e.currentTarget.dataset.tab })
  },
})
