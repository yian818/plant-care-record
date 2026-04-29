<template>
  <div class="history-view">
    <div class="page-header">
      <h2>养护历史</h2>
      <p>查看所有绿植的养护记录</p>
    </div>
    
    <!-- 筛选选项 -->
    <div class="filter-section card">
      <div class="filter-row">
        <div class="filter-item">
          <label class="filter-label">类型筛选</label>
          <select v-model="filterType" class="form-select">
            <option value="all">全部</option>
            <option value="water">浇水</option>
            <option value="fertilize">施肥</option>
          </select>
        </div>
        
        <div class="filter-item" v-if="plants.length > 0">
          <label class="filter-label">植物筛选</label>
          <select v-model="filterPlantId" class="form-select">
            <option value="all">全部植物</option>
            <option v-for="plant in plants" :key="plant.id" :value="plant.id">
              {{ plant.name }}
            </option>
          </select>
        </div>
      </div>
    </div>
    
    <!-- 历史记录列表 -->
    <div class="history-list-section" v-if="filteredHistory.length > 0">
      <div 
        v-for="(group, dateKey) in groupedHistory" 
        :key="dateKey"
        class="history-group"
      >
        <h3 class="date-header">{{ formatDateGroup(dateKey) }}</h3>
        <div class="history-items">
          <div 
            v-for="record in group" 
            :key="record.id"
            class="history-item card"
          >
            <div class="history-item-header">
              <span class="history-icon-large">{{ getHistoryIcon(record.type) }}</span>
              <div class="history-item-info">
                <h4 class="history-plant-name">
                  {{ getPlantName(record.plantId) }}
                </h4>
                <p class="history-type-time">
                  {{ getHistoryTypeText(record.type) }} · {{ formatTime(record.createdAt) }}
                </p>
              </div>
            </div>
            <div class="history-item-notes" v-if="record.notes">
              <p>{{ record.notes }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 空状态 -->
    <div class="empty-state card" v-else>
      <div class="empty-icon">📜</div>
      <h3>暂无养护记录</h3>
      <p>开始为你的绿植记录浇水施肥吧！</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { historyStorage, plantStorage } from '@/utils/storage'

// 筛选条件
const filterType = ref('all')
const filterPlantId = ref('all')

// 植物列表
const plants = ref([])
// 所有历史记录
const allHistory = ref([])

// 筛选后的历史记录
const filteredHistory = computed(() => {
  let history = [...allHistory.value]
  
  // 按类型筛选
  if (filterType.value !== 'all') {
    history = history.filter(record => record.type === filterType.value)
  }
  
  // 按植物筛选
  if (filterPlantId.value !== 'all') {
    history = history.filter(record => record.plantId === filterPlantId.value)
  }
  
  return history
})

// 按日期分组的历史记录
const groupedHistory = computed(() => {
  const groups = {}
  
  filteredHistory.value.forEach(record => {
    const date = new Date(record.createdAt)
    const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    
    if (!groups[dateKey]) {
      groups[dateKey] = []
    }
    groups[dateKey].push(record)
  })
  
  // 对每个组内的记录按时间倒序排列
  Object.keys(groups).forEach(key => {
    groups[key].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  })
  
  // 返回按日期倒序排列的分组
  return groups
})

// 加载数据
const loadData = () => {
  plants.value = plantStorage.getAll()
  allHistory.value = historyStorage.getAll().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

// 获取植物名称
const getPlantName = (plantId) => {
  const plant = plants.value.find(p => p.id === plantId)
  return plant ? plant.name : '未知植物'
}

// 获取历史记录图标
const getHistoryIcon = (type) => {
  switch (type) {
    case 'water':
      return '💧'
    case 'fertilize':
      return '🌱'
    default:
      return '📝'
  }
}

// 获取历史记录类型文本
const getHistoryTypeText = (type) => {
  switch (type) {
    case 'water':
      return '浇水'
    case 'fertilize':
      return '施肥'
    default:
      return '记录'
  }
}

// 格式化日期分组
const formatDateGroup = (dateKey) => {
  const date = new Date(dateKey)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  
  const compareDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  
  if (compareDate.getTime() === today.getTime()) {
    return '今天'
  } else if (compareDate.getTime() === yesterday.getTime()) {
    return '昨天'
  } else {
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const month = date.getMonth() + 1
    const day = date.getDate()
    const weekDay = weekDays[date.getDay()]
    return `${month}月${day}日 ${weekDay}`
  }
}

// 格式化时间
const formatTime = (dateString) => {
  const date = new Date(dateString)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.history-view {
  padding-bottom: var(--spacing-xl);
}

.page-header {
  margin-bottom: var(--spacing-lg);
}

.page-header h2 {
  font-size: 1.5rem;
  margin: 0 0 var(--spacing-xs) 0;
  color: var(--text-color);
}

.page-header p {
  margin: 0;
  color: var(--text-muted);
  font-size: 0.875rem;
}

.filter-section {
  margin-bottom: var(--spacing-md);
}

.filter-row {
  display: flex;
  gap: var(--spacing-md);
}

.filter-item {
  flex: 1;
}

.filter-label {
  display: block;
  margin-bottom: var(--spacing-xs);
  font-size: 0.75rem;
  color: var(--text-muted);
}

.history-list-section {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.history-group {
  margin-bottom: var(--spacing-lg);
}

.date-header {
  margin: 0 0 var(--spacing-sm) 0;
  font-size: 0.875rem;
  color: var(--text-muted);
  font-weight: 500;
  padding-left: var(--spacing-sm);
}

.history-items {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.history-item {
  margin-bottom: 0;
}

.history-item-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.history-icon-large {
  font-size: 2rem;
}

.history-item-info {
  flex: 1;
}

.history-plant-name {
  margin: 0 0 var(--spacing-xs) 0;
  font-size: 1rem;
  color: var(--text-color);
  font-weight: 600;
}

.history-type-time {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-muted);
}

.history-item-notes {
  margin-top: var(--spacing-sm);
  padding-top: var(--spacing-sm);
  border-top: 1px solid var(--border-color);
}

.history-item-notes p {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-muted);
  line-height: 1.5;
}

.empty-state {
  text-align: center;
  padding: var(--spacing-xl);
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: var(--spacing-md);
}

.empty-state h3 {
  margin: 0 0 var(--spacing-sm) 0;
  font-size: 1.125rem;
  color: var(--text-color);
}

.empty-state p {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-muted);
  line-height: 1.6;
}

@media (max-width: 640px) {
  .page-header {
    margin-bottom: var(--spacing-md);
  }
  
  .page-header h2 {
    font-size: 1.25rem;
  }
  
  .filter-row {
    flex-direction: column;
    gap: var(--spacing-sm);
  }
  
  .filter-item {
    width: 100%;
  }
  
  .empty-state {
    padding: var(--spacing-lg);
  }
}
</style>