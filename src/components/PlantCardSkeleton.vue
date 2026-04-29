<template>
  <div class="plant-card-skeleton card">
    <div class="plant-card-content">
      <!-- 图片骨架 -->
      <Skeleton variant="rounded" :width="80" :height="80" class="image-skeleton" />
      
      <!-- 信息骨架 -->
      <div class="info-skeleton">
        <!-- 名称 -->
        <Skeleton :width="120" :height="20" />
        
        <!-- 分类标签 -->
        <Skeleton variant="rounded" :width="60" :height="18" class="tag-skeleton" />
        
        <!-- 养护信息 -->
        <div class="care-skeleton">
          <Skeleton :width="150" :height="14" />
        </div>
        
        <!-- 提醒信息 -->
        <div class="reminder-skeleton">
          <Skeleton :width="180" :height="12" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import Skeleton from './Skeleton.vue'
</script>

<style scoped>
.plant-card-skeleton {
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-md);
  display: flex;
}

.plant-card-content {
  display: flex;
  gap: var(--spacing-md);
  width: 100%;
}

.image-skeleton {
  flex-shrink: 0;
}

.info-skeleton {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.tag-skeleton {
  margin-top: var(--spacing-xs);
}

.care-skeleton {
  margin-top: var(--spacing-xs);
  opacity: 0.7;
}

.reminder-skeleton {
  margin-top: var(--spacing-xs);
  opacity: 0.5;
}

@media (max-width: 640px) {
  .plant-card-content {
    flex-direction: column;
  }
  
  .image-skeleton {
    width: 100% !important;
    height: 120px !important;
  }
}
</style>
