<template>
  <div class="add-plant-view">
    <div class="page-header">
      <h2>添加新绿植</h2>
      <p>填写以下信息来添加你的新绿植</p>
    </div>
    
    <div class="form-container card">
      <form @submit.prevent="handleSubmit">
        <!-- 植物名称 -->
        <div class="form-group">
          <label class="form-label">植物名称 *</label>
          <input 
            type="text" 
            v-model="form.name" 
            class="form-input" 
            :class="{ 'input-error': errors.name }"
            placeholder="例如：绿萝"
            maxlength="50"
            @input="clearError('name')"
          />
          <p v-if="errors.name" class="error-message">{{ errors.name }}</p>
        </div>
        
        <!-- 分类选择 -->
        <div class="form-group">
          <label class="form-label">分类 *</label>
          <div class="category-selector">
            <div 
              v-for="category in categories" 
              :key="category.id"
              class="category-option"
              :class="{ selected: form.categoryId === category.id }"
              @click="selectCategory(category.id)"
            >
              {{ category.name }}
            </div>
          </div>
          <p v-if="errors.categoryId" class="error-message">{{ errors.categoryId }}</p>
        </div>
        
        <!-- 图片上传 -->
        <div class="form-group">
          <label class="form-label">植物图片</label>
          <div class="image-upload" :class="{ 'image-upload-error': errors.image }">
            <div class="image-preview" v-if="form.image">
              <img :src="form.image" alt="预览" class="preview-img" />
              <button type="button" class="remove-image" @click="removeImage">
                ✕
              </button>
            </div>
            <label class="upload-btn" v-else>
              <span class="upload-icon">📷</span>
              <span>点击上传图片</span>
              <span class="upload-hint">建议图片小于500KB</span>
              <input type="file" accept="image/*" @change="handleImageUpload" hidden />
            </label>
          </div>
          <p v-if="errors.image" class="error-message">{{ errors.image }}</p>
        </div>
        
        <!-- 养护提醒设置 -->
        <div class="form-section">
          <h3 class="section-title">养护提醒</h3>
          
          <!-- 浇水提醒 -->
          <div class="form-group">
            <label class="form-label">浇水提醒</label>
            <div class="reminder-input">
              <input 
                type="number" 
                v-model.number="form.waterReminderDays" 
                class="form-input" 
                :class="{ 'input-error': errors.waterReminderDays }"
                placeholder="每几天浇水一次"
                min="1"
                max="365"
                @input="clearError('waterReminderDays')"
              />
              <span class="unit">天</span>
            </div>
            <p v-if="errors.waterReminderDays" class="error-message">{{ errors.waterReminderDays }}</p>
          </div>
          
          <!-- 施肥提醒 -->
          <div class="form-group">
            <label class="form-label">施肥提醒</label>
            <div class="reminder-input">
              <input 
                type="number" 
                v-model.number="form.fertilizeReminderDays" 
                class="form-input" 
                :class="{ 'input-error': errors.fertilizeReminderDays }"
                placeholder="每几天施肥一次"
                min="1"
                max="365"
                @input="clearError('fertilizeReminderDays')"
              />
              <span class="unit">天</span>
            </div>
            <p v-if="errors.fertilizeReminderDays" class="error-message">{{ errors.fertilizeReminderDays }}</p>
          </div>
        </div>
        
        <!-- 备注 -->
        <div class="form-group">
          <label class="form-label">备注</label>
          <textarea 
            v-model="form.notes" 
            class="form-input" 
            rows="3"
            placeholder="记录一些养护注意事项..."
            maxlength="500"
          ></textarea>
          <p class="char-count">{{ form.notes.length }}/500</p>
        </div>
        
        <!-- 提交按钮 -->
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" @click="goBack" :disabled="isSubmitting">
            取消
          </button>
          <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
            <span v-if="isSubmitting" class="loading-spinner"></span>
            {{ isSubmitting ? '保存中...' : '保存绿植' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { plantStorage, categoryStorage } from '@/utils/storage'
import { toast } from '@/utils/notification'

const router = useRouter()

// 表单数据
const form = ref({
  name: '',
  categoryId: '',
  image: '',
  waterReminderDays: null,
  fertilizeReminderDays: null,
  notes: ''
})

// 错误信息
const errors = reactive({
  name: '',
  categoryId: '',
  image: '',
  waterReminderDays: '',
  fertilizeReminderDays: ''
})

// 分类列表
const categories = ref([])
// 提交状态
const isSubmitting = ref(false)

// 清除错误
const clearError = (field) => {
  if (errors[field]) {
    errors[field] = ''
  }
}

// 加载分类数据
const loadCategories = () => {
  categories.value = categoryStorage.getAll()
  // 默认选中第一个分类
  if (categories.value.length > 0) {
    form.value.categoryId = categories.value[0].id
  }
}

// 选择分类
const selectCategory = (categoryId) => {
  if (categoryStorage.exists(categoryId)) {
    form.value.categoryId = categoryId
    clearError('categoryId')
  }
}

// 处理图片上传
const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  // 检查文件类型
  if (!file.type.startsWith('image/')) {
    errors.image = '请选择图片文件'
    toast.error('请选择图片文件')
    return
  }
  
  // 检查文件大小（限制500KB）
  const maxSize = 500 * 1024 // 500KB
  if (file.size > maxSize) {
    errors.image = `图片大小不能超过500KB，当前文件: ${(file.size / 1024).toFixed(1)}KB`
    toast.error('图片大小不能超过500KB')
    return
  }
  
  const reader = new FileReader()
  
  reader.onload = (e) => {
    form.value.image = e.target.result
    clearError('image')
  }
  
  reader.onerror = () => {
    errors.image = '图片读取失败，请重试'
    toast.error('图片读取失败')
  }
  
  reader.readAsDataURL(file)
}

// 移除图片
const removeImage = () => {
  form.value.image = ''
}

// 验证表单
const validateForm = () => {
  let isValid = true
  
  // 验证名称
  if (!form.value.name || !form.value.name.trim()) {
    errors.name = '请输入植物名称'
    isValid = false
  } else if (form.value.name.trim().length > 50) {
    errors.name = '植物名称不能超过50个字符'
    isValid = false
  }
  
  // 验证分类
  if (!form.value.categoryId) {
    errors.categoryId = '请选择分类'
    isValid = false
  } else if (!categoryStorage.exists(form.value.categoryId)) {
    errors.categoryId = '所选分类不存在'
    isValid = false
  }
  
  // 验证浇水提醒天数
  if (form.value.waterReminderDays !== null && form.value.waterReminderDays !== undefined && form.value.waterReminderDays !== '') {
    const days = Number(form.value.waterReminderDays)
    if (isNaN(days) || days < 1 || days > 365) {
      errors.waterReminderDays = '浇水提醒天数必须在1-365之间'
      isValid = false
    }
  }
  
  // 验证施肥提醒天数
  if (form.value.fertilizeReminderDays !== null && form.value.fertilizeReminderDays !== undefined && form.value.fertilizeReminderDays !== '') {
    const days = Number(form.value.fertilizeReminderDays)
    if (isNaN(days) || days < 1 || days > 365) {
      errors.fertilizeReminderDays = '施肥提醒天数必须在1-365之间'
      isValid = false
    }
  }
  
  return isValid
}

// 处理表单提交
const handleSubmit = async () => {
  // 清除之前的错误
  Object.keys(errors).forEach(key => errors[key] = '')
  
  // 验证表单
  if (!validateForm()) {
    toast.warning('请检查表单填写是否正确')
    return
  }
  
  isSubmitting.value = true
  
  try {
    // 准备要保存的数据
    const plantData = {
      name: form.value.name.trim(),
      categoryId: form.value.categoryId,
      image: form.value.image || '',
      waterReminderDays: form.value.waterReminderDays ? Number(form.value.waterReminderDays) : null,
      fertilizeReminderDays: form.value.fertilizeReminderDays ? Number(form.value.fertilizeReminderDays) : null,
      notes: form.value.notes ? form.value.notes.trim() : ''
    }
    
    // 保存到本地存储
    const result = plantStorage.add(plantData)
    
    if (result) {
      toast.success(`绿植"${plantData.name}"添加成功！`)
      
      // 延迟一下再跳转，让用户看到成功提示
      setTimeout(() => {
        isSubmitting.value = false
        router.push('/')
      }, 800)
    } else {
      isSubmitting.value = false
      // 错误已经在storage中处理并显示toast
    }
  } catch (error) {
    console.error('保存植物失败:', error)
    isSubmitting.value = false
    toast.error('保存失败，请重试')
  }
}

// 返回上一页
const goBack = () => {
  if (form.value.name || form.value.image || form.value.notes) {
    // 有填写内容，提示确认
    toast.warning('返回将丢失已填写的内容')
  }
  router.back()
}

onMounted(() => {
  loadCategories()
})
</script>

<style scoped>
.add-plant-view {
  padding-bottom: var(--spacing-xl);
}

.page-header {
  margin-bottom: var(--spacing-lg);
}

.page-header h2 {
  font-size: 1.5rem;
  margin: 0 0 var(--spacing-xs) 0;
  color: var(--text-color);
}

.page-header p {
  margin: 0;
  color: var(--text-muted);
  font-size: 0.875rem;
}

.form-container {
  max-width: 100%;
}

/* 表单错误样式 */
.form-input.input-error {
  border-color: var(--danger-color);
}

.error-message {
  margin: var(--spacing-xs) 0 0 0;
  font-size: 0.75rem;
  color: var(--danger-color);
}

/* 分类选择 */
.category-selector {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-sm);
}

