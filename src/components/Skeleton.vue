<template>
  <div 
    class="skeleton" 
    :class="[variant, { 'skeleton-animated': animated, 'skeleton-circle': circle }]"
    :style="styleObject"
  >
    <slot></slot>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'text', // text, circular, rectangular, rounded
    validator: (value) => ['text', 'circular', 'rectangular', 'rounded'].includes(value)
  },
  width: {
    type: [String, Number],
    default: '100%'
  },
  height: {
    type: [String, Number],
    default: '1rem'
  },
  animated: {
    type: Boolean,
    default: true
  },
  circle: {
    type: Boolean,
    default: false
  }
})

const styleObject = computed(() => {
  const styles = {}
  
  // 宽度
  if (typeof props.width === 'number') {
    styles.width = `${props.width}px`
  } else {
    styles.width = props.width
  }
  
  // 高度
  if (typeof props.height === 'number') {
    styles.height = `${props.height}px`
  } else {
    styles.height = props.height
  }
  
  // 圆角
  if (props.variant === 'rounded' || props.variant === 'circular' || props.circle) {
    styles.borderRadius = props.circle || props.variant === 'circular' ? '50%' : '0.5rem'
  } else if (props.variant === 'rectangular') {
    styles.borderRadius = '0'
  } else {
    // text variant
    styles.borderRadius = '0.25rem'
  }
  
  return styles
})
</script>

<style scoped>
.skeleton {
  display: inline-block;
  background-color: var(--border-color);
  position: relative;
  overflow: hidden;
}

/* 动画效果 */
.skeleton-animated::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.4),
    transparent
  );
  animation: skeleton-shimmer 1.5s infinite;
}

@keyframes skeleton-shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

/* 变体样式 */
.skeleton.text {
  border-radius: 0.25rem;
}

.skeleton.rounded {
  border-radius: 0.5rem;
}

.skeleton.rectangular {
  border-radius: 0;
}

.skeleton.circular,
.skeleton-circle {
  border-radius: 50%;
}
</style>
