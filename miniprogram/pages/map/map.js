// pages/map/map.js
const app = getApp()
const { MAPS } = require('../../data/gameConfig')
const { simulatePvEBattle } = require('../../utils/battleEngine')
const { addExp } = require('../../utils/roleManager')

Page({
  data: {
    maps: MAPS,
    currentMapId: 'newbie_village',
    currentMap: null,
    nearbyPlayers: [],      // 附近玩家
    fighting: false,
    battleResult: null,
    showBattleModal: false,
    showPvpModal: false,
    targetPlayer: null,
    showLootModal: false,
    lootItems: [],
    pvpResult: null,
    showMapSelect: false,
  },

  onShow() {
    const role = app.globalData.role
    if (!role) return
    const mapId = role.mapId || 'newbie_village'
    const currentMap = MAPS.find(m => m.id === mapId)
    this.setData({ currentMapId: mapId, currentMap })
    this.loadNearbyPlayers()
  },

  // 模拟附近玩家（实际从云端获取）
  async loadNearbyPlayers() {
    // 真实项目中调用云函数 syncPosition 获取附近玩家
    // 这里用模拟数据演示
    const mockPlayers = [
      { openid: 'mock1', name: '影之刃', classKey: 'assassin', classIcon: '🗡️', level: 15, infamy: 5,
        equips: { weapon: { id: 'w1', name: '精钢剑(Lv.12)', qualityKey: 'blue', qualityColor: '#40c4ff', slotIcon: '🗡️' } } },
      { openid: 'mock2', name: '铁壁守护', classKey: 'warrior', classIcon: '⚔️', level: 8, infamy: 0,
        equips: { chest: { id: 'c1', name: '锁甲(Lv.8)', qualityKey: 'green', qualityColor: '#00e676', slotIcon: '🛡️' } } },
    ]
    this.setData({ nearbyPlayers: mockPlayers })
  },

  // 切换地图
  onSelectMap(e) {
    const mapId = e.currentTarget.dataset.id
    const role = app.globalData.role
    const map = MAPS.find(m => m.id === mapId)
    if (!map) return
    role.mapId = mapId
    app.globalData.role = role
    const currentMap = map
    this.setData({ currentMapId: mapId, currentMap, showMapSelect: false })
    wx.showToast({ title: `进入 ${map.name}`, icon: 'success' })
  },

  onToggleMapSelect() {
    this.setData({ showMapSelect: !this.data.showMapSelect })
  },

  // 攻击怪物
  onAttackMonster(e) {
    const idx = e.currentTarget.dataset.idx
    const role = app.globalData.role
    const map = this.data.currentMap
    if (!map || !role) return

    if (role.hp <= 0) {
      wx.showToast({ title: '血量不足，请先休息', icon: 'none' })
      return
    }

    this.setData({ fighting: true })
    const monster = map.monsters[idx]

    setTimeout(() => {
      const result = simulatePvEBattle(role, monster, map)

      if (result.win) {
        // 更新角色状态
        role.hp = Math.max(1, result.remainHp)
        const expLogs = addExp(role, result.expGain)
        role.gold += result.goldGain
        if (result.droppedEquip) {
          if (role.bag.length < role.maxBagSize) {
            role.bag.push(result.droppedEquip)
          }
        }
        app.globalData.role = role
        // 同步到云端
        this.syncRoleToCloud(role)
      } else {
        role.hp = 1
        role.mapId = 'newbie_village'
        app.globalData.role = role
      }

      this.setData({
        fighting: false,
        battleResult: result,
        showBattleModal: true,
      })
    }, 800)
  },

  onCloseBattleModal() {
    this.setData({ showBattleModal: false, battleResult: null })
    this.onShow()
  },

  // 发起PvP
  onChallenge(e) {
    const idx = e.currentTarget.dataset.idx
    const target = this.data.nearbyPlayers[idx]
    this.setData({ showPvpModal: true, targetPlayer: target })
  },

  async onConfirmPvp() {
    const { simulatePvPBattle } = require('../../utils/battleEngine')
    const { lootFromDefeated } = require('../../utils/roleManager')
    const role = app.globalData.role
    const target = this.data.targetPlayer

    // 等级差保护（差值超过20不能获得装备）
    const levelDiff = role.level - target.level
    const canLoot = Math.abs(levelDiff) <= 20

    const result = simulatePvPBattle(role, target)

    if (result.attackerWin) {
      role.hp = Math.max(1, Math.floor(result.attackerRemainHp))
      // 收集败者可选装备列表
      const lootItems = []
      Object.entries(target.equips || {}).forEach(([slot, equip]) => {
        if (equip) lootItems.push({ ...equip, fromSlot: slot })
      })
      ;(target.bag || []).forEach(equip => lootItems.push(equip))

      app.globalData.role = role
      this.setData({
        pvpResult: { ...result, canLoot, winnerName: role.name },
        lootItems: canLoot ? lootItems : [],
        showPvpModal: false,
        showLootModal: true,
      })
    } else {
      role.hp = 1
      role.mapId = 'newbie_village'
      app.globalData.role = role
      wx.showToast({ title: `被 ${target.name} 击败，回到安全区`, icon: 'none' })
      this.setData({ showPvpModal: false })
      this.onShow()
    }
  },

  onCancelPvp() {
    this.setData({ showPvpModal: false, targetPlayer: null })
  },

  onSelectLoot(e) {
    const equipId = e.currentTarget.dataset.id
    const { lootFromDefeated } = require('../../utils/roleManager')
    const role = app.globalData.role
    const target = this.data.targetPlayer
    const result = lootFromDefeated(role, target, equipId)
    if (result.success) {
      wx.showToast({ title: result.msg, icon: 'success' })
    }
    app.globalData.role = role
    this.setData({ showLootModal: false, lootItems: [], pvpResult: null })
    this.syncRoleToCloud(role)
  },

  onSkipLoot() {
    this.setData({ showLootModal: false, lootItems: [], pvpResult: null })
  },

  async syncRoleToCloud(role) {
    try {
      await wx.cloud.callFunction({
        name: 'syncPosition',
        data: { role }
      })
    } catch (e) {}
  },
})
