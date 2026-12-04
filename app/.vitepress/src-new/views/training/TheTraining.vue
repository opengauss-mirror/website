<script setup lang="ts">
import BannerLevel2 from '~@/components/BannerLevel2.vue';
import bannerImg from '~@/assets/category/training/banner.png';
import bannerImgDark from '~@/assets/category/training/banner_dark.png';
import AppSection from '~@/components/AppSection.vue';
import { OButton, OCollapse, OCollapseItem, OIcon, OIconChevronDown, OLink } from '@opensig/opendesign';
import { computed, ref } from 'vue';
import { useCommon } from '@/stores/common';
import { createSvgIcon } from '@opendesign-plus/components';
import trainingContent from '#content/training';

import IconOutlink from '~icons/app-new/icon-out-link.svg';
import { useScreen } from '~@/composables/useScreen';

const commonStore = useCommon();
const isDark = computed(() => commonStore.theme === 'dark');
const data = trainingContent.zh;

const { gtPhone, isPhone } = useScreen();

const stepsExpanded = ref(false);

const onClickStepsExpand = () => {
  stepsExpanded.value = true;
};
</script>

<template>
  <BannerLevel2
    :title="data.banner.title"
    :subtitle="data.banner.subtitle"
    :background-image="isDark ? bannerImgDark : bannerImg"
    class="training-banner"
    data-cms="banner"
  />

  <!-- 认证体系介绍 -->
  <AppSection class="first-section" :title="data.system.title" data-cms="system">
    <div class="training-intro">
      <div class="training-intro-item" v-for="(item, i) in data.system.list" :key="item.name" :data-cms="`system.list[${i}]`">
        <p class="training-intro-item-title">{{ item.level }}{{ item.name.toUpperCase() }}</p>
        <p class="training-intro-item-content">{{ item.des }}</p>
        <OButton size="large" class="training-intro-item-btn" color="primary" round="pill" variant="solid" :href="item.detail_url">{{ data.system.btn_text }}</OButton>
      </div>
    </div>
  </AppSection>

  <!-- 认证体系优势:list 被切片分组(丢失原始下标),仅标区块级 -->
  <AppSection :title="data.advantages.title" data-cms="advantages">
    <div class="training-system-advantages">
      <div class="advantages-item" v-for="(group, gi) in [data.advantages.list.slice(0, 3), data.advantages.list.slice(3)]" :key="gi">
        <div class="advantages-detail-item" v-for="item in group" :key="item.title">
          <p class="advantages-detail-title">{{ item.title }}</p>
          <p class="advantages-detail-desc">{{ item.desc }}</p>
        </div>
      </div>
    </div>
  </AppSection>

  <!-- 认证人才优选 -->
  <AppSection :title="data.talent.title" data-cms="talent">
    <template #subtitle>
      <p class="talent-title">{{ data.talent.subtitle }}</p>
    </template>
    <div class="training-talent">
      <div v-for="(item, i) in data.talent.list" :key="item.url" class="talent-item" :data-cms="`talent.list[${i}]`">
        <div class="talent-icon-wrapper">
          <img class="talent-icon" :src="isDark ? item.icon_dark : item.icon_light" :alt="item.name" />
        </div>
        <p class="talent-item-desc" :title="item.desc">{{ item.desc }}</p>
        <OLink :href="item.url" hover-underline color="primary" target="_blank" rel="noopener noreferrer">
          {{ data.talent.btn_text }}
          <template #suffix
            ><OIcon><IconOutlink /></OIcon>
          </template>
        </OLink>
      </div>
    </div>
  </AppSection>

  <!-- 认证流程介绍 -->
  <AppSection :title="data.steps.title" data-cms="steps">
    <ul ref="stepsRef" class="training-steps">
      <template v-for="(item, i) in data.steps.list" :key="item.index">
        <li class="step-item" v-show="i < 3 || gtPhone || stepsExpanded" :data-cms="`steps.list[${i}]`">
          <OIcon class="step-icon">
            <component :is="createSvgIcon(item.icon)"></component>
          </OIcon>
          <div class="step-item-detail">
            <div class="step-index">{{ item.index }}</div>
            <div class="step-name">{{ item.name }}</div>
          </div>
        </li>
        <OIcon v-if="i < data.steps.list.length - 1" class="step-arrow-icon">
          <component :is="createSvgIcon(data.steps.arrow_icon)"></component>
        </OIcon>
      </template>
      <li class="step-item" v-show="isPhone && !stepsExpanded">
        <OButton variant="text" @click="onClickStepsExpand">
          {{ data.steps.expand_text }}
          <template #suffix>
            <OIcon><OIconChevronDown /></OIcon>
          </template>
        </OButton>
      </li>
    </ul>
  </AppSection>

  <!-- 常见问题解答 -->
  <AppSection :title="data.qa.title" data-cms="qa">
    <template #subtitle>
      <div class="training-qa-subtitle">
        <p>
          {{ data.qa.intro }}
          <a :href="data.qa.intro_link_url" target="_blank" rel="noopener noreferrer">{{ data.qa.intro_link_text }}</a>。
        </p>
        <p>
          <span>{{ data.qa.contact }}</span>
          <a :href="'mailto:' + data.qa.contact_email">{{ data.qa.contact_email }}</a>
        </p>
      </div>
    </template>

    <OCollapse>
      <OCollapseItem v-for="(item, i) in data.qa.list" :key="item.question" :value="item.question" :data-cms="`qa.list[${i}]`">
        <template #title>{{ item.question }}</template>
        <div class="training-qa-item">
          <template v-if="Array.isArray(item.answer)">
            <p v-for="sub in item.answer" :key="sub">{{ sub }}</p>
          </template>
          <template v-else> {{ item.answer }} </template>
        </div>
      </OCollapseItem>
    </OCollapse>
  </AppSection>
