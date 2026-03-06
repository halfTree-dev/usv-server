<template>
  <div>
    <h2>GNSS</h2>
    <div v-if="gnssData">
      <div class="data-grid">
        <div class="data-item">UTC 时间: {{ gnssData.utc_time }}</div>
        <div class="data-item">纬度: {{ gnssData.latitude }} {{ gnssData.latitude_dir }}</div>
        <div class="data-item">经度: {{ gnssData.longitude }} {{ gnssData.longitude_dir }}</div>
        <div class="data-item">GPS 定位状态: {{ gnssData.gps_status }}</div>
        <div class="data-item">卫星数量: {{ gnssData.satellites }}</div>
        <div class="data-item">HDOP: {{ gnssData.hdop }}</div>
        <div class="data-item">海拔高度: {{ gnssData.altitude }}</div>
      </div>
    </div>

    <div>
      <h3>地图</h3>
    <div ref="mapContainer" class="map"></div>
    </div>

    <div v-if="!gnssData">暂无数据</div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useAppStore } from '../../stores';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const store = useAppStore();
const gnssData = computed(() => store.currentUsvData && store.currentUsvData.gnssData);


// 下方为地图相关逻辑
const mapContainer = ref<HTMLElement | null>(null);
let map: L.Map | null = null;
let marker: L.Marker | null = null;

const markerIcon = L.divIcon({
  html: '<div class="usv-marker"></div>',
  className: 'usv-marker-wrapper',
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

function parseCoordinate(raw: string, direction: string, isLatitude: boolean) {
  const numeric = Number(raw);
  if (!Number.isFinite(numeric)) {
    return null;
  }

  let decimal = numeric;
  if (Math.abs(numeric) > 180) {
    const degreeDigits = isLatitude ? 2 : 3;
    const rawString = String(numeric);
    const integerPartLength = rawString.includes('.')
      ? rawString.split('.')[0].length
      : rawString.length;
    const degLen = Math.min(degreeDigits, integerPartLength - 2);
    const degrees = Number(rawString.slice(0, degLen));
    const minutes = Number(rawString.slice(degLen));
    if (!Number.isFinite(degrees) || !Number.isFinite(minutes)) {
      return null;
    }
    decimal = degrees + minutes / 60;
  }

  if (direction === 'S' || direction === 'W') {
    decimal = -Math.abs(decimal);
  }
  return decimal;
}

const parsedPosition = computed(() => {
  if (!gnssData.value) {
    return null;
  }
  const latitude = parseCoordinate(gnssData.value.latitude, gnssData.value.latitude_dir, true);
  const longitude = parseCoordinate(gnssData.value.longitude, gnssData.value.longitude_dir, false);
  if (latitude === null || longitude === null) {
    return null;
  }
  return { latitude, longitude };
});

function updateMarker(position: { latitude: number; longitude: number }) {
  if (!map) return;
  const latlng = L.latLng(position.latitude, position.longitude);
  if (!marker) {
    marker = L.marker(latlng, { icon: markerIcon }).addTo(map);
  } else {
    marker.setLatLng(latlng);
  }
  map.setView(latlng, Math.max(map.getZoom(), 14));
}

onMounted(() => {
  if (!mapContainer.value) return;
  map = L.map(mapContainer.value).setView([31.2304, 121.4737], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  if (parsedPosition.value) {
    updateMarker(parsedPosition.value);
  }
});

watch(parsedPosition, (position) => {
  if (!position) return;
  updateMarker(position);
});

onBeforeUnmount(() => {
  if (map) {
    map.remove();
    map = null;
  }
  marker = null;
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

.map {
  width: 100%;
  height: 360px;
  border: 1px solid #ddd;
  border-radius: 8px;
  margin-top: 8px;
}

:deep(.usv-marker) {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #2563eb;
  border: 2px solid #fff;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.35);
}

@media (max-width: 900px) {
  .data-grid {
    grid-template-columns: 1fr;
  }
}
</style>