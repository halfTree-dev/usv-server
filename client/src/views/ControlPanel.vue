<template>
  <div>
    <h2>无人船控制界面 - {{ $route.params.id }}</h2>
    <div style="display: flex;">
      <SideBar />
      <div style="flex: 1; padding: 20px;">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// import { useRoute } from 'vue-router';
import SideBar from './SideBar.vue';
</script>

<style scoped>
</style>
