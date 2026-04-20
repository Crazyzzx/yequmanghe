// 云函数 login/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  try {
    const res = await db.collection('roles').where({ openid: OPENID }).limit(1).get()
    if (res.data.length > 0) {
      // 更新最后登录时间
      await db.collection('roles').doc(res.data[0]._id).update({
        data: { lastLogin: Date.now() }
      })
      return { success: true, openid: OPENID, role: res.data[0] }
    }
    return { success: true, openid: OPENID, role: null }
  } catch (e) {
    return { success: false, error: e.message }
  }
}
