#import "@preview/ilm:2.0.0": *

#set text(lang: "zh")
#set text(font: "Microsoft YaHei UI")

#set math.vec(delim: "[")

#import "@preview/zebraw:0.6.1": *
#show: zebraw

#show: ilm.with(
  title: [无人船控制系统用户手册 v0.1],
  authors: "西北工业大学 航海学院",
  abstract: [
  ],
  figure-index: (enabled: true),
  table-index: (enabled: true),
  listing-index: (enabled: true),
)

#import "@preview/ctheorems:1.1.3": *
#show: thmrules
#let theorem = thmbox("theorem", "定理", fill: rgb("#eeffee"), breakable: true)
#let definition = thmbox("definition", "定义", fill: rgb("#eefaff"), breakable: true)
#let example = thmbox("example", "例题", fill: rgb("#ffffee"), breakable: true)

= 系统功能概述

#line(length: 100%)

该系统产品是一个无人船（USV）管理与状态控制平台，允许用户监控和控制一艘或多艘装载有配套控制下位机，且网络连接信号良好的在线无人船的状态与行为。

#line(length: 100%)

#align(center)[
  #block(
    inset: 8pt,
    radius: 6pt,
    table(
      columns: (1fr, 1fr),
      stroke: none,
      align: left,
      [
        产品主要特性：
        - 借助 MQTT 云平台实现与无人船的无线通信
        - 自动监测无人船端的在线状态并实时更新显示
        - 追踪包括电机、GNSS、电池电量在内的状态数据
        - 允许用户以手动、键盘或游戏手柄的多种方式下发电机控制指令
        - 具备数据留存与历史审计功能，支持导出 CSV 格式的历史数据
      ], [
        #figure(image("./images/logo.png", width: 75%)
        )
      ],
    )
  )
]

#figure(image("./images/控制流程草图.drawio.png", width: 100%),
  caption: [
    无人船控制系统原理概述图
  ]
)

对于用户，以下是该软件运行的前置条件：

该软件可以被安装在以下操作系统中：
- Windows 10/11
- Linux (Ubuntu 22.04+)

同时，为了运行该服务器端软件，需要确保计算机上已安装了以下环境：
- Node.js 24.14.0 LTS
- npm 9.5.0 或更高版本

为了保证软件的正常运作，还应当保持网络连接畅通，并确保能够连接 MQTT Broker 云平台#footnote[请参考后文 MQTT Broker 云平台的配置]。

= 系统操作指南

== 启动系统

启动系统可以通过使用 `npm` 命令行工具来完成。请打开命令行，执行以下命令#footnote[注意，该系统仍然在开发中，故此处采用 `dev` 模式启动，未来正式版本发布后将提供 `start` 模式的生产环境启动命令]：
```sh
cd path/to/server # 将此处的 path/to/server 替换为实际的服务器端文件所在根目录路径
npm run dev
```

注意，当首次启动时，往往需要安装必要的依赖包。请在服务器端根目录下运行以下命令来安装所有依赖：
```sh
npm install
```

执行启动命令后，系统将会在本地端口上运行，以下是启动成功后的示例输出日志
```sh
[1]   VITE v7.3.1  ready in 1523 ms
[1]
[1]   ➜  Local:   http://localhost:5173/
[1]   ➜  Network: use --host to expose
[0] [dotenv@17.3.1] injecting env (0) from .env -- tip: 🤖 agentic secret storage: https://dotenvx.com/as2
[0] 2026-03-16 11:34:27 [info]: Connecting to MQTT Broker mqtts://t6b3b12f.ala.cn-hangzhou.emqxsl.cn:8883
[0] 2026-03-16 11:34:27 [info]: MQTT subscribed to topic usv/register/ 
[0] 2026-03-16 11:34:27 [info]: MQTT subscribed to topic usv/status/+
[0] 2026-03-16 11:34:27 [info]: Server running on port 3000
```

此时，应当打开浏览器访问 `http://localhost:5173/` 来进入系统的前端界面。

