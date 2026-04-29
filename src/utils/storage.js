// 本地存储工具类 - 重构版本
import { getCurrentISOString } from './dateUtils'
import { toast } from './notification'

// 存储键名
const STORAGE_KEYS = {
  PLANTS: 'plant_care_plants',
  HISTORY: 'plant_care_history',
  CATEGORIES: 'plant_care_categories',
  BACKUP: 'plant_care_backup',
  SETTINGS: 'plant_care_settings'
}

// 默认分类
const DEFAULT_CATEGORIES = [
  { id: '1', name: '室内绿植' },
  { id: '2', name: '多肉植物' },
  { id: '3', name: '观花植物' },
  { id: '4', name: '观叶植物' }
]

// 默认设置
const DEFAULT_SETTINGS = {
  autoBackup: true,
  backupInterval: 24, // 小时
  lastBackupAt: null
}

// 存储容量警告阈值（字节）
const STORAGE_WARNING_THRESHOLD = 4 * 1024 * 1024 // 4MB

// ==================== 基础存储方法 ====================

/**
 * 获取存储使用量
 * @returns {number} 已使用的字节数
 */
function getStorageUsage() {
  let total = 0
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      total += localStorage.getItem(key).length * 2 // UTF-16 每个字符2字节
    }
  }
  return total
}

/**
 * 检查存储容量
 * @param {number} dataSize - 预估数据大小
 * @returns {boolean} 是否有足够空间
 */
function checkStorageCapacity(dataSize = 0) {
  const currentUsage = getStorageUsage()
  const estimatedUsage = currentUsage + dataSize
  
  if (estimatedUsage > STORAGE_WARNING_THRESHOLD) {
    console.warn(`存储使用量已接近阈值: ${(estimatedUsage / 1024 / 1024).toFixed(2)}MB`)
  }
  
  // localStorage 通常限制为5-10MB，这里做保守检查
  return estimatedUsage < 4.5 * 1024 * 1024 // 4.5MB
}

/**
 * 安全的JSON序列化
 * @param {any} data - 要序列化的数据
 * @returns {string|null} 序列化后的字符串，失败返回null
 */
function safeStringify(data) {
  try {
    return JSON.stringify(data)
  } catch (error) {
    console.error('JSON序列化失败:', error)
    return null
  }
}

/**
 * 安全的JSON解析
 * @param {string} str - 要解析的字符串
 * @param {any} defaultValue - 解析失败时的默认值
 * @returns {any} 解析后的数据或默认值
 */
function safeParse(str, defaultValue = []) {
  if (!str) return defaultValue
  
  try {
    return JSON.parse(str)
  } catch (error) {
    console.error('JSON解析失败:', error)
    // 尝试恢复数据
    try {
      // 简单的修复尝试
      const fixed = str.replace(/,\s*([\]}])/g, '$1')
      return JSON.parse(fixed)
    } catch {
      console.error('数据恢复失败，使用默认值')
      return defaultValue
    }
  }
}

/**
 * 从localStorage获取数据
 * @param {string} key - 存储键名
 * @param {any} defaultValue - 默认值
 * @returns {any} 解析后的数据
 */
function getData(key, defaultValue = []) {
  try {
    const data = localStorage.getItem(key)
    return safeParse(data, defaultValue)
  } catch (error) {
    console.error(`读取存储数据失败 [${key}]:`, error)
    return defaultValue
  }
}

/**
 * 保存数据到localStorage
 * @param {string} key - 存储键名
 * @param {any} data - 要保存的数据
 * @returns {boolean} 是否保存成功
 */
function saveData(key, data) {
  try {
    const jsonString = safeStringify(data)
    if (jsonString === null) {
      console.error('数据序列化失败，无法保存')
      return false
    }
    
    // 检查存储容量
    const dataSize = jsonString.length * 2
    if (!checkStorageCapacity(dataSize)) {
      console.error('存储空间不足')
      toast.warning('存储空间接近上限，请考虑清理数据')
      // 仍然尝试保存
    }
    
    localStorage.setItem(key, jsonString)
    return true
  } catch (error) {
    console.error(`保存数据失败 [${key}]:`, error)
    return false
  }
}

