<template>
  <!-- 加载中状态 - 显示骨架屏 -->
  <template v-if="isLoading">
    <HistorySkeleton />
  </template>
  
  <!-- 加载完成状态 -->
  <template v-else>
    <div class="history-view">
      <div class="page-header">
        <h2>养护历史</h2>
        <p>查看所有绿植的养护记录</p>
      </div>
      
      <!-- 统计信息 -->
      <transition name="fade">
        <div class="stats-section card" v-if="allHistory.length > 0">
          <div class="stat-item">
            <span class="stat-number">{{ allHistory.length }}</span>
            <span class="stat-label">总记录数</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">{{ waterCount }}</span>
            <span class="stat-label">浇水记录</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">{{ fertilizeCount }}</span>
            <span class="stat-label">施肥记录</span>
          </div>
        </div>
      </transition>
      
      <!-- 筛选选项 -->
      <div class="filter-section card">
        <div class="filter-row">
          <div class="filter-item">
            <label class="filter-label">类型筛选</label>
            <select v-model="filterType" class="form-select" @change="handleFilterChange">
              <option value="all">全部</option>
              <option value="water">浇水</option>
              <option value="fertilize">施肥</option>
            </select>
          </div>
          
          <div class="filter-item" v-if="plants.length > 0">
            <label class="filter-label">植物筛选</label>
            <select v-model="filterPlantId" class="form-select" @change="handleFilterChange">
              <option value="all">全部植物</option>
              <option v-for="plant in plants" :key="plant.id" :value="plant.id">
                {{ plant.name }}
              </option>
            </select>
          </div>
        </div>
      </div>
      
      <!-- 历史记录列表 -->
      <transition-group name="list-fade" tag="div" class="history-list-section" v-if="filteredHistory.length > 0">
        <div 
          v-for="(group, dateKey) in groupedHistory" 
          :key="dateKey"
          class="history-group"
        >
          <h3 class="date-header">
            <span class="date-icon">📅</span>
            {{ formatDateGroup(dateKey) }}
            <span class="date-count">({{ group.length }}条)</span>
          </h3>
          <div class="history-items">
            <div 
              v-for="record in group" 
              :key="record.id"
              class="history-item card"
              @click="goToPlantDetail(record.plantId)"
            >
              <div class="history-item-header">
                <span class="history-icon-large">{{ getHistoryIcon(record.type) }}</span>
                <div class="history-item-info">
                  <h4 class="history-plant-name">
                    {{ getPlantName(record.plantId) }}
                  </h4>
                  <p class="history-type-time">
                    <span class="type-badge" :class="record.type">
                      {{ getHistoryTypeText(record.type) }}
                    </span>
                    <span class="time-text">{{ formatTime(record.createdAt) }}</span>
                  </p>
                </div>
                <span class="arrow-icon">›</span>
              </div>
              <div class="history-item-notes" v-if="record.notes">
                <p>{{ record.notes }}</p>
              </div>
            </div>
          </div>
        </div>
      </transition-group>
      
      <!-- 空状态 -->
      <transition name="fade">
        <div class="empty-state card" v-else>
          <div class="empty-icon">📜</div>
          <h3>{{ allHistory.length === 0 ? '暂无养护记录' : '该筛选条件下没有记录' }}</h3>
          <p>{{ allHistory.length === 0 
            ? '开始为你的绿植记录浇水施肥吧！' 
            : '可以尝试修改筛选条件' }}</p>
        </div>
      </transition>
    </div>
  </template>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import HistorySkeleton from '@/components/HistorySkeleton.vue'
import { historyStorage, plantStorage } from '@/utils/storage'
import { formatDate } from '@/utils/dateUtils'
import { toast } from '@/utils/notification'

const router = useRouter()

// 加载状态
const isLoading = ref(true)

// 筛选条件
const filterType = ref('all')
const filterPlantId = ref('all')

// 植物列表
const plants = ref([])
// 所有历史记录
const allHistory = ref([])

