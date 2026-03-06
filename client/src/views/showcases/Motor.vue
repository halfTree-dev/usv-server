<template>
  <div>
    <h2>电机</h2>
    <div v-if="motorData">
      <div class="data-grid">
        <div class="data-item">电机是否启动: {{ motorData.started ? '是' : '否' }}</div>
        <div class="data-item">电机1 设定转速: {{ motorData.motor1.set_speed }}</div>
        <div class="data-item">电机1 实际转速: {{ motorData.motor1.actual_speed }}</div>
        <div class="data-item">电机2 设定转速: {{ motorData.motor2.set_speed }}</div>
        <div class="data-item">电机2 实际转速: {{ motorData.motor2.actual_speed }}</div>
      </div>
    </div>

    <div>
      <h3>转速趋势图</h3>
      <div class="chart-grid">
        <LineTrendChart
          title="电机1 转速-时间折线图"
          y-axis-name="转速"
          :series="motor1Series"
        />
        <LineTrendChart
          title="电机2 转速-时间折线图"
          y-axis-name="转速"
          :series="motor2Series"
        />
      </div>
    </div>

    <div v-if="!motorData">暂无数据</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import LineTrendChart from '../../components/LineTrendChart.vue';
import { useAppStore } from '../../stores';

const store = useAppStore();
const route = useRoute();

const motorData = computed(() => store.currentUsvData && store.currentUsvData.motorData);
const usvId = computed(() => route.params.id as string);

const motor1Series = computed(() => {
  const cache = store.timeSeriesByUsvId[usvId.value];
  return [
    { name: '设定转速', points: cache?.motor.motor1SetSpeed ?? [] },
    { name: '实际转速', points: cache?.motor.motor1ActualSpeed ?? [] }
  ];
});

const motor2Series = computed(() => {
  const cache = store.timeSeriesByUsvId[usvId.value];
  return [
    { name: '设定转速', points: cache?.motor.motor2SetSpeed ?? [] },
    { name: '实际转速', points: cache?.motor.motor2ActualSpeed ?? [] }
  ];
});
</script>

<style scoped>
.data-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.data-item {
  background: #21262d;
  border: 1px solid #30363d;
  border-radius: 8px;
  padding: 8px 10px;
}

.chart-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 1100px) {
  .chart-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .data-grid {
    grid-template-columns: 1fr;
  }
}
</style>
