// pages/index/index.js
const app = getApp()
const { MAPS } = require('../../data/gameConfig')
const { calcFinalStats } = require('../../utils/battleEngine')
const { getExpRequired } = require('../../utils/roleManager')

Page({
  data: {
    role: null,
    finalStats: null,
    currentMap: null,
    expPercent: 0,
    hpPercent: 100,
    infamyLevel: '',
  },

  onShow() {
    this.loadRole()
  },

  loadRole() {
    const role = app.globalData.role
    if (!role) {
      wx.redirectTo({ url: '/pages/login/login' })
      return
    }
    const finalStats = calcFinalStats(role)
    const currentMap = MAPS.find(m => m.id === role.mapId) || MAPS[0]
    const expRequired = getExpRequired(role.level)
    const expPercent = Math.min(100, Math.floor((role.exp / expRequired) * 100))
    const hpPercent = Math.floor((role.hp / finalStats.hp) * 100)

    let infamyLevel = ''
    if (role.infamy >= 100) infamyLevel = '🔴 红名通缉'
    else if (role.infamy >= 50) infamyLevel = '🟠 橙名警告'
    else if (role.infamy >= 20) infamyLevel = '🟡 黄名注意'

    this.setData({ role, finalStats, currentMap, expPercent, hpPercent, infamyLevel })
  },

  onGoMap() {
    wx.switchTab({ url: '/pages/map/map' })
  },

  onGoRest() {
    // 回到安全区休息，恢复HP
    const role = app.globalData.role
    const finalStats = calcFinalStats(role)
    role.hp = finalStats.hp
    role.mp = role.maxMp
    app.globalData.role = role
    wx.showToast({ title: '已在安全区休息，HP/MP已恢复', icon: 'success' })
    this.loadRole()
  },

  onGoBag() {
    wx.switchTab({ url: '/pages/bag/bag' })
  },
})
