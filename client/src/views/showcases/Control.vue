<template>
  <div>
    <h2>控制面板</h2>
    <div style="margin-bottom: 20px;">
      <!-- I hold the lock -->
      <button v-if="isControlActive" @click="handleRelease" style="background-color: #e74c3c; color: white;">
        解除控制
      </button>
      <!-- Someone else holds the lock -->
      <button v-else-if="isLockedByOther" disabled style="background-color: #95a5a6; color: white;">
        其他用户控制中
      </button>
      <!-- Nobody holds the lock -->
      <button v-else @click="handleRequest" style="background-color: #27ae60; color: white;">
        激活控制
      </button>
    </div>
    <div style="display: flex; gap: 10px;">
      <button @click="sendCommand('forward')" :disabled="!isControlActive">前进</button>
      <button @click="sendCommand('backward')" :disabled="!isControlActive">后退</button>
      <button @click="sendCommand('turn_left')" :disabled="!isControlActive">左转</button>
      <button @click="sendCommand('turn_right')" :disabled="!isControlActive">右转</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAppStore } from '../../stores';
import { getSocketClient } from '../../service/socket';

const store = useAppStore();
const route = useRoute();

const isControlActive = computed(() => store.isControlActive);
const isLockedByOther = computed(() => store.isLockedByOther);

function handleRequest() {
    const usvID = route.params.id as string;
    getSocketClient()?.requestControl(usvID);
}

function handleRelease() {
    const usvID = route.params.id as string;
    getSocketClient()?.releaseControl(usvID);
}

function sendCommand(cmd: string) {
    if (!isControlActive.value) return;
    // TODO: 发送实际的控制命令
    console.log(`Sending command ${cmd} to ${route.params.id}`);
}
</script>
