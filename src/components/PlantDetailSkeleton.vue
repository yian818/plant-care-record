<template>
  <div class="plant-detail-skeleton">
    <!-- 头部信息骨架 -->
    <div class="detail-header-skeleton">
      <Skeleton variant="rounded" :width="100" :height="100" class="image-skeleton" />
      <div class="info-skeleton">
        <Skeleton :width="150" :height="24" />
        <Skeleton variant="rounded" :width="80" :height="20" class="tag-skeleton" />
      </div>
    </div>
    
    <!-- 养护信息骨架 -->
    <div class="card care-section-skeleton">
      <Skeleton :width="100" :height="20" class="title-skeleton" />
      
      <div class="care-grid-skeleton">
        <div class="care-item-skeleton" v-for="i in 4" :key="i">
          <Skeleton variant="circular" :width="40" :height="40" />
          <div class="care-text-skeleton">
            <Skeleton :width="60" :height="12" />
            <Skeleton :width="80" :height="16" />
          </div>
        </div>
      </div>
      
      <div class="actions-skeleton">
        <Skeleton variant="rounded" :width="100%" :height="44" />
        <Skeleton variant="rounded" :width="100%" :height="44" />
      </div>
    </div>
    
    <!-- 历史记录骨架 -->
    <div class="card history-section-skeleton">
      <Skeleton :width="100" :height="20" class="title-skeleton" />
      
      <div class="history-list-skeleton">
        <div class="history-item-skeleton" v-for="i in 3" :key="i">
          <Skeleton variant="circular" :width="32" :height="32" />
          <div class="history-content-skeleton">
            <Skeleton :width="100" :height="16" />
            <Skeleton :width="80" :height="12" />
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
.plant-detail-skeleton {
  padding-bottom: var(--spacing-xl);
}

/* 头部骨架 */
.detail-header-skeleton {
  display: flex;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.image-skeleton {
  flex-shrink: 0;
}

.info-skeleton {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--spacing-sm);
}

.tag-skeleton {
  margin-top: var(--spacing-xs);
}

/* 养护信息骨架 */
.care-section-skeleton,
.history-section-skeleton {
  margin-bottom: var(--spacing-md);
}

.title-skeleton {
  margin-bottom: var(--spacing-md);
}

.care-grid-skeleton {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.care-item-skeleton {
  display: flex;
  gap: var(--spacing-sm);
  align-items: center;
}

.care-text-skeleton {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.actions-skeleton {
  display: flex;
  gap: var(--spacing-md);
}

.actions-skeleton .skeleton {
  flex: 1;
}

/* 历史记录骨架 */
.history-list-skeleton {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.history-item-skeleton {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) 0;
  border-bottom: 1px solid var(--border-color);
}

.history-content-skeleton {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

@media (max-width: 640px) {
  .detail-header-skeleton {
    flex-direction: column;
    align-items: center;
  }
  
  .info-skeleton {
    align-items: center;
    width: 100%;
  }
  
  .info-skeleton .skeleton {
    margin: 0 auto;
  }
  
  .care-grid-skeleton {
    grid-template-columns: 1fr;
  }
  
  .actions-skeleton {
    flex-direction: column;
  }
}
</style>
