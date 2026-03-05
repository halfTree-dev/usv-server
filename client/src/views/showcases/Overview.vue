<template>
  <div>
    <h2>总览</h2>
    <p>上次状态更新时间: {{ lastUpdateDate }}</p>

    <section v-if="motorData">
      <h3>电机状态</h3>
      <p>是否启动: {{ motorData.started ? '是' : '否' }}</p>
      <p>电机1 实际转速: {{ motorData.motor1.actual_speed }}</p>
      <p>电机2 实际转速: {{ motorData.motor2.actual_speed }}</p>
    </section>

    <section v-if="gnssData">
      <h3>GNSS 状态</h3>
      <p>UTC 时间: {{ gnssData.utc_time }}</p>
      <p>纬度: {{ gnssData.latitude }} {{ gnssData.latitude_dir }}</p>
      <p>经度: {{ gnssData.longitude }} {{ gnssData.longitude_dir }}</p>
      <p>GPS 定位状态: {{ gnssData.gps_status }}</p>
      <p>卫星数量: {{ gnssData.satellites }}</p>
      <p>HDOP: {{ gnssData.hdop }}</p>
      <p>海拔高度: {{ gnssData.altitude }}</p>
    </section>

    <section v-if="batteryData">
      <h3>电池状态</h3>
      <p>电池1 SOC: {{ batteryData.battery1.soc }}%</p>
      <p>电池2 SOC: {{ batteryData.battery2.soc }}%</p>
    </section>

    <div>
      <button @click="$router.push('control')">进入控制界面</button>
    </div>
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
