<template>
  <div class="home-view">
    <!-- 统计信息 -->
    <div class="stats-section card" v-if="plants.length > 0">
      <div class="stat-item">
        <span class="stat-number">{{ plants.length }}</span>
        <span class="stat-label">绿植总数</span>
      </div>
      <div class="stat-item">
        <span class="stat-number">{{ overdueCount }}</span>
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
    <div class="plants-section" v-if="filteredPlants.length > 0">
      <PlantCard 
        v-for="plant in filteredPlants" 
        :key="plant.id" 
        :plant="plant"
        @update="loadData"
      />
    </div>
    
    <!-- 空状态 -->
    <div class="empty-state card" v-else>
      <div class="empty-icon">🌱</div>
      <h3>还没有绿植</h3>
      <p>点击底部的"添加"按钮开始添加你的第一盆绿植吧！</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onActivated } from 'vue'
import { useRouter } from 'vue-router'
import PlantCard from '@/components/PlantCard.vue'
import { plantStorage, categoryStorage } from '@/utils/storage'
import { isReminderOverdue } from '@/utils/dateUtils'

const router = useRouter()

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
const loadData = () => {
  categories.value = categoryStorage.getAll()
  plants.value = plantStorage.getAll()
  
  // 验证当前选中的分类是否存在
  if (selectedCategory.value !== 'all' && !categoryStorage.exists(selectedCategory.value)) {
    selectedCategory.value = 'all'
  }
}

onMounted(() => {
  loadData()
})

// 使用 keep-alive 时激活
onActivated(() => {
  loadData()
})

// 监听路由变化，重新加载数据
router.beforeEach((to, from, next) => {
  if (to.path === '/' && from.path !== '/') {
    loadData()
  }
  next()
})
</script>

<style scoped>
.home-view {
  padding-bottom: var(--spacing-md);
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
  .stats-section {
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
