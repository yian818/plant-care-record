// 通知管理工具
import { reactive } from 'vue'

// 状态管理
const state = reactive({
  toasts: [],
  confirm: {
    visible: false,
    title: '确认',
    message: '',
    type: 'info',
    confirmText: '确认',
    cancelText: '取消',
    showCancel: true,
    showInput: false,
    inputType: 'text',
    inputPlaceholder: '',
    inputValue: '',
    confirmDisabled: false,
    resolve: null,
    reject: null
  }
})

// Toast相关方法
export const toast = {
  // 显示Toast
  show(options) {
    const id = Date.now() + Math.random().toString(36).substr(2, 9)
    
    const toastConfig = {
      id,
      message: typeof options === 'string' ? options : options.message,
      type: options.type || 'info',
      position: options.position || 'bottom-center',
      duration: options.duration || 3000,
      closable: options.closable !== false
    }
    
    state.toasts.push(toastConfig)
    
    // 自动关闭
    if (toastConfig.duration > 0) {
      setTimeout(() => {
        this.remove(id)
      }, toastConfig.duration)
    }
    
    return id
  },
  
  // 移除Toast
  remove(id) {
    const index = state.toasts.findIndex(t => t.id === id)
    if (index !== -1) {
      state.toasts.splice(index, 1)
    }
  },
  
  // 快捷方法
  info(message, options = {}) {
    return this.show({ message, type: 'info', ...options })
  },
  
  success(message, options = {}) {
    return this.show({ message, type: 'success', ...options })
  },
  
  warning(message, options = {}) {
    return this.show({ message, type: 'warning', ...options })
  },
  
  error(message, options = {}) {
    return this.show({ message, type: 'error', ...options })
  }
}

// Confirm对话框相关方法
export const confirm = {
  // 显示确认对话框
  show(options) {
    return new Promise((resolve, reject) => {
      state.confirm = {
        visible: true,
        title: options.title || '确认',
        message: options.message || '',
        type: options.type || 'info',
        confirmText: options.confirmText || '确认',
        cancelText: options.cancelText || '取消',
        showCancel: options.showCancel !== false,
        showInput: options.showInput || false,
        inputType: options.inputType || 'text',
        inputPlaceholder: options.inputPlaceholder || '',
        inputValue: options.inputValue || '',
        confirmDisabled: options.confirmDisabled || false,
        resolve,
        reject
      }
    })
  },
  
  // 确认
  handleConfirm(value) {
    if (state.confirm.resolve) {
      state.confirm.resolve(value)
    }
    this.close()
  },
  
  // 取消
  handleCancel() {
    if (state.confirm.reject) {
      state.confirm.reject(new Error('用户取消'))
    }
    this.close()
  },
  
  // 关闭
  close() {
    state.confirm.visible = false
    state.confirm.resolve = null
    state.confirm.reject = null
  },
  
  // 快捷方法
  info(message, options = {}) {
    return this.show({ message, type: 'info', ...options })
  },
  
  success(message, options = {}) {
    return this.show({ message, type: 'success', ...options })
  },
  
  warning(message, options = {}) {
    return this.show({ message, type: 'warning', ...options })
  },
  
  danger(message, options = {}) {
    return this.show({ message, type: 'danger', ...options })
  },
  
  // 删除确认
  delete(message = '确定要删除吗？此操作不可撤销。') {
    return this.show({
      title: '确认删除',
      message,
      type: 'danger',
      confirmText: '删除',
      cancelText: '取消'
    })
  },
  
  // 输入确认
  prompt(title, placeholder = '', options = {}) {
    return this.show({
      title,
      message: options.message || '',
      type: 'info',
      showInput: true,
      inputType: options.inputType || 'text',
      inputPlaceholder: placeholder,
      inputValue: options.defaultValue || '',
      confirmText: options.confirmText || '确认',
      cancelText: options.cancelText || '取消'
    })
  }
}

export default {
  state,
  toast,
  confirm
}
