import { io, Socket } from "socket.io-client";
import { useAppStore } from "../stores";
import { router } from "../router";

class SocketClient {
    private socket: Socket;
    private currentUsvId: string | null = null;
    private store: ReturnType<typeof useAppStore>;

    constructor() {
        console.log("Connecting to socket server...");
        this.socket = io(`http://${window.location.hostname}:3000`);
        this.store = useAppStore();
        this.initializeListeners();
        this.initializeRouterGuard();
    }

    private initializeListeners() {
        this.socket.on("connect", () => {
            console.log("Connected to USV control server");
            this.store.setMySocketId(this.socket.id!);
            if (this.currentUsvId) {
                this.socket.emit("join_usv", this.currentUsvId);
            }
        });

        this.socket.on("usv_list_update", (list: any[]) => {
            if (this.store) {
                this.store.updateUsvList(list);
            }
            if (this.currentUsvId) {
                const stillOnline = list.find(u => u.client_id === this.currentUsvId);
                if (!stillOnline) {
                    console.warn(`USV ${this.currentUsvId} went offline.`);
                    router.push('/');
                }
            }
        });

        this.socket.on("usv_status_update", (payload: { client_id: string, data: any }) => {
            if (payload.client_id === this.currentUsvId) {
                console.debug(`Received status update for USV ${payload.client_id}:`, payload.data);
                this.store.updateCurrentUsvData(payload.data);
                this.store.appendTrendsFromStatus(payload.client_id, payload.data);
            }
        });

        this.socket.on("usv_lock_update", (payload: { client_id: string, data: { lockHolderSocketId: string | null } }) => {
            if (payload.client_id === this.currentUsvId) {
                this.store.updateLockStatus(payload.data.lockHolderSocketId);
            }
        });

        this.socket.on("usv_recorded_data", (payload: { client_id: string, data: any }) => {
            if (payload.client_id === this.currentUsvId) {
                console.info(`Received recorded data for USV ${payload.client_id}:`);
                this.store.updateRecordedData(payload.client_id, payload.data);
            }
        });

        this.socket.on("camera_frame_update", (payload: { client_id: string, data: { timestamp: number, imageBase64: string, mimeType: string } }) => {
            this.store.updateCameraFrame(payload.client_id, payload.data);
        });

        this.socket.on("disconnect", () => {
            console.log("Disconnected from server");
            this.store.setMySocketId('');
            this.store.updateLockStatus(null);
        });
    }

    private initializeRouterGuard() {
        this.handleRouteChange(router.currentRoute.value);
        router.afterEach((to) => {
            this.handleRouteChange(to);
        });
    }

    private handleRouteChange(to: any) {
        const path = to.path as string;
        const params = to.params;
        if (path.includes('/control/') && params.id) {
            const newId = params.id as string;
            if (newId !== this.currentUsvId) {
                if (this.currentUsvId) {
                    this.socket.emit("leave_usv", this.currentUsvId);
                }
                this.currentUsvId = newId;
                this.socket.emit("join_usv", newId);
                this.store.updateCurrentUsvData(null);
            }
        } else {
            if (this.currentUsvId) {
                this.socket.emit("leave_usv", this.currentUsvId);
                this.currentUsvId = null;
                this.store.updateCurrentUsvData(null);
                this.store.updateLockStatus(null);
            }
        }
    }

    public requestControl(usvID: string) {
        this.socket.emit("request_control", usvID);
    }

    public releaseControl(usvID: string) {
        this.socket.emit("release_control", usvID);
    }

    public sendUserCommand(usvID: string, command_type: string, parameters: object) {
        const command = {
            "command_type": command_type,
            "parameters": parameters
        };
        this.socket.emit("user_command", { client_id: usvID, ...command });
    }

    public requestRecordedData(usvID: string) {
        this.socket.emit("request_recorded_data", usvID);
    }
}

let instance: SocketClient;

export function initSocket() {
    if (!instance) {
        instance = new SocketClient();
    }
    return instance;
}

export function getSocketClient() {
    return instance;
}
