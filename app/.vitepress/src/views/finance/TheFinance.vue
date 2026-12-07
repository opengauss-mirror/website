<script setup lang="ts">
import { useData } from 'vitepress';
import { ref, computed } from 'vue';
import { useCommon } from '@/stores/common';

import BannerLevel2 from '@/components/BannerLevel2.vue';
import FinanceContentMb from './FinanceContentMb.vue';
import useWindowResize from '@/components/hooks/useWindowResize';

import banner from '@/assets/category/finance/banner-financial.png';
import bannerMb from '@/assets/category/finance/banner-financial-mb.png';

import IconArrowRight from '~icons/app/icon-arrow-right.svg';
import IconArrow from '~icons/app/icon-chevron-right.svg';
import IconMessage from '~icons/app/icon-message.svg';

import financial, { financeCaseList } from '~@/data/finance/content-bridge';

import { useI18n } from '@/i18n';
import { OButton } from '@opensig/opendesign';
const { lang } = useData();
const i18n = useI18n();
const commonStore = useCommon();

const screenWidth = useWindowResize();
const isMobile = computed(() => (screenWidth.value <= 768 ? true : false));

const isLight = computed(() => {
  return commonStore.theme === 'light' ? true : false;
});

const tabShow = ref(0);
</script>
<template>
  <div class="finaance">
    <BannerLevel2 :background-image="isMobile ? bannerMb : banner" :title="i18n.finance.FINANCIAL_ZONE" />

    <template v-if="!isMobile">
      <section class="section" data-cms="version">
        <h2 class="section-title">{{ financial.version.title }}</h2>
        <p v-for="(item, i) in financial.version.descs" :key="item" class="section-desc" :data-cms="`version.descs[${i}]`">
          {{ item }}
        </p>
      </section>

      <section class="section" data-cms="advantages">
        <h2 class="section-title">{{ financial.advantages.title }}</h2>

        <ul class="advantages">
          <li v-for="(item, i) in financial.advantages.lists" :key="item.feature" class="advantage-item" :data-cms="`advantages.lists[${i}]`">
            <img :src="isLight ? item.img_light : item.img_dark" alt="" />
            <p class="feature">{{ item.feature }}</p>
            <p class="feature-desc">{{ item.desc }}</p>
          </li>
        </ul>
      </section>

      <section class="section-1" data-cms="technologies">
        <div class="container">
          <h2 class="section-title">{{ financial.technologies.title }}</h2>

          <OTabs v-model="tabShow">
            <OTabPane v-for="(item, index) in financial.technologies.tab_lists" :key="item.title" :label="item.title" :name="index" :data-cms="`technologies.tab_lists[${index}]`">
              <div v-if="tabShow === 0" class="tab-content">
                <p v-for="child in item.desc_lists" :key="child">{{ child }}</p>

                <div class="img-box">
                  <img class="storage" :src="isLight ? item.img_light : item.img_dark" alt="" />
                </div>
              </div>

              <div v-if="tabShow === 1" class="tab-content">
                <p v-for="child in item.desc_lists" :key="child">{{ child }}</p>
                <div class="img-box">
                  <img class="capability" :src="isLight ? item.img_light : item.img_dark" alt="" />
                </div>
              </div>

              <div v-if="tabShow === 2" class="tab-content">
                <p v-for="child in item.desc_lists" :key="child">{{ child }}</p>
                <div class="img-box">
                  <img class="scale-out" :src="isLight ? item.img_light : item.img_dark" alt="" />
                </div>
              </div>

              <div v-if="tabShow === 3" class="tab-content">
                <p v-for="child in item.desc_lists" :key="child">{{ child }}</p>
                <div class="img-box">
                  <img class="db-mind" :src="isLight ? item.img_light : item.img_dark" alt="" />
                </div>
              </div>
            </OTabPane>
          </OTabs>
        </div>
      </section>

      <section class="section" data-cms="cases">
        <h2 class="section-title">{{ financial.cases.title }}</h2>

        <div class="card-box">
          <OCard v-for="card in financeCaseList" :key="card.path">
            <div>
              <p class="card-title">{{ card.company }}</p>

              <p class="card-desc">{{ card.summary }}</p>
            </div>

            <div class="btn-box">
              <OButton color="primary" variant="solid" round="0px" size="small" class="more-btn" animation :href="`/${card.path}`" target="_blank">
                {{ i18n.finance.CASE_DETAIL }}
                <template #suffix>
                  <IconArrowRight class="btn-icon" />
                </template>
              </OButton>
              <OButton v-if="card.officialPath" size="small" round="0px" class="website-btn" animation :href="card.officialPath" target="_blank" rel="noopener noreferrer">
                {{ i18n.finance.OFFICIAL_WEBSITE }}
                <template #suffix>
                  <IconArrowRight class="btn-icon" />
                </template>
              </OButton>
            </div>
          </OCard>
        </div>

        <OButton variant="text" size="large" animation class="search-more" :href="`/${lang}/user-practice/`" target="_blank">
          {{ i18n.finance.SEARCH_MORE }}
          <template #suffix>
            <IconArrowRight class="icon-search" />
          </template>
        </OButton>
      </section>

      <section class="section" data-cms="interaction">
        <h2 class="section-title">{{ financial.interaction.title }}</h2>

        <div class="interaction-card">
          <OIcon><IconMessage /></OIcon>

          <div class="card-content">
            <p>{{ financial.interaction.card_title }}</p>
            <a :href="financial.interaction.jump_link" target="_blank" rel="noopener noreferrer">
              <span>{{ financial.interaction.card_desc }}</span>
              <OIcon><IconArrow /></OIcon>
            </a>
          </div>
        </div>
      </section>

      <section class="section-2" data-cms="download">
        <h2 class="section-title">{{ financial.download.title }}</h2>

        <div class="version-download">
          <p class="experience">{{ i18n.finance.EXPERIENCE }}</p>

          <OButton color="primary" variant="solid" round="0px" size="medium" animation class="download-btn" :href="`/${lang}/download/finance/`">
            {{ i18n.finance.DOWNLOAD }}
            <template #suffix>
              <IconArrowRight class="btn-icon" />
            </template>
          </OButton>
        </div>
      </section>
    </template>

    <FinanceContentMb v-else />
  </div>
