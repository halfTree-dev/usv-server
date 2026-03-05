import socketService from "./socket";
import logger from "../utils/logger";
import { USVStatus } from "../manager/status";

interface TrendPoint {
    timestamp: number;
    value: number;
}

interface MotorTrendCache {
    motor1SetSpeed: TrendPoint[];
    motor1ActualSpeed: TrendPoint[];
    motor2SetSpeed: TrendPoint[];
    motor2ActualSpeed: TrendPoint[];
}

interface BatteryTrendCache {
    battery1Soc: TrendPoint[];
    battery2Soc: TrendPoint[];
}

interface USVTimeSeriesCache {
    motor: MotorTrendCache;
    battery: BatteryTrendCache;
}

class DatabaseService {
    private usvTimeSeriesCache: Record<string, USVTimeSeriesCache>;

    constructor() {
        this.usvTimeSeriesCache = {};
    }

    init() {
        socketService.on("request_recorded_data", (usvID: string) => {
            logger.info(`Received request for recorded data of USV ${usvID}`);
            const data = this.usvTimeSeriesCache[usvID] || this.createEmptySeriesCache();
            socketService.boardcastUSVRecordedData(usvID, data);
        });
    }

    createEmptySeriesCache(): USVTimeSeriesCache {
        return {
            motor: {
                motor1SetSpeed: [],
                motor1ActualSpeed: [],
                motor2SetSpeed: [],
                motor2ActualSpeed: []
            },
            battery: {
                battery1Soc: [],
                battery2Soc: []
            }
        };
    }

    pushStatusToCache(clientID: string, status: USVStatus) {
        if (!this.usvTimeSeriesCache[clientID]) {
            this.usvTimeSeriesCache[clientID] = this.createEmptySeriesCache();
        }
        const cache = this.usvTimeSeriesCache[clientID];
        const timestamp = Date.now();
        const motorData = status.motorData as {
            motor1?: { set_speed?: number; actual_speed?: number };
            motor2?: { set_speed?: number; actual_speed?: number };
        };
        const batteryData = status.batteryData as {
            battery1?: { soc?: number };
            battery2?: { soc?: number };
        };

        if (typeof motorData.motor1?.set_speed === "number") {
            cache.motor.motor1SetSpeed.push({ timestamp, value: motorData.motor1.set_speed });
        }
        if (typeof motorData.motor1?.actual_speed === "number") {
            cache.motor.motor1ActualSpeed.push({ timestamp, value: motorData.motor1.actual_speed });
        }
        if (typeof motorData.motor2?.set_speed === "number") {
            cache.motor.motor2SetSpeed.push({ timestamp, value: motorData.motor2.set_speed });
        }
        if (typeof motorData.motor2?.actual_speed === "number") {
            cache.motor.motor2ActualSpeed.push({ timestamp, value: motorData.motor2.actual_speed });
        }

        if (typeof batteryData.battery1?.soc === "number") {
            cache.battery.battery1Soc.push({ timestamp, value: batteryData.battery1.soc });
        }
        if (typeof batteryData.battery2?.soc === "number") {
            cache.battery.battery2Soc.push({ timestamp, value: batteryData.battery2.soc });
        }
    }
}

const databaseService = new DatabaseService();
export default databaseService;