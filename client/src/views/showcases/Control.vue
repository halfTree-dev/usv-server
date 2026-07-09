<template>
  <div>
    <section class="title-row">
      <h2>控制</h2>
      <div class="top-actions">
        <button v-if="isControlActive" @click="handleRelease">
          解除控制
        </button>
        <button v-else-if="isLockedByOther" disabled>
          其他用户控制中
        </button>
        <button v-else @click="handleRequest">
          激活控制
        </button>
      </div>
    </section>

    <h3>电机控制</h3>
    <section>
      <div v-if="motorData">
        <div class="data-grid">
          <div class="data-item">电机是否启动: {{ motorData.started ? '是' : '否' }}</div>
          <div class="data-item">电机1 设定转速: {{ motorData.motor1.set_speed }}</div>
          <div class="data-item">电机1 实际转速: {{ motorData.motor1.actual_speed }}</div>
          <div class="data-item">电机2 设定转速: {{ motorData.motor2.set_speed }}</div>
          <div class="data-item">电机2 实际转速: {{ motorData.motor2.actual_speed }}</div>
        </div>
      </div>

      <div class="control-center mode-actions">
        <button @click="mode = 'manual'" :disabled="!isControlActive">手动</button>
        <button @click="mode = 'keyboard'" :disabled="!isControlActive">键盘控制</button>
        <button @click="mode = 'gamepad'" :disabled="!isControlActive">手柄控制</button>
      </div>

      <section v-if="mode === 'manual'">
        <h4>手动模式</h4>
        <div class="control-center">
          <label>电机1目标转速: {{ motor1SetSpeed }}</label>
          <input v-model.number="motor1SetSpeed" type="range" min="-100" max="100" :disabled="!isControlActive" />
        </div>
        <div class="control-center">
          <label>电机2目标转速: {{ motor2SetSpeed }}</label>
          <input v-model.number="motor2SetSpeed" type="range" min="-100" max="100" :disabled="!isControlActive" />
        </div>
        <div class="control-center input-bar-row">
          <input v-model.number="inputSetSpeed" enter-key-hint="输入转速" type="number" min="-100" max="100" :disabled="!isControlActive" />
          <button @click="setSpeedByInputBar" :disabled="!isControlActive">设置转速</button>
        </div>
      </section>

      <section v-else-if="mode === 'keyboard'">
        <h4>键盘控制模式</h4>
        <p>按键说明：W/S（两个电机同时增减），A/D（两个电机相反变化），Space（电机速度清零）</p>
        <div class="control-center speed-config-row">
          <label>推进速度: <input v-model.number="keyboardThrottleSpeed" type="number" min="0" max="100" step="1" /></label>
          <label>转向速度: <input v-model.number="keyboardTurnSpeed" type="number" min="0" max="100" step="1" /></label>
        </div>
        <div class="control-center">
          <label>电机1目标转速: {{ keyboardMotor1 }}</label>
          <progress :value="keyboardMotor1 + 100" max="200"></progress>
        </div>
        <div class="control-center">
          <label>电机2目标转速: {{ keyboardMotor2 }}</label>
          <progress :value="keyboardMotor2 + 100" max="200"></progress>
        </div>
      </section>

      <section v-else>
        <h4>手柄控制模式</h4>
        <p>手柄连接状态：{{ gamepadConnected ? '已连接' : '未连接' }}</p>
        <p>手柄说明：手柄左摇杆控制电机转速</p>
        <div class="control-center">
          <label>电机1目标转速: {{ gamepadMotor1 }}</label>
          <progress :value="gamepadMotor1 + 100" max="200"></progress>
        </div>
        <div class="control-center">
          <label>电机2目标转速: {{ gamepadMotor2 }}</label>
          <progress :value="gamepadMotor2 + 100" max="200"></progress>
        </div>
      </section>

      <div class="control-center final-actions">
        <button @click="sendSpeed" :disabled="!isControlActive || mode!=='manual'">发送当前转速</button>
        <button @click="stopMotor" :disabled="!isControlActive || mode!=='manual'">设置停止</button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useAppStore } from '../../stores';
import { getSocketClient } from '../../service/socket';

const store = useAppStore();
const route = useRoute();

const motorData = computed(() => store.currentUsvData && store.currentUsvData.motorData);

