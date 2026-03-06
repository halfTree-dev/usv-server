<template>
  <div>
    <h2>数据情况</h2>
    <h3>趋势图</h3>
    <div class="chart-grid">
      <LineTrendChart
        title="电机1 转速-时间折线图"
        y-axis-name="转速"
        :series="motor1ActualSeries"
      />
      <LineTrendChart
        title="电机2 转速-时间折线图"
        y-axis-name="转速"
        :series="motor2ActualSeries"
      />
      <LineTrendChart
        title="电池1 SOC 趋势"
        y-axis-name="SOC(%)"
        :series="battery1Series"
      />
      <LineTrendChart
        title="电池2 SOC 趋势"
        y-axis-name="SOC(%)"
        :series="battery2Series"
      />
    </div>
  </div>
  <div class="actions-row">
    <button @click="requestRecordedData">请求历史数据</button>
    <button @click="exportAll">导出所有数据 CSV</button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import LineTrendChart from '../../components/LineTrendChart.vue';
import { useAppStore } from '../../stores';
import type { USVTimeSeriesCache } from '../../stores';
import { getSocketClient } from '../../service/socket';

const store = useAppStore();
const route = useRoute();
const usvId = computed(() => route.params.id as string);

const motor1ActualSeries = computed(() => {
    const cache = store.timeSeriesByUsvId[usvId.value];
    return [
      { name: '设定转速', points: cache?.motor.motor1SetSpeed ?? [] },
      { name: '实际转速', points: cache?.motor.motor1ActualSpeed ?? [] }
    ];
});

const motor2ActualSeries = computed(() => {
    const cache = store.timeSeriesByUsvId[usvId.value];
    return [
      { name: '设定转速', points: cache?.motor.motor2SetSpeed ?? [] },
      { name: '实际转速', points: cache?.motor.motor2ActualSpeed ?? [] }
    ];
});

const battery1Series = computed(() => {
    const cache = store.timeSeriesByUsvId[usvId.value];
    return [{ name: 'SOC', points: cache?.battery.battery1Soc ?? [] }];
});

const battery2Series = computed(() => {
    const cache = store.timeSeriesByUsvId[usvId.value];
    return [{ name: 'SOC', points: cache?.battery.battery2Soc ?? [] }];
});

function requestRecordedData() {
    store.clearTimeSeriesCache(usvId.value);
    getSocketClient()?.requestRecordedData(usvId.value);
}

function toCsvValue(value: string | number) {
  const stringValue = String(value);
  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

function buildCsvRows(cache: USVTimeSeriesCache) {
  const rows: Array<{ metric: string; timestamp: number; value: number }> = [];

  const appendRows = (metric: string, points: Array<{ timestamp: number; value: number }>) => {
    for (const point of points) {
      rows.push({
        metric,
        timestamp: point.timestamp,
        value: point.value
      });
    }
  };

  appendRows('motor.motor1SetSpeed', cache.motor.motor1SetSpeed);
  appendRows('motor.motor1ActualSpeed', cache.motor.motor1ActualSpeed);
  appendRows('motor.motor2SetSpeed', cache.motor.motor2SetSpeed);
  appendRows('motor.motor2ActualSpeed', cache.motor.motor2ActualSpeed);
  appendRows('battery.battery1Soc', cache.battery.battery1Soc);
  appendRows('battery.battery2Soc', cache.battery.battery2Soc);

  rows.sort((a, b) => a.timestamp - b.timestamp);
  return rows;
}

function exportAll() {
  const currentUsvId = usvId.value;
  const cache = store.timeSeriesByUsvId[currentUsvId];
  if (!cache) {
    alert('当前无人船暂无可导出的历史数据');
    return;
  }

  const rows = buildCsvRows(cache);
  if (rows.length === 0) {
    alert('当前无人船暂无可导出的历史数据');
    return;
  }

  const header = ['usv_id', 'metric', 'timestamp', 'iso_time', 'value'];
  const lines = [header.join(',')];

  for (const row of rows) {
    lines.push([
      toCsvValue(currentUsvId),
      toCsvValue(row.metric),
      toCsvValue(row.timestamp),
      toCsvValue(new Date(row.timestamp).toLocaleTimeString()),
      toCsvValue(row.value)
    ].join(','));
  }

  const csvContent = `\uFEFF${lines.join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const now = new Date().toISOString().replace(/[.:]/g, '-');

  link.href = url;
  link.download = `usv_${currentUsvId}_timeseries_${now}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
</script>

<style scoped>
.chart-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.actions-row {
  display: flex;
  gap: 10px;
  margin-top: 12px;
}

@media (max-width: 1100px) {
  .chart-grid {
    grid-template-columns: 1fr;
  }
}
</style>
