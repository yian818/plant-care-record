<template>
  <!-- Toast 列表 -->
  <div class="toast-container">
    <transition-group name="toast-list" tag="div">
      <Toast
        v-for="toastItem in notification.state.toasts"
        :key="toastItem.id"
        :message="toastItem.message"
        :type="toastItem.type"
        :position="toastItem.position"
        :duration="toastItem.duration"
        :closable="toastItem.closable"
        @close="removeToast(toastItem.id)"
      />
    </transition-group>
  </div>
  
  <!-- 确认对话框 -->
  <ConfirmDialog
    v-model:visible="notification.state.confirm.visible"
    v-model:input-value="notification.state.confirm.inputValue"
    :title="notification.state.confirm.title"
    :message="notification.state.confirm.message"
    :type="notification.state.confirm.type"
    :confirm-text="notification.state.confirm.confirmText"
    :cancel-text="notification.state.confirm.cancelText"
    :show-cancel="notification.state.confirm.showCancel"
    :show-input="notification.state.confirm.showInput"
    :input-type="notification.state.confirm.inputType"
    :input-placeholder="notification.state.confirm.inputPlaceholder"
    :confirm-disabled="notification.state.confirm.confirmDisabled"
    @confirm="handleConfirm"
    @cancel="handleCancel"
  />
</template>

<script setup>
import Toast from './Toast.vue'
import ConfirmDialog from './ConfirmDialog.vue'
import notification from '@/utils/notification'

const removeToast = (id) => {
  notification.toast.remove(id)
}

const handleConfirm = (value) => {
  notification.confirm.handleConfirm(value)
}

const handleCancel = () => {
  notification.confirm.handleCancel()
}
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 9997;
}

.toast-container > div {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

/* Toast列表动画 */
.toast-list-enter-active,
.toast-list-leave-active {
  transition: all 0.3s ease;
}

.toast-list-enter-from,
.toast-list-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
