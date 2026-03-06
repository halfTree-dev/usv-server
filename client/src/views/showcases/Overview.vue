<template>
  <div>
    <section class="title-row">
      <h2>总览</h2>
      <div class="data-grid single-row">
        <div class="data-item">上次状态更新时间: {{ lastUpdateDate }}</div>
      </div>
    </section>

    <section v-if="motorData">
      <h3>电机状态</h3>
      <div class="data-grid">
        <div class="data-item">是否启动: {{ motorData.started ? '是' : '否' }}</div>
        <div class="data-item">电机1 实际转速: {{ motorData.motor1.actual_speed }}</div>
        <div class="data-item">电机2 实际转速: {{ motorData.motor2.actual_speed }}</div>
      </div>
    </section>

    <section v-if="gnssData">
      <h3>GNSS 状态</h3>
      <div class="data-grid">
        <div class="data-item">UTC 时间: {{ gnssData.utc_time }}</div>
        <div class="data-item">纬度: {{ gnssData.latitude }} {{ gnssData.latitude_dir }}</div>
        <div class="data-item">经度: {{ gnssData.longitude }} {{ gnssData.longitude_dir }}</div>
        <div class="data-item">GPS 定位状态: {{ gnssData.gps_status }}</div>
        <div class="data-item">卫星数量: {{ gnssData.satellites }}</div>
        <div class="data-item">HDOP: {{ gnssData.hdop }}</div>
        <div class="data-item">海拔高度: {{ gnssData.altitude }}</div>
      </div>
    </section>

    <section v-if="batteryData">
      <h3>电池状态</h3>
      <div class="data-grid">
        <div class="data-item">电池1 SOC: {{ batteryData.battery1.soc }}%</div>
        <div class="data-item">电池2 SOC: {{ batteryData.battery2.soc }}%</div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useAppStore } from '../../stores';

const store = useAppStore();

const motorData = computed(() => store.currentUsvData?.motorData);
const gnssData = computed(() => store.currentUsvData?.gnssData);
const batteryData = computed(() => store.currentUsvData?.batteryData);

const lastUpdateDate = computed(() => {
    return (store.currentUsvData && store.currentUsvData.lastUpdateTime) ? new Date(store.currentUsvData.lastUpdateTime).toLocaleString() : '暂无数据';
});
</script>

<style scoped>
.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap; /* 小屏时自动换行 */
}

.data-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.single-row {
  margin-bottom: 12px;
}

.data-item {
  background: #21262d;
  border: 1px solid #30363d;
  border-radius: 8px;
  padding: 8px 10px;
}

@media (max-width: 900px) {
  .data-grid {
    grid-template-columns: 1fr;
  }
}
</style>