另外，此时后端可能发生如下报错
```sh
[0] 2026-03-16 11:34:28 [error]: MQTT connection error: ErrorWithReasonCode: Connection refused: Bad username or password
```

这是因为 MQTT Broker 云平台的连接配置出错，没有设置正确的连接密码#footnote[请参考后文 MQTT Broker 云平台的配置]。

== 连接无人船
1. 登陆跳转后进入【无人船选择菜单】。该页面专门提供无人船系统在线情况概览表格。
2. 表格展示所有的活跃无人船身份 `client_id` 以及其在线的最后注册广播响应时间。
3. 选择表中期望接入的无人船，点击操作栏中【总览】按钮，可以进入对应的操作界面。

#figure(image("./images/在线无人船示意图.png", width: 100%),
  caption: [
    在线无人船选择菜单示意图
  ]
)

== 查看无人船信息
设备连接成功后，会进入【无人船控制界面】。页面顶部会显示当前无人船 ID，左侧是菜单，右侧是数据内容区。

#figure(image("./images/控制界面.png", width: 100%),
  caption: [
    在线无人船控制界面
  ]
)

左侧菜单可以切换以下页面：
- 总览：查看上次状态更新时间，以及电机、GNSS、电池的当前值。
- 控制：申请控制权并下发控制指令。
- 电机：查看两路电机设定转速和实际转速，并查看转速趋势图。
- 电池：查看两块电池的 SOC，并查看 SOC 趋势图。
- GNSS：查看 UTC 时间、经纬度、定位状态、卫星数量、HDOP、海拔，并在地图上显示位置。
- 日志：按日志等级查看文本日志，可清空和导出日志。
- 数据导出：查看历史趋势图，并导出全部历史数据 CSV。

== 向无人船发送操作数据
在【控制】页面中，按以下步骤操作：
1. 点击【激活控制】。如果当前已被其他用户#footnote[对于一台电脑设备而言，若有多名用户同时访问设备，并开启各自的浏览器查阅无人船状态，可能发生控制冲突；为避免该问题，设计该机制，即操作前应当激活控制。]占用，会显示【其他用户控制中】且按钮不可点。
2. 激活后可在三种模式中切换：
- 处于手动控制时

    两个可拖动进度条，取值为 -100 到 100，分别用于设置两个电机的目标转速，进度条的值以文字显示于旁边；另附一个发送转速按钮，用于发送当前进度条设置的转速命令；
    另附一个停止按钮，用于发送一个特殊的命令，使两个电机的目标转速都设置为 0；

- 处于键盘控制时

    两个速度指示条，取值为 -100 到 100，分别用于显示两个电机的目标转速；用户通过按键 W、S 来同步改变两个电机的目标转速，按键 A Z、D C 来分别改变两个电机的目标转速；另附一个发送转速按钮，用于发送当前设置的转速命令；
    另附一个停止按钮，用于发送一个特殊的命令，使两个电机的目标转速都设置为 0；

- 处于手柄控制时

    两个速度指示条，取值为 -100 到 100，分别用于显示两个电机的目标转速；用户通过操作手柄来改变两个电机的目标转速；另附一个发送转速按钮，用于发送当前设置的转速命令；
    另附一个停止按钮，用于发送一个特殊的命令，使两个电机的目标转速都设置为 0；

3. 手动模式下可点击【发送当前转速】下发命令，点击【设置停止】可将两路电机速度置零。
4. 完成操作后建议点击【解除控制】释放控制权。

== 导出无人船数据

#figure(image("./images/数据导出.png", width: 60%),
  caption: [
    数据导出界面
  ]
)

在【数据导出】页面可进行以下操作：
1. 点击【请求历史数据】，前端会先清空当前缓存，再向后端请求该无人船的历史记录。

注意，数据的储存分为客户端和服务端。首先，客户端自己会记录传输进来的数据，并将其保存在前端缓存中，供用户参考。

