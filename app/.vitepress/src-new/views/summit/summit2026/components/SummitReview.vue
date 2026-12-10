<script lang="ts" setup>
import { computed } from 'vue';
import { useCommon } from '@/stores/common';
import floorImg from '../img/floor-img.png';

defineProps({
  reviewData: {
    type: Object,
    required: true,
    default: () => null,
  },
});

const commonStore = useCommon();
const isLight = computed(() => (commonStore.theme === 'light' ? true : false));

// 区块标题与英文水印属呈现层装饰，固化在组件内（2026-12-10 从数据撤回，
// 不需要内容侧编辑；编辑站的区块显示名来自 yaml 头部注释，不受影响）
const TITLE = '精彩回顾';
const TITLE_BG = 'HIGHLIGHTS REVIEW';
</script>

<template>
  <div class="summit-review" data-cms="review">
    <h2 class="title-box" :class="{ 'title-box-dark': !isLight }">
      <p class="title-bg">{{ TITLE_BG }}</p>
      <p class="title">{{ TITLE }}</p>
      <img class="floor-img" :src="floorImg" alt="" />
    </h2>
    <div class="link-box" data-cms="review.list">
      <p v-for="(item, index) in reviewData.list" :key="item.link" :data-cms="`review.list[${index}]`">
        <a :href="item.link" target="_blank" rel="noopener noreferrer" :data-cms="`review.list[${index}].title`">{{ item.title }}</a>
      </p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.summit-review {
  margin-top: 44px;
  @media (max-width: 767px) {
    margin-top: 31px;
  }
}
.link-box {
  margin-top: var(--e-spacing-h2);
  width: 100%;
  text-align: center;
  @media screen and (max-width: 768px) {
    width: 100%;
    margin-top: var(--e-spacing-h6);
  }
  p {
    font-weight: 500;
    & ~ p {
      margin-top: var(--e-spacing-h6);
    }
    a {
      font-size: var(--e-font-size-h6);
      line-height: var(--e-line-height-h6);
      @media screen and (max-width: 768px) {
        font-size: var(--e-font-size-tip);
        line-height: var(--e-line-height-tip);
      }
      & + a {
        margin-top: var(--e-spacing-h6);
        @media screen and (max-width: 768px) {
          margin-top: var(--e-spacing-h8);
        }
      }
    }
  }
}
</style>
