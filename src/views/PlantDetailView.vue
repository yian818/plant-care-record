<template>
  <!-- 加载中状态 - 显示骨架屏 -->
  <template v-if="isLoading">
    <PlantDetailSkeleton />
  </template>
  
  <!-- 加载完成状态 -->
  <template v-else>
    <!-- 植物不存在状态 -->
    <div class="not-found-state card" v-if="!plant">
      <div class="not-found-icon">🔍</div>
      <h3>植物不存在</h3>
      <p>该植物可能已被删除或不存在</p>
      <button class="btn btn-primary" @click="router.push('/')">
        返回首页
      </button>
    </div>
    
    <!-- 植物详情 -->
    <div class="plant-detail-view" v-else>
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
            <span class="care-icon-large" :class="{ 'icon-warning': isWaterReminderOverdue }">⏰</span>
            <div class="care-text">
              <p class="care-label">浇水提醒</p>
              <p class="care-value" :class="{ 'text-danger': isWaterReminderOverdue }">
                每{{ plant.waterReminderDays }}天
                <span v-if="waterReminderStatus" class="status-badge">
                  {{ waterReminderStatus }}
                </span>
              </p>
            </div>
          </div>
          
          <div class="care-item" v-if="plant.fertilizeReminderDays">
            <span class="care-icon-large" :class="{ 'icon-warning': isFertilizeReminderOverdue }">📅</span>
            <div class="care-text">
              <p class="care-label">施肥提醒</p>
              <p class="care-value" :class="{ 'text-danger': isFertilizeReminderOverdue }">
                每{{ plant.fertilizeReminderDays }}天
                <span v-if="fertilizeReminderStatus" class="status-badge">
                  {{ fertilizeReminderStatus }}
                </span>
              </p>
            </div>
          </div>
        </div>
        
        <!-- 快速操作按钮 -->
        <div class="quick-actions-large">
          <button class="btn btn-primary" @click="handleWater" :disabled="isProcessing">
            <span v-if="isProcessing && processingType === 'water'" class="loading-spinner small"></span>
            💧 浇水
          </button>
          <button class="btn btn-secondary" @click="handleFertilize" :disabled="isProcessing">
            <span v-if="isProcessing && processingType === 'fertilize'" class="loading-spinner small"></span>
            🌱 施肥
          </button>
        </div>
      </div>
      
      <!-- 备注信息 -->
      <transition name="fade">
        <div class="card notes-section" v-if="plant.notes">
          <h3 class="section-title">备注</h3>
          <p class="notes-text">{{ plant.notes }}</p>
        </div>
      </transition>
      
      <!-- 养护历史 -->
      <div class="card history-section">
        <h3 class="section-title">养护历史</h3>
        <div class="history-list">
          <transition-group name="list-fade" tag="div">
            <div class="history-item" v-for="record in plantHistory" :key="record.id">
              <span class="history-icon">{{ getHistoryIcon(record.type) }}</span>
              <div class="history-content">
                <p class="history-type">{{ getHistoryTypeText(record.type) }}</p>
                <p class="history-time">{{ formatDate(record.createdAt) }}</p>
              </div>
              <p class="history-notes" v-if="record.notes">{{ record.notes }}</p>
            </div>
          </transition-group>
          
          <div class="empty-history" v-if="plantHistory.length === 0">
            <p>暂无养护记录</p>
          </div>
        </div>
      </div>
      
      <!-- 删除按钮 -->
      <div class="delete-section">
        <button class="btn btn-danger btn-block" @click="handleDelete" :disabled="isProcessing">
          删除这个绿植
        </button>
      </div>
    </div>
  </template>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PlantDetailSkeleton from '@/components/PlantDetailSkeleton.vue'
import { plantStorage, categoryStorage, historyStorage } from '@/utils/storage'
import { formatDate, getReminderStatus, isReminderOverdue } from '@/utils/dateUtils'
import { toast, confirm } from '@/utils/notification'

