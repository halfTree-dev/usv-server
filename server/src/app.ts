import express from "express";
import http from "http";
import mqttService from "./service/mqtt";
import processor from "./manager/processor";
import camera from "./manager/camera";
import socketService from "./service/socket";
import databaseService from "./service/database";
import dotenv from 'dotenv'
import logger from "./utils/logger";

dotenv.config({ path: '.env' });

const app = express();
const server = http.createServer(app);

socketService.init(server);
databaseService.init();
mqttService.init();
processor.init();
camera.init();

server.listen(3000, () => {
    logger.info("Server running on port 3000");
});