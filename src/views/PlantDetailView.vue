<template>
  <div class="plant-detail-view" v-if="plant">
    <!-- 头部信息 -->
    <div class="detail-header">
      <div class="plant-image-large">
        <img :src="plant.image || defaultPlantImage" :alt="plant.name" class="plant-img-large" />
      </div>
      <div class="plant-info-header">
        <h2>{{ plant.name }}</h2>
        <span class="category-tag-large">{{ categoryName }}</span>
      </div>
    </div>
    
    <!-- 养护信息 -->
    <div class="card care-section">
      <h3 class="section-title">养护信息</h3>
      
      <div class="care-grid">
        <div class="care-item" v-if="plant.lastWateredAt">
          <span class="care-icon-large">💧</span>
          <div class="care-text">
            <p class="care-label">上次浇水</p>
            <p class="care-value">{{ formatDate(plant.lastWateredAt) }}</p>
          </div>
        </div>
        
        <div class="care-item" v-if="plant.lastFertilizedAt">
          <span class="care-icon-large">🌱</span>
          <div class="care-text">
            <p class="care-label">上次施肥</p>
            <p class="care-value">{{ formatDate(plant.lastFertilizedAt) }}</p>
          </div>
        </div>
        
        <div class="care-item" v-if="plant.waterReminderDays">
          <span class="care-icon-large">⏰</span>
          <div class="care-text">
            <p class="care-label">浇水提醒</p>
            <p class="care-value">每{{ plant.waterReminderDays }}天</p>
          </div>
        </div>
        
        <div class="care-item" v-if="plant.fertilizeReminderDays">
          <span class="care-icon-large">📅</span>
          <div class="care-text">
            <p class="care-label">施肥提醒</p>
            <p class="care-value">每{{ plant.fertilizeReminderDays }}天</p>
          </div>
        </div>
      </div>
      
      <!-- 快速操作按钮 -->
      <div class="quick-actions-large">
        <button class="btn btn-primary" @click="handleWater">
          💧 浇水
        </button>
        <button class="btn btn-secondary" @click="handleFertilize">
          🌱 施肥
        </button>
      </div>
    </div>
    
    <!-- 备注信息 -->
    <div class="card notes-section" v-if="plant.notes">
      <h3 class="section-title">备注</h3>
      <p class="notes-text">{{ plant.notes }}</p>
    </div>
    
    <!-- 养护历史 -->
    <div class="card history-section">
      <h3 class="section-title">养护历史</h3>
      <div class="history-list">
        <div class="history-item" v-for="record in plantHistory" :key="record.id">
          <span class="history-icon">{{ getHistoryIcon(record.type) }}</span>
          <div class="history-content">
            <p class="history-type">{{ getHistoryTypeText(record.type) }}</p>
            <p class="history-time">{{ formatDate(record.createdAt) }}</p>
          </div>
          <p class="history-notes" v-if="record.notes">{{ record.notes }}</p>
        </div>
        
        <div class="empty-history" v-if="plantHistory.length === 0">
          <p>暂无养护记录</p>
        </div>
      </div>
    </div>
    
    <!-- 删除按钮 -->
    <div class="delete-section">
      <button class="btn btn-danger btn-block" @click="handleDelete">
        删除这个绿植
      </button>
    </div>
  </div>
  
  <div class="loading-state" v-else>
    <p>加载中...</p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { plantStorage, categoryStorage, historyStorage } from '@/utils/storage'

const route = useRoute()
const router = useRouter()

// 植物数据
const plant = ref(null)
// 植物历史记录
const plantHistory = ref([])

// 默认植物图片
const defaultPlantImage = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23dcfce7" width="100" height="100"/><path fill="%2322c55e" d="M50 15c-15 20-25 40-25 60 0 10 5 15 25 15s25-5 25-15c0-20-10-40-25-60z"/><circle fill="%234ade80" cx="30" cy="50" r="10"/><circle fill="%234ade80" cx="70" cy="55" r="8"/><circle fill="%234ade80" cx="45" cy="35" r="6"/></svg>'

// 获取分类名称
const categoryName = computed(() => {
  if (!plant.value) return ''
  const categories = categoryStorage.getAll()
  const category = categories.find(c => c.id === plant.value.categoryId)
  return category ? category.name : '未分类'
})

