<template>
  <div class="history-skeleton">
    <!-- 统计信息骨架 -->
    <div class="card stats-skeleton">
      <div class="stat-item-skeleton" v-for="i in 3" :key="i">
        <Skeleton :width="40" :height="28" />
        <Skeleton :width="60" :height="14" />
      </div>
    </div>
    
    <!-- 筛选区域骨架 -->
    <div class="card filter-skeleton">
      <div class="filter-row-skeleton">
        <Skeleton :width="100%" :height="40" variant="rounded" />
        <Skeleton :width="100%" :height="40" variant="rounded" />
      </div>
    </div>
    
    <!-- 历史记录列表骨架 -->
    <div class="history-list-skeleton">
      <!-- 日期分组 -->
      <div class="date-group-skeleton">
        <Skeleton :width="80" :height="16" class="date-header-skeleton" />
        
        <div class="history-items-skeleton">
          <div class="history-item-skeleton card" v-for="i in 2" :key="i">
            <div class="item-header-skeleton">
              <Skeleton variant="circular" :width="32" :height="32" />
              <div class="item-info-skeleton">
                <Skeleton :width="100" :height="18" />
                <Skeleton :width="80" :height="14" />
              </div>
              <Skeleton :width="16" :height="16" />
            </div>
          </div>
        </div>
      </div>
      
      <!-- 第二个日期分组 -->
      <div class="date-group-skeleton">
        <Skeleton :width="80" :height="16" class="date-header-skeleton" />
        
        <div class="history-items-skeleton">
          <div class="history-item-skeleton card">
            <div class="item-header-skeleton">
              <Skeleton variant="circular" :width="32" :height="32" />
              <div class="item-info-skeleton">
                <Skeleton :width="100" :height="18" />
                <Skeleton :width="80" :height="14" />
              </div>
              <Skeleton :width="16" :height="16" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import Skeleton from './Skeleton.vue'
</script>

<style scoped>
.history-skeleton {
  padding-bottom: var(--spacing-xl);
}

/* 统计信息骨架 */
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

/* 筛选区域骨架 */
.filter-skeleton {
  margin-bottom: var(--spacing-md);
}

.filter-row-skeleton {
  display: flex;
  gap: var(--spacing-md);
}

.filter-row-skeleton .skeleton {
  flex: 1;
}

/* 历史记录列表骨架 */
.history-list-skeleton {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.date-group-skeleton {
  margin-bottom: var(--spacing-lg);
}

.date-header-skeleton {
  margin-bottom: var(--spacing-sm);
}

.history-items-skeleton {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.history-item-skeleton {
  margin-bottom: 0;
}

.item-header-skeleton {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.item-info-skeleton {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

@media (max-width: 640px) {
  .stats-skeleton {
    padding: var(--spacing-sm);
  }
  
  .filter-row-skeleton {
    flex-direction: column;
    gap: var(--spacing-sm);
  }
}
</style>
