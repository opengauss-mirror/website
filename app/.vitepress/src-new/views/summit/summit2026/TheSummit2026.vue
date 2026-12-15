<script setup lang="ts">
import AppHiddenPageTitle from '~@/components/AppHiddenPageTitle.vue';
import SummitBanner from './components/SummitBanner.vue';
import SummitIntro from './components/SummitIntro.vue';
import SummitAgenda from './components/SummitAgenda.vue';
import SummitGuests from './components/SummitGuests.vue';
import SummitReview from './components/SummitReview.vue';
import SummitLive from './components/SummitLive.vue';
import SummitPartner from './components/SummitPartner.vue';

import summitContent from '#content/summit/summit2026';
import { useCommon } from '@/stores/common';
import { computed, provide, onMounted } from 'vue';

import AppContent from '@/components/AppContent.vue';
// 站点无 en 页面（app/en/summit/ 不存在），数据只取 zh
const summitData = summitContent.zh;

import { getUrlParams } from '@/shared/utils';
import { oaReport } from '@opendesign-plus/plugins/analytics';

const commonStore = useCommon();
const isLight = computed(() => (commonStore.theme === 'light' ? true : false));

provide('isLight', isLight);

// 埋点统计投放流量
function collectAdvertisedData() {
  const { href } = window.location;
  const regex = /[\\?&]utm_source=/;
  const containsUtmSource = regex.test(href);
  if (!containsUtmSource) {
    return;
  }
  const paramsArr = getUrlParams(href);
  oaReport('fromAdvertised', {
    origin: href,
    ...paramsArr,
  });
  history.pushState(null, '', location.origin + location.pathname);
}
onMounted(() => {
  setTimeout(() => {
    collectAdvertisedData();
  }, 300);
});
</script>

<template>
  <AppHiddenPageTitle />
  <SummitBanner :link="summitData.banner.link" />
  <AppContent>
    <SummitIntro :intro-data="summitData.intro" />
    <!-- <SummitLive id="live" :live-data="summitData.live" /> -->
    <SummitAgenda :agenda-data="summitData.agenda" />
    <SummitGuests :guest-data="summitData.guests" />
    <SummitPartner :partner-data="summitData.partner" />
    <SummitReview :review-data="summitData.review" />
  </AppContent>
</template>

<style lang="scss" scoped>
.app-content {
  max-width: var(--o-r-grid-section-width);
  width: var(--o-r-grid-section-width);
  margin: 0 auto;
  padding-top: var(--o-r-gap-10) !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
}
:deep(.title-box) {
  position: relative;
  text-align: center;
  // 与标题实际行高对齐（响应式 token，≥1681/1201–1680/841–1200/≤840 四档 = 56/44/32/26）
  --the-line-height: var(--o-r-line_height-display3);
  // 设计稿（PC 档）：水印行盒顶边=画板顶边，标题顶边下移 20/56 行高（5/14），
  // 用 padding 预留这段使水印完整包在楼层盒子内；该区域由水印实际绘制填充，非空档
  padding-top: calc(var(--the-line-height) * 5 / 14);
  .title-bg {
    // 水印绝对定位脱离文档流，行盒顶边与 h2 顶边对齐（落在上方预留的 padding 区）
    position: absolute;
    right: 0;
    left: 0;
    top: 0;
    font-size: var(--o-r-font_size-display3);
    line-height: var(--o-r-line_height-display3);
    font-weight: 600;
    background-image: linear-gradient(to bottom, rgba(#b461f6, 0.24) 0, rgba(#7d32ea, 0) 100%);
    -webkit-background-clip: text;
    color: transparent;
  }
  .title {
    color: var(--e-color-text1);
    font-size: var(--o-r-font_size-display3);
    line-height: var(--o-r-line_height-display3);
    font-weight: 500;
  }
  .floor-img {
    // 块级消除 inline 行盒 descent 底部空档，水平 auto 边距保持居中
    display: block;
    // 设计稿 PC 档底座图 264×71，宽 = 33/7 倍行高，随 display3 响应式行高在各断点档自动缩放
    width: calc(var(--the-line-height) * 33 / 7);
    // 设计稿：底座图顶边 = 标题顶边 + 5/14 行高，即与标题行盒重叠 9/14 行高
    margin-top: calc(var(--the-line-height) * -9 / 14);
    margin-right: auto;
    margin-left: auto;
  }
}
</style>