</template>
<style lang="scss" scoped>
:deep(.o-btn-suffix) {
  transition: all .2s linear;
}
.o-btn {
  @media screen and (min-width: 1100px) {
    &:hover {
      :deep(.o-btn-suffix) {
        transform: translate(4px);
      }
    }
  }
}

:deep(.o-tabs) {
  .el-tabs__nav-scroll {
    display: flex;
    justify-content: center;
  }
  &.el-tabs .el-tabs__nav-wrap .el-tabs__item.is-active {
    color: var(--e-color-text1);
    font-weight: 500;
  }
  &.el-tabs .el-tabs__nav-wrap .el-tabs__item:hover {
    color: var(--e-color-text1);
    font-weight: 500;
  }
  .el-tabs__active-bar {
    background: var(--e-color-text1);
  }
}
.section {
  max-width: 1504px;
  padding-left: 44px;
  padding-right: 44px;
  margin: 0 auto;
  margin-top: 64px;
  &:first-child {
    margin-top: 0;
  }
}
.section-1 {
  margin-top: 64px;
  padding: 64px 0 24px;
  background-color: var(--e-color-bg2);
  .container {
    max-width: 1504px;
    padding-left: 44px;
    padding-right: 44px;
    margin: 0 auto;
  }
}
.section-2 {
  margin-top: 64px;
  background-color: transparent;
  .container {
    max-width: 1504px;
    padding-left: 44px;
    padding-right: 44px;
    margin: 0 auto;
  }
}
.section-title {
  font-size: var(--e-font-size-h3);
  line-height: var(--e-line-height-h3);
  font-weight: 300;
  color: var(--e-color-text1);
  text-align: center;
  margin-bottom: 40px;
}
.section-desc {
  font-size: var(--e-font-size-text);
  line-height: var(--e-line-height-text);
  font-weight: 400;
  color: var(--e-color-text1);
  opacity: 0.8;
  padding: 0 126px;
  @media screen and (max-width: 1080px) {
    padding: 0 64px;
  }
}
.advantages {
  margin-top: 40px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 46px 40px;
}
.advantage-item {
  width: calc((100% - 132px) / 4);
  text-align: center;
  img {
    width: 56px;
    height: 56px;
  }
  .feature {
    font-size: var(--e-font-size-h5);
    line-height: var(--e-line-height-h5);
    color: var(--e-color-text1);
    margin-top: 16px;
  }
  .feature-desc {
    margin-top: 12px;
    font-size: var(--e-font-size-text);
    line-height: var(--e-line-height-text);
    color: var(--e-color-text1);
    opacity: 0.8;
  }
}
.tab-content {
  padding-top: 24px;
  p {
    font-size: var(--e-font-size-text);
    line-height: var(--e-line-height-text);
    font-weight: 400;
    color: var(--e-color-text1);
    opacity: 0.8;
    text-align: center;
  }
  .img-box {
    margin-top: 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    .storage {
      width: 326px;
    }
    .capability {
      width: 598px;
    }
    .scale-out {
      width: 890px;
    }
    .db-mind {
      width: 732px;
    }
    .gauss-db {
      width: 880px;
      margin-top: 16px;
    }
  }
}

