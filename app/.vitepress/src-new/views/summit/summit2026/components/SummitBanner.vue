<script setup lang="ts">
import { OButton } from '@opensig/opendesign';

import bgImg from '../img/banner.jpg';
import bgPadImg from '../img/banner_pad.jpg';
import bgMoImg from '../img/banner_mo.png';
import textImg from '../img/banner_text_pc.png';

defineProps<{
  link?: string;
}>();

// 视觉资源与按钮文案属呈现层内容，固化在组件内（2026-12-10 从 .content 数据撤回，
// 报名跳转地址仍由数据 banner.link 驱动）
const TEXT_ALT =
  '汇聚产业创新力量，共筑AI时代数据库新范式 openGauss Summit 2026，时间：2026年12月16日，地点：中国北京';

const reviewLive = () => {
  document.getElementById('live')?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  });
};
</script>
<template>
  <div class="summit-banner" data-cms="banner">
    <img class="banner-img pc" :src="bgImg" alt="" />
    <img class="banner-img pad" :src="bgPadImg" alt="" />
    <img class="banner-img mo" :src="bgMoImg" alt="" />
    <div class="inner" data-o-theme="dark">
      <div>
        <img class="cover" :src="textImg" :alt="TEXT_ALT" />
        <OButton size="large" round="pill" color="primary" variant="solid" data-cms="banner.link" @click="reviewLive">精彩回顾</OButton>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.summit-banner {
  height: 380px;
  position: relative;
  .banner-img {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    object-fit: cover;
    height: 100%;
    width: 100%;
    display: none;
    @include respond('>pad') {
      &.pc {
        display: block;
      }
    }
    @include respond('pad_h') {
      &.pad {
        display: block;
      }
    }
    @include respond('<=pad_v') {
      position: static;
      &.mo {
        display: block;
      }
    }
  }
  .inner {
    width: var(--o-r-grid-section-width);
    margin: 0 auto;
    height: 100%;
    display: flex;
    align-items: center;
    position: relative;
    color: var(--o-color-info1);
    @include respond('<=pad_v') {
      display: none;
    }
    .o-btn {
      margin-top: 24px;
      @include respond('<=pad_v') {
        display: none;
      }
    }
    .cover {
      object-fit: cover;
      display: block;
      // 多宽度高度适配；≤840px 时 .inner 整体隐藏（手机端直接展示背景图），无需单独取值
      height: 140px; // 841–1200
      @include respond('laptop') {
        height: 160px; // 1201–1680
      }
      @include respond('>laptop') {
        height: 180px; // ≥1681
      }
    }
  }
  @include respond('<=pad_v') {
    height: auto;
  }
}
</style>
