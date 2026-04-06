import { USVStatus } from "./status";
import { merge } from "lodash";

import mqttService from "../service/mqtt";
import databaseService from "../service/database";
import socketService from "../service/socket"
import logger from "../utils/logger";

interface ControlLock {
    socketID: string;
    claimTime: number;
}

class Processor {
    public activeUSVIDs = new Set<string>();
    public usvStatus: Map<string, USVStatus>;
    private usvLocks = new Map<string, ControlLock>();

    private registerTopic: string;
    private commandTopic: string;
    private statusTopic: string;
    private watchdogTimeout: number;
    private watchdogIntervalEvent: NodeJS.Timeout;
    private watchdogSendInterval: number;
    private watchdogSendIntervalEvent: NodeJS.Timeout;

    constructor() {
        this.activeUSVIDs = new Set<string>();
        this.usvStatus = new Map<string, USVStatus>();

        const processorConfig = require("../../../config/processor.config.json");
        this.registerTopic = processorConfig.register_topic;
        this.commandTopic = processorConfig.command_topic;
        this.statusTopic = processorConfig.status_topic;
        this.watchdogTimeout = processorConfig.watchdog_timeout;
        this.watchdogIntervalEvent = setInterval(() => this.watchdogCheck(), this.watchdogTimeout);

        this.watchdogSendInterval = processorConfig.watchdog_send_interval;
        this.watchdogSendIntervalEvent = setInterval(() => this.sendWatchdog(), this.watchdogSendInterval);
    }

    init() {
        mqttService.subscribe(this.registerTopic);
        mqttService.subscribe(this.statusTopic);

        mqttService.on("receive_mqtt_message", (topic, message) => {
            this.handleMessage(topic, message);
        });

        socketService.on("client_connected", (socket: any) => {
            this.notifyListUpdate();
        });
        socketService.on("client_join_usv_room", (usvID: string, socket: any) => {
            const status = this.usvStatus.get(usvID);
            if (status) {
                socket.emit("usv_status_update", { client_id: usvID, data: status });
            }
            // Send current lock status for this room to the joining client
            const lock = this.usvLocks.get(usvID) ?? null;
            socket.emit("usv_lock_update", { client_id: usvID, data: { lockHolderSocketId: lock?.socketID ?? null } });
        });
        socketService.on("client_leave_usv_room", (usvID: string, socket: any) => {
            // Leaving the room is treated as releasing control
            this.releaseControl(usvID, socket.id);
        });
        socketService.on("client_request_control", (usvID: string, socket: any) => {
            const success = this.requestControl(usvID, socket.id);
            if (success) {
                socket.emit("control_granted", { client_id: usvID });
            } else {
                socket.emit("control_denied", { client_id: usvID });
            }
        });
        socketService.on("client_user_command", (clientID: string, commandType: string, parameters: object) => {
            this.handleUserCommand(clientID, commandType, parameters);
        });
        socketService.on("client_release_control", (usvID: string, socketId: string) => {
            this.releaseControl(usvID, socketId);
        });
        socketService.on("client_disconnected", (socketId: string) => {
            this.releaseControlBySocket(socketId);
        });
    }

    handleUserCommand(clientID: string, commandType: string, parameters: object) {
        if (commandType === "camera_control") {
            return;
        }
        if (!this.activeUSVIDs.has(clientID) || !this.usvLocks.has(clientID)) {
            logger.warn(`Received user command for USV=${clientID} without active lock. Command ignored.`);
            return;
        }
        logger.info(`Received user command for USV=${clientID}: ${commandType} with parameters:`, parameters);
        let usvCommandTopic = this.commandTopic.replace("+", clientID);
        const commandMessage = JSON.stringify({
            "action_type": "control_command",
            "client_id": clientID,
            "timestamp": Date.now(),
            "command": {
                "command_type": commandType,
                "parameters": parameters
            }
        });
        mqttService.publish(usvCommandTopic, commandMessage);
    }

