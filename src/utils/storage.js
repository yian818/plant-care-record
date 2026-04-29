// 本地存储工具类
const STORAGE_KEYS = {
  PLANTS: 'plant_care_plants',
  HISTORY: 'plant_care_history',
  CATEGORIES: 'plant_care_categories'
};

// 默认分类
const DEFAULT_CATEGORIES = [
  { id: '1', name: '室内绿植' },
  { id: '2', name: '多肉植物' },
  { id: '3', name: '观花植物' },
  { id: '4', name: '观叶植物' }
];

// 初始化默认数据
function initializeDefaults() {
  // 初始化分类
  if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
  }
  
  // 初始化植物列表
  if (!localStorage.getItem(STORAGE_KEYS.PLANTS)) {
    localStorage.setItem(STORAGE_KEYS.PLANTS, JSON.stringify([]));
  }
  
  // 初始化历史记录
  if (!localStorage.getItem(STORAGE_KEYS.HISTORY)) {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify([]));
  }
}

// 获取数据
function getData(key) {
  initializeDefaults();
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

// 保存数据
function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// 生成唯一ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// 植物相关操作
export const plantStorage = {
  // 获取所有植物
  getAll() {
    return getData(STORAGE_KEYS.PLANTS);
  },
  
  // 根据ID获取植物
  getById(id) {
    const plants = this.getAll();
    return plants.find(plant => plant.id === id);
  },
  
  // 根据分类获取植物
  getByCategory(categoryId) {
    const plants = this.getAll();
    return plants.filter(plant => plant.categoryId === categoryId);
  },
  
  // 添加植物
  add(plant) {
    const plants = this.getAll();
    const newPlant = {
      id: generateId(),
      ...plant,
      createdAt: new Date().toISOString(),
      lastWateredAt: null,
      lastFertilizedAt: null
    };
    plants.push(newPlant);
    saveData(STORAGE_KEYS.PLANTS, plants);
    return newPlant;
  },
  
  // 更新植物
  update(id, updates) {
    const plants = this.getAll();
    const index = plants.findIndex(plant => plant.id === id);
    if (index !== -1) {
      plants[index] = { ...plants[index], ...updates };
      saveData(STORAGE_KEYS.PLANTS, plants);
      return plants[index];
    }
    return null;
  },
  
  // 删除植物
  delete(id) {
    const plants = this.getAll();
    const filteredPlants = plants.filter(plant => plant.id !== id);
    saveData(STORAGE_KEYS.PLANTS, filteredPlants);
    
    // 同时删除相关历史记录
    const history = historyStorage.getAll();
    const filteredHistory = history.filter(record => record.plantId !== id);
    saveData(STORAGE_KEYS.HISTORY, filteredHistory);
  }
};

// 分类相关操作
export const categoryStorage = {
  // 获取所有分类
  getAll() {
    return getData(STORAGE_KEYS.CATEGORIES);
  },
  
  // 添加分类
  add(name) {
    const categories = this.getAll();
    const newCategory = {
      id: generateId(),
      name
    };
    categories.push(newCategory);
    saveData(STORAGE_KEYS.CATEGORIES, categories);
    return newCategory;
  },
  
  // 删除分类
  delete(id) {
    const categories = this.getAll();
    const filteredCategories = categories.filter(category => category.id !== id);
    saveData(STORAGE_KEYS.CATEGORIES, filteredCategories);
    
    // 将该分类下的植物移到默认分类（第一个分类）
    const defaultCategory = filteredCategories[0];
    if (defaultCategory) {
      const plants = plantStorage.getAll();
      plants.forEach(plant => {
        if (plant.categoryId === id) {
          plant.categoryId = defaultCategory.id;
        }
      });
      saveData(STORAGE_KEYS.PLANTS, plants);
    }
  }
};

// 历史记录相关操作
export const historyStorage = {
  // 获取所有历史记录
  getAll() {
    return getData(STORAGE_KEYS.HISTORY);
  },
  
  // 根据植物ID获取历史记录
  getByPlantId(plantId) {
    const history = this.getAll();
    return history.filter(record => record.plantId === plantId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  
  // 添加历史记录
  add(record) {
    const history = this.getAll();
    const newRecord = {
      id: generateId(),
      ...record,
      createdAt: new Date().toISOString()
    };
    history.push(newRecord);
    saveData(STORAGE_KEYS.HISTORY, history);
    return newRecord;
  }
};

// 初始化数据
initializeDefaults();