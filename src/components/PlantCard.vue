<template>
  <div class="plant-card" @click="goToDetail">
    <div class="plant-image">
      <img :src="plant.image || defaultPlantImage" :alt="plant.name" class="plant-img" />
    </div>
    <div class="plant-info">
      <h3 class="plant-name">{{ plant.name }}</h3>
      <div class="plant-meta">
        <span class="category-tag">{{ categoryName }}</span>
      </div>
      <div class="care-info">
        <div class="care-item" v-if="plant.lastWateredAt">
          <span class="care-icon">💧</span>
          <span class="care-text">上次浇水: {{ formatDate(plant.lastWateredAt) }}</span>
        </div>
        <div class="care-item" v-if="plant.lastFertilizedAt">
          <span class="care-icon">🌱</span>
          <span class="care-text">上次施肥: {{ formatDate(plant.lastFertilizedAt) }}</span>
        </div>
      </div>
      <div class="reminder-info" v-if="plant.waterReminderDays || plant.fertilizeReminderDays">
        <div class="reminder-item" v-if="plant.waterReminderDays">
          <span class="reminder-dot" :class="{ overdue: isWaterReminderOverdue }"></span>
          <span>浇水提醒: 每{{ plant.waterReminderDays }}天</span>
          <span class="reminder-status" v-if="nextWaterDate">
            {{ getReminderStatus(plant.lastWateredAt, plant.waterReminderDays) }}
          </span>
        </div>
        <div class="reminder-item" v-if="plant.fertilizeReminderDays">
          <span class="reminder-dot" :class="{ overdue: isFertilizeReminderOverdue }"></span>
          <span>施肥提醒: 每{{ plant.fertilizeReminderDays }}天</span>
          <span class="reminder-status" v-if="nextFertilizeDate">
            {{ getReminderStatus(plant.lastFertilizedAt, plant.fertilizeReminderDays) }}
          </span>
        </div>
      </div>
    </div>
    <div class="quick-actions" @click.stop>
      <button class="action-btn water-btn" @click="handleQuickWater" title="浇水">
        💧
      </button>
      <button class="action-btn fertilize-btn" @click="handleQuickFertilize" title="施肥">
        🌱
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { categoryStorage, historyStorage, plantStorage } from '@/utils/storage'

const props = defineProps({
  plant: {
    type: Object,
    required: true
  }
})

const router = useRouter()

// 默认植物图片
const defaultPlantImage = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23dcfce7" width="100" height="100"/><path fill="%2322c55e" d="M50 15c-15 20-25 40-25 60 0 10 5 15 25 15s25-5 25-15c0-20-10-40-25-60z"/><circle fill="%234ade80" cx="30" cy="50" r="10"/><circle fill="%234ade80" cx="70" cy="55" r="8"/><circle fill="%234ade80" cx="45" cy="35" r="6"/></svg>'

// 获取分类名称
const categoryName = computed(() => {
  const categories = categoryStorage.getAll()
  const category = categories.find(c => c.id === props.plant.categoryId)
  return category ? category.name : '未分类'
})

// 计算下次浇水日期
const nextWaterDate = computed(() => {
  if (!props.plant.waterReminderDays) return null
  const lastDate = props.plant.lastWateredAt ? new Date(props.plant.lastWateredAt) : new Date(props.plant.createdAt)
  const nextDate = new Date(lastDate)
  nextDate.setDate(nextDate.getDate() + props.plant.waterReminderDays)
  return nextDate
})

// 计算下次施肥日期
const nextFertilizeDate = computed(() => {
  if (!props.plant.fertilizeReminderDays) return null
  const lastDate = props.plant.lastFertilizedAt ? new Date(props.plant.lastFertilizedAt) : new Date(props.plant.createdAt)
  const nextDate = new Date(lastDate)
  nextDate.setDate(nextDate.getDate() + props.plant.fertilizeReminderDays)
  return nextDate
})

// 检查浇水提醒是否过期
const isWaterReminderOverdue = computed(() => {
  if (!nextWaterDate.value) return false
  return nextWaterDate.value < new Date()
})

