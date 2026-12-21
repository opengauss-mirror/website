<script setup lang="ts">
import BannerLevel2 from '~@/components/BannerLevel2.vue';

import BannerImg from '~@/assets/category/download/tools-center-banner.png';
import TheToolSet from './TheToolSet.vue';
import TheSupportTools from './TheSupportTools.vue';
import SupportServices from './SupportServices.vue';
import AppSection from '~@/components/AppSection.vue';
import { useData } from 'vitepress';
import { watchEffect } from 'vue';
import { useI18n } from 'vue-i18n';

const { lang } = useData();
const { locale } = useI18n();

watchEffect(() => locale.value = lang.value ?? 'zh');
</script>

<template>
  <BannerLevel2 :background-image="BannerImg" :title="$t('tools.TOOL_CENTER')" :subtitle="$t('tools.DESC')" />

  <TheToolSet />
  <TheSupportTools />
  <AppSection :title="$t('tools.SUPPORT_SERVICES')">
    <SupportServices
      v-analytics.catchBubble="{
        properties: {
          module: 'download',
          level1: $t('tools.TOOL_CENTER'),
          level2: $t('tools.SUPPORT_SERVICES'),
        },
      }"
    />
  </AppSection>
</template>

<style lang="scss" scoped>
.phone-banner {
  display: flex;
  flex-direction: column;
  align-items: center;
  .title {
    @include h1;
    margin-bottom: 16px;
  }
  .desc {
    @include text1;
  }
}
.app-section {
  --layout-content-padding: 0;
}

section {
  display: flex;
  flex-direction: column;
  align-items: center;

  :deep(h2) {
    @include display3;
  };
}
</style>
