import { createRouter, createWebHistory } from 'vue-router'
import SelectMenu from './views/SelectMenu.vue'
import ControlPanel from './views/ControlPanel.vue'

// Showcases
import Overview from './views/showcases/Overview.vue'
import Control from './views/showcases/Control.vue'
import Motor from './views/showcases/Motor.vue'
import Battery from './views/showcases/Battery.vue'
import GNSS from './views/showcases/GNSS.vue'
import Camera from './views/showcases/Camera.vue'
import Log from './views/showcases/Log.vue'
import DataExport from './views/showcases/DataExport.vue'

export const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/', component: SelectMenu },
        {
            path: '/control/:id',
            component: ControlPanel,
            children: [
                { path: '', redirect: 'overview' },
                { path: 'overview', component: Overview },
                { path: 'control', component: Control },
                { path: 'motor', component: Motor },
                { path: 'battery', component: Battery },
                { path: 'gnss', component: GNSS },
                { path: 'camera', component: Camera },
                { path: 'log', component: Log },
                { path: 'export', component: DataExport }
            ]
        }
    ]
})