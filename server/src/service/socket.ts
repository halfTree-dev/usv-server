import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { EventEmitter } from "events";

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

            // Control lock: client requests to acquire control
            socket.on("request_control", (usvID: string) => {
                this.emit("client_request_control", usvID, socket);
            });

            // Control lock: client voluntarily releases control
            socket.on("release_control", (usvID: string) => {
                this.emit("client_release_control", usvID, socket.id);
            });

            socket.on("disconnect", () => {
                console.log(`Socket disconnected: ${socket.id}`);
                // Treat disconnect as releasing all locks held by this socket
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
}

const socketService = new SocketService();
export default socketService;