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
            placeholder="例如：绿萝"
            required
          />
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
              @click="form.categoryId = category.id"
            >
              {{ category.name }}
            </div>
          </div>
        </div>
        
        <!-- 图片上传 -->
        <div class="form-group">
          <label class="form-label">植物图片</label>
          <div class="image-upload">
            <div class="image-preview" v-if="form.image">
              <img :src="form.image" alt="预览" class="preview-img" />
              <button type="button" class="remove-image" @click="removeImage">
                ✕
              </button>
            </div>
            <label class="upload-btn" v-else>
              <span class="upload-icon">📷</span>
              <span>点击上传图片</span>
              <input type="file" accept="image/*" @change="handleImageUpload" hidden />
            </label>
          </div>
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
                placeholder="每几天浇水一次"
                min="1"
              />
              <span class="unit">天</span>
            </div>
          </div>
          
          <!-- 施肥提醒 -->
          <div class="form-group">
            <label class="form-label">施肥提醒</label>
            <div class="reminder-input">
              <input 
                type="number" 
                v-model.number="form.fertilizeReminderDays" 
                class="form-input" 
                placeholder="每几天施肥一次"
                min="1"
              />
              <span class="unit">天</span>
            </div>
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
          ></textarea>
        </div>
        
        <!-- 提交按钮 -->
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" @click="goBack">
            取消
          </button>
          <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
            {{ isSubmitting ? '保存中...' : '保存绿植' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { plantStorage, categoryStorage } from '@/utils/storage'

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

// 分类列表
const categories = ref([])
// 提交状态
const isSubmitting = ref(false)

// 加载分类数据
const loadCategories = () => {
  categories.value = categoryStorage.getAll()
  // 默认选中第一个分类
  if (categories.value.length > 0) {
    form.value.categoryId = categories.value[0].id
  }
}

// 处理图片上传
const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  const reader = new FileReader()
  reader.onload = (e) => {
    form.value.image = e.target.result
  }
  reader.readAsDataURL(file)
}

// 移除图片
const removeImage = () => {
  form.value.image = ''
}

// 处理表单提交
const handleSubmit = () => {
  if (!form.value.name.trim()) {
    alert('请输入植物名称')
    return
  }
  
  if (!form.value.categoryId) {
    alert('请选择分类')
    return
  }
  
  isSubmitting.value = true
  
  // 准备要保存的数据
  const plantData = {
    name: form.value.name.trim(),
    categoryId: form.value.categoryId,
    image: form.value.image,
    waterReminderDays: form.value.waterReminderDays || null,
    fertilizeReminderDays: form.value.fertilizeReminderDays || null,
    notes: form.value.notes.trim() || null
  }
  
  // 保存到本地存储
  plantStorage.add(plantData)
  
  // 延迟一下再跳转，让用户看到保存状态
  setTimeout(() => {
    isSubmitting.value = false
    router.push('/')
  }, 500)
}

// 返回上一页
const goBack = () => {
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
}

.remove-image:hover {
  background-color: rgba(0, 0, 0, 0.7);
}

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

.form-actions {
  display: flex;
  gap: var(--spacing-md);
  margin-top: var(--spacing-xl);
}

.form-actions .btn {
  flex: 1;
}

.form-actions .btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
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