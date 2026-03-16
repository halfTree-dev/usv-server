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