// 浇水记录数
const waterCount = computed(() => {
  return allHistory.value.filter(r => r.type === 'water').length
})

// 施肥记录数
const fertilizeCount = computed(() => {
  return allHistory.value.filter(r => r.type === 'fertilize').length
})

// 筛选后的历史记录
const filteredHistory = computed(() => {
  let history = [...allHistory.value]
  
  // 按类型筛选
  if (filterType.value !== 'all') {
    history = history.filter(record => record.type === filterType.value)
  }
  
  // 按植物筛选
  if (filterPlantId.value !== 'all') {
    // 验证植物是否存在
    const plantExists = plantStorage.getById(filterPlantId.value)
    if (plantExists) {
      history = history.filter(record => record.plantId === filterPlantId.value)
    } else {
      // 植物不存在，重置筛选
      filterPlantId.value = 'all'
    }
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
  const sortedKeys = Object.keys(groups).sort().reverse()
  const sortedGroups = {}
  sortedKeys.forEach(key => {
    sortedGroups[key] = groups[key]
  })
  
  return sortedGroups
})

// 加载数据
const loadData = async () => {
  isLoading.value = true
  
  await nextTick()
  
  requestAnimationFrame(() => {
    try {
      plants.value = plantStorage.getAll()
      allHistory.value = historyStorage.getAll().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      
      // 验证当前选中的植物是否存在
      if (filterPlantId.value !== 'all') {
        const plantExists = plantStorage.getById(filterPlantId.value)
        if (!plantExists) {
          filterPlantId.value = 'all'
        }
      }
    } catch (error) {
      console.error('加载历史记录失败:', error)
    } finally {
      isLoading.value = false
    }
  })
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
  return formatDate(dateKey, 'group')
}

// 格式化时间
const formatTime = (dateString) => {
  return formatDate(dateString, 'time')
}

// 处理筛选变化
const handleFilterChange = () => {
  // 可以在这里添加一些日志或统计
}

// 跳转到植物详情
const goToPlantDetail = (plantId) => {
  if (plantId) {
    const plant = plantStorage.getById(plantId)
    if (plant) {
      router.push(`/plant/${plantId}`)
    } else {
      toast.warning('该植物已不存在')
    }
  }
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

/* 统计信息 */
.stats-section {
  display: flex;
  justify-content: space-around;
  margin-bottom: var(--spacing-md);
  padding: var(--spacing-md);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xs);
}

.stat-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary-color);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--text-muted);
}

/* 淡入动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 筛选区域 */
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

/* 历史记录列表 */
.history-list-section {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

/* 列表动画 */
.list-fade-enter-active,
.list-fade-leave-active {
  transition: all 0.3s ease;
}

.list-fade-enter-from,
.list-fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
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
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.date-icon {
  font-size: 1rem;
}

.date-count {
  margin-left: auto;
  font-size: 0.75rem;
  opacity: 0.7;
}

.history-items {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.history-item {
  margin-bottom: 0;
  cursor: pointer;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}

.history-item:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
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
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.type-badge {
  display: inline-block;
  padding: 0.125rem 0.5rem;
  border-radius: var(--radius-sm);
  font-size: 0.75rem;
  font-weight: 500;
}

.type-badge.water {
  background-color: #dbeafe;
  color: #1e40af;
}

.type-badge.fertilize {
  background-color: #fef9c3;
  color: #854d0e;
}

.time-text {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.arrow-icon {
  font-size: 1.25rem;
  color: var(--text-muted);
  transition: transform 0.2s ease;
}

.history-item:hover .arrow-icon {
  transform: translateX(4px);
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

/* 空状态 */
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
  
  .stats-section {
    padding: var(--spacing-sm);
  }
  
  .stat-number {
    font-size: 1.25rem;
  }
  
  .filter-row {
    flex-direction: column;
    gap: var(--spacing-sm);
  }
  
  .empty-state {
    padding: var(--spacing-lg);
  }
}
</style>
