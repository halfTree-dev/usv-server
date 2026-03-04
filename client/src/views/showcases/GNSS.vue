<template>
  <div>
    <h2>GNSS 状态</h2>
    <div v-if="gnssData">
      <p>UTC Time: {{ gnssData.utc_time }}</p>
      <p>Latitude: {{ gnssData.latitude }} {{ gnssData.latitude_dir }}</p>
      <p>Longitude: {{ gnssData.longitude }} {{ gnssData.longitude_dir }}</p>
      <p>GPS Status: {{ gnssData.gps_status }}</p>
      <p>Satellites: {{ gnssData.satellites }}</p>
      <p>HDOP: {{ gnssData.hdop }}</p>
      <p>Altitude: {{ gnssData.altitude }}</p>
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
const gnssData = computed(() => store.currentUsvData && store.currentUsvData.gnssData);
</script>