const mode = ref<'manual' | 'keyboard' | 'gamepad'>('manual');
const motor1SetSpeed = ref(0);
const motor2SetSpeed = ref(0);
const keyboardMotor1 = ref(0);
const keyboardMotor2 = ref(0);
const gamepadConnected = ref(false);
const gamepadMotor1 = ref(0);
const gamepadMotor2 = ref(0);
const gamepadIndex = ref<number | null>(null);

const inputSetSpeed = ref(0);
const isControlActive = computed(() => store.isControlActive);
const isLockedByOther = computed(() => store.isLockedByOther);

const pressedKeys = new Set<string>();
const keySet = new Set(['w', 'a', 's', 'd', 'space']);
const maxSpeed = 100;
const keyboardThrottleSpeed = ref(20);
const keyboardTurnSpeed = ref(15);
const gamepadDeadzone = 0.15;
const controlTickMs = 100;

let controlTimer: number | null = null;
let lastSentMotor1 = Number.NaN;
let lastSentMotor2 = Number.NaN;

function clampSpeed(value: number) {
  return Math.max(-maxSpeed, Math.min(maxSpeed, value));
}

function normalizeKey(key: string) {
  return key === ' ' ? 'space' : key.toLowerCase();
}

function applyDeadzone(value: number) {
  return Math.abs(value) < gamepadDeadzone ? 0 : value;
}

function sendMotorCommand(motor1: number, motor2: number, force = false) {
  if (!isControlActive.value) return;
  if (!force && motor1 === lastSentMotor1 && motor2 === lastSentMotor2) return;

  // 内部使用 -100 到 100 的范围进行显示和交互，发送时归一化到 -1 到 1
  getSocketClient()?.sendUserCommand(route.params.id as string, 'motor_control', {
    motor1_set_speed: motor1 / maxSpeed,
    motor2_set_speed: motor2 / maxSpeed
  });

  lastSentMotor1 = motor1;
  lastSentMotor2 = motor2;
}

function setSpeedByInputBar() {
  if (!isControlActive.value) return;
  motor1SetSpeed.value = inputSetSpeed.value;
  motor2SetSpeed.value = inputSetSpeed.value;
}

function handleRequest() {
  const usvID = route.params.id as string;
  getSocketClient()?.requestControl(usvID);
}

function handleRelease() {
  const usvID = route.params.id as string;
  getSocketClient()?.releaseControl(usvID);
}

function computeKeyboardTargets() {
  if (pressedKeys.has('space')) {
    return { motor1: 0, motor2: 0 };
  }

  const throttle = (pressedKeys.has('w') ? 1 : 0) - (pressedKeys.has('s') ? 1 : 0);
  const turn = (pressedKeys.has('d') ? 1 : 0) - (pressedKeys.has('a') ? 1 : 0);
  return {
    motor1: clampSpeed(throttle * keyboardThrottleSpeed.value + turn * keyboardTurnSpeed.value),
    motor2: clampSpeed(throttle * keyboardThrottleSpeed.value - turn * keyboardTurnSpeed.value)
  };
}

function computeGamepadTargets() {
  if (gamepadIndex.value === null) {
    return { motor1: 0, motor2: 0 };
  }

  const gamepad = navigator.getGamepads?.()[gamepadIndex.value];
  if (!gamepad) {
    gamepadConnected.value = false;
    gamepadIndex.value = null;
    return { motor1: 0, motor2: 0 };
  }

  const x = applyDeadzone(gamepad.axes[0] ?? 0);
  const y = applyDeadzone(-(gamepad.axes[1] ?? 0));
  return {
    motor1: clampSpeed(Math.round((y + x) * maxSpeed)),
    motor2: clampSpeed(Math.round((y - x) * maxSpeed))
  };
}

function syncConnectedGamepad() {
  const pads = navigator.getGamepads?.() ?? [];
  const firstConnected = Array.from(pads).find((pad): pad is Gamepad => !!pad);
  if (firstConnected) {
    gamepadConnected.value = true;
    gamepadIndex.value = firstConnected.index;
    return;
  }

  gamepadConnected.value = false;
  gamepadIndex.value = null;
}

