export class USVStatus {
    public motorData: object;
    public gnssData: object;
    public batteryData: object;

    public lastUpdateTime: number;

    constructor() {
        this.motorData = {
            "started": false,
            "motor1": {
                "set_speed": 0,
                "actual_speed": 0
            },
            "motor2": {
                "set_speed": 0,
                "actual_speed": 0
            }
        };
        this.gnssData = {
            // $GPGGA
            "utc_time": "",
            "latitude": "",
            "latitude_dir": "",
            "longitude": "",
            "longitude_dir": "",
            "gps_status": 0,
            "satellites": 0,
            "hdop": 0,
            "altitude": 0,
        };
        this.batteryData = {
            "battery1": {
                "soc": 0
            },
            "battery2": {
                "soc": 0
            }
        };
        this.lastUpdateTime = 0;
    }
}