<template>
  <div class="control-page">
    <div class="control-header">
      <h4> {{ $route.params.id }} </h4>
      <h1>无人船控制界面</h1>
      <button @click="$router.push('/')">返回选择界面</button>
    </div>
    <div class="control-layout">
      <SideBar />
      <div class="content-panel">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// import { useRoute } from 'vue-router';
import SideBar from './SideBar.vue';
</script>

<style scoped>
.control-page {
  width: min(1400px, 96vw);
  margin: 16px auto;
  padding: 16px;
}

.control-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.control-layout {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.content-panel {
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 10px;
  padding: 16px;
  min-height: calc(100vh - 180px);
  overflow: auto;
}

@media (max-width: 900px) {
  .control-layout {
    grid-template-columns: 1fr;
  }
}
</style>
