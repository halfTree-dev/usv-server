<template>
  <div>
    <h2>电机状态</h2>
    <div v-if="motorData">
      <div v-for="(motor, key) in motorData" :key="key">
        <h3>{{ key }}</h3>
        <p>Set Speed: {{ motor.set_speed }}</p>
        <p>Actual Speed: {{ motor.actual_speed }}</p>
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
const motorData = computed(() => store.currentUsvData && store.currentUsvData.motorData);
</script>
