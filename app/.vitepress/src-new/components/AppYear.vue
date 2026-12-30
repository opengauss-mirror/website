<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';
import { OFloatPoster } from '@opendesign-plus/components';
import { useScreen } from '~@/composables/useScreen';
import { YEAR_2026 } from '~@/data/url-config';
import posterPc from '~@/assets/category/year/float-poster-2026-pc.png';
import posterMb from '~@/assets/category/year/float-poster-2026-mb.png';
import posterPcEn from '~@/assets/category/year/float-poster-2026-en-pc.png';
import posterMbEn from '~@/assets/category/year/float-poster-2026-en-mb.png';

const { lang } = useData();
const { gtPadV } = useScreen();

const posterImg = computed(() => {
  const isEn = lang.value === 'en';
  if (gtPadV.value) {
    return isEn ? posterPcEn : posterPc;
  }
  return isEn ? posterMbEn : posterMb;
});
const posterHref = computed(() => `${YEAR_2026}/${lang.value || 'zh'}`);
</script>

<template>
  <OFloatPoster id="year-poster" :img="posterImg" :href="posterHref" target="_blank" close-storage-key="summary-close" />
</template>
