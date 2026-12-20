<script setup lang="ts">
import AppSection from '~@/components/AppSection.vue';
import videoContent from '#content/video';
import { computed } from 'vue';

import cover1 from '~@/assets/category/home/videos/cover1.png';
import cover2 from '~@/assets/category/home/videos/cover2.png';
import cover3 from '~@/assets/category/home/videos/cover3.png';
import cover4 from '~@/assets/category/home/videos/cover4.png';
import { OCard, OScroller } from '@opensig/opendesign';
import { useLocale } from '~@/composables/useLocale';
import { useScreen } from '~@/composables/useScreen';

const coverList = [cover1, cover2, cover3, cover4];

const { t, isZh, locale } = useLocale();
const { lePadV } = useScreen();

const videoList = computed(() => {
  const data = isZh.value ? videoContent.zh : videoContent.en;
  return data.map((item) => {
    return {
      id: item.id,
      cover: item.poster,
      name: item.name,
      title: item.name,
      videoUrl: `/${locale.value}/video/?id=${item.id}`,
    };
  });
});
</script>

<template>
  <!-- 首页引用视频模块(跨模块):video 数据根为数组,虚拟 section 为 list -->
  <AppSection :title="t('home.VIDEO_TITLE')" data-cms="video:list" :full="lePadV">
    <OScroller style="white-space: nowrap;">
      <div class="home-videos">
        <a v-for="(item, index) in videoList" class="home-videos-item" :key="item.id" :href="item.videoUrl" target="_blank" rel="noopener noreferrer" :data-cms="`video:list[${index}]`">
          <OCard>
            <img class="item-img" style="height: 100%" :src="coverList[index]" alt="" />
            <p class="home-videos-item-desc">{{ item.title }}</p>
          </OCard>
        </a>
      </div>
    </OScroller>
  </AppSection>
</template>

<style lang="scss" scoped>
.o-card {
  border-radius: 4px;
  --card-main-padding: 0;

  --title-color: var(--o-color-info2);
  @include hover {
    --title-color: var(--o-color-primary1);
  }
}

.home-videos {
  display: flex;
  padding-bottom: 24px;
  @include respond('<=pad') {
    width: fit-content;
  }

  @include respond('<=pad_v') {
    padding: 0 calc((100vw - var(--o-r-grid-section-width)) / 2);
  }
}

.home-videos-item {
  width: calc((var(--o-r-grid-section-width) - var(--o-r-gap-6) * 3) / 4);
  cursor: pointer;
  @include hover {
    box-shadow: var(--o-shadow-2);
  }

  @include respond('pad_v') {
    width: calc((var(--o-r-grid-section-width) - var(--o-r-gap-6) * 3) * 2 / 7);
  }
  @include respond('phone') {
    width: calc((var(--o-r-grid-section-width) - var(--o-r-gap-6)) / 2);
  }
  .el-card {
    --el-card-padding: 0;
    @include respond('phone') {
      border-radius: 4px;
    }
  }
  &:not(:last-child) {
    margin-right: var(--o-r-gap-6);
  }

  .item-img {
    width: 100%;
    position: relative;

    width: 100%;
    height: auto;
    transform-origin: center;
    transition: transform 0.3s ease;
    @include hover {
      transform: scale(1.05);
    }
  }
}

.dark .home-videos-item .item-img {
  @include img-in-dark
}

.home-videos-item-desc {
  color: var(--title-color);
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2; /* 设置你想要显示的行数 */
  overflow: hidden;
  font-weight: bold;
  padding: 16px;
  @include respond('laptop_s') {
    padding: 12px;
  }
  @include respond('pad_h') {
    padding: 12px;
  }
  @include respond('<=pad_v') {
    padding: 8px;
  }
  white-space: normal;
  @include h4;
  margin-bottom: var(--e-spacing-h10);
}
</style>
