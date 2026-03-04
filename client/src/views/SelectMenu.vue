<template>
  <div>
    <h2>无人船选择菜单</h2>
    <table>
      <thead>
        <tr>
          <th>Client ID</th>
          <th>Last Seen</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="usv in appStore.usvList" :key="usv.client_id">
          <td>{{ usv.client_id }}</td>
          <td>{{ new Date(usv.lastUpdate).toLocaleString() }}</td>
          <td>
            <button @click="$router.push(`/control/${usv.client_id}/overview`)">
                Data
            </button>
            <button @click="$router.push(`/control/${usv.client_id}/control`)">
                Control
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
table {
  width: 100%;
  border-collapse: collapse;
}
th, td {
  border: 1px solid #ccc;
  padding: 8px;
  text-align: left;
}
</style>
