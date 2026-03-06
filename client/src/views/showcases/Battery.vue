<template>
  <div>
    <h2>电池</h2>
    <div v-if="batteryData">
      <div class="data-grid">
        <div class="data-item">电池1 SOC: {{ batteryData.battery1.soc }}%</div>
        <div class="data-item">电池2 SOC: {{ batteryData.battery2.soc }}%</div>
      </div>
    </div>

    <div>
      <h3>SOC 趋势图</h3>
      <div class="chart-grid">
        <LineTrendChart
          title="电池1 SOC-时间折线图"
          y-axis-name="SOC(%)"
          :series="battery1Series"
        />
        <LineTrendChart
          title="电池2 SOC-时间折线图"
          y-axis-name="SOC(%)"
          :series="battery2Series"
        />
      </div>
    </div>

    <div v-if="!batteryData">暂无数据</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import LineTrendChart from '../../components/LineTrendChart.vue';
import { useAppStore } from '../../stores';

const store = useAppStore();
const route = useRoute();

const batteryData = computed(() => store.currentUsvData && store.currentUsvData.batteryData);
const usvId = computed(() => route.params.id as string);

const battery1Series = computed(() => {
  const cache = store.timeSeriesByUsvId[usvId.value];
  return [{ name: 'SOC', points: cache?.battery.battery1Soc ?? [] }];
});

const battery2Series = computed(() => {
  const cache = store.timeSeriesByUsvId[usvId.value];
  return [{ name: 'SOC', points: cache?.battery.battery2Soc ?? [] }];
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
