<template>
  <div class="home-view">
    <!-- 加载中状态 - 显示骨架屏 -->
    <template v-if="isLoading">
      <!-- 统计信息骨架 -->
      <div class="card stats-skeleton">
        <div class="stat-item-skeleton" v-for="i in 3" :key="i">
          <Skeleton :width="40" :height="28" />
          <Skeleton :width="60" :height="14" />
        </div>
      </div>
      
      <!-- 筛选区域骨架 -->
      <div class="filter-skeleton">
        <div class="filter-row-skeleton">
          <Skeleton variant="rounded" :width="80" :height="32" />
          <Skeleton variant="rounded" :width="80" :height="32" />
          <Skeleton variant="rounded" :width="80" :height="32" />
        </div>
      </div>
      
      <!-- 植物卡片骨架 -->
      <PlantCardSkeleton v-for="i in 3" :key="i" />
    </template>
    
    <!-- 加载完成状态 -->
    <template v-else>
      <!-- 统计信息 -->
      <div class="stats-section card" v-if="plants.length > 0">
        <div class="stat-item">
          <span class="stat-number">{{ plants.length }}</span>
          <span class="stat-label">绿植总数</span>
        </div>
        <div class="stat-item">
          <span class="stat-number" :class="{ 'text-danger': overdueCount > 0 }">{{ overdueCount }}</span>
          <span class="stat-label" :class="{ 'text-danger': overdueCount > 0 }">待养护</span>
        </div>
        <div class="stat-item">
          <span class="stat-number">{{ categories.length }}</span>
          <span class="stat-label">分类数</span>
        </div>
      </div>
      
      <!-- 筛选区域 -->
      <div class="filter-section">
        <div class="category-filters">
          <button 
            class="filter-btn" 
            :class="{ active: selectedCategory === 'all' }"
            @click="selectedCategory = 'all'"
          >
            全部
          </button>
          <button 
            v-for="category in categories" 
            :key="category.id"
            class="filter-btn" 
            :class="{ active: selectedCategory === category.id }"
            @click="handleCategorySelect(category.id)"
          >
            {{ category.name }}
            <span class="filter-count" v-if="getPlantCountByCategory(category.id) > 0">
              ({{ getPlantCountByCategory(category.id) }})
            </span>
          </button>
        </div>
      </div>
      
      <!-- 植物列表 -->
      <transition-group name="list-fade" tag="div" class="plants-section">
        <PlantCard 
          v-for="plant in filteredPlants" 
          :key="plant.id" 
          :plant="plant"
          @update="loadData"
        />
      </transition-group>
      
      <!-- 空状态 -->
      <transition name="fade">
        <div class="empty-state card" v-if="filteredPlants.length === 0 && !isLoading">
          <div class="empty-icon">🌱</div>
          <h3>{{ plants.length === 0 ? '还没有绿植' : '该分类下没有绿植' }}</h3>
          <p>{{ plants.length === 0 
            ? '点击底部的"添加"按钮开始添加你的第一盆绿植吧！' 
            : '可以尝试选择其他分类或者添加新的绿植' }}</p>
        </div>
      </transition>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onActivated, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import PlantCard from '@/components/PlantCard.vue'
import PlantCardSkeleton from '@/components/PlantCardSkeleton.vue'
import Skeleton from '@/components/Skeleton.vue'
import { plantStorage, categoryStorage } from '@/utils/storage'
import { isReminderOverdue } from '@/utils/dateUtils'

const router = useRouter()

// 加载状态
const isLoading = ref(true)

// 分类列表
const categories = ref([])
// 选中的分类
const selectedCategory = ref('all')
// 植物列表
const plants = ref([])

// 过期提醒数量
const overdueCount = computed(() => {
  return plants.value.filter(plant => {
    const waterOverdue = plant.waterReminderDays && isReminderOverdue(
      plant.lastWateredAt, 
      plant.waterReminderDays, 
      plant.createdAt
    )
    const fertilizeOverdue = plant.fertilizeReminderDays && isReminderOverdue(
      plant.lastFertilizedAt, 
      plant.fertilizeReminderDays, 
      plant.createdAt
    )
    return waterOverdue || fertilizeOverdue
  }).length
})