// 检查施肥提醒是否过期
const isFertilizeReminderOverdue = computed(() => {
  if (!nextFertilizeDate.value) return false
  return nextFertilizeDate.value < new Date()
})

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) return '今天'
  if (diffDays === 1) return '昨天'
  if (diffDays < 7) return `${diffDays}天前`
  
  return `${date.getMonth() + 1}/${date.getDate()}`
}

// 获取提醒状态
const getReminderStatus = (lastDate, reminderDays) => {
  if (!reminderDays) return ''
  
  const now = new Date()
  const baseDate = lastDate ? new Date(lastDate) : new Date(props.plant.createdAt)
  const nextDate = new Date(baseDate)
  nextDate.setDate(nextDate.getDate() + reminderDays)
  
  const diffDays = Math.ceil((nextDate - now) / (1000 * 60 * 60 * 24))
  
  if (diffDays <= 0) return '已过期'
  if (diffDays === 1) return '明天'
  if (diffDays <= 3) return `${diffDays}天后`
  return ''
}

// 跳转到详情页
const goToDetail = () => {
  router.push(`/plant/${props.plant.id}`)
}

// 快速浇水
const handleQuickWater = () => {
  const now = new Date().toISOString()
  plantStorage.update(props.plant.id, { lastWateredAt: now })
  
  // 添加历史记录
  historyStorage.add({
    plantId: props.plant.id,
    type: 'water',
    notes: '快速浇水'
  })
  
  // 触发更新
  router.go(0)
}

// 快速施肥
const handleQuickFertilize = () => {
  const now = new Date().toISOString()
  plantStorage.update(props.plant.id, { lastFertilizedAt: now })
  
  // 添加历史记录
  historyStorage.add({
    plantId: props.plant.id,
    type: 'fertilize',
    notes: '快速施肥'
  })
  
  // 触发更新
  router.go(0)
}
</script>

<style scoped>
.plant-card {
  background-color: var(--card-bg);
  border-radius: var(--radius-lg);
  padding: var(--spacing-md);
  box-shadow: var(--shadow-sm);
  margin-bottom: var(--spacing-md);
  display: flex;
  gap: var(--spacing-md);
  cursor: pointer;
  transition: box-shadow 0.2s ease;
  position: relative;
}

.plant-card:hover {
  box-shadow: var(--shadow-md);
}

.plant-image {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-md);
  overflow: hidden;
  flex-shrink: 0;
}

.plant-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.plant-info {
  flex: 1;
  min-width: 0;
}

.plant-name {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0 var(--spacing-xs) 0;
  color: var(--text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.plant-meta {
  margin-bottom: var(--spacing-sm);
}

.category-tag {
  display: inline-block;
  padding: 0.125rem 0.5rem;
  background-color: var(--primary-light);
  color: var(--primary-dark);
  border-radius: var(--radius-sm);
  font-size: 0.75rem;
  font-weight: 500;
}

.care-info {
  margin-bottom: var(--spacing-sm);
}

.care-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  font-size: 0.875rem;
  color: var(--text-muted);
  margin-bottom: var(--spacing-xs);
}

.care-icon {
  font-size: 0.875rem;
}

.reminder-info {
  background-color: var(--bg-color);
  border-radius: var(--radius-sm);
  padding: var(--spacing-sm);
}

.reminder-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: var(--spacing-xs);
}

.reminder-item:last-child {
  margin-bottom: 0;
}

.reminder-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--primary-color);
}

.reminder-dot.overdue {
  background-color: var(--danger-color);
}

.reminder-status {
  margin-left: auto;
  color: var(--secondary-color);
  font-weight: 500;
}

.reminder-status:empty {
  display: none;
}

.quick-actions {
  position: absolute;
  bottom: var(--spacing-md);
  right: var(--spacing-md);
  display: flex;
  gap: var(--spacing-xs);
}

.action-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease;
}

.action-btn:hover {
  transform: scale(1.1);
}

.water-btn {
  background-color: #dbeafe;
}

.fertilize-btn {
  background-color: #fef9c3;
}

@media (max-width: 640px) {
  .plant-card {
    flex-direction: column;
  }
  
  .plant-image {
    width: 100%;
    height: 120px;
  }
  
  .quick-actions {
    bottom: var(--spacing-sm);
    right: var(--spacing-sm);
  }
}
</style>