</template>
<style lang="scss" scoped>
.first-section {
  --o-gap-section: 40px;
  @include respond('laptop_s') {
    --o-gap-section: 24px;
  }
  @include respond('pad_h') {
    --o-gap-section: 16px;
  }
  @include respond('pad_v') {
    --o-gap-section: 12px;
  }
  @include respond('phone') {
    --o-gap-section: 12px;
  }
}

.training-banner {
  @include respond('<=pad_v') {
    background-color: transparent !important;
    padding-top: 16px;
    :deep(.banner-bg) {
      display: none;
    }

    :deep(.wrap .banner-text) {
      max-width: 100%;
    }
  }
}

.training-intro {
  display: flex;
  --item-gap: 32px;
  --item-padding: 24px 32px;
  --item-content-text-gap: 16px;
  --item-desc-btn-gap: 24px;
  
  @include respond('laptop_s') {
    --item-padding: 16px 24px;
    --item-content-text-gap: 12px;
    --item-gap: 24px;
    --item-desc-btn-gap: 16px;
  }
  
  @include respond('pad_h') {
    --item-padding: 12px 16px;
    --item-content-text-gap: 8px;
    --item-gap: 16px;
    --item-desc-btn-gap: 12px;
  }
  
  @include respond('pad_v') {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    --item-padding: 12px 12px;
    --item-content-text-gap: 8px;
    --item-gap: 0;
    --item-desc-btn-gap: 12px;
  }
  
  @include respond('phone') {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
    --item-padding: 12px 12px;
    --item-content-text-gap: 8px;
    --item-gap: 0;
    --item-desc-btn-gap: 12px;
  }

  .training-intro-item {
    display: flex;
    flex-direction: column;
    border-radius: 4px;
    flex: 1;
    padding: var(--item-padding);
    background-position: bottom right;
    background-size: cover;
    &:not(:last-child) {
      margin-right: var(--item-gap);
    }
    &:nth-child(1) {
      background-image: url('/category/training/ogca_item_bg.png');
    }
    &:nth-child(2) {
      background-image: url('/category/training/ogcp_item_bg.png');
    }
    &:nth-child(3) {
      background-image: url('/category/training/ogce_item_bg.png');
    }
  }

  .training-intro-item-title {
    @include h3;
    font-weight: 600;
    margin-bottom: var(--item-content-text-gap);
  }

  .training-intro-item-content {
    --line-height: calc(1em + 8px);
    height: calc(2 * var(--line-height));
    color: var(--o-color-info3);
    margin-bottom: var(--item-desc-btn-gap);
    display: -webkit-box;              /* 必须配合 -webkit-box 才能生效 */
    -webkit-line-clamp: 2;             /* 限制显示 2 行 */
    -webkit-box-orient: vertical;      /* 垂直排列 */
    overflow: hidden;                  /* 超出隐藏 */
    text-overflow: ellipsis;
    @include text1;
    @include respond('<=pad_v') {
      font-size: 14px;
    }
    @include respond('phone') {
      --line-height: calc(1em + 6px);
    }
  }

  .training-intro-item-btn {
    width: fit-content;
    margin-top: auto;
  }
}