/**
 * 生成唯一ID
 * @returns {string} 唯一ID
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

// ==================== 数据验证方法 ====================

/**
 * 检查植物名称是否重复
 * @param {string} name - 植物名称
 * @param {string} excludeId - 需要排除的植物ID（用于更新时）
 * @returns {boolean} 是否重复
 */
function isPlantNameDuplicate(name, excludeId = null) {
  if (!name || typeof name !== 'string') return false
  
  const trimmedName = name.trim().toLowerCase()
  const plants = plantStorage.getAll()
  
  return plants.some(plant => {
    // 如果有排除ID，则跳过该ID
    if (excludeId && plant.id === excludeId) {
      return false
    }
    return plant.name.trim().toLowerCase() === trimmedName
  })
}

/**
 * 验证植物数据
 * @param {object} plant - 植物数据
 * @param {string} excludeId - 需要排除的植物ID（用于更新时）
 * @returns {object} 验证结果 { valid: boolean, errors: string[] }
 */
function validatePlant(plant, excludeId = null) {
  const errors = []
  
  if (!plant || typeof plant !== 'object') {
    errors.push('植物数据格式错误')
    return { valid: false, errors }
  }
  
  if (!plant.name || typeof plant.name !== 'string' || plant.name.trim() === '') {
    errors.push('植物名称不能为空')
  } else {
    // 检查名称重复
    if (isPlantNameDuplicate(plant.name, excludeId)) {
      errors.push(`植物名称"${plant.name.trim()}"已存在`)
    }
  }
  
  if (!plant.categoryId) {
    errors.push('请选择植物分类')
  }
  
  // 检查图片大小（base64编码的图片可能很大）
  if (plant.image && plant.image.length > 500000) { // 约500KB
    errors.push('图片文件过大，请选择较小的图片')
  }
  
  // 验证提醒天数
  if (plant.waterReminderDays !== null && plant.waterReminderDays !== undefined) {
    const days = Number(plant.waterReminderDays)
    if (isNaN(days) || days < 1 || days > 365) {
      errors.push('浇水提醒天数必须在1-365之间')
    }
  }
  
  if (plant.fertilizeReminderDays !== null && plant.fertilizeReminderDays !== undefined) {
    const days = Number(plant.fertilizeReminderDays)
    if (isNaN(days) || days < 1 || days > 365) {
      errors.push('施肥提醒天数必须在1-365之间')
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  }
}

/**
 * 验证历史记录数据
 * @param {object} record - 历史记录数据
 * @returns {object} 验证结果
 */
function validateHistoryRecord(record) {
  const errors = []
  
  if (!record || typeof record !== 'object') {
    errors.push('历史记录数据格式错误')
    return { valid: false, errors }
  }
  
  if (!record.plantId) {
    errors.push('缺少植物ID')
  }
  
  if (!record.type || !['water', 'fertilize'].includes(record.type)) {
    errors.push('历史记录类型错误')
  }
  
  return {
    valid: errors.length === 0,
    errors
  }
}

// ==================== 备份功能 ====================

/**
 * 创建完整数据备份
 * @returns {object} 备份数据
 */
function createBackup() {
  const plants = getData(STORAGE_KEYS.PLANTS, [])
  const history = getData(STORAGE_KEYS.HISTORY, [])
  const categories = getData(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES)
  
  const backup = {
    version: '1.0',
    createdAt: getCurrentISOString(),
    data: {
      plants,
      history,
      categories
    }
  }
  
  return backup
}

/**
 * 保存备份到本地存储
 * @param {object} backup - 备份数据
 * @returns {boolean} 是否成功
 */
function saveBackup(backup) {
  // 获取现有备份列表
  const backups = getData(STORAGE_KEYS.BACKUP, [])
  
  // 最多保留5个备份
  if (backups.length >= 5) {
    backups.shift()
  }
  
  backups.push(backup)
  return saveData(STORAGE_KEYS.BACKUP, backups)
}

/**
 * 执行自动备份
 */
function performAutoBackup() {
  const settings = getData(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)
  
  if (!settings.autoBackup) {
    return
  }
  
  const now = new Date()
  const lastBackup = settings.lastBackupAt ? new Date(settings.lastBackupAt) : null
  
  // 检查是否需要备份（根据设置的间隔）
  let shouldBackup = false
  
  if (!lastBackup) {
    shouldBackup = true
  } else {
    const hoursSinceLastBackup = (now - lastBackup) / (1000 * 60 * 60)
    shouldBackup = hoursSinceLastBackup >= settings.backupInterval
  }
  
  if (shouldBackup) {
    const backup = createBackup()
    const saved = saveBackup(backup)
    
    if (saved) {
      settings.lastBackupAt = getCurrentISOString()
      saveData(STORAGE_KEYS.SETTINGS, settings)
      console.log('自动备份已完成')
    }
  }
}

/**
 * 导出数据为JSON文件
 * @returns {boolean} 是否成功
 */
export function exportData() {
  try {
    const backup = createBackup()
    const jsonString = safeStringify(backup)
    
    if (!jsonString) {
      toast.error('数据导出失败')
      return false
    }
    
    // 创建下载链接
    const blob = new Blob([jsonString], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `plant-care-backup-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    toast.success('数据导出成功')
    return true
  } catch (error) {
    console.error('导出数据失败:', error)
    toast.error('数据导出失败')
    return false
  }
}

/**
 * 从文件导入数据
 * @param {File} file - JSON文件
 * @returns {Promise<boolean>} 是否成功
 */
export function importData(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.name.endsWith('.json')) {
      toast.error('请选择有效的JSON备份文件')
      reject(new Error('无效的文件格式'))
      return
    }
    
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const backup = safeParse(e.target.result, null)
        
        if (!backup || !backup.data) {
          toast.error('备份文件格式错误')
          reject(new Error('备份文件格式错误'))
          return
        }
        
        // 验证数据
        const { plants, history, categories } = backup.data
        
        if (!Array.isArray(plants) || !Array.isArray(history) || !Array.isArray(categories)) {
          toast.error('备份数据格式错误')
          reject(new Error('备份数据格式错误'))
          return
        }
        
        // 保存数据
        saveData(STORAGE_KEYS.PLANTS, plants)
        saveData(STORAGE_KEYS.HISTORY, history)
        saveData(STORAGE_KEYS.CATEGORIES, categories)
        
        toast.success('数据导入成功')
        resolve(true)
      } catch (error) {
        console.error('导入数据失败:', error)
        toast.error('数据导入失败')
        reject(error)
      }
    }
    
    reader.onerror = () => {
      toast.error('读取文件失败')
      reject(new Error('读取文件失败'))
    }
    
    reader.readAsText(file)
  })
}

// ==================== 初始化 ====================

/**
 * 初始化默认数据
 */
function initializeDefaults() {
  // 初始化分类
  const categories = getData(STORAGE_KEYS.CATEGORIES, null)
  if (!categories || categories.length === 0) {
    saveData(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES)
  }
  
  // 初始化植物列表
  const plants = getData(STORAGE_KEYS.PLANTS, null)
  if (plants === null) {
    saveData(STORAGE_KEYS.PLANTS, [])
  }
  
  // 初始化历史记录
  const history = getData(STORAGE_KEYS.HISTORY, null)
  if (history === null) {
    saveData(STORAGE_KEYS.HISTORY, [])
  }
  
  // 初始化设置
  const settings = getData(STORAGE_KEYS.SETTINGS, null)
  if (settings === null) {
    saveData(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)
  }
  
  // 尝试执行自动备份
  performAutoBackup()
}

// ==================== 植物相关操作 ====================

export const plantStorage = {
  /**
   * 获取所有植物
   * @returns {Array} 植物列表
   */
  getAll() {
    return getData(STORAGE_KEYS.PLANTS, [])
  },
  
  /**
   * 根据ID获取植物
   * @param {string} id - 植物ID
   * @returns {object|null} 植物对象或null
   */
  getById(id) {
    if (!id) return null
    const plants = this.getAll()
    return plants.find(plant => plant.id === id) || null
  },
  
  /**
   * 根据分类获取植物
   * @param {string} categoryId - 分类ID
   * @returns {Array} 植物列表
   */
  getByCategory(categoryId) {
    if (!categoryId) return []
    const plants = this.getAll()
    return plants.filter(plant => plant.categoryId === categoryId)
  },
  
  /**
   * 添加植物
   * @param {object} plantData - 植物数据
   * @returns {object|null} 新添加的植物对象或null
   */
  add(plantData) {
    // 验证数据
    const validation = validatePlant(plantData)
    if (!validation.valid) {
      console.error('植物数据验证失败:', validation.errors)
      toast.error(validation.errors[0] || '数据验证失败')
      return null
    }
    
    // 准备数据
    const newPlant = {
      id: generateId(),
      name: plantData.name.trim(),
      categoryId: plantData.categoryId,
      image: plantData.image || '',
      waterReminderDays: plantData.waterReminderDays ? Number(plantData.waterReminderDays) : null,
      fertilizeReminderDays: plantData.fertilizeReminderDays ? Number(plantData.fertilizeReminderDays) : null,
      notes: plantData.notes ? plantData.notes.trim() : '',
      createdAt: getCurrentISOString(),
      lastWateredAt: null,
      lastFertilizedAt: null
    }
    
    // 保存
    const plants = this.getAll()
    plants.push(newPlant)
    
    if (saveData(STORAGE_KEYS.PLANTS, plants)) {
      // 自动备份
      performAutoBackup()
      return newPlant
    }
    
    return null
  },
  
  /**
   * 更新植物
   * @param {string} id - 植物ID
   * @param {object} updates - 更新的数据
   * @returns {object|null} 更新后的植物对象或null
   */
  update(id, updates) {
    if (!id) return null
    
    const plants = this.getAll()
    const index = plants.findIndex(plant => plant.id === id)
    
    if (index === -1) {
      console.error(`植物不存在: ${id}`)
      return null
    }
    
    // 合并数据并验证（排除当前ID用于名称重复检查）
    const updatedPlant = { ...plants[index], ...updates }
    const validation = validatePlant(updatedPlant, id)
    
    if (!validation.valid) {
      console.error('植物数据验证失败:', validation.errors)
      toast.error(validation.errors[0] || '数据验证失败')
      return null
    }
    
    plants[index] = updatedPlant
    
    if (saveData(STORAGE_KEYS.PLANTS, plants)) {
      performAutoBackup()
      return plants[index]
    }
    
    return null
  },
  
  /**
   * 删除植物
   * @param {string} id - 植物ID
   * @returns {boolean} 是否成功
   */
  delete(id) {
    if (!id) return false
    
    const plants = this.getAll()
    const filteredPlants = plants.filter(plant => plant.id !== id)
    
    if (saveData(STORAGE_KEYS.PLANTS, filteredPlants)) {
      // 同时删除相关历史记录
      const history = historyStorage.getAll()
      const filteredHistory = history.filter(record => record.plantId !== id)
      saveData(STORAGE_KEYS.HISTORY, filteredHistory)
      
      performAutoBackup()
      return true
    }
    
    return false
  }
}

// ==================== 分类相关操作 ====================

export const categoryStorage = {
  /**
   * 获取所有分类
   * @returns {Array} 分类列表
   */
  getAll() {
    return getData(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES)
  },
  
  /**
   * 根据ID获取分类
   * @param {string} id - 分类ID
   * @returns {object|null} 分类对象或null
   */
  getById(id) {
    if (!id) return null
    const categories = this.getAll()
    return categories.find(c => c.id === id) || null
  },
  
  /**
   * 检查分类是否存在
   * @param {string} id - 分类ID
   * @returns {boolean} 是否存在
   */
  exists(id) {
    return this.getById(id) !== null
  },
  
  /**
   * 添加分类
   * @param {string} name - 分类名称
   * @returns {object|null} 新分类对象或null
   */
  add(name) {
    if (!name || typeof name !== 'string' || name.trim() === '') {
      toast.error('分类名称不能为空')
      return null
    }
    
    const categories = this.getAll()
    
    // 检查名称是否重复
    const nameExists = categories.some(c => c.name.trim().toLowerCase() === name.trim().toLowerCase())
    if (nameExists) {
      toast.error('分类名称已存在')
      return null
    }
    
    const newCategory = {
      id: generateId(),
      name: name.trim()
    }
    
    categories.push(newCategory)
    
    if (saveData(STORAGE_KEYS.CATEGORIES, categories)) {
      performAutoBackup()
      return newCategory
    }
    
    return null
  },
  
  /**
   * 删除分类
   * @param {string} id - 分类ID
   * @returns {boolean} 是否成功
   */
  delete(id) {
    if (!id) return false
    
    const categories = this.getAll()
    
    // 不能删除最后一个分类
    if (categories.length <= 1) {
      toast.error('至少需要保留一个分类')
      return false
    }
    
    const filteredCategories = categories.filter(category => category.id !== id)
    
    if (saveData(STORAGE_KEYS.CATEGORIES, filteredCategories)) {
      // 将该分类下的植物移到默认分类（第一个分类）
      const defaultCategory = filteredCategories[0]
      if (defaultCategory) {
        const plants = plantStorage.getAll()
        let updated = false
        
        plants.forEach(plant => {
          if (plant.categoryId === id) {
            plant.categoryId = defaultCategory.id
            updated = true
          }
        })
        
        if (updated) {
          saveData(STORAGE_KEYS.PLANTS, plants)
        }
      }
      
      performAutoBackup()
      return true
    }
    
    return false
  }
}

// ==================== 历史记录相关操作 ====================

export const historyStorage = {
  /**
   * 获取所有历史记录
   * @returns {Array} 历史记录列表
   */
  getAll() {
    return getData(STORAGE_KEYS.HISTORY, [])
  },
  
  /**
   * 根据植物ID获取历史记录
   * @param {string} plantId - 植物ID
   * @returns {Array} 历史记录列表（按时间倒序）
   */
  getByPlantId(plantId) {
    if (!plantId) return []
    
    const history = this.getAll()
    return history
      .filter(record => record.plantId === plantId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  },
  
  /**
   * 添加历史记录
   * @param {object} recordData - 历史记录数据
   * @returns {object|null} 新记录对象或null
   */
  add(recordData) {
    // 验证数据
    const validation = validateHistoryRecord(recordData)
    if (!validation.valid) {
      console.error('历史记录验证失败:', validation.errors)
      return null
    }
    
    const newRecord = {
      id: generateId(),
      plantId: recordData.plantId,
      type: recordData.type,
      notes: recordData.notes ? recordData.notes.trim() : '',
      createdAt: getCurrentISOString()
    }
    
    const history = this.getAll()
    history.push(newRecord)
    
    if (saveData(STORAGE_KEYS.HISTORY, history)) {
      performAutoBackup()
      return newRecord
    }
    
    return null
  }
}

// ==================== 设置相关操作 ====================

export const settingsStorage = {
  /**
   * 获取设置
   * @returns {object} 设置对象
   */
  get() {
    return { ...DEFAULT_SETTINGS, ...getData(STORAGE_KEYS.SETTINGS, {}) }
  },
  
  /**
   * 更新设置
   * @param {object} updates - 更新的设置
   * @returns {object} 更新后的设置
   */
  update(updates) {
    const current = this.get()
    const updated = { ...current, ...updates }
    
    if (saveData(STORAGE_KEYS.SETTINGS, updated)) {
      return updated
    }
    
    return current
  }
}

// 初始化
initializeDefaults()

// 导出备份功能
export const backup = {
  create: createBackup,
  save: saveBackup,
  export: exportData,
  import: importData,
  auto: performAutoBackup,
  getList: () => getData(STORAGE_KEYS.BACKUP, [])
}
