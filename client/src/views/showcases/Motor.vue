<template>
  <div>
    <h2>电机状态</h2>
    <div v-if="motorData">
      <div v-if="motorData.started">电机已启动</div>
      <div v-else>电机未启动</div>

      <div>
        <h3>电机1</h3>
        <p>设定速度: {{ motorData.motor1.set_speed }}</p>
        <p>实际速度: {{ motorData.motor1.actual_speed }}</p>
      </div>

      <div>
        <h3>电机2</h3>
        <p>设定速度: {{ motorData.motor2.set_speed }}</p>
        <p>实际速度: {{ motorData.motor2.actual_speed }}</p>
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