@include in-dark {
  .training-intro .training-intro-item {
    &:nth-child(1) {
      background-image: url('/category/training/ogca_item_bg_dark.png');
    }
    &:nth-child(2) {
      background-image: url('/category/training/ogcp_item_bg_dark.png');
    }
    &:nth-child(3) {
      background-image: url('/category/training/ogce_item_bg_dark.png');
    }
  }
}

.training-system-advantages {
  padding: 32px;
  border-radius: 4px;
  background-color: var(--o-color-fill2);
  display: flex;
  flex-direction: column;
  align-items: center;

  --half-item-gap: 16px;

  @include respond('laptop_s') {
    padding: 24px;
    --half-item-gap: 12px;
  }
  
  @include respond('pad_h') {
    padding: 16px;
    --half-item-gap: 8px;
  }
  
  @include respond('pad_v') {
    padding: 16px 8px;
    --half-item-gap: 6px;
  }
  
  @include respond('phone') {
    padding: 16px 2px;
    --half-item-gap: 6px;
  }

  .advantages-item {
    display: flex;
    width: 100%;
    flex-shrink: 0;
    &:last-child {
      .advantages-detail-item {
        padding-top: var(--half-item-gap);
      }
    }
    &:first-child {
      .advantages-detail-item {
        padding-bottom: var(--half-item-gap);
      }
    }
  }

  .advantages-detail-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0 16px;
    &:not(:last-child) {
      border-right: 1px solid var(--o-color-control4);
    }
  }

  .advantages-detail-title {
    @include h4;
    font-weight: 600;
    @include respond('<=pad_v') {
      @include tip1;
      font-weight: 500;
    }
    @include respond('phone') {
      font-size: 12px;
      font-weight: 500;
    }
  }

  .advantages-detail-desc {
    color: var(--o-color-info3);
    margin-top: 8px;
    text-align: center;

    @include text1;
    @include respond('<=pad_v') {
      display: none;
    }
  }
}

.talent-title {
  text-align: center;
}

