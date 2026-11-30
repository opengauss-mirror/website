<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue';
import { Content, useRouter } from 'vitepress';
import { useData } from 'vitepress';
import { useCommon } from '@/stores/common';

import banner from '@/assets/category/contribution/banner.png';
import bannerDark from '@/assets/category/contribution/banner-dark.png';

import contributionContent from '#content/contribution';
import BannerTabSticky from '~@/components/BannerTabSticky.vue';

const { lang } = useData();
const router = useRouter();
const activeName = ref('');

const themeStore = useCommon();

const tabsData = computed(() => {
  const labels = lang.value === 'zh' ? contributionContent.zh : contributionContent.en;
  return [
    {
      value: 'first',
      label: labels.look_map,
    },
    {
      value: 'second',
      label: labels.look_desc,
    },
  ];
});

const initTab = () => {
  if (router.route.path.includes('detail')) {
    activeName.value = 'second';
  } else {
    activeName.value = 'first';
  }
};

onMounted(() => {
  initTab();
});

const handleClick = (tab: string | number) => {
  if (tab === 'first') {
    router.go(`/${lang.value}/contribution/`);
  } else {
    router.go(`/${lang.value}/contribution/detail`);
  }
};
</script>

<template>
  <BannerTabSticky
    v-model="activeName"
    :tabs-data="tabsData"
    :hide-description="true"
    :background-image="themeStore.isDark ? bannerDark : banner"
    @change="handleClick"
  ></BannerTabSticky>

  <Content />
</template>
