// pages/create-role/create-role.js
const app = getApp()
const { CLASSES } = require('../../data/gameConfig')
const { createRole } = require('../../utils/roleManager')

Page({
  data: {
    classes: Object.values(CLASSES),
    selectedClass: null,
    roleName: '',
    step: 1, // 1:选职业 2:取名
    creating: false,
  },

  onSelectClass(e) {
    const key = e.currentTarget.dataset.key
    this.setData({ selectedClass: key })
  },

  onNextStep() {
    if (!this.data.selectedClass) {
      wx.showToast({ title: '请先选择职业', icon: 'none' })
      return
    }
    this.setData({ step: 2 })
  },

  onNameInput(e) {
    this.setData({ roleName: e.detail.value })
  },

  async onCreateRole() {
    const name = this.data.roleName.trim()
    if (!name || name.length < 2 || name.length > 8) {
      wx.showToast({ title: '角色名需2-8个字符', icon: 'none' })
      return
    }
    this.setData({ creating: true })
    try {
      const res = await wx.cloud.callFunction({
        name: 'createRole',
        data: { name, classKey: this.data.selectedClass }
      })
      if (res.result && res.result.success) {
        app.globalData.role = res.result.role
        wx.showToast({ title: '创建成功！', icon: 'success' })
        setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 1200)
      } else {
        wx.showToast({ title: res.result.msg || '创建失败', icon: 'none' })
        this.setData({ creating: false })
      }
    } catch (e) {
      wx.showToast({ title: '网络错误', icon: 'none' })
      this.setData({ creating: false })
    }
  },

  onBack() {
    if (this.data.step === 2) {
      this.setData({ step: 1 })
    } else {
      wx.navigateBack()
    }
  },

  getClassDetail(key) {
    return CLASSES[key ? key.toUpperCase() : ''] || {}
  },
})
