<script setup lang="ts">
import { useData } from 'vitepress';
import { ref, computed } from 'vue';
import { useCommon } from '@/stores/common';

import IconArrowRight from '~icons/app/icon-arrow-right.svg';
import IconMessage from '~icons/app/icon-message.svg';

import cardIllustration from '@/assets/illustrations/financial.png';

import financial, { financeCaseList } from '~@/data/finance/content-bridge';

import { useI18n } from '@/i18n';
import { OButton } from '@opensig/opendesign';

const { lang } = useData();
const i18n = useI18n();
const commonStore = useCommon();

const isLight = computed(() => {
  return commonStore.theme === 'light' ? true : false;
});

const activeNames = ref(['0']);
const handleChange = (val: any) => {
  if (val.length > 1) {
    activeNames.value = val.splice(1);
  }
};
</script>
<template>
  <div class="finance">
    <section class="section" data-cms="version">
      <h2 v-for="item in financial.version.title.split('：')" :key="item" class="section-title">
        {{ item }}
      </h2>

      <div class="section-content">
        <p v-for="(item, i) in financial.version.descs" :key="item" class="section-desc" :data-cms="`version.descs[${i}]`">
          {{ item }}
        </p>
      </div>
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

    <section class="section" data-cms="technologies">
      <h2 class="section-title">{{ financial.technologies.title }}</h2>

      <el-collapse v-for="(item, index) in financial.technologies.tab_lists" :key="item.title" v-model="activeNames" @change="handleChange" :data-cms="`technologies.tab_lists[${index}]`">
        <el-collapse-item v-if="index === 0" :title="item.title" :name="index + ''">
          <div class="tab-content">
            <p v-for="child in item.desc_lists" :key="child">{{ child }}</p>

            <img class="storage" :src="isLight ? item.img_light : item.img_dark" alt="" />
          </div>
        </el-collapse-item>

        <el-collapse-item v-if="index === 1" :title="item.title" :name="index + ''">
          <div class="tab-content">
            <p v-for="child in item.desc_lists" :key="child">{{ child }}</p>
            <img class="capability" :src="isLight ? item.img_light : item.img_dark" alt="" />
          </div>
        </el-collapse-item>

        <el-collapse-item v-if="index === 2" :title="item.title" :name="index + ''">
          <div class="tab-content">
            <p v-for="child in item.desc_lists" :key="child">{{ child }}</p>
            <img class="scale-out" :src="isLight ? item.img_light : item.img_dark" alt="" />
          </div>
        </el-collapse-item>

        <el-collapse-item v-if="index === 3" :title="item.title" :name="index + ''">
          <div class="tab-content">
            <p v-for="child in item.desc_lists" :key="child">{{ child }}</p>
            <img class="db-mind" :src="isLight ? item.img_light : item.img_dark" alt="" />
          </div>
        </el-collapse-item>
      </el-collapse>
    </section>

    <section class="section" data-cms="cases">
      <h2 class="section-title">{{ financial.cases.title }}</h2>

      <div class="card-box">
        <OCard v-for="card in financeCaseList" :key="card.path">
          <div class="card-left">
            <p class="card-title">{{ card.company }}</p>

            <p class="card-desc">{{ card.summary }}</p>

            <div class="btn-box">
              <OButton color="primary" round="0px" variant="solid" size="medium" :href="`/${card.path}`" target="_blank" class="more-btn">
                {{ i18n.finance.CASE_DETAIL }}
                <template #suffix>
                  <IconArrowRight class="btn-icon" />
                </template>
              </OButton>
              <OButton v-if="card.officialPath" :href="card.officialPath" round="0px" size="medium" class="website-btn" target="_blank" rel="noopener noreferrer">
                {{ i18n.finance.OFFICIAL_WEBSITE }}
                <template #suffix>
                  <IconArrowRight class="btn-icon" />
                </template>
              </OButton>
            </div>
          </div>

          <div class="card-right">
            <img :src="cardIllustration" alt="" />

            <p>{{ card.industry }}</p>
          </div>
        </OCard>
      </div>

      <OButton :href="`/${lang}/user-practice/`" target="_blank" variant="text" class="search-more">
        {{ i18n.finance.SEARCH_MORE_MB }}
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
          </a>
        </div>
      </div>
    </section>

    <section class="section-1" data-cms="download">
      <h2 class="section-title">{{ financial.download.title }}</h2>

      <div class="version-download">
        <p class="experience">{{ i18n.finance.EXPERIENCE }}</p>

        <OButton :href="`/${lang}/download/finance/`" color="primary" size="medium" class="download-btn">
          {{ i18n.finance.DOWNLOAD }}
          <template #suffixIcon>
            <IconArrowRight />
          </template>
        </OButton>
        <a>
        </a>
      </div>
    </section>
  </div>
