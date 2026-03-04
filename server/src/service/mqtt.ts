import mqtt from "mqtt";
import { EventEmitter } from "events";
import fs from "fs";
import { v4 as uuidv4, v4 } from "uuid";

import logger from "../utils/logger";

class MQTTService extends EventEmitter {
    private client: mqtt.MqttClient | null = null;

    constructor() {
        super();
    }

    init() {
        const config = require("../../../config/mqtt.config.json");
        const password = process.env[config.password_env_name];

        const certContent = fs.readFileSync(config.cert_path);
        logger.info(`Connecting to MQTT Broker mqtts://${config.broker}:${config.port}`)
        const client = mqtt.connect(`mqtts://${config.broker}:${config.port}`, {
            clientId: `usv_server_${uuidv4()}`,
            connectTimeout: 12000,
            username: config.user_name,
            password: password,
            reconnectPeriod: 4000,
            ca: certContent
        });
        this.client = client;

        this.client.on("connect", () => {
            logger.info("MQTT connected");
            this.emit("connected");
        });

        this.client.on("reconnect", () => {
            logger.warn("MQTT reconnecting...");
        });

        this.client.on("error", (err) => {
            logger.error("MQTT connection error: %s", err);
        });

        this.client.on("message", (topic, message) => {
            logger.debug("MQTT received message on topic %s: %s", topic, message.toString());
            this.emit("receive_mqtt_message", topic, message.toString());
        });
    }

    public publish(topic: string, message: string | Buffer) {
        if (!this.client) { return; }
        this.client.publish(topic, message);
        logger.debug("MQTT published message on topic %s: %s", topic, message.toString());
    }

    public subscribe(topic: string) {
        if (!this.client) { return; }
        this.client.subscribe(topic);
        logger.debug("MQTT subscribed to topic %s", topic);
    }

    public unsubscribe(topic: string) {
        if (!this.client) { return; }
        this.client.unsubscribe(topic);
        logger.debug("MQTT unsubscribed from topic %s", topic);
    }
}

const mqttService = new MQTTService();
export default mqttService;