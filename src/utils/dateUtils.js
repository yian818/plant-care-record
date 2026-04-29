// 日期工具类 - 统一处理日期格式和兼容性

/**
 * 获取当前日期的ISO字符串（兼容所有浏览器）
 * @returns {string} ISO格式的日期字符串
 */
export function getCurrentISOString() {
  return new Date().toISOString()
}

/**
 * 解析日期字符串为Date对象（兼容各种格式）
 * @param {string|Date} dateStr - 日期字符串或Date对象
 * @returns {Date|null} 解析后的Date对象，失败返回null
 */
export function parseDate(dateStr) {
  if (!dateStr) return null
  
  if (dateStr instanceof Date) {
    return isNaN(dateStr.getTime()) ? null : dateStr
  }
  
  // 尝试直接解析
  const date = new Date(dateStr)
  if (!isNaN(date.getTime())) {
    return date
  }
  
  // 尝试解析常见的中文格式
  const patterns = [
    /^(\d{4})-(\d{1,2})-(\d{1,2})$/,
    /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/,
    /^(\d{1,2})-(\d{1,2})-(\d{4})$/,
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,
    /^(\d{4})年(\d{1,2})月(\d{1,2})日$/
  ]
  
  for (const pattern of patterns) {
    const match = dateStr.match(pattern)
    if (match) {
      // 根据不同的模式提取年、月、日
      let year, month, day
      
      if (pattern.source.includes('年') || 
          pattern.source.startsWith('/^(\\d{4})')) {
        // 年在前的格式
        year = parseInt(match[1])
        month = parseInt(match[2]) - 1
        day = parseInt(match[3])
      } else {
        // 日在前的格式
        day = parseInt(match[1])
        month = parseInt(match[2]) - 1
        year = parseInt(match[3])
      }
      
      const parsedDate = new Date(year, month, day)
      if (!isNaN(parsedDate.getTime())) {
        return parsedDate
      }
    }
  }
  
  return null
}

/**
 * 格式化日期为显示字符串
 * @param {string|Date} dateStr - 日期字符串或Date对象
 * @param {string} format - 格式字符串（默认：友好格式）
 * @returns {string} 格式化后的日期字符串
 */
export function formatDate(dateStr, format = 'friendly') {
  const date = parseDate(dateStr)
  if (!date) return ''
  
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const dateDay = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  
  const diffDays = Math.floor((today - dateDay) / (1000 * 60 * 60 * 24))
  
  switch (format) {
    case 'friendly':
      // 友好格式：今天、昨天、X天前
      if (diffDays === 0) {
        const diffHours = Math.floor((now - date) / (1000 * 60 * 60))
        if (diffHours === 0) {
          const diffMinutes = Math.floor((now - date) / (1000 * 60))
          return diffMinutes <= 1 ? '刚刚' : `${diffMinutes}分钟前`
        }
        return `${diffHours}小时前`
      }
      if (diffDays === 1) return '昨天'
      if (diffDays < 7) return `${diffDays}天前`
      if (diffDays < 30) return `${Math.floor(diffDays / 7)}周前`
      // 超过一个月显示完整日期
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    
    case 'date':
      // 仅日期：YYYY-MM-DD
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    
    case 'time':
      // 仅时间：HH:mm
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    
    case 'datetime':
      // 完整日期时间：YYYY-MM-DD HH:mm
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    
    case 'group':
      // 用于分组显示：今天、昨天、X月X日 星期X
      if (diffDays === 0) return '今天'
      if (diffDays === 1) return '昨天'
      
      const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      const month = date.getMonth() + 1
      const day = date.getDate()
      const weekDay = weekDays[date.getDay()]
      return `${month}月${day}日 ${weekDay}`
    
    default:
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }
}

/**
 * 计算两个日期之间的天数差
 * @param {string|Date} date1 - 第一个日期
 * @param {string|Date} date2 - 第二个日期（默认：今天）
 * @returns {number} 天数差（date2 - date1）
 */
export function daysBetween(date1, date2 = new Date()) {
  const d1 = parseDate(date1)
  const d2 = parseDate(date2)
  
  if (!d1 || !d2) return 0
  
  const day1 = new Date(d1.getFullYear(), d1.getMonth(), d1.getDate())
  const day2 = new Date(d2.getFullYear(), d2.getMonth(), d2.getDate())
  
  return Math.floor((day2 - day1) / (1000 * 60 * 60 * 24))
}

/**
 * 添加天数到日期
 * @param {string|Date} date - 基础日期
 * @param {number} days - 要添加的天数（可以是负数）
 * @returns {Date} 新的日期对象
 */
export function addDays(date, days) {
  const d = parseDate(date)
  if (!d) return new Date()
  
  const result = new Date(d)
  result.setDate(result.getDate() + days)
  return result
}

/**
 * 检查日期是否过期（相对于今天）
 * @param {string|Date} date - 要检查的日期
 * @returns {boolean} 是否过期
 */
export function isOverdue(date) {
  const d = parseDate(date)
  if (!d) return false
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  return d < today
}

/**
 * 获取提醒状态文本
 * @param {string|Date} lastDate - 上次操作日期
 * @param {number} reminderDays - 提醒周期（天）
 * @returns {string} 提醒状态文本
 */
export function getReminderStatus(lastDate, reminderDays) {
  if (!reminderDays || reminderDays <= 0) return ''
  
  const now = new Date()
  const baseDate = lastDate ? parseDate(lastDate) : now
  
  if (!baseDate) return ''
  
  const nextDate = addDays(baseDate, reminderDays)
  const diffDays = Math.ceil((nextDate - now) / (1000 * 60 * 60 * 24))
  
  if (diffDays <= 0) return '已过期'
  if (diffDays === 1) return '明天'
  if (diffDays <= 3) return `${diffDays}天后`
  return ''
}

/**
 * 检查提醒是否过期
 * @param {string|Date} lastDate - 上次操作日期
 * @param {number} reminderDays - 提醒周期（天）
 * @param {string|Date} createDate - 创建日期（默认使用lastDate）
 * @returns {boolean} 是否过期
 */
export function isReminderOverdue(lastDate, reminderDays, createDate) {
  if (!reminderDays || reminderDays <= 0) return false
  
  const baseDate = lastDate ? parseDate(lastDate) : parseDate(createDate)
  if (!baseDate) return false
  
  const nextDate = addDays(baseDate, reminderDays)
  return isOverdue(nextDate)
}

export default {
  getCurrentISOString,
  parseDate,
  formatDate,
  daysBetween,
  addDays,
  isOverdue,
  getReminderStatus,
  isReminderOverdue
}
