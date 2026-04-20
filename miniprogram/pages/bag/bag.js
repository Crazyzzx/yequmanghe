// pages/bag/bag.js
const app = getApp()
const { equipItem, unequipItem, dropItem } = require('../../utils/roleManager')
const { calcFinalStats } = require('../../utils/battleEngine')

Page({
  data: {
    role: null,
    equips: {},
    bag: [],
    selectedItem: null,
    showItemDetail: false,
    filterQuality: 'all',
    finalStats: null,
    SLOTS: [
      { key: 'weapon',   name: '武器',  icon: '🗡️' },
      { key: 'helmet',   name: '头盔',  icon: '⛑️' },
      { key: 'chest',    name: '胸甲',  icon: '🛡️' },
      { key: 'legs',     name: '腿甲',  icon: '🦺' },
      { key: 'gloves',   name: '手套',  icon: '🧤' },
      { key: 'boots',    name: '靴子',  icon: '👢' },
      { key: 'necklace', name: '项链',  icon: '📿' },
      { key: 'ring1',    name: '戒指1', icon: '💍' },
      { key: 'ring2',    name: '戒指2', icon: '💍' },
      { key: 'wings',    name: '翅膀',  icon: '🪽' },
      { key: 'mount',    name: '坐骑',  icon: '🐉' },
    ],
    qualityFilters: [
      { key: 'all', name: '全部' },
      { key: 'red',    name: '神器', color: '#ff1744' },
      { key: 'yellow', name: '传说', color: '#ffd740' },
      { key: 'black',  name: '史诗', color: '#b39ddb' },
      { key: 'blue',   name: '精良', color: '#40c4ff' },
      { key: 'green',  name: '优秀', color: '#00e676' },
      { key: 'white',  name: '普通', color: '#ffffff' },
    ],
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const role = app.globalData.role
    if (!role) return
    const finalStats = calcFinalStats(role)

    // 构建装备槽数据（附加slot信息）
    const equips = {}
    this.data.SLOTS.forEach(slot => {
      equips[slot.key] = role.equips[slot.key] || null
    })

    // 过滤背包
    const filter = this.data.filterQuality
    const bag = filter === 'all'
      ? role.bag
      : role.bag.filter(e => e.qualityKey === filter)

    this.setData({ role, equips, bag, finalStats })
  },

  onFilterChange(e) {
    const key = e.currentTarget.dataset.key
    this.setData({ filterQuality: key }, () => this.loadData())
  },

  onTapBagItem(e) {
    const idx = e.currentTarget.dataset.idx
    const item = this.data.bag[idx]
    this.setData({ selectedItem: item, showItemDetail: true })
  },

  onTapEquipSlot(e) {
    const slotKey = e.currentTarget.dataset.slot
    const equip = this.data.equips[slotKey]
    if (equip) {
      this.setData({ selectedItem: { ...equip, fromSlot: slotKey }, showItemDetail: true })
    }
  },

  onEquipItem() {
    const role = app.globalData.role
    const item = this.data.selectedItem
    const result = equipItem(role, item.id)
    wx.showToast({ title: result.msg, icon: result.success ? 'success' : 'none' })
    app.globalData.role = role
    this.setData({ showItemDetail: false, selectedItem: null })
    this.loadData()
    this.syncToCloud(role)
  },

  onUnequipItem() {
    const role = app.globalData.role
    const item = this.data.selectedItem
    const result = unequipItem(role, item.fromSlot)
    wx.showToast({ title: result.msg, icon: result.success ? 'success' : 'none' })
    app.globalData.role = role
    this.setData({ showItemDetail: false, selectedItem: null })
    this.loadData()
  },

  onDropItem() {
    wx.showModal({
      title: '丢弃装备',
      content: `确定丢弃 ${this.data.selectedItem.name} 吗？此操作不可恢复`,
      success: (res) => {
        if (res.confirm) {
          const role = app.globalData.role
          dropItem(role, this.data.selectedItem.id)
          app.globalData.role = role
          this.setData({ showItemDetail: false, selectedItem: null })
          this.loadData()
        }
      }
    })
  },

  onCloseDetail() {
    this.setData({ showItemDetail: false, selectedItem: null })
  },

  async syncToCloud(role) {
    try {
      await wx.cloud.callFunction({ name: 'syncPosition', data: { role } })
    } catch (e) {}
  },
})