</template>
<style lang="scss" scoped>
.section {
  padding: 0 16px;
  margin-top: 40px;
}
.section-1 {
  margin-top: 40px;
}
.section-title {
  font-size: var(--e-font-size-h8);
  line-height: var(--e-line-height-h8);
  font-weight: 300;
  color: var(--e-color-text1);
  text-align: center;
}
.section-content {
  margin-top: 16px;
}
.section-desc {
  font-size: var(--e-font-size-tip);
  line-height: var(--e-line-height-tip);
  color: var(--e-color-text1);
  font-weight: 400;
}
.advantage-item {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  img {
    width: 56px;
    height: 56px;
  }
  .feature {
    font-size: var(--e-font-size-text);
    line-height: var(--e-line-height-text);
    color: var(--e-color-text1);
    font-weight: 400;
    margin-top: 12px;
  }
  .feature-desc {
    font-size: var(--e-font-size-tip);
    line-height: var(--e-line-height-tip);
    font-weight: 400;
    color: var(--e-color-text-secondary);
    margin-top: 8px;
  }
}
:deep(.el-collapse) {
  margin: 12px 8px 0;
  --el-collapse-header-height: 56px;
  --el-collapse-border-color: none;
  --el-collapse-header-bg-color: var(--e-color-bg2);
  --el-collapse-content-bg-color: var(--e-color-bg2);
  .el-collapse-item__header {
    padding: 0 16px;
    font-size: var(--e-font-size-text);
    line-height: var(--e-line-height-text);
    color: var(--e-color-text1);
    position: relative;
  }
  .el-collapse-item__content {
    position: relative;
    padding: 16px;
    &::after {
      content: '';
      display: block;
      width: calc(100% - 32px);
      height: 1px;
      background-color: var(--e-color-border2);
      position: absolute;
      top: 0px;
    }
  }
  .el-collapse-item__arrow {
    transform: rotate(-90deg);
    &.is-active {
      transform: rotate(90deg);
    }
  }
}
.tab-content {
  p {
    font-size: var(--e-font-size-tip);
    line-height: var(--e-line-height-tip);
    color: var(--e-color-text1);
    font-weight: 400;
    opacity: 0.8;
  }

  img {
    width: 100%;
    margin-top: 16px;
  }
}

.card-box {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  grid-gap: 16px;
  .card-right {
    margin-left: 12px;
    img {
      width: 80px;
    }
    p {
      font-size: var(--e-font-size-tip);
      line-height: var(--e-line-height-tip);
      font-weight: 500;
      color: #ad9cd3;
      text-align: center;
    }
  }

  .card-title {
    font-size: var(--e-font-size-text);
    line-height: var(--e-line-height-text);
    font-weight: 500;
    color: var(--e-color-white);
  }
  .card-desc {
    font-size: var(--e-font-size-tip);
    line-height: var(--e-line-height-tip);
    font-weight: 400;
    color: var(--e-color-white);
    margin-top: 8px;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .btn-box {
    margin-top: 22px;
    display: flex;
    column-gap: 8px;
    .btn-icon {
      width: 12px;
      height: 12px;
    }
    .website-btn {
      border-color: var(--e-color-white);
      color: var(--e-color-white);
    }
    .more-btn {
      color: var(--e-color-white);
    }
  }
}
.search-more {
  margin-top: 5px;
  margin-left: 50%;
  transform: translatex(-50%);
  font-size: var(--e-font-size-text);
  line-height: var(--e-line-height-text);
  color: var(--e-color-text1);
  font-weight: 400;
}
.icon-search {
  color: var(--e-color-brand3);
  width: 14px;
  height: 14px;
}
.interaction-card {
  width: 100%;
  background-color: var(--e-color-bg2);
  padding: 16px;
  display: flex;
  margin-top: 16px;
  .o-icon {
    margin-right: 12px;
    font-size: var(--e-font-size-h5);
    color: var(--e-color-text1);
  }
  h3 {
    font-size: var(--e-font-size-text);
    line-height: var(--e-line-height-text);
    color: var(--e-color-text1);
    font-weight: 500;
  }
  a {
    font-size: var(--e-font-size-tip);
    line-height: var(--e-line-height-tip);
    color: var(--e-color-text-secondary);
    font-weight: 400;
    margin-top: 12px;
    display: flex;
    text-decoration: none;
  }
}
.version-download {
  background: url('@/assets/category/finance/download-bg.png') no-repeat center;
  background-size: cover;
  padding: 24px 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-top: 16px;
}
.experience {
  font-size: 14px;
  font-weight: 500;
  color: var(--e-color-white);
  line-height: 22px;
}
.download-btn {
  color: var(--e-color-white);
  margin-top: 12px;
  .btn-icon {
    width: 12px;
    height: 12px;
  }
}
</style>
