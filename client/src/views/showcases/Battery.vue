<template>
  <div>
    <h2>电池状态</h2>
    <div v-if="batteryData">
      <div v-for="(battery, key) in batteryData" :key="key">
        <h3>{{ key }}</h3>
        <p>SOC: {{ battery.soc }}%</p>
      </div>
    </div>
    <div v-else>暂无数据</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useAppStore } from '../../stores';
// import { useRoute } from 'vue-router';

const store = useAppStore();
// const route = useRoute();
const batteryData = computed(() => store.currentUsvData && store.currentUsvData.batteryData);
</script>
