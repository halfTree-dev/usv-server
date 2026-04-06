<template>
  <div class="sidebar">
    <img src="../assets/logo.png" alt="Logo" style="width: 100%; margin-bottom: 16px;" />
    <h3>选项菜单</h3>
    <ul>
      <li><router-link :to="`overview`">总览</router-link></li>
      <li><router-link :to="`control`">控制</router-link></li>
      <li><router-link :to="`motor`">电机</router-link></li>
      <li><router-link :to="`battery`">电池</router-link></li>
      <li><router-link :to="`gnss`">GNSS</router-link></li>
      <li><router-link :to="`camera`">摄像头</router-link></li>
      <li><router-link :to="`log`">日志</router-link></li>
      <li><router-link :to="`export`">数据导出</router-link></li>
    </ul>
  </div>
</template>

<style scoped>
.sidebar {
  width: 100%;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 10px;
  padding: 12px;
}

h3 {
  margin-bottom: 10px;
}

ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

li {
  margin: 6px 0;
}

a {
  display: block;
  padding: 8px 10px;
  border-radius: 6px;
  color: #c9d1d9;
}

a:hover {
  background: #21262d;
}

a.router-link-active {
  font-weight: 600;
  color: #f0f6fc;
  background: #1f6feb;
}
</style>