const route = useRoute()
const router = useRouter()

// 加载状态
const isLoading = ref(true)

// 植物数据
const plant = ref(null)
// 植物历史记录
const plantHistory = ref([])
// 处理状态
const isProcessing = ref(false)
const processingType = ref('')

// 默认植物图片
const defaultPlantImage = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23dcfce7" width="100" height="100"/><path fill="%2322c55e" d="M50 15c-15 20-25 40-25 60 0 10 5 15 25 15s25-5 25-15c0-20-10-40-25-60z"/><circle fill="%234ade80" cx="30" cy="50" r="10"/><circle fill="%234ade80" cx="70" cy="55" r="8"/><circle fill="%234ade80" cx="45" cy="35" r="6"/></svg>'

// 获取分类名称
const categoryName = computed(() => {
  if (!plant.value) return ''
  const categories = categoryStorage.getAll()
  const category = categories.find(c => c.id === plant.value.categoryId)
  return category ? category.name : '未分类'
})

// 检查浇水提醒是否过期
const isWaterReminderOverdue = computed(() => {
  if (!plant.value || !plant.value.waterReminderDays) return false
  return isReminderOverdue(
    plant.value.lastWateredAt, 
    plant.value.waterReminderDays, 
    plant.value.createdAt
  )
})

// 检查施肥提醒是否过期
const isFertilizeReminderOverdue = computed(() => {
  if (!plant.value || !plant.value.fertilizeReminderDays) return false
  return isReminderOverdue(
    plant.value.lastFertilizedAt, 
    plant.value.fertilizeReminderDays, 
    plant.value.createdAt
  )
})

// 浇水提醒状态文本
const waterReminderStatus = computed(() => {
  if (!plant.value || !plant.value.waterReminderDays) return ''
  return getReminderStatus(plant.value.lastWateredAt || plant.value.createdAt, plant.value.waterReminderDays)
})

// 施肥提醒状态文本
const fertilizeReminderStatus = computed(() => {
  if (!plant.value || !plant.value.fertilizeReminderDays) return ''
  return getReminderStatus(plant.value.lastFertilizedAt || plant.value.createdAt, plant.value.fertilizeReminderDays)
})

