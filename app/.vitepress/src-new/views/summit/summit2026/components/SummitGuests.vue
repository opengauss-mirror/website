<script setup lang="ts">
import { computed } from 'vue';

import { useCommon } from '@/stores/common';

import floorImg from '../img/floor-img.png';

defineProps({
  guestData: {
    type: Object,
    required: true,
    default: () => null,
  },
});

const commonStore = useCommon();
const isLight = computed(() => (commonStore.theme === 'light' ? true : false));

// 区块标题与英文水印属呈现层装饰，固化在组件内（2026-12-10 从数据撤回，
// 不需要内容侧编辑；编辑站的区块显示名来自 yaml 头部注释，不受影响）
const TITLE = '活动嘉宾';
const TITLE_BG = 'EVENT GUESTS';
</script>

<template>
  <div class="summit-guests" data-cms="guests">
    <h2 class="title-box" :class="{ 'title-box-dark': !isLight }">
      <p class="title-bg">{{ TITLE_BG }}</p>
      <p class="title">{{ TITLE }}</p>
      <img class="floor-img" :src="floorImg" alt="" />
    </h2>
    <ul class="guest-list" data-cms="guests.list">
      <li v-for="(item, index) in guestData.list" :key="item.name" class="guest-item" :data-cms="`guests.list[${index}]`">
        <img class="guest-avatar" :src="item.avatar" :alt="item.name" :data-cms="`guests.list[${index}].avatar`" />
        <p class="guest-name" :data-cms="`guests.list[${index}].name`">{{ item.name }}</p>
        <p class="guest-post" :data-cms="`guests.list[${index}].post`">{{ item.post }}</p>
      </li>
    </ul>
  </div>
</template>

<style lang="scss" scoped>
.summit-guests {
  margin-top: 44px;
  @media (max-width: 767px) {
    margin-top: 31px;
  }
}

// PC 为 1488 / 4 = 372 等宽四列；<=840px 改为 2 行 2 列
.guest-list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin-top: var(--o-r-gap-7);
  row-gap: 20px;
  @include respond('<=pad_v') {
    grid-template-columns: repeat(2, 1fr);
  }
}

.guest-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.guest-avatar {
  width: 120px;
  height: 120px;
  object-fit: cover;
}

.guest-name {
  width: 100%;
  margin-top: var(--o-gap-2);
  font-size: var(--o-r-font_size-text1);
  line-height: var(--o-r-line_height-text1);
  font-weight: 500;
  color: var(--o-color-info1);
  text-align: center;
}

.guest-post {
  width: 100%;
  margin-top: var(--o-gap-2);
  font-size: var(--o-r-font_size-tip1);
  line-height: var(--o-r-line_height-tip1);
  font-weight: 400;
  color: var(--o-color-info1);
  text-align: center;
}
</style>
