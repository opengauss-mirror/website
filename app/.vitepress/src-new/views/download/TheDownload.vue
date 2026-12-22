<script lang="ts" setup>
import { ref, computed, onMounted, watchEffect, nextTick, onUnmounted } from 'vue';
import { useData } from 'vitepress';
import { OTab, OTabPane } from '@opensig/opendesign';
import versionMetas from '~@/data/download/content-bridge';
import type { DownloadVersionMetaT } from '~@/@types/type-download';
import BannerLevel2 from '~@/components/BannerLevel2.vue';
import DownloadContent from './DownloadContent.vue';

import { useLocale } from '~@/composables/useLocale';
import { getUrlParam } from '~@/utils/common';

import BannerImg from '~@/assets/category/download/banner.jpg';
import DownloadAll from './DownloadAll.vue';
import RelativeTools from './support-tools/RelativeTools.vue';
import SupportServices from './support-tools/SupportServices.vue';
import { oaReport } from '@opendesign-plus/plugins/analytics';
import AppSection from '~@/components/AppSection.vue';

const { t, $t, locale } = useLocale();
const { lang } = useData();

watchEffect(() => (locale.value = lang.value ?? 'zh'));

/** 顶部版本 tab：lts / rc 选中单个版本区块，all 展示全部版本列表 */
const tabLists = [
  {
    id: 'lts',
    label: t('download.VERSION_LTS'),
  },
  {
    id: 'rc',
    label: t('download.VERSION_RCX'),
  },
  {
    id: 'all',
    label: t('download.VERSION_ALL'),
  },
];

const tabsIds = tabLists.map((item) => item.id);

const reportTabChange = (tabId: string) => {
  const tab = tabLists.find((item) => item.id === tabId);
  if (tab) {
    oaReport('click', {
      module: 'download',
      level1: $t('download.PAGE_TITLE'),
      target: tab.label,
      type: 'tab',
    });
  }
};

// tab切换
const handleTabChange = (val: string | number) => {
  const tabId = String(val);
  reportTabChange(tabId);
  if (tabsIds.includes(tabId)) {
    activeTab.value = tabId;
    history.replaceState(null, '', `${window.location.pathname}?version=${tabId}`);
  }
};
// 当前选中tab
const activeTab = ref(tabLists[0].id);

let pushState: typeof History.prototype.pushState;
onMounted(() => {
  pushState = History.prototype.pushState;
  History.prototype.pushState = function (...args) {
    pushState.apply(this, args);
    nextTick(() => {
      if (location.pathname.startsWith('/zh/download') || location.pathname.startsWith('/en/download')) {
        const version = new URLSearchParams(location.search).get('version');
        if (version && activeTab.value !== version) {
          activeTab.value = version;
        }
      }
    });
  }
  const urlVersion = decodeURIComponent(getUrlParam('version'));
  if (tabsIds.includes(urlVersion)) {
    activeTab.value = urlVersion;
  }
});

onUnmounted(() => {
  if (pushState) {
    History.prototype.pushState = pushState;
  }
});

// lts / rc tab 对应的版本元信息（all tab 渲染 DownloadAll，不用该值）
const activeVersionMeta = computed<DownloadVersionMetaT>(() => {
  const matched = versionMetas.find((meta) => meta.name.toUpperCase().includes(activeTab.value.toUpperCase()));
  return matched ?? versionMetas[0];
});

</script>

<template>
  <BannerLevel2 :title="$t('download.PAGE_TITLE')" :hide-description="true" :background-image="BannerImg"></BannerLevel2>

  <AppSection>
    <OTab v-model="activeTab" variant="text" :line="false" @change="handleTabChange" :lazy="true">
      <OTabPane v-for="item in tabLists" :key="item.id" :label="item.label" :value="item.id" >
        <!-- 版本数据区块:选中版本经 find 取得(无原始下标)、包列表来自跨模块 download/versions,仅标区块级 -->
        <div
          class="download-panel"
          data-cms="versions"
          v-analytics.catchBubble="{
            properties: {
              module: 'download',
              level1: $t('download.PAGE_TITLE'),
              level2: item.label,
            },
          }"
        >
          <DownloadAll v-if="activeTab === 'all'" />
          <DownloadContent v-else :version-meta="activeVersionMeta" />
        </div>
      </OTabPane>
    </OTab>
  </AppSection>
  <AppSection
    :title="$t('download.RELATED_TOOLS')"
    v-analytics.catchBubble="{
      properties: {
        module: 'download',
        level1: $t('download.PAGE_TITLE'),
        level2: $t('download.RELATED_TOOLS'),
      },
    }"
  >
    <RelativeTools />
  </AppSection>
  <AppSection :title="$t('tools.SUPPORT_SERVICES')">
    <SupportServices
      v-analytics.catchBubble="{
        properties: {
          module: 'download',
          level1: $t('download.PAGE_TITLE'),
          level2: $t('tools.SUPPORT_SERVICES'),
        },
      }"
    />
  </AppSection>
</template>

<style lang="scss" scoped>
.download-panel {
  border-radius: 4px;
  background: var(--o-color-fill2);
  padding: 32px;
  margin-top: 24px;
  @include respond('<=pad') {
    padding: 16px;
  }
}
</style>
