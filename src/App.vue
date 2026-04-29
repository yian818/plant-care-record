<template>
  <div class="app-container">
    <header class="app-header">
      <h1>🌿 绿植养护记录</h1>
    </header>
    <main class="app-main">
      <router-view />
    </main>
    <nav class="app-nav">
      <router-link to="/" class="nav-item" active-class="active">
        <span class="nav-icon">🏠</span>
        <span>首页</span>
      </router-link>
      <router-link to="/add" class="nav-item" active-class="active">
        <span class="nav-icon">➕</span>
        <span>添加</span>
      </router-link>
      <router-link to="/history" class="nav-item" active-class="active">
        <span class="nav-icon">📜</span>
        <span>历史</span>
      </router-link>
    </nav>
    <NotificationContainer />
  </div>
</template>

<script setup>
import NotificationContainer from '@/components/NotificationContainer.vue'
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: var(--bg-color);
  color: var(--text-color);
}

.app-header {
  background-color: var(--primary-color);
  color: white;
  padding: 1rem;
  text-align: center;
  box-shadow: var(--shadow-sm);
}

.app-header h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.app-main {
  flex: 1;
  padding: 1rem;
  overflow-y: auto;
}

.app-nav {
  display: flex;
  background-color: white;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.75rem;
  color: var(--text-muted);
  text-decoration: none;
  transition: color 0.2s;
}

.nav-item.active {
  color: var(--primary-color);
}

.nav-icon {
  font-size: 1.25rem;
  margin-bottom: 0.25rem;
}

.nav-item span:last-child {
  font-size: 0.75rem;
}
</style>