import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { EventEmitter } from "events";
import logger from "../utils/logger";

class SocketService extends EventEmitter {
    private io: Server | null = null;

    constructor() {
        super();
    }

    public init(httpServer: HttpServer) {
        this.io = new Server(httpServer, {
            cors: {
                origin: "*",
                methods: ["GET", "POST"]
            }
        });

        this.io.on("connection", (socket: Socket) => {
            console.log(`Socket connected: ${socket.id}`);
            this.emit("client_connected", socket);

            socket.on("join_usv", (usvID: string) => {
                socket.join(`usv_${usvID}`);
                this.emit("client_join_usv_room", usvID, socket);
            });

            socket.on("leave_usv", (usvID: string) => {
                socket.leave(`usv_${usvID}`);
                this.emit("client_leave_usv_room", usvID, socket);
            });

            socket.on("user_command", (payload: object) => {
                const clientID = (payload as any).client_id;
                const commandType = (payload as any).command_type;
                const parameters = (payload as any).parameters;
                if (!clientID || !commandType) {
                    logger.warn("Received invalid user_command payload:", payload);
                    return;
                }
                this.emit("client_user_command", clientID, commandType, parameters);
            })

            socket.on("request_control", (usvID: string) => {
                this.emit("client_request_control", usvID, socket);
            });

            socket.on("release_control", (usvID: string) => {
                this.emit("client_release_control", usvID, socket.id);
            });

            socket.on("request_recorded_data", (usvID: string) => {
                this.emit("request_recorded_data", usvID);
             });

            socket.on("disconnect", () => {
                console.log(`Socket disconnected: ${socket.id}`);
                this.emit("client_disconnected", socket.id);
            });
        });
    }

    public broadcastUSVList(list: any[]) {
        if (this.io) {
            this.io.emit("usv_list_update", list);
        }
    }

    public broadcastUSVStatus(usvID: string, data: any) {
        if (this.io) {
            this.io.to(`usv_${usvID}`).emit("usv_status_update", { client_id: usvID, data: data });
        }
    }

    public broadcastLockStatus(usvID: string, lock: any) {
        if (this.io) {
            this.io.to(`usv_${usvID}`).emit("usv_lock_update", { client_id: usvID, data: lock });
        }
    }

    public broadcastCameraFrame(usvID: string, data: any) {
        if (this.io) {
            this.io.to(`usv_${usvID}`).emit("camera_frame_update", { client_id: usvID, data: data });
        }
    }

    public boardcastUSVRecordedData(usvID: string, data: any) {
        if (this.io) {
            this.io.to(`usv_${usvID}`).emit("usv_recorded_data", { client_id: usvID, data: data });
        }
    }
}

const socketService = new SocketService();
export default socketService;