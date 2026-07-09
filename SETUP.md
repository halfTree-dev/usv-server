# 初始化前端
npm create vite@latest client -- --template vue
cd client
npm install vue-router@4 pinia

# 初始化后端
cd ..
mkdir server && cd server
npm init -y
npm install express ts-node mqtt uuid
同时应当添加 tsconfig.json

# 在根目录安装 concurrently 以便同时运行前后端
npm install concurrently -D

# 修改 package.json
"scripts": {
  "dev": "concurrently \"npm run dev:client\" \"npm run dev:server\"",
  "dev:client": "cd client && npm run dev",
  "dev:server": "cd server && npm run dev"
}