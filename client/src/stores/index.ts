import { defineStore } from 'pinia'

export interface USV {
    client_id: string;
    lastUpdate: number; // Unix timestamp
}

export interface TrendPoint {
    timestamp: number;
    value: number;
}

export interface MotorTrendCache {
    motor1SetSpeed: TrendPoint[];
    motor1ActualSpeed: TrendPoint[];
    motor2SetSpeed: TrendPoint[];
    motor2ActualSpeed: TrendPoint[];
}

export interface BatteryTrendCache {
    battery1Soc: TrendPoint[];
    battery2Soc: TrendPoint[];
}

export interface CameraFrameCache {
    timestamp: number;
    imageBase64: string;
    mimeType: string;
}

export interface USVTimeSeriesCache {
    motor: MotorTrendCache;
    battery: BatteryTrendCache;
}

function createEmptySeriesCache(): USVTimeSeriesCache {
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

function pushPoint(series: TrendPoint[], point: TrendPoint, maxPoints: number) {
    series.push(point);
    if (series.length > maxPoints) {
        series.splice(0, series.length - maxPoints);
    }
}

export const useAppStore = defineStore('app', {
    state: () => ({
        usvList: [] as USV[],
        currentUsvData: null as any,
        mySocketId: '' as string,
        lockHolderSocketId: null as string | null,
        timeSeriesByUsvId: {} as Record<string, USVTimeSeriesCache>,
        cameraFrameByUsvId: {} as Record<string, CameraFrameCache>,
        trendMaxPoints: 3600,
        logContent: '' as string
    }),
    getters: {
        isControlActive: (state): boolean => {
            return !!state.mySocketId && state.mySocketId === state.lockHolderSocketId;
        },
        isLockedByOther: (state): boolean => {
            return !!state.lockHolderSocketId && state.lockHolderSocketId !== state.mySocketId;
        }
    },
    actions: {
        updateUsvList(list: USV[]) {
            this.usvList = list;
        },
        updateCurrentUsvData(data: any) {
            this.currentUsvData = data;
        },
        setMySocketId(id: string) {
            this.mySocketId = id;
        },
        updateLockStatus(lockHolderSocketId: string | null) {
            this.lockHolderSocketId = lockHolderSocketId;
        },
        ensureTimeSeriesCache(usvId: string) {
            if (!this.timeSeriesByUsvId[usvId]) {
                this.timeSeriesByUsvId[usvId] = createEmptySeriesCache();
            }
            return this.timeSeriesByUsvId[usvId];
        },
        appendMotorTrend(usvId: string, timestamp: number, motorData: any) {
            if (!motorData) return;
            const cache = this.ensureTimeSeriesCache(usvId);
            const maxPoints = this.trendMaxPoints;

            if (typeof motorData.motor1?.set_speed === 'number') {
                pushPoint(cache.motor.motor1SetSpeed, { timestamp, value: motorData.motor1.set_speed }, maxPoints);
            }
            if (typeof motorData.motor1?.actual_speed === 'number') {
                pushPoint(cache.motor.motor1ActualSpeed, { timestamp, value: motorData.motor1.actual_speed }, maxPoints);
            }
            if (typeof motorData.motor2?.set_speed === 'number') {
                pushPoint(cache.motor.motor2SetSpeed, { timestamp, value: motorData.motor2.set_speed }, maxPoints);
            }
            if (typeof motorData.motor2?.actual_speed === 'number') {
                pushPoint(cache.motor.motor2ActualSpeed, { timestamp, value: motorData.motor2.actual_speed }, maxPoints);
            }
        },
        appendBatteryTrend(usvId: string, timestamp: number, batteryData: any) {
            if (!batteryData) return;
            const cache = this.ensureTimeSeriesCache(usvId);
            const maxPoints = this.trendMaxPoints;

            if (typeof batteryData.battery1?.soc === 'number') {
                pushPoint(cache.battery.battery1Soc, { timestamp, value: batteryData.battery1.soc }, maxPoints);
            }
            if (typeof batteryData.battery2?.soc === 'number') {
                pushPoint(cache.battery.battery2Soc, { timestamp, value: batteryData.battery2.soc }, maxPoints);
            }
        },
        appendTrendsFromStatus(usvId: string, statusData: any) {
            if (!statusData) return;
            const timestamp = typeof statusData.lastUpdateTime === 'number' ? statusData.lastUpdateTime : Date.now();
            this.appendMotorTrend(usvId, timestamp, statusData.motorData);
            this.appendBatteryTrend(usvId, timestamp, statusData.batteryData);
        },
        updateRecordedData(usvId: string, data: USVTimeSeriesCache) {
            this.timeSeriesByUsvId[usvId] = data;
            console.log(`Updated recorded data for USV: ${usvId}`);
            console.log(data);
        },
        clearTimeSeriesCache(usvId: string) {
            delete this.timeSeriesByUsvId[usvId];
        },
        updateCameraFrame(usvId: string, frame: CameraFrameCache) {
            this.cameraFrameByUsvId[usvId] = frame;
        },
        clearCameraFrame(usvId: string) {
            delete this.cameraFrameByUsvId[usvId];
        }
    }
})
