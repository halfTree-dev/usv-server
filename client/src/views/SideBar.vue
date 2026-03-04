<template>
  <div class="sidebar">
    <h3>Data Panel</h3>
    <ul>
      <li><router-link :to="`overview`">总览</router-link></li>
      <li><router-link :to="`control`">控制</router-link></li>
      <li><router-link :to="`motor`">电机</router-link></li>
      <li><router-link :to="`battery`">电池</router-link></li>
      <li><router-link :to="`gnss`">GNSS</router-link></li>
      <li><router-link :to="`log`">日志</router-link></li>
      <li><router-link :to="`export`">数据导出</router-link></li>
    </ul>
  </div>
</template>

<style scoped>
.sidebar {
  width: 200px;
  background-color: #f0f0f0;
  padding: 10px;
  height: 100vh;
}
ul {
  list-style: none;
  padding: 0;
}
li {
  margin: 10px 0;
}
a {
  text-decoration: none;
  color: #333;
}
a.router-link-active {
  font-weight: bold;
  color: #007bff;
}
</style>
