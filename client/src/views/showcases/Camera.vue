<template>
    <div class="camera-page">
        <section class="title-row">
            <h2>摄像头</h2>
            <div class="top-actions">
                <button v-if="isControlActive" @click="handleRelease">
                    解除控制
                </button>
                <button v-else-if="isLockedByOther" disabled>
                    其他用户控制中
                </button>
                <button v-else @click="handleRequest">
                    申请控制
                </button>
            </div>
        </section>

        <section class="camera-panel">
            <div class="camera-header">
                <div>
                    <h3>摄像头画面</h3>
                </div>
                <div class="frame-meta">
                    <span>更新时间</span>
                    <strong>{{ frameTimeText }}</strong>
                </div>
            </div>

            <div class="camera-viewer">
                <img v-if="cameraImageSrc" :src="cameraImageSrc" alt="摄像头画面" />
                <div v-else class="empty-state">
                    暂无摄像头画面
                </div>
            </div>
        </section>

        <section>
            <h3>控制命令</h3>
            <div class="command-grid">
                <button
                    v-for="item in cameraActions"
                    :key="item.action"
                    @click="sendCameraCommand(item.action)"
                    :disabled="!isControlActive"
                >
                    {{ item.label }}
                </button>
            </div>
        </section>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { getSocketClient } from '../../service/socket';
import { useAppStore } from '../../stores';

const store = useAppStore();
const route = useRoute();

const isControlActive = computed(() => store.isControlActive);
const isLockedByOther = computed(() => store.isLockedByOther);
const usvId = computed(() => route.params.id as string);
const cameraFrame = computed(() => store.cameraFrameByUsvId[usvId.value] ?? null);

const cameraImageSrc = computed(() => {
    if (!cameraFrame.value) {
        return '';
    }

    return `data:${cameraFrame.value.mimeType};base64,${cameraFrame.value.imageBase64}`;
});

const frameTimeText = computed(() => {
    if (!cameraFrame.value) {
        return '暂无数据';
    }

    return new Date(cameraFrame.value.timestamp).toLocaleString();
});

const cameraActions = [
    { label: '截屏', action: 'capture' },
    { label: '开始录制', action: 'record_start' },
    { label: '暂停录制', action: 'record_pause' },
    { label: '停止录制', action: 'record_stop' }
];

function handleRequest() {
    const usvID = route.params.id as string;
    getSocketClient()?.requestControl(usvID);
}

function handleRelease() {
    const usvID = route.params.id as string;
    getSocketClient()?.releaseControl(usvID);
}

function sendCameraCommand(action: string) {
    if (!isControlActive.value) return;

    const usvID = route.params.id as string;
    getSocketClient()?.sendUserCommand(usvID, 'camera_control', {
        action: [action]
    });
}
</script>

<style scoped>
.camera-page {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
}

.top-actions,
.command-grid {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
}

.camera-panel {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.camera-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
}

.camera-header p {
    color: #8b949e;
}

.frame-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 4px;
    color: #8b949e;
}

.frame-meta strong {
    color: #f0f6fc;
}

.camera-viewer {
    min-height: 360px;
    border-radius: 12px;
    border: 1px solid #30363d;
    background: linear-gradient(180deg, #0d1117 0%, #161b22 100%);
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px;
}

.camera-viewer img {
    display: block;
    width: 100%;
    height: 100%;
    max-height: 720px;
    object-fit: contain;
    border-radius: 8px;
    background: #0d1117;
}

.empty-state {
    min-height: 320px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #8b949e;
    border: 1px dashed #30363d;
    border-radius: 8px;
    background: rgba(13, 17, 23, 0.7);
}

section {
    margin-bottom: 0;
}

@media (max-width: 900px) {
    .camera-viewer {
        min-height: 240px;
    }

    .frame-meta {
        align-items: flex-start;
    }
}
</style>