与此同时，后端也会记录传输进来的数据，并将其保存在后端缓存中，这使得即便用户退出前端界面，数据也不会丢失。

在数据导出页面中，用户可以点击一个按钮，请求后端将该无人船的历史数据发送到前端，前端接收后会将其同步到前端图表中，用于展示用户未连接时或意外断开连接导致失去前端数据时，无人船的状态数据随时间的变化趋势。

2. 页面会显示四类趋势图：
   - 电机1（设定转速、实际转速）
   - 电机2（设定转速、实际转速）
   - 电池1 SOC
   - 电池2 SOC

3. 点击【导出所有数据 CSV】可导出当前无人船的历史数据。导出文件中包含以下信息
- 无人船的 GNSS 数据随时间的变化
- 无人船的两个电机的转速随时间的变化
- 无人船的电池电量随时间的变化

4. 若当前没有历史数据，系统会弹出提示“当前无人船暂无可导出的历史数据”。


= 技术细节参考
== 配置文件内容
配置数据被保存在后端的 `config/` 目录中。
其中 `mqtt.config.json` 包含无人船消息总线的 MQTT 桥接、鉴权连接，对应的一般内容格式为
```json
{
    "broker": "t6b3b12f.ala.cn-hangzhou.emqxsl.cn",
    "port": 8883,
    "cert_path": "../cert/emqxsl-ca.crt",
    "user_name": "usv",
    "password_env_name": "MQTT_PASS"
}
```

而 `processor.config.json` 包含数据逻辑处理节点的配置项与本地化存储位置，对应的一般内容格式为
```json
{
    "register_topic": "usv/register/",
    "command_topic": "usv/command/+",
    "status_topic": "usv/status/+",
    "watchdog_timeout": 15000,
    "watchdog_send_interval": 3000
}
```

== 软件通信链路介绍
在该软件中，包含以下通信链路以保证用户到无人船的通信畅通
- 用户前端到后端
本部分采用 WebSocket 协议实现实时双向通信，前端通过 WebSocket 向后端发送控制指令，后端也通过 WebSocket 向前端推送无人船状态更新。

- 后端到 MQTT Broker 云平台

系统将使用 MQTT 协议与无人船通信。通信的主要方式为：
- 该进程首先不断监视 register_topcis，所有激活的无人船总是会在该话题下广播自己的 client_id，当监视到新的 client_id 时，系统会将其添加到一个活跃列表中。若一个 client_id 在一定时间内没有再次广播，则认为该无人船已离线，并将其从活跃列表中移除。同时解除下方提到的订阅和看门狗服务
- 对于每个活跃列表中的 client_id，系统将订阅一个 command_topic，该话题的格式为 `command/{client_id}`，用于向对应的无人船发送控制命令。
- 对于每个活跃列表中的 client_id，系统还将订阅一个 status_topic，该话题的格式为 `status/{client_id}`，用于接收对应无人船的状态更新。
- 另有看门狗服务：对于每一个活跃于列表中的 client_id，系统将启动一个看门狗服务，向 command_topic 发送一个特殊的心跳消息，用于无人船端判断系统是否在线，若无人船在一定时间内没有收到该心跳消息，则认为系统已离线，并采取相应的措施（例如进入安全模式）。

- MQTT Broker 云平台到无人船

- 无人船到其外设

== 软件通信内容与格式
- 无人船广播自己的 ID 时，发送的是一个 Json 对象
```json
{
    "action_type": "register",
    "client_id": "无人船的唯一标识符",
    "timestamp": "广播的时间戳"
}
```

- 向无人船发送看门狗心跳消息时，发送的是一个 Json 对象
```json
{
    "action_type": "watchdog_heartbeat",
    "client_id": "无人船的唯一标识符",
    "timestamp": "发送的时间戳"
}
```

