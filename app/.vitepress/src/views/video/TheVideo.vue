<script lang="ts" setup>
import { ref, computed, watch } from 'vue';
import { useI18n } from '@/i18n';
import { useData } from 'vitepress';
import { isBrowser } from '@/shared/utils';

import videoContent from '#content/video';
import AppContent from '@/components/AppContent.vue';
import VideoCard from './VideoCard.vue';
import VideoMobileCard from './VideoMobileCard.vue';
import VideoTab from './VideoTab.vue';
import VideoNav from './VideoAnchor.vue';

import BannerLevel2 from '@/components/BannerLevel2.vue';
import Banner from '@/assets/illustrations/banner-secondary.png';
import illustration from '@/assets/illustrations/blog.png';

const i18n = useI18n();
const { lang } = useData();
const isZh = computed(() => lang.value === 'zh');

// ------------------------------ tab ------------------------------
const activeMobile = ref(0);
const activeTab = ref(1);

const videoConfig = computed(() => isZh.value ? videoContent.zh : videoContent.en);

const initActiveTab = () => {
  if (isBrowser()) {
    const url = new URL(location.href);
    const id = Number(url.searchParams.get('id'));
    if (videoConfig.value.find((e) => e.id === id)) {
      activeTab.value = id;
    }
  }
};
initActiveTab();

watch(activeTab, () => {
  activeMobile.value = 0;
  const url = new URL(location.href);
  url.searchParams.set('id', activeTab.value.toString());
  history.pushState({}, '', url);
  activeIndex.value = 0;
});

// ------------------------------ 当前数据 ------------------------------
const videoItem = computed(() => {
  return videoConfig.value.find((item) => item.id === activeTab.value);
});
const videoData = computed(() => {
  return videoItem.value?.groups || [];
});

// ------------------------------锚点 ------------------------------
const activeIndex = ref(0);
const pcContainer = ref<HTMLDivElement>();
</script>

<template>
  <BannerLevel2 :background-image="Banner" :title="i18n.connect.VIDEO_TITLE" :illustration="illustration" />
  <!-- Tab -->
  <VideoTab v-model="activeTab" :tab-data="videoConfig" data-cms="list" />
  <!-- Content -->
  <!-- 当前 tab 数据由 find 按 id 命中,根数组下标不可得 → 仅标区块级 list -->
  <AppContent :pcTop="0" data-cms="list">
    <!-- PC端 -->
    <div class="video-pc">
      <div ref="pcContainer" class="pc">
        <VideoNav v-if="Array.isArray(videoItem?.nav_list)" v-model:current-index="activeIndex" :target="pcContainer" :list="videoItem?.nav_list" />
        <VideoCard v-for="item in videoData" :key="item.id" :data-source="item" />
      </div>
    </div>
    <!-- 移动端 -->
    <div class="video-mobile">
      <OCollapse v-model="activeMobile" accordion>
        <OCollapseItem v-for="(item, index) in videoData" :key="item.id" :name="index" :class="{ 'single-video-item': videoData.length === 1 }">
          <template #title>
            <p class="caption">{{ item.name }}</p>
          </template>
          <VideoMobileCard
            v-for="(subitem, i) in item.videos"
            :key="i"
            :cover="item.poster"
            :cover-title="subitem.title"
            :title="subitem.title"
            :href="subitem.video_url"
          />
        </OCollapseItem>
      </OCollapse>
    </div>
  </AppContent>
</template>

<style lang="scss" scoped>
@include in-dark {
  .cover {
    @include img-in-dark;
  }
}
.app-content {
  @media screen and (max-width: 1100px) {
    padding-left: 0;
    padding-right: 0;
  }
}
.tag-box {
  :deep(.el-card__body) {
    padding-top: 0;
    padding-bottom: 0;
  }
}
.video-pc {
  @media screen and (max-width: 1100px) {
    display: none;
  }
}
.video-mobile {
  display: none;
  .o-collapse {
    :deep(.el-collapse-item__content) {
      padding: var(--e-spacing-h5);
      background-color: var(--e-color-bg1);
    }
    .caption {
      padding-left: var(--e-spacing-h5);
      font-size: var(--e-font-size-text);
      line-height: var(--e-line-height-text);
      font-weight: 400;
    }

    :deep(.el-collapse-item__header) {
      height: 54px;
      padding-right: 24px;
    }

    :deep(.el-collapse-item__content) {
      padding: var(--e-spacing-h4) var(--e-spacing-h5);
    }

    :deep(.el-collapse-item__arrow) {
      transform: rotate(90deg);
    }

    :deep(.el-collapse-item__arrow.is-active) {
      transform: rotate(-90deg);
    }

    :deep(.el-collapse-item__header::after) {
      right: 0;
    }

    .single-video-item {
      :deep(.el-collapse-item__header) {
        display: none;
      }
      :deep(.el-collapse-item__content) {
        padding: 0 var(--e-spacing-h5);
      }
    }
  }
  @media screen and (max-width: 1100px) {
    display: block;
  }
}
</style>
