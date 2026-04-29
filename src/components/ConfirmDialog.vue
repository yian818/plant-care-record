<template>
  <teleport to="body">
    <transition name="fade">
      <div v-if="visible" class="confirm-overlay" @click.self="handleCancel">
        <transition name="slide-up">
          <div v-if="visible" class="confirm-dialog">
            <div class="confirm-header">
              <span class="confirm-icon" :class="type">{{ icon }}</span>
              <h3 class="confirm-title">{{ title }}</h3>
            </div>
            
            <div class="confirm-body">
              <p class="confirm-message">{{ message }}</p>
              <div v-if="showInput" class="confirm-input-section">
                <input 
                  v-model="inputValue" 
                  :type="inputType"
                  :placeholder="inputPlaceholder"
                  class="form-input"
                  @keyup.enter="handleConfirm"
                />
              </div>
            </div>
            
            <div class="confirm-footer">
              <button 
                v-if="showCancel" 
                class="btn btn-secondary" 
                @click="handleCancel"
              >
                {{ cancelText }}
              </button>
              <button 
                class="btn" 
                :class="confirmButtonClass" 
                @click="handleConfirm"
                :disabled="confirmDisabled"
              >
                {{ confirmText }}
              </button>
            </div>
          </div>
        </transition>
      </div>
    </transition>
  </teleport>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: '确认'
  },
  message: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'info', // info, success, warning, danger
    validator: (value) => ['info', 'success', 'warning', 'danger'].includes(value)
  },
  confirmText: {
    type: String,
    default: '确认'
  },
  cancelText: {
    type: String,
    default: '取消'
  },
  showCancel: {
    type: Boolean,
    default: true
  },
  showInput: {
    type: Boolean,
    default: false
  },
  inputType: {
    type: String,
    default: 'text'
  },
  inputPlaceholder: {
    type: String,
    default: ''
  },
  inputValue: {
    type: [String, Number],
    default: ''
  },
  confirmDisabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:visible', 'update:inputValue', 'confirm', 'cancel'])

// 确认按钮的样式类
const confirmButtonClass = computed(() => {
  switch (props.type) {
    case 'danger':
      return 'btn-danger'
    case 'warning':
      return 'btn-secondary'
    case 'success':
    case 'info':
    default:
      return 'btn-primary'
  }
})

// 图标
const icon = computed(() => {
  switch (props.type) {
    case 'success':
      return '✓'
    case 'warning':
      return '⚠'
    case 'danger':
      return '✕'
    case 'info':
    default:
      return 'ℹ'
  }
})

// 处理ESC键关闭
const handleKeydown = (event) => {
  if (event.key === 'Escape' && props.visible) {
    handleCancel()
  }
}

const handleConfirm = () => {
  emit('confirm', props.inputValue)
  emit('update:visible', false)
}

const handleCancel = () => {
  emit('cancel')
  emit('update:visible', false)
}

// 监听visible变化，处理body的overflow
watch(() => props.visible, (newVal) => {
  if (newVal) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  // 确保清理body的overflow
  document.body.style.overflow = ''
})
</script>

<style scoped>
.confirm-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 9998;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.confirm-dialog {
  background-color: white;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  width: 100%;
  max-width: 400px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.confirm-header {
  padding: 1.5rem 1.5rem 0;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.confirm-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: bold;
}

.confirm-icon.info {
  background-color: #dbeafe;
  color: #1e40af;
}

.confirm-icon.success {
  background-color: #dcfce7;
  color: #166534;
}

.confirm-icon.warning {
  background-color: #fef9c3;
  color: #854d0e;
}

.confirm-icon.danger {
  background-color: #fee2e2;
  color: #991b1b;
}

.confirm-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-color);
}

.confirm-body {
  padding: 1rem 1.5rem 1.5rem;
  flex: 1;
  overflow-y: auto;
}

.confirm-message {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-muted);
  line-height: 1.6;
  text-align: center;
}

.confirm-input-section {
  margin-top: 1rem;
}

.confirm-footer {
  display: flex;
  gap: 0.75rem;
  padding: 1rem 1.5rem 1.5rem;
  border-top: 1px solid var(--border-color);
}

.confirm-footer .btn {
  flex: 1;
  margin: 0;
}

/* 动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

@media (max-width: 640px) {
  .confirm-overlay {
    padding: 0.75rem;
    align-items: flex-end;
  }
  
  .confirm-dialog {
    max-width: 100%;
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
  }
  
  .slide-up-enter-from,
  .slide-up-leave-to {
    transform: translateY(100%);
  }
}
</style>