- 无人船发送它的状态时，发送的是一个 Json 对象
```json
{
    "action_type": "status_update",
    "client_id": "无人船的唯一标识符",
    "timestamp": "状态更新的时间戳",
    "data": "待处理的状态数据对象"
}
```
其中 `data` 对象的格式如下
```json
{
    "motorData": {
        "started": false,
        "motor1": {
            "set_speed": 0,
            "actual_speed": 0
        },
        "motor2": {
            "set_speed": 0,
            "actual_speed": 0
        }
    },
    "gnssData": {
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
    },
    "batteryData": {
        "battery1": {
            "soc": 0
        },
        "battery2": {
            "soc": 0
        }
    }
}
```
`data` 可以包含上述三个对象中的一个或多个，且其中的字段可以包含一个或多个，以无需每次都发起全量更新。

注意，同步到前端时，JS 对象的格式如下
```ts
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
```
注意其中变量名采用了驼峰命名法，并且在前端接收时会将下划线命名法转换为驼峰命名法。


- 向无人船发送控制命令时，发送的是一个 Json 对象
```json
{
    "action_type": "control_command",
    "client_id": "无人船的唯一标识符",
    "timestamp": "发送的时间戳",
    "command": "待处理的控制命令对象"
}
```
其中 `command` 对象的格式如下，由 `command_type` 字段和一个或多个参数字段组成，`command_type` 字段用于指明控制命令的类型，而参数字段则根据不同的 `command_type` 而有所不同。
```json
{
    "command_type": "motor_control",
    "parameters": {
        "motor1_set_speed": 0,
        "motor2_set_speed": 0
    }
}
```
目前支持的命令有
- `motor_control`：用于控制无人船的电机，参数包括 `motor1_set_speed` 和 `motor2_set_speed`，分别用于设置两个电机的目标转速。

== MQTT Broker 云平台的配置
在当前开发阶段，我们使用了 EMQX 提供的 MQTT Broker 云平台服务#footnote[https://www.emqx.com/zh]。

#figure(image("./images/EMQX.png", width: 75%),
  caption: [
    MQTT 云平台界面，通过访问网站，登陆账号后可以进入该界面。
  ]
)

为了保证无人船和服务器端软件之间的通信畅通，需要在该云平台上创建一个 MQTT Broker 实例。然后将这些连接信息配置到服务器端软件的 `mqtt.config.json` 文件中，以便服务器端软件能够正确地连接到 MQTT Broker 云平台。

接下来，请在该界面中查询内容，将对应信息复制到 `mqtt.config.json` 文件中，并根据实际情况填写正确的连接信息
```json
{
    "broker": "此处地址可在【MQTT 连接信息】的链接地址处查询",
    "port": "此处端口号可在【MQTT 连接信息】的 MQTT over TLS 端口处查询",
    "cert_path": "../cert/emqxsl-ca.crt",
    "user_name": "此处用户名可在【客户端认证】的 MQTT 连接用户名处查询",
    "password_env_name": "MQTT_PASS"
}
```

接下来，需要将用户信息传入配置文件，点击 EMQX 界面中的访问控制 -> 客户端认证，添加一个新的用户，用户名为 `usv`，密码为一个强密码。然后将 `user_name` 替换为对应的用户名。

接下来，需要将密码信息传入配置文件。为了安全起见，程序未设计直接从文件中读取密码，而是将其保存在环境变量中，为此，以下命令需要被执行

```sh
export MQTT_PASS="此处输入密码"
```
（以上命令针对 Linux 系统）

```powershell
$env:MQTT_PASS="此处输入密码"
```
（以上命令针对 Windows 系统）

只有设置正确的密码，才能避免出现 Bad username or password 的连接错误。

= 附录

由于当前无人船控制系统仍然在开发，故许多参考资料仍在补充完善，以下方式可以联系开发者获取更多信息
- 邮箱：#link("luopeir@mail.nwpu.edu.cn") 或 #link("half_tree@qq.com")
- QQ 号码：272926141

要获得对对应 Git 仓库的访问权限，请联系开发者提供 GitHub 账号信息，以便添加到仓库的协作者中。