.category-option {
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background-color: white;
  color: var(--text-muted);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.category-option:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.category-option.selected {
  background-color: var(--primary-color);
  color: white;
  border-color: var(--primary-color);
}

/* 图片上传 */
.image-upload {
  width: 100%;
  height: 150px;
  border: 2px dashed var(--border-color);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  transition: border-color 0.2s ease;
}

.image-upload:hover {
  border-color: var(--primary-color);
}

.image-upload-error {
  border-color: var(--danger-color);
}

.upload-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--text-muted);
  transition: color 0.2s ease;
}

.upload-btn:hover {
  color: var(--primary-color);
}

.upload-icon {
  font-size: 2rem;
  margin-bottom: var(--spacing-xs);
}

.upload-hint {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-top: var(--spacing-xs);
  opacity: 0.7;
}

.image-preview {
  width: 100%;
  height: 100%;
  position: relative;
}

.preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-image {
  position: absolute;
  top: var(--spacing-xs);
  right: var(--spacing-xs);
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease;
}

.remove-image:hover {
  background-color: rgba(0, 0, 0, 0.7);
}

/* 表单区域 */
.form-section {
  background-color: var(--bg-color);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  margin: var(--spacing-md) 0;
}

.section-title {
  font-size: 1rem;
  margin: 0 0 var(--spacing-md) 0;
  color: var(--text-color);
}

.reminder-input {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.reminder-input .form-input {
  flex: 1;
}

.unit {
  color: var(--text-muted);
  font-size: 0.875rem;
}

/* 字符计数 */
.char-count {
  margin: var(--spacing-xs) 0 0 0;
  font-size: 0.75rem;
  color: var(--text-muted);
  text-align: right;
}

/* 表单按钮 */
.form-actions {
  display: flex;
  gap: var(--spacing-md);
  margin-top: var(--spacing-xl);
}

.form-actions .btn {
  flex: 1;
  position: relative;
}

.form-actions .btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* 加载动画 */
.loading-spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 0.8s linear infinite;
  margin-right: 8px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 640px) {
  .page-header {
    margin-bottom: var(--spacing-md);
  }
  
  .page-header h2 {
    font-size: 1.25rem;
  }
  
  .form-section {
    padding: var(--spacing-sm);
    margin: var(--spacing-sm) 0;
  }
  
  .form-actions {
    flex-direction: column;
    margin-top: var(--spacing-lg);
  }
}
</style>