// 加载植物数据
const loadPlantData = async () => {
  isLoading.value = true
  
  await nextTick()
  
  requestAnimationFrame(() => {
    try {
      const plantId = route.params.id
      plant.value = plantStorage.getById(plantId)
      
      if (plant.value) {
        // 加载历史记录
        plantHistory.value = historyStorage.getByPlantId(plantId)
      }
    } catch (error) {
      console.error('加载植物数据失败:', error)
      plant.value = null
    } finally {
      isLoading.value = false
    }
  })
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
const handleWater = async () => {
  if (isProcessing.value) return
  
  isProcessing.value = true
  processingType.value = 'water'
  
  try {
    const now = new Date().toISOString()
    const result = plantStorage.update(plant.value.id, { lastWateredAt: now })
    
    if (result) {
      // 添加历史记录
      historyStorage.add({
        plantId: plant.value.id,
        type: 'water',
        notes: '手动浇水'
      })
      
      // 更新本地数据
      plant.value = result
      loadPlantData() // 重新加载以更新历史记录
      
      toast.success(`已为"${plant.value.name}"记录浇水`)
    } else {
      toast.error('记录浇水失败')
    }
  } catch (error) {
    console.error('记录浇水失败:', error)
    toast.error('记录浇水失败')
  } finally {
    isProcessing.value = false
    processingType.value = ''
  }
}

// 处理施肥
const handleFertilize = async () => {
  if (isProcessing.value) return
  
  isProcessing.value = true
  processingType.value = 'fertilize'
  
  try {
    const now = new Date().toISOString()
    const result = plantStorage.update(plant.value.id, { lastFertilizedAt: now })
    
    if (result) {
      // 添加历史记录
      historyStorage.add({
        plantId: plant.value.id,
        type: 'fertilize',
        notes: '手动施肥'
      })
      
      // 更新本地数据
      plant.value = result
      loadPlantData() // 重新加载以更新历史记录
      
      toast.success(`已为"${plant.value.name}"记录施肥`)
    } else {
      toast.error('记录施肥失败')
    }
  } catch (error) {
    console.error('记录施肥失败:', error)
    toast.error('记录施肥失败')
  } finally {
    isProcessing.value = false
    processingType.value = ''
  }
}

// 处理删除
const handleDelete = async () => {
  if (isProcessing.value) return
  
  try {
    // 显示确认对话框
    await confirm.delete(`确定要删除"${plant.value.name}"吗？此操作不可撤销。`)
    
    // 用户确认后执行删除
    isProcessing.value = true
    
    const result = plantStorage.delete(plant.value.id)
    
    if (result) {
      toast.success(`已删除"${plant.value.name}"`)
      router.push('/')
    } else {
      toast.error('删除失败')
    }
  } catch (error) {
    // 用户取消或删除失败
    if (error.message !== '用户取消') {
      console.error('删除失败:', error)
      toast.error('删除失败')
    }
  } finally {
    isProcessing.value = false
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

/* 植物不存在状态 */
.not-found-state {
  text-align: center;
  padding: var(--spacing-xl);
  margin-top: var(--spacing-xl);
}

.not-found-icon {
  font-size: 3rem;
  margin-bottom: var(--spacing-md);
}

.not-found-state h3 {
  margin: 0 0 var(--spacing-sm) 0;
  font-size: 1.25rem;
  color: var(--text-color);
}

.not-found-state p {
  margin: 0 0 var(--spacing-md) 0;
  font-size: 0.875rem;
  color: var(--text-muted);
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
  transition: transform 0.2s ease;
}

.care-icon-large.icon-warning {
  animation: pulse-icon 1s infinite;
}

@keyframes pulse-icon {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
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

.care-value.text-danger {
  color: var(--danger-color);
}

.status-badge {
  margin-left: var(--spacing-xs);
  padding: 0.125rem 0.375rem;
  background-color: var(--secondary-color);
  color: white;
  border-radius: var(--radius-sm);
  font-size: 0.7rem;
}

.quick-actions-large {
  display: flex;
  gap: var(--spacing-md);
}

.quick-actions-large .btn {
  flex: 1;
  position: relative;
}

.quick-actions-large .btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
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
  transition: background-color 0.2s ease;
}

.history-item:hover {
  background-color: var(--bg-color);
  margin: 0 calc(-1 * var(--spacing-md));
  padding: var(--spacing-sm) var(--spacing-md);
}

.history-item:last-child {
  border-bottom: none;
}

/* 列表动画 */
.list-fade-enter-active,
.list-fade-leave-active {
  transition: all 0.3s ease;
}

.list-fade-enter-from,
.list-fade-leave-to {
  opacity: 0;
  transform: translateX(-10px);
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
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-history {
  text-align: center;
  padding: var(--spacing-lg);
  color: var(--text-muted);
}

.delete-section {
  margin-top: var(--spacing-xl);
}

/* 加载动画 */
.loading-spinner {
  display: inline-block;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 0.8s linear infinite;
}

.loading-spinner.small {
  width: 12px;
  height: 12px;
  margin-right: 6px;
}

.loading-spinner.large {
  width: 32px;
  height: 32px;
  border-color: var(--primary-light);
  border-top-color: var(--primary-color);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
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
  
  .history-item:hover {
    margin: 0 calc(-1 * var(--spacing-sm));
    padding: var(--spacing-sm);
  }
  
  .not-found-state {
    margin-top: var(--spacing-lg);
    padding: var(--spacing-lg);
  }
}
</style>