.training-talent {
  display: grid;
  grid-template-columns: repeat(3, 1fr); /* 默认三列 */
  gap: 32px;
  --item-padding: 24px 32px;
  --item-content-gap: 24px;
  --item-icon-width: 140px;
  --item-icon-height: 40px;
  --link-text-size: 16px;
  --link-text-height: 24px;
  
  @include respond('laptop_s') {
    --item-icon-width: 112px;
    --item-icon-height: 32px;
    --item-padding: 16px 24px;
    --item-content-gap: 16px;
    --link-text-size: 14px;
    --link-text-height: 22px;
    gap: 24px;
  }
  
  @include respond('pad_h') {
    --item-icon-width: 112px;
    --item-icon-height: 32px;
    --item-padding: 12px 16px;
    --item-content-gap: 12px;
    --link-text-size: 14px;
    --link-text-height: 22px;
    gap: 16px;
  }
  
  /* 740px - 361px: 两列 */
  @include respond('pad_v') {
    --item-icon-width: 98px;
    --item-icon-height: 28px;
    --item-padding: 12px 12px;
    --item-content-gap: 12px;
    --link-text-size: 14px;
    --link-text-height: 22px;
    gap: 12px;
    grid-template-columns: repeat(2, 1fr);
  }
  
  /* 360px及以下: 一列 */
  @include respond('phone') {
    --item-icon-width: 98px;
    --item-icon-height: 28px;
    --item-padding: 12px 12px;
    --item-content-gap: 12px;
    --link-text-size: 14px;
    --link-text-height: 22px;
    gap: 12px;
    grid-template-columns: 1fr;
  }

  .talent-item {
    display: flex;
    flex-direction: column;
    background-color: var(--o-color-fill2);
    padding: var(--item-padding);
    border-radius: 4px;

    .talent-icon-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;
      margin-bottom: var(--item-content-gap);
      width: var(--item-icon-width);
      height: var(--item-icon-height);
    }

    .talent-icon {
      width: var(--item-icon-width);
      max-height: var(--item-icon-height);
    }
  }

  .o-link {
    margin-top: auto;
  }

  .talent-item-desc {
    color: var(--o-color-info3);
    margin-bottom: var(--item-content-gap);
    display: -webkit-box;              /* 必须配合 -webkit-box 才能生效 */
    -webkit-line-clamp: 2;             /* 限制显示 2 行 */
    -webkit-box-orient: vertical;      /* 垂直排列 */
    overflow: hidden;                  /* 超出隐藏 */
    text-overflow: ellipsis;
    @include text1;
    @include respond('<=pad_v') {
      font-size: 14px;
      line-height: 22px;
    }
  }
}

.training-steps {
  display: flex;
  --step-icon-size: 48px;
  --step-arrow-icon-size: 44px;
  position: relative;

  @include respond('laptop_s') {
    --step-icon-size: 40px;
    --step-arrow-icon-size: 36px;
  }
  
  @include respond('pad_h') {
    --step-icon-size: 40px;
    --step-arrow-icon-size: 36px;
  }
  
  @include respond('pad_v') {
    --step-icon-size: 32px;
    --step-arrow-icon-size: 30px;
  }
  
  @include respond('phone') {
    padding: 16px 20px;
    background-color: var(--o-color-fill2);
    border-radius: 4px;
    flex-direction: column;
  }
  
  .step-item {
    display: flex;
    flex: 1;
    flex-direction: column;
    padding-bottom: 12px;
    @include respond('phone') {
      padding-bottom: 0;
    }

    &:last-child {
      @include tip1;
      bottom: 0px;
      left: 0;
      background-color: var(--o-color-fill2);
      width: 100%;
      padding-top: 12px;
      border-radius: 4px;
    }

    @include respond('phone') {
      &:not(:first-child) .step-index::before {
        content: "";
        display: block;
        border-left: 1px dashed rgb(var(--o-grey-6));
        height: 22px;
        width: 1px;
      }
    }
  }

  .step-icon {
    font-size: var(--step-icon-size);
    @include respond('phone') {
      display: none;
    }
  }
  
  .step-arrow-icon {
    font-size: var(--step-arrow-icon-size);
    @include respond('phone') {
      display: none;
    }
  }

  .step-item-detail {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    @include display3;
    @include respond('phone') {
      @include text2;
      flex-direction: row;
      align-items: end;
    }
  }

  .step-index {
    font-weight: 600;
    width: fit-content;
    height: 1em;
    overflow: hidden;
    opacity: 0.1;
    @include respond('pad_v') {
      font-size: calc(1em + 2px);
    }
    @include respond('phone') {
      opacity: 1;
      height: auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      line-height: 24px;
      margin-right: 12px;
    }
  }

  .step-name {
    position: absolute;
    bottom: 0;
    left: 50%;
    width: max-content;
    transform: translate(-50%, 50%);
    @include text1;
    @include respond('phone') {
      @include text2;
      position: static;
      transform: none;
      line-height: 24px;
      height: 24px;
    }
  }
}

.training-qa-subtitle {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.training-qa-item {
  color: var(--o-color-info2);
  @include text1;
  @include respond('phone') {
    font-size: 14px;
  }
}

.o-collapse {
  --collapse-radius: 4px;
  padding-top: 0;
  padding-bottom: 0;
}

:deep(.o-collapse-item-title) {
  @include h3;
}
</style>