    handleMessage(topic: string, message: Buffer | string) {
        const messageText = Buffer.isBuffer(message) ? message.toString("utf8") : message;
        if (topic === this.registerTopic) {
            const payload = JSON.parse(messageText);
            if (payload.client_id) {
                this.doRegister(payload.client_id);
            }
        }
        if (topic.startsWith(this.statusTopic.replace("+", ""))) {
            const payload = JSON.parse(messageText);
            this.updateStatus(payload.client_id, payload);
        }
    }

    canExecuteCommand(clientID: string) {
        return this.activeUSVIDs.has(clientID) && this.usvLocks.has(clientID);
    }

    doRegister(usvID: string) {
        if (!this.activeUSVIDs.has(usvID)) {
            this.activeUSVIDs.add(usvID);
            const newStatus = new USVStatus();
            newStatus.lastUpdateTime = Date.now();
            this.usvStatus.set(usvID, newStatus);
            socketService.broadcastUSVStatus(usvID, newStatus);
        } else {
            const existingStatus = this.usvStatus.get(usvID);
            if (existingStatus) {
                existingStatus.lastUpdateTime = Date.now();
            }
        }
        this.notifyListUpdate();
    }

    updateStatus(usvID: string, payload: any) {
        const status = this.usvStatus.get(usvID);
        if (!status) return;

        const data = payload.data;
        if (!data) return;

        if (data.motor_data) {
            merge(status.motorData, data.motor_data);
        }
        if (data.gnss_data) {
            merge(status.gnssData, data.gnss_data);
        }
        if (data.battery_data) {
            merge(status.batteryData, data.battery_data);
        }
        status.lastUpdateTime = Date.now();

        databaseService.pushStatusToCache(usvID, status);

        this.notifyListUpdate();
        socketService.broadcastUSVStatus(usvID, status);
    }

    watchdogCheck() {
        const now = Date.now();
        let changed = false;
        for (const usvID of this.activeUSVIDs) {
            const status = this.usvStatus.get(usvID);
            if (status && now - status.lastUpdateTime > this.watchdogTimeout) {
                this.activeUSVIDs.delete(usvID);
                this.usvStatus.delete(usvID);
                changed = true;
            }
        }
        if (changed) {
            this.notifyListUpdate();
        }
    }

    notifyListUpdate() {
        const list = Array.from(this.activeUSVIDs).map(id => ({
            client_id: id,
            lastUpdate: this.usvStatus.get(id)?.lastUpdateTime
        }));
        socketService.broadcastUSVList(list);
    }

    requestControl(usvID: string, socketID: string): boolean {
        const existing = this.usvLocks.get(usvID);
        // Allow if no lock, or requesting socket already holds the lock
        if (!existing || existing.socketID === socketID) {
            this.usvLocks.set(usvID, { socketID, claimTime: Date.now() });
            socketService.broadcastLockStatus(usvID, { lockHolderSocketId: socketID });
            logger.info(`Control lock acquired: USV=${usvID} by socket=${socketID}`);
            return true;
        }
        logger.warn(`Control lock denied: USV=${usvID} already held by socket=${existing.socketID}`);
        return false;
    }

    releaseControl(usvID: string, socketID: string) {
        const existing = this.usvLocks.get(usvID);
        if (existing && existing.socketID === socketID) {
            this.usvLocks.delete(usvID);
            socketService.broadcastLockStatus(usvID, { lockHolderSocketId: null });
            logger.info(`Control lock released: USV=${usvID} by socket=${socketID}`);
        }
    }

    releaseControlBySocket(socketID: string) {
        // Called on disconnect: release any USV this socket was controlling
        for (const [usvID, lock] of this.usvLocks.entries()) {
            if (lock.socketID === socketID) {
                this.usvLocks.delete(usvID);
                socketService.broadcastLockStatus(usvID, { lockHolderSocketId: null });
                logger.info(`Control lock auto-released on disconnect: USV=${usvID} socket=${socketID}`);
            }
        }
    }

    sendWatchdog() {
        for (const usvID of this.activeUSVIDs) {
            let usvCommandTopic = this.commandTopic.replace("+", usvID);
            const watchdogMessage = JSON.stringify({
                "action_type": "watchdog_heartbeat",
                "client_id": usvID,
                "timestamp": Date.now()
            });
            mqttService.publish(usvCommandTopic, watchdogMessage);
        }
    }
}

const processor = new Processor();
export default processor;