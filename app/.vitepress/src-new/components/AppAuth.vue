<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { doLogin, requestUserInfo, LOGIN_STATUS } from '@/shared/login';
import { useLoginStore } from '@opendesign-plus/composables';
import { storeToRefs } from 'pinia';

const loginStore = useLoginStore();

const { loginStatus, isLogined } = storeToRefs(loginStore);

const redirectIfUnauthenticated = (val: number) => {
  if ([LOGIN_STATUS.NOT, LOGIN_STATUS.FAILED].includes(val)) {
    doLogin();
  }
};

onMounted(async () => {
  // store 初始值就是 NOT，与「检测后确认未登录」无法区分；
  // 必须等登录态检测落定（DONE / FAILED / NOT）再决定是否跳登录页，否则会误判并反复跳转
  await requestUserInfo();
  redirectIfUnauthenticated(loginStatus.value);
});

// 只响应挂载之后的状态迁移（如检测失败、会话过期）
watch(
  () => loginStatus.value,
  (val) => {
    redirectIfUnauthenticated(val);
  }
);
</script>

<template>
  <div v-if="isLogined">
    <slot></slot>
  </div>
</template>
