<script lang="ts" setup>
import { computed } from 'vue';

import BannerLevel2 from '~@/components/BannerLevel2.vue';
import CaseBoard from '~@/views/showcase/CaseBoard.vue';
import { useLocale } from '~@/composables/useLocale';
import { useCommon } from '@/stores/common';

import bannerLight from '~@/assets/category/showcase/banner.png';
import bannerDark from '~@/assets/category/showcase/banner-dark.png';

const { t } = useLocale();
const commonStore = useCommon();
const isDark = computed(() => commonStore.theme === 'dark');
</script>

<template>
  <BannerLevel2
    class="user-practice-banner"
    :background-image="isDark ? bannerDark : bannerLight"
    :title="t('common.COMMON_CONFIG.USERPRACTICE')"
    hide-description
  />
  <CaseBoard />
</template>

<style lang="scss">
/* 覆盖 BannerLevel2 内部样式（需压过组件 scoped 选择器权重，走全局块）：
   深浅色各用专属背景图，禁用组件默认的暗色滤镜；标题字重对齐设计稿 600 */
.dark .banner-level2.user-practice-banner .banner-bg {
  filter: none;
}

.banner-level2.user-practice-banner .wrap .banner-text .banner-title {
  font-weight: 600;
}
</style>