:deep(.e-card) {
  --el-card-padding: 40px;
  .el-card__body {
    background-image: url('@/assets/category/finance/card-bg.png');
    background-size: 100% 100%;
    position: relative;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    @media screen and (max-width: 768px) {
      background-image: url('@/assets/category/finance/card-bg-mb.png');
      padding: 16px 12px;
      flex-direction: row;
      align-items: center;
    }
  }
}
.card-box {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-gap: 16px;
  @media screen and (max-width: 1080px) {
    grid-template-columns: repeat(2, 1fr);
  }
  .card-title {
    font-size: var(--e-font-size-h7);
    line-height: var(--e-line-height-h7);
    font-weight: 500;
    color: var(--e-color-white);
  }
  .card-desc {
    margin-top: 12px;
    font-size: var(--e-font-size-text);
    line-height: var(--e-line-height-text);
    font-weight: 400;
    color: var(--e-color-white);
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .btn-box {
    margin-top: 38px;
    display: flex;
    column-gap: 16px;
    .btn-icon {
      width: 12px;
      height: 12px;
    }
  }
}
.icon-search {
  color: var(--e-color-brand3);
  width: 16px;
  height: 16px;
}
.search-more {
  color: var(--o-color-info2);
  margin-top: 28px;
  margin-left: 50%;
  transform: translatex(-50%);
}
.more-btn {
  margin-right: 16px;
  color: var(--e-color-white);
}
.website-btn {
  border-color: var(--e-color-white);
  color: var(--e-color-white);
}

.interaction-card {
  width: 692px;
  height: 120px;
  background-color: var(--e-color-bg2);
  padding: 24px 32px;
  margin: 0 auto;
  display: flex;

  .o-icon {
    margin-right: 16px;
    font-size: 48px;
    color: var(--e-color-text1);
  }
  h3 {
    font-size: var(--e-font-size-h5);
    line-height: var(--e-line-height-h5);
    font-weight: 500;
    color: var(--e-color-text1);
  }
  a {
    font-size: var(--e-font-size-h8);
    line-height: var(--e-line-height-h8);
    font-weight: 400;
    color: var(--e-color-text4);
    margin-top: 12px;
    display: flex;
    align-items: center;
    cursor: pointer;
    text-decoration: none;
    .o-icon {
      font-size: 24px;
      color: var(--e-color-text4);
    }
  }
}

.version-download {
  background: url('@/assets/category/finance/download-bg.png') no-repeat center;
  padding: 62px 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.experience {
  font-size: var(--e-font-size-h3);
  line-height: var(--e-line-height-h3);
  font-weight: 500;
  color: var(--e-color-white);
  margin-bottom: 24px;
}
.download-btn {
  color: var(--e-color-white);
  .btn-icon {
    width: 12px;
    height: 12px;
  }
}
</style>
