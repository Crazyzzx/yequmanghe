// app.js
App({
  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        env: 'your-cloud-env-id',
        traceUser: true,
      })
    }
    this.globalData = {}
  },

  globalData: {
    userInfo: null,
    role: null,       // 当前角色信息
    openid: '',
  }
})
