<template>
  <div class="home-view">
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
          @click="selectedCategory = category.id"
        >
          {{ category.name }}
        </button>
      </div>
    </div>
    
    <div class="plants-section" v-if="filteredPlants.length > 0">
      <PlantCard 
        v-for="plant in filteredPlants" 
        :key="plant.id" 
        :plant="plant"
      />
    </div>
    
    <div class="empty-state" v-else>
      <div class="empty-icon">🌱</div>
      <h3>还没有绿植</h3>
      <p>点击底部的"添加"按钮开始添加你的第一盆绿植吧！</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import PlantCard from '@/components/PlantCard.vue'
import { plantStorage, categoryStorage } from '@/utils/storage'

const router = useRouter()

// 分类列表
const categories = ref([])
// 选中的分类
const selectedCategory = ref('all')
// 植物列表
const plants = ref([])

// 过滤后的植物列表
const filteredPlants = computed(() => {
  if (selectedCategory.value === 'all') {
    return plants.value
  }
  return plants.value.filter(plant => plant.categoryId === selectedCategory.value)
})

// 加载数据
const loadData = () => {
  categories.value = categoryStorage.getAll()
  plants.value = plantStorage.getAll()
}

onMounted(() => {
  loadData()
})

// 监听路由变化，重新加载数据
router.beforeEach((to, from, next) => {
  if (to.path === '/') {
    loadData()
  }
  next()
})
</script>

<style scoped>
.home-view {
  padding-bottom: var(--spacing-md);
}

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

.plants-section {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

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
</style>