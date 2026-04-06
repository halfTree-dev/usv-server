import mqttService from "../service/mqtt";
import processor from "./processor";
import socketService from "../service/socket";
import logger from "../utils/logger";

interface CameraFrame {
    timestamp: number;
    imageBase64: string;
    mimeType: string;
}

interface CameraPayload {
    client_id?: string;
    timestamp?: number;
    image?: string | number[];
    send_flag?: boolean;
}

class Camera {
    private cameraTopic: string;
    private cameraCommandTopic: string;
    private latestFrames = new Map<string, CameraFrame>();

    constructor() {
        const cameraConfig = require("../../../config/camera.config.json");
        this.cameraTopic = cameraConfig.camera_topic;
        this.cameraCommandTopic = cameraConfig.camera_command_topic ?? "usv/camera/control/+";
    }

    init() {
        mqttService.subscribe(this.cameraTopic);

        mqttService.on("receive_mqtt_message", (topic: string, message: Buffer | string) => {
            this.handleMessage(topic, message);
        });

        socketService.on("client_join_usv_room", (usvID: string, socket: any) => {
            const frame = this.latestFrames.get(usvID);
            if (frame) {
                socket.emit("camera_frame_update", { client_id: usvID, data: frame });
            }
        });

        socketService.on("client_user_command", (clientID: string, commandType: string, parameters: object) => {
            if (commandType !== "camera_control") {
                return;
            }
            this.handleUserCommand(clientID, commandType, parameters);
        });
    }

    private extractClientId(topic: string) {
        const prefix = this.cameraTopic.replace("+", "");
        if (!topic.startsWith(prefix)) {
            return null;
        }
        return topic.slice(prefix.length);
    }

    private parsePayload(message: Buffer | string): CameraPayload | null {
        const text = Buffer.isBuffer(message) ? message.toString("utf8") : message;
        try {
            return JSON.parse(text) as CameraPayload;
        } catch {
            return null;
        }
    }

    private decodeImageBytes(payload: CameraPayload | null, message: Buffer | string) {
        if (payload) {
            if (Array.isArray(payload.image)) {
                return Buffer.from(payload.image);
            }

            if (typeof payload.image === "string") {
                const base64Content = payload.image.startsWith("data:") ? (payload.image.split(",")[1] ?? "") : payload.image;
                return Buffer.from(base64Content, "base64");
            }

            return null;
        }

        if (Buffer.isBuffer(message)) {
            return message;
        }

        return null;
    }

    handleMessage(topic: string, message: Buffer | string) {
        const clientID = this.extractClientId(topic);
        if (!clientID) {
            return;
        }

        const payload = this.parsePayload(message);
        if (payload && payload.send_flag === false) {
            return;
        }

        const imageBytes = this.decodeImageBytes(payload, message);
        if (!imageBytes || imageBytes.length === 0) {
            logger.warn(`Camera message for USV=${clientID} does not contain valid image data.`);
            return;
        }

        const frame: CameraFrame = {
            timestamp: typeof payload?.timestamp === "number" ? payload.timestamp : Date.now(),
            imageBase64: imageBytes.toString("base64"),
            mimeType: "image/jpeg"
        };

        this.latestFrames.set(clientID, frame);
        socketService.broadcastCameraFrame(clientID, frame);
    }

    handleUserCommand(clientID: string, commandType: string, parameters: object) {
        if (!processor.canExecuteCommand(clientID)) {
            logger.warn(`Received camera command for USV=${clientID} without active lock. Command ignored.`);
            return;
        }

        const cameraCommandTopic = this.cameraCommandTopic.replace("+", clientID);
        const commandMessage = JSON.stringify({
            action_type: "control_command",
            client_id: clientID,
            timestamp: Date.now(),
            command: {
                command_type: commandType,
                parameters
            }
        });

        mqttService.publish(cameraCommandTopic, commandMessage);
        logger.info(`Received camera user command for USV=${clientID}: ${commandType}`);
    }
}

const camera = new Camera();
export default camera;