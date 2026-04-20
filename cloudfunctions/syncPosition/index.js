// 云函数 syncPosition/index.js
// 同步角色位置和状态到数据库
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const { role } = event

  try {
    // 查找角色
    const res = await db.collection('roles').where({ openid: OPENID }).limit(1).get()
    if (res.data.length === 0) return { success: false, msg: '角色不存在' }

    const docId = res.data[0]._id
    // 更新关键字段
    await db.collection('roles').doc(docId).update({
      data: {
        level:       role.level,
        exp:         role.exp,
        gold:        role.gold,
        diamond:     role.diamond,
        mapId:       role.mapId,
        posX:        role.posX,
        posY:        role.posY,
        stats:       role.stats,
        skills:      role.skills,
        equips:      role.equips,
        bag:         role.bag,
        hp:          role.hp,
        mp:          role.mp,
        killCount:   role.killCount,
        deathCount:  role.deathCount,
        infamy:      role.infamy,
        lastUpdate:  Date.now(),
      }
    })

    // 获取附近玩家（同地图，排除自己，最多20人）
    const nearbyRes = await db.collection('roles')
      .where({
        mapId: role.mapId,
        openid: db.command.neq(OPENID),
        lastUpdate: db.command.gt(Date.now() - 5 * 60 * 1000) // 5分钟内活跃
      })
      .limit(20)
      .field({ openid:1, name:1, classKey:1, classIcon:1, level:1, infamy:1, posX:1, posY:1, equips:1, bag:true })
      .get()

    return { success: true, nearbyPlayers: nearbyRes.data }
  } catch (e) {
    return { success: false, msg: e.message }
  }
}
