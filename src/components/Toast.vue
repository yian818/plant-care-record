<template>
  <transition name="toast-fade">
    <div 
      v-if="visible" 
      class="toast" 
      :class="[type, position]"
      @click="close"
    >
      <span class="toast-icon">{{ icon }}</span>
      <span class="toast-message">{{ message }}</span>
      <button v-if="closable" class="toast-close" @click.stop="close">×</button>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  message: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'info', // info, success, warning, error
    validator: (value) => ['info', 'success', 'warning', 'error'].includes(value)
  },
  position: {
    type: String,
    default: 'top', // top, top-center, bottom, bottom-center
    validator: (value) => ['top', 'top-center', 'bottom', 'bottom-center'].includes(value)
  },
  duration: {
    type: Number,
    default: 3000 // 毫秒，0表示不自动关闭
  },
  closable: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['close'])

const visible = ref(true)
let timer = null

const icon = computed(() => {
  switch (props.type) {
    case 'success':
      return '✓'
    case 'warning':
      return '⚠'
    case 'error':
      return '✕'
    case 'info':
    default:
      return 'ℹ'
  }
})

const close = () => {
  visible.value = false
  emit('close')
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}

onMounted(() => {
  if (props.duration > 0) {
    timer = setTimeout(() => {
      close()
    }, props.duration)
  }
})

onUnmounted(() => {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
})
</script>

<style scoped>
.toast {
  position: fixed;
  z-index: 9999;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  font-size: 0.875rem;
  max-width: 90%;
  word-break: break-word;
  cursor: pointer;
  transition: all 0.3s ease;
}

.toast.top {
  top: 1rem;
  left: 1rem;
  right: 1rem;
}

.toast.top-center {
  top: 1rem;
  left: 50%;
  transform: translateX(-50%);
}

.toast.bottom {
  bottom: 4rem;
  left: 1rem;
  right: 1rem;
}

.toast.bottom-center {
  bottom: 4rem;
  left: 50%;
  transform: translateX(-50%);
}

.toast.info {
  background-color: #dbeafe;
  color: #1e40af;
  border: 1px solid #93c5fd;
}

.toast.success {
  background-color: #dcfce7;
  color: #166534;
  border: 1px solid #86efac;
}

.toast.warning {
  background-color: #fef9c3;
  color: #854d0e;
  border: 1px solid #fde047;
}

.toast.error {
  background-color: #fee2e2;
  color: #991b1b;
  border: 1px solid #fca5a5;
}

.toast-icon {
  font-weight: bold;
  font-size: 1rem;
}

.toast-message {
  flex: 1;
}

.toast-close {
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  opacity: 0.5;
  padding: 0;
  line-height: 1;
}

.toast-close:hover {
  opacity: 1;
}

/* 动画 */
.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: all 0.3s ease;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.toast.bottom .toast-fade-enter-from,
.toast.bottom .toast-fade-leave-to,
.toast.bottom-center .toast-fade-enter-from,
.toast.bottom-center .toast-fade-leave-to {
  transform: translateY(10px);
}
</style>
