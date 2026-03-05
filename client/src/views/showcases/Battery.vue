<template>
  <div>
    <h2>电池</h2>
    <div v-if="batteryData">
      <p>电池1 SOC: {{ batteryData.battery1.soc }}%</p>
      <p>电池2 SOC: {{ batteryData.battery2.soc }}%</p>
    </div>

    <div>
      <h3>SOC 趋势图</h3>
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
