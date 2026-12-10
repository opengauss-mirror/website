<script setup lang="ts">
import { computed } from 'vue';
import { useCommon } from '@/stores/common';
import floorImg from '../img/floor-img.png';

defineProps({
  introData: {
    type: Object,
    required: true,
    default: () => null,
  },
});

const commonStore = useCommon();
const isLight = computed(() => (commonStore.theme === 'light' ? true : false));

// 区块标题与英文水印属呈现层装饰，固化在组件内（2026-12-10 从数据撤回，
// 不需要内容侧编辑；编辑站的区块显示名来自 yaml 头部注释，不受影响）
const TITLE = '大会简介';
const TITLE_BG = 'INTRODUCTION';
</script>
<template>
  <div class="summit-intro" data-cms="intro">
    <h2 class="title-box" :class="{ 'title-box-dark': !isLight }">
      <p class="title-bg">{{ TITLE_BG }}</p>
      <p class="title">{{ TITLE }}</p>
      <img class="floor-img" :src="floorImg" alt="" />
    </h2>
    <ul class="list" data-cms="intro.desc">
      <li v-for="(item, i) in introData.desc" :key="i" class="item" :data-cms="`intro.desc[${i}]`">
        {{ item }}
      </li>
    </ul>
  </div>
</template>
<style scoped lang="scss">
.list {
  margin-top: var(--o-r-gap-7);
  font-size: var(--o-r-font_size-text2);
  line-height: var(--o-r-line_height-text2);
  .item {
    margin-top: var(--e-spacing-h4);
    @media (max-width: 767px) {
      margin-top: var(--e-spacing-h6);
    }
    &:not(:first-child):not(:nth-child(2)):not(:nth-child(3)):not(:nth-child(4)) {
      margin-top: 0;
    }
  }
  @media (max-width: 767px) {
    margin-top: var(--e-spacing-h5);
  }
}
</style>
