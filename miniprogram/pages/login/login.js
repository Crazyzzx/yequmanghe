// pages/login/login.js
const app = getApp()

Page({
  data: {
    loading: false,
  },

  onLoad() {
    // 检查是否已有角色
    this.checkExistingRole()
  },

  async checkExistingRole() {
    this.setData({ loading: true })
    try {
      const res = await wx.cloud.callFunction({ name: 'login' })
      if (res.result && res.result.role) {
        app.globalData.role = res.result.role
        app.globalData.openid = res.result.openid
        wx.switchTab({ url: '/pages/index/index' })
      } else {
        this.setData({ loading: false })
      }
    } catch (e) {
      this.setData({ loading: false })
    }
  },

  onEnterGame() {
    wx.navigateTo({ url: '/pages/create-role/create-role' })
  },
})
