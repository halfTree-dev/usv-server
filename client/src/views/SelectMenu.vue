<template>
  <div class="select-page">
    <h2>无人船选择菜单</h2>
    <table class="usv-table">
      <thead>
        <tr>
          <th>无人船 ID</th>
          <th>上一次数据更新</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="usv in appStore.usvList" :key="usv.client_id">
          <td>{{ usv.client_id }}</td>
          <td>{{ new Date(usv.lastUpdate).toLocaleString() }}</td>
          <td class="actions-cell">
            <button @click="$router.push(`/control/${usv.client_id}/overview`)">
                总览
            </button>
            <button @click="$router.push(`/control/${usv.client_id}/control`)">
                控制
            </button>
          </td>
        </tr>
        <tr v-if="appStore.usvList.length === 0">
          <td colspan="3">暂无在线无人船</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '../stores';
const appStore = useAppStore();
</script>

<style scoped>
.select-page {
  width: min(1100px, 94vw);
  margin: 28px auto;
  padding: 18px;
  border: 1px solid #30363d;
  border-radius: 12px;
  background: #0d1117;
}

.usv-table {
  margin-top: 12px;
}

.actions-cell {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