// 过滤后的植物列表
const filteredPlants = computed(() => {
  if (selectedCategory.value === 'all') {
    // 按过期提醒排序，过期的在前
    return [...plants.value].sort((a, b) => {
      const aOverdue = (a.waterReminderDays && isReminderOverdue(a.lastWateredAt, a.waterReminderDays, a.createdAt)) ||
                        (a.fertilizeReminderDays && isReminderOverdue(a.lastFertilizedAt, a.fertilizeReminderDays, a.createdAt))
      const bOverdue = (b.waterReminderDays && isReminderOverdue(b.lastWateredAt, b.waterReminderDays, b.createdAt)) ||
                        (b.fertilizeReminderDays && isReminderOverdue(b.lastFertilizedAt, b.fertilizeReminderDays, b.createdAt))
      
      if (aOverdue && !bOverdue) return -1
      if (!aOverdue && bOverdue) return 1
      return 0
    })
  }
  
  // 验证分类是否存在
  const categoryExists = categoryStorage.exists(selectedCategory.value)
  if (!categoryExists) {
    selectedCategory.value = 'all'
    return plants.value
  }
  
  return plants.value.filter(plant => plant.categoryId === selectedCategory.value)
})

// 根据分类获取植物数量
const getPlantCountByCategory = (categoryId) => {
  return plants.value.filter(plant => plant.categoryId === categoryId).length
}

// 处理分类选择
const handleCategorySelect = (categoryId) => {
  // 验证分类是否存在
  if (categoryStorage.exists(categoryId)) {
    selectedCategory.value = categoryId
  } else {
    selectedCategory.value = 'all'
  }
}

// 加载数据
const loadData = async (showLoading = false) => {
  if (showLoading) {
    isLoading.value = true
  }
  
  // 使用 nextTick 确保 DOM 更新
  await nextTick()
  
  // 同步加载数据（本地存储操作很快，但为了用户体验显示短暂的加载状态）
  // 使用 requestAnimationFrame 来模拟轻微的延迟，让骨架屏有机会显示
  requestAnimationFrame(() => {
    try {
      categories.value = categoryStorage.getAll()
      plants.value = plantStorage.getAll()
      
      // 验证当前选中的分类是否存在
      if (selectedCategory.value !== 'all' && !categoryStorage.exists(selectedCategory.value)) {
        selectedCategory.value = 'all'
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    } finally {
      isLoading.value = false
    }
  })
}

onMounted(() => {
  loadData(true)
})

// 使用 keep-alive 时激活
onActivated(() => {
  loadData(false)
})

// 监听路由变化，重新加载数据
router.beforeEach((to, from, next) => {
  if (to.path === '/' && from.path !== '/') {
    loadData(false)
  }
  next()
})
</script>

<style scoped>
.home-view {
  padding-bottom: var(--spacing-md);
}

/* 骨架屏样式 */
.stats-skeleton {
  display: flex;
  justify-content: space-around;
  margin-bottom: var(--spacing-md);
  padding: var(--spacing-md);
}

.stat-item-skeleton {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xs);
}

.filter-skeleton {
  margin-bottom: var(--spacing-md);
}

.filter-row-skeleton {
  display: flex;
  gap: var(--spacing-sm);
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
  transition: color 0.3s ease;
}

.stat-number.text-danger {
  color: var(--danger-color);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.stat-label.text-danger {
  color: var(--danger-color);
}

/* 筛选区域 */
.filter-section {
  margin-bottom: var(--spacing-md);
}

.category-filters {
  display: flex;
  gap: var(--spacing-sm);
  overflow-x: auto;
  padding-bottom: var(--spacing-sm);
  scrollbar-width: thin;
}

.category-filters::-webkit-scrollbar {
  height: 4px;
}

.category-filters::-webkit-scrollbar-track {
  background: var(--bg-color);
}

.category-filters::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 2px;
}

.filter-btn {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 9999px;
  background-color: white;
  color: var(--text-muted);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-btn:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.filter-btn.active {
  background-color: var(--primary-color);
  color: white;
  border-color: var(--primary-color);
}

.filter-count {
  font-size: 0.75rem;
  opacity: 0.8;
}

/* 植物列表 */
.plants-section {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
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

/* 淡入动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: var(--spacing-xl) var(--spacing-lg);
  color: var(--text-muted);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: var(--spacing-md);
}

.empty-state h3 {
  font-size: 1.25rem;
  margin-bottom: var(--spacing-sm);
  color: var(--text-color);
}

.empty-state p {
  font-size: 0.875rem;
  line-height: 1.6;
}

@media (max-width: 640px) {
  .stats-section,
  .stats-skeleton {
    padding: var(--spacing-sm);
  }
  
  .stat-number {
    font-size: 1.25rem;
  }
  
  .empty-state {
    padding: var(--spacing-lg);
  }
}
</style>