// 加载植物数据
const loadPlantData = () => {
  const plantId = route.params.id
  plant.value = plantStorage.getById(plantId)
  
  if (plant.value) {
    // 加载历史记录
    plantHistory.value = historyStorage.getByPlantId(plantId)
  }
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) {
    const hours = Math.floor((now - date) / (1000 * 60 * 60))
    if (hours === 0) {
      const minutes = Math.floor((now - date) / (1000 * 60))
      return minutes <= 1 ? '刚刚' : `${minutes}分钟前`
    }
    return `${hours}小时前`
  }
  if (diffDays === 1) return '昨天'
  if (diffDays < 7) return `${diffDays}天前`
  
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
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

// 处理浇水
const handleWater = () => {
  const now = new Date().toISOString()
  plantStorage.update(plant.value.id, { lastWateredAt: now })
  
  // 添加历史记录
  historyStorage.add({
    plantId: plant.value.id,
    type: 'water',
    notes: '手动浇水'
  })
  
  // 重新加载数据
  loadPlantData()
}

// 处理施肥
const handleFertilize = () => {
  const now = new Date().toISOString()
  plantStorage.update(plant.value.id, { lastFertilizedAt: now })
  
  // 添加历史记录
  historyStorage.add({
    plantId: plant.value.id,
    type: 'fertilize',
    notes: '手动施肥'
  })
  
  // 重新加载数据
  loadPlantData()
}

// 处理删除
const handleDelete = () => {
  if (confirm(`确定要删除"${plant.value.name}"吗？此操作不可撤销。`)) {
    plantStorage.delete(plant.value.id)
    router.push('/')
  }
}

onMounted(() => {
  loadPlantData()
})
</script>

<style scoped>
.plant-detail-view {
  padding-bottom: var(--spacing-xl);
}

.detail-header {
  display: flex;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.plant-image-large {
  width: 100px;
  height: 100px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: var(--shadow-md);
}

.plant-img-large {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.plant-info-header {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.plant-info-header h2 {
  margin: 0 0 var(--spacing-sm) 0;
  font-size: 1.5rem;
  color: var(--text-color);
}

.category-tag-large {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background-color: var(--primary-light);
  color: var(--primary-dark);
  border-radius: var(--radius-sm);
  font-size: 0.875rem;
  font-weight: 500;
  align-self: flex-start;
}

.care-section,
.notes-section,
.history-section {
  margin-bottom: var(--spacing-md);
}

.section-title {
  margin: 0 0 var(--spacing-md) 0;
  font-size: 1rem;
  color: var(--text-color);
  font-weight: 600;
}

.care-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.care-item {
  display: flex;
  gap: var(--spacing-sm);
  align-items: center;
}

.care-icon-large {
  font-size: 2rem;
}

.care-text {
  flex: 1;
}

.care-label {
  margin: 0;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.care-value {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-color);
}

.quick-actions-large {
  display: flex;
  gap: var(--spacing-md);
}

.quick-actions-large .btn {
  flex: 1;
}

.notes-text {
  margin: 0;
  line-height: 1.6;
  color: var(--text-color);
  white-space: pre-wrap;
}

.history-list {
  max-height: 300px;
  overflow-y: auto;
}

.history-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) 0;
  border-bottom: 1px solid var(--border-color);
}

.history-item:last-child {
  border-bottom: none;
}

.history-icon {
  font-size: 1.25rem;
}

.history-content {
  flex: 1;
}

.history-type {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-color);
}

.history-time {
  margin: 0;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.history-notes {
  margin: 0;
  font-size: 0.75rem;
  color: var(--text-muted);
  text-align: right;
}

.empty-history {
  text-align: center;
  padding: var(--spacing-lg);
  color: var(--text-muted);
}

.delete-section {
  margin-top: var(--spacing-xl);
}

.loading-state {
  text-align: center;
  padding: var(--spacing-xl);
  color: var(--text-muted);
}

@media (max-width: 640px) {
  .detail-header {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .plant-image-large {
    width: 120px;
    height: 120px;
  }
  
  .plant-info-header {
    align-items: center;
  }
  
  .category-tag-large {
    align-self: center;
  }
  
  .care-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-actions-large {
    flex-direction: column;
  }
}
</style>