function controlTick() {
  if (!isControlActive.value) {
    keyboardMotor1.value = 0;
    keyboardMotor2.value = 0;
    gamepadMotor1.value = 0;
    gamepadMotor2.value = 0;
    return;
  }

  if (mode.value === 'keyboard') {
    const { motor1, motor2 } = computeKeyboardTargets();
    keyboardMotor1.value = motor1;
    keyboardMotor2.value = motor2;
    sendMotorCommand(motor1, motor2);
    return;
  }

  if (mode.value === 'gamepad') {
    const { motor1, motor2 } = computeGamepadTargets();
    gamepadMotor1.value = motor1;
    gamepadMotor2.value = motor2;
    sendMotorCommand(motor1, motor2);
  }
}

function handleKeyDown(event: KeyboardEvent) {
  if (!isControlActive.value || mode.value !== 'keyboard') return;
  const key = normalizeKey(event.key);
  if (!keySet.has(key)) return;

  event.preventDefault();
  pressedKeys.add(key);
}

function handleKeyUp(event: KeyboardEvent) {
  const key = normalizeKey(event.key);
  if (!keySet.has(key)) return;

  event.preventDefault();
  pressedKeys.delete(key);
}

function handleGamepadConnected(event: GamepadEvent) {
  gamepadConnected.value = true;
  gamepadIndex.value = event.gamepad.index;
}

function handleGamepadDisconnected(event: GamepadEvent) {
  if (gamepadIndex.value !== event.gamepad.index) return;

  gamepadConnected.value = false;
  gamepadIndex.value = null;
  gamepadMotor1.value = 0;
  gamepadMotor2.value = 0;
  sendMotorCommand(0, 0, true);
  syncConnectedGamepad();
}

function sendSpeed() {
  if (!isControlActive.value || mode.value !== 'manual') return;
  sendMotorCommand(motor1SetSpeed.value, motor2SetSpeed.value, true);
}

function stopMotor() {
  if (!isControlActive.value || mode.value !== 'manual') return;

  motor1SetSpeed.value = 0;
  motor2SetSpeed.value = 0;
  keyboardMotor1.value = 0;
  keyboardMotor2.value = 0;
  gamepadMotor1.value = 0;
  gamepadMotor2.value = 0;
  sendMotorCommand(0, 0, true);
}

watch(mode, (newMode, oldMode) => {
  pressedKeys.clear();

  if (oldMode === 'keyboard') {
    keyboardMotor1.value = 0;
    keyboardMotor2.value = 0;
  }
  if (oldMode === 'gamepad') {
    gamepadMotor1.value = 0;
    gamepadMotor2.value = 0;
  }

  if ((oldMode === 'keyboard' || oldMode === 'gamepad') && newMode !== oldMode) {
    sendMotorCommand(0, 0, true);
  }
});

// 键盘推进/转向速度约束：0-100 的整数，且两者之和不超过 100
watch(keyboardThrottleSpeed, (value) => {
  const clamped = Math.max(0, Math.min(maxSpeed, Math.trunc(Number(value) || 0)));
  keyboardThrottleSpeed.value = Math.min(clamped, maxSpeed - keyboardTurnSpeed.value);
});

watch(keyboardTurnSpeed, (value) => {
  const clamped = Math.max(0, Math.min(maxSpeed, Math.trunc(Number(value) || 0)));
  keyboardTurnSpeed.value = Math.min(clamped, maxSpeed - keyboardThrottleSpeed.value);
});

onMounted(() => {
  syncConnectedGamepad();
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('gamepadconnected', handleGamepadConnected);
  window.addEventListener('gamepaddisconnected', handleGamepadDisconnected);
  controlTimer = window.setInterval(controlTick, controlTickMs);
});

onBeforeUnmount(() => {
  if (controlTimer !== null) {
    clearInterval(controlTimer);
    controlTimer = null;
  }
  pressedKeys.clear();
  window.removeEventListener('keydown', handleKeyDown);
  window.removeEventListener('keyup', handleKeyUp);
  window.removeEventListener('gamepadconnected', handleGamepadConnected);
  window.removeEventListener('gamepaddisconnected', handleGamepadDisconnected);
});
</script>

<style scoped>
.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap; /* 小屏时自动换行 */
}

.top-actions,
.mode-actions,
.final-actions {
  margin: 10px 0;
}

.data-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.data-item {
  background: #21262d;
  border: 1px solid #30363d;
  border-radius: 8px;
  padding: 8px 10px;
}

.control-center {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 10px;
}

.input-bar-row input {
  width: 180px;
}

@media (max-width: 900px) {
  .data-grid {
    grid-template-columns: 1fr;
  }
}
</style>
