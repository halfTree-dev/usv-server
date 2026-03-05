<template>
  <div>
    <h2>总览</h2>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
      <div>
        <h3>系统状态</h3>
        <p>上次状态更新时间: {{ lastUpdateDate }}</p>
      </div>
      <div>
        <h3>快速操作</h3>
        <button @click="$router.push('control')">前往控制台</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useAppStore } from '../../stores';

const store = useAppStore();

const lastUpdateDate = computed(() => {
    return (store.currentUsvData && store.currentUsvData.lastUpdateTime) ? new Date(store.currentUsvData.lastUpdateTime).toLocaleString() : '暂无数据';
});
</script>
