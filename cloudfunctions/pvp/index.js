// 云函数 pvp/index.js
// PvP战斗结果校验 + 战利品处理（服务端计算，防止作弊）
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const { targetOpenid, selectedEquipId } = event

  try {
    // 获取双方角色
    const [atkRes, defRes] = await Promise.all([
      db.collection('roles').where({ openid: OPENID }).limit(1).get(),
      db.collection('roles').where({ openid: targetOpenid }).limit(1).get(),
    ])
    if (!atkRes.data.length || !defRes.data.length) {
      return { success: false, msg: '角色不存在' }
    }

    const attacker = atkRes.data[0]
    const defender = defRes.data[0]

    // 等级差保护
    const levelDiff = Math.abs(attacker.level - defender.level)
    const canLoot = levelDiff <= 20

    // PvP限制：同一对手每天限3次
    const today = new Date().toDateString()
    const pvpKey = `${targetOpenid}_${today}`
    const pvpCount = (attacker.pvpProtect || {})[pvpKey] || 0
    if (pvpCount >= 3) {
      return { success: false, msg: '今日对该玩家的挑战次数已达上限' }
    }

    // 简化战斗计算（云函数版）
    const atkHp = attacker.stats.hp + (attacker.level * 10)
    const defHp = defender.stats.hp + (defender.level * 10)
    const atkPower = attacker.stats.atk - defender.stats.def * 0.5
    const defPower = defender.stats.atk - attacker.stats.def * 0.5

    const atkTurns = defHp / Math.max(1, atkPower)
    const defTurns = atkHp / Math.max(1, defPower)
    const attackerWin = atkTurns <= defTurns

    const battleLog = [`${attacker.name} 向 ${defender.name} 发起挑战！`]

    if (attackerWin) {
      battleLog.push(`${attacker.name} 取得胜利！`)

      // 更新攻击者状态
      const newPvpProtect = { ...(attacker.pvpProtect || {}), [pvpKey]: pvpCount + 1 }
      await db.collection('roles').doc(attacker._id).update({
        data: {
          killCount: db.command.inc(1),
          infamy: db.command.inc(10),
          pvpProtect: newPvpProtect,
        }
      })

      // 处理战利品
      let lootedEquip = null
      if (canLoot && selectedEquipId) {
        // 从败者装备/背包中查找
        let found = false
        const defenderEquips = defender.equips || {}
        for (const [slot, equip] of Object.entries(defenderEquips)) {
          if (equip && equip.id === selectedEquipId) {
            lootedEquip = equip
            defenderEquips[slot] = null
            found = true
            break
          }
        }
        if (!found) {
          const bagIdx = (defender.bag || []).findIndex(e => e.id === selectedEquipId)
          if (bagIdx !== -1) {
            lootedEquip = defender.bag[bagIdx]
            defender.bag.splice(bagIdx, 1)
            found = true
          }
        }
        if (lootedEquip) {
          // 更新败者
          await db.collection('roles').doc(defender._id).update({
            data: { equips: defenderEquips, bag: defender.bag, deathCount: db.command.inc(1), mapId: 'newbie_village', hp: 1 }
          })
          // 添加战利品到胜者背包
          await db.collection('roles').doc(attacker._id).update({
            data: { bag: db.command.push(lootedEquip) }
          })
        }
      } else {
        await db.collection('roles').doc(defender._id).update({
          data: { deathCount: db.command.inc(1), mapId: 'newbie_village', hp: 1 }
        })
      }

      return { success: true, attackerWin: true, battleLog, lootedEquip, canLoot }
    } else {
      battleLog.push(`${attacker.name} 被击败！`)
      await db.collection('roles').doc(attacker._id).update({
        data: { deathCount: db.command.inc(1), mapId: 'newbie_village', hp: 1 }
      })
      return { success: true, attackerWin: false, battleLog }
    }
  } catch (e) {
    return { success: false, msg: e.message }
  }
}
