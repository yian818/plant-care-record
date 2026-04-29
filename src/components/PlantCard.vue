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
          <span class="reminder-status" v-if="waterReminderStatus">
            {{ waterReminderStatus }}
          </span>
        </div>
        <div class="reminder-item" v-if="plant.fertilizeReminderDays">
          <span class="reminder-dot" :class="{ overdue: isFertilizeReminderOverdue }"></span>
          <span>施肥提醒: 每{{ plant.fertilizeReminderDays }}天</span>
          <span class="reminder-status" v-if="fertilizeReminderStatus">
            {{ fertilizeReminderStatus }}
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
import { formatDate, getReminderStatus, isReminderOverdue } from '@/utils/dateUtils'
import { toast } from '@/utils/notification'

const props = defineProps({
  plant: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['update'])

const router = useRouter()

// 默认植物图片
const defaultPlantImage = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23dcfce7" width="100" height="100"/><path fill="%2322c55e" d="M50 15c-15 20-25 40-25 60 0 10 5 15 25 15s25-5 25-15c0-20-10-40-25-60z"/><circle fill="%234ade80" cx="30" cy="50" r="10"/><circle fill="%234ade80" cx="70" cy="55" r="8"/><circle fill="%234ade80" cx="45" cy="35" r="6"/></svg>'

// 获取分类名称
const categoryName = computed(() => {
  const categories = categoryStorage.getAll()
  const category = categories.find(c => c.id === props.plant.categoryId)
  return category ? category.name : '未分类'
})

// 检查浇水提醒是否过期
const isWaterReminderOverdue = computed(() => {
  if (!props.plant.waterReminderDays) return false
  return isReminderOverdue(
    props.plant.lastWateredAt, 
    props.plant.waterReminderDays, 
    props.plant.createdAt
  )
})

// 检查施肥提醒是否过期
const isFertilizeReminderOverdue = computed(() => {
  if (!props.plant.fertilizeReminderDays) return false
  return isReminderOverdue(
    props.plant.lastFertilizedAt, 
    props.plant.fertilizeReminderDays, 
    props.plant.createdAt
  )
})

// 浇水提醒状态文本
const waterReminderStatus = computed(() => {
  if (!props.plant.waterReminderDays) return ''
  return getReminderStatus(props.plant.lastWateredAt || props.plant.createdAt, props.plant.waterReminderDays)
})

// 施肥提醒状态文本
const fertilizeReminderStatus = computed(() => {
  if (!props.plant.fertilizeReminderDays) return ''
  return getReminderStatus(props.plant.lastFertilizedAt || props.plant.createdAt, props.plant.fertilizeReminderDays)
})

// 跳转到详情页
const goToDetail = () => {
  router.push(`/plant/${props.plant.id}`)
}

// 快速浇水
const handleQuickWater = () => {
  const now = new Date().toISOString()
  const result = plantStorage.update(props.plant.id, { lastWateredAt: now })
  
  if (result) {
    // 添加历史记录
    historyStorage.add({
      plantId: props.plant.id,
      type: 'water',
      notes: '快速浇水'
    })
    
    toast.success(`已为"${props.plant.name}"记录浇水`)
    emit('update')
  } else {
    toast.error('记录浇水失败')
  }
}

// 快速施肥
const handleQuickFertilize = () => {
  const now = new Date().toISOString()
  const result = plantStorage.update(props.plant.id, { lastFertilizedAt: now })
  
  if (result) {
    // 添加历史记录
    historyStorage.add({
      plantId: props.plant.id,
      type: 'fertilize',
      notes: '快速施肥'
    })
    
    toast.success(`已为"${props.plant.name}"记录施肥`)
    emit('update')
  } else {
    toast.error('记录施肥失败')
  }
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
  transition: box-shadow 0.2s ease, transform 0.2s ease;
  position: relative;
}

.plant-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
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
  animation: pulse 2s infinite;
}

.reminder-dot.overdue {
  background-color: var(--danger-color);
  animation: pulse-red 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

@keyframes pulse-red {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.7; transform: scale(1.1); }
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
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.action-btn:hover {
  transform: scale(1.1);
  box-shadow: var(--shadow-sm);
}

.action-btn:active {
  transform: scale(0.95);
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
