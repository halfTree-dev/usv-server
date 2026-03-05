<template>
  <div>
    <h2>日志</h2>

    <div>
      <label for="logLevel">日志等级:</label>
      <select id="logLevel" v-model="logLevel">
        <option value="DEBUG">DEBUG</option>
        <option value="INFO">INFO</option>
        <option value="WARN">WARN</option>
        <option value="ERROR">ERROR</option>
      </select>
      <button @click="clearLogs">清空日志</button>
      <button @click="exportLogs">导出日志</button>
    </div>

    <div>
      <h3>日志显示区域</h3>
      <textarea
        class="log-textarea"
        :value="store.logContent"
        readonly
        placeholder="暂无日志"
      ></textarea>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useAppStore } from '../../stores';

const logLevel = ref('INFO');
const store = useAppStore();

function clearLogs() {
  store.logContent = '';
}

function exportLogs() {
  const content = store.logContent?.trim();
  if (!content) {
    alert('暂无可导出的日志内容');
    return;
  }

  const now = new Date().toISOString().replace(/[.:]/g, '-');
  const filename = `usv_logs_${logLevel.value.toLowerCase()}_${now}.log`;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
</script>

<style scoped>
.log-textarea {
  width: 100%;
  min-height: 360px;
  margin-top: 8px;
  padding: 10px;
  box-sizing: border-box;
  resize: vertical;
  font-family: Consolas, 'Courier New', monospace;
  line-height: 1.5;
}
</style>
