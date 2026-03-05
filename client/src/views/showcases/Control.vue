<template>
  <div>
    <h2>控制</h2>
    <div>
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

    <h3>电机控制</h3>

    <div v-if="motorData">
      <p>电机是否启动: {{ motorData.started ? '是' : '否' }}</p>
      <p>电机1 设定转速: {{ motorData.motor1.set_speed }}</p>
      <p>电机1 实际转速: {{ motorData.motor1.actual_speed }}</p>
      <p>电机2 设定转速: {{ motorData.motor2.set_speed }}</p>
      <p>电机2 实际转速: {{ motorData.motor2.actual_speed }}</p>
    </div>

    <div>
      <button @click="mode = 'manual'" :disabled="!isControlActive">手动</button>
      <button @click="mode = 'keyboard'" :disabled="!isControlActive">键盘控制</button>
      <button @click="mode = 'gamepad'" :disabled="!isControlActive">手柄控制</button>
    </div>

    <section v-if="mode === 'manual'">
      <h4>手动模式</h4>
      <div>
        <label>电机1目标转速: {{ motor1SetSpeed }}</label>
        <input v-model.number="motor1SetSpeed" type="range" min="-100" max="100" :disabled="!isControlActive" />
      </div>
      <div>
        <label>电机2目标转速: {{ motor2SetSpeed }}</label>
        <input v-model.number="motor2SetSpeed" type="range" min="-100" max="100" :disabled="!isControlActive" />
      </div>
      <input v-model.number="inputSetSpeed" enter-key-hint="输入转速" type="number" min="-100" max="100" :disabled="!isControlActive" />
      <button @click="setSpeedByInputBar" :disabled="!isControlActive">设置转速</button>
    </section>

    <section v-else-if="mode === 'keyboard'">
      <h4>键盘控制模式</h4>
      <p>按键说明：W/S 同步增减，A/Z 调整电机1，D/C 调整电机2（预留）</p>
      <div>
        <label>电机1目标转速: {{ keyboardMotor1 }}</label>
        <progress :value="keyboardMotor1 + 100" max="200"></progress>
      </div>
      <div>
        <label>电机2目标转速: {{ keyboardMotor2 }}</label>
        <progress :value="keyboardMotor2 + 100" max="200"></progress>
      </div>
    </section>

    <section v-else>
      <h4>手柄控制模式</h4>
      <p>手柄输入</p>
      <div>
        <label>电机1目标转速: {{ gamepadMotor1 }}</label>
        <progress :value="gamepadMotor1 + 100" max="200"></progress>
      </div>
      <div>
        <label>电机2目标转速: {{ gamepadMotor2 }}</label>
        <progress :value="gamepadMotor2 + 100" max="200"></progress>
      </div>
    </section>

    <div>
      <button @click="sendSpeed" :disabled="!isControlActive || mode==='gamepad'">发送当前转速</button>
      <button @click="stopMotor" :disabled="!isControlActive || mode==='gamepad'">设置停止</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { ref } from 'vue';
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
const gamepadMotor1 = ref(0);
const gamepadMotor2 = ref(0);

const inputSetSpeed = ref(0);
function setSpeedByInputBar() {
  if (!isControlActive.value) return;
  motor1SetSpeed.value = inputSetSpeed.value;
  motor2SetSpeed.value = inputSetSpeed.value;
}

const isControlActive = computed(() => store.isControlActive);
const isLockedByOther = computed(() => store.isLockedByOther);

function handleRequest() {
    const usvID = route.params.id as string;
    getSocketClient()?.requestControl(usvID);
}

function handleRelease() {
    const usvID = route.params.id as string;
    getSocketClient()?.releaseControl(usvID);
}

function sendSpeed() {
  if (!isControlActive.value) return;
  if (mode.value === 'manual') {
    getSocketClient()?.sendUserCommand(route.params.id as string, 'motor_control', {
      motor1_set_speed: motor1SetSpeed.value,
      motor2_set_speed: motor2SetSpeed.value
    });
    return;
  }
  if (mode.value === 'keyboard') {
    getSocketClient()?.sendUserCommand(route.params.id as string, 'motor_control', {
      motor1_set_speed: keyboardMotor1.value,
      motor2_set_speed: keyboardMotor2.value
    });
    return;
  }
  if (mode.value === 'gamepad') {
    getSocketClient()?.sendUserCommand(route.params.id as string, 'motor_control', {
      motor1_set_speed: gamepadMotor1.value,
      motor2_set_speed: gamepadMotor2.value
    });
    return;
  }
}

function stopMotor() {
  if (!isControlActive.value) return;
  getSocketClient()?.sendUserCommand(route.params.id as string, 'motor_control', {
    motor1: 0,
    motor2: 0
  });
  return;
}
</script>
