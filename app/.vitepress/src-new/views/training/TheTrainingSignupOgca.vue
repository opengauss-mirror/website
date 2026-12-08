<script setup lang="ts">
import { useCommon } from '@/stores/common';
import { OBreadcrumb, OBreadcrumbItem, OButton, OCard, OCollapse, OCollapseItem, OIcon } from '@opensig/opendesign';
import IconOutlink from '~icons/app-new/icon-out-link.svg';
import AppSection from '~@/components/AppSection.vue';
import { useScreen } from '~@/composables/useScreen';
import ogcaContent from '#content/training/signup/ogca';
import { computed } from 'vue';

const commonStore = useCommon();
const { gtPhone } = useScreen();
const isDark = computed(() => commonStore.theme === 'dark');
const data = ogcaContent.zh;
</script>

<template>
  <div style="display: flow-root">
    <!-- 页头：面包屑 + 标题横幅 -->
    <AppSection class="first-section">
      <OBreadcrumb v-show="gtPhone" data-cms="breadcrumb">
        <OBreadcrumbItem :href="data.breadcrumb.parent_url">{{ data.breadcrumb.parent_text }}</OBreadcrumbItem>
        <OBreadcrumbItem>{{ data.breadcrumb.current_text }}</OBreadcrumbItem>
      </OBreadcrumb>
      <div class="title-banner" data-cms="banner">
        <h1 class="title">{{ data.banner.title }}</h1>
        <p class="desc">{{ data.banner.desc }}</p>
      </div>
    </AppSection>

    <AppSection class="signup-entry" data-cms="entry">
      <OCard>
        <template #header>
          <h2 class="entry-title">{{ data.entry.title }}</h2>
        </template>
        <p class="entry-title-desc">
          {{ data.entry.desc }}<br />
          {{ data.entry.desc2 }}
        </p>
        <ul>
          <li v-for="(item, i) in data.entry.partners" :key="item.url" class="entry-list-item" :data-cms="`entry.partners[${i}]`">
            <div class="entry-list-item-wrapper">
              <div class="img-container">
                <img :src="isDark ? item.icon_dark : item.icon_light" :alt="item.name" />
              </div>
              <p class="entry-list-item-desc">{{ item.course }}</p>
              <OButton class="signup-btn" color="primary" round="pill" variant="solid" :href="item.url" target="_blank" rel="noopener noreferrer">
                {{ data.entry.btn_text }}
                <template #suffix
                  ><OIcon><IconOutlink /></OIcon>
                </template>
              </OButton>
            </div>
          </li>
        </ul>
      </OCard>
    </AppSection>

    <AppSection data-cms="course">
      <OCard class="course-guide">
        <template #header>
          <h2 class="guide-title">{{ data.course.title }}</h2>
        </template>

        <OCollapse>
          <OCollapseItem v-for="(item, index) in data.course.guides" :value="item.title" :key="item.title" :data-cms="`course.guides[${index}]`">
            <template #title>{{ index + 1 }}、 {{ item.title }}</template>
            <ul>
              <li v-for="subItem in item.guide" :key="subItem">
                {{ subItem }}
              </li>
            </ul>
          </OCollapseItem>
        </OCollapse>
      </OCard>
    </AppSection>
  </div>
</template>
<style lang="scss" scoped>
.app-section {
  --o-gap-section: 32px;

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

.title-banner {
  padding: 32px;
  --content-gap: 16px;
  height: 160px;
  border-radius: 4px;
  background-image: url('/category/training/ogca_signup.png');
  background-position: bottom right;
  background-size: cover;
  margin-top: 25px;

  .title {
    @include h1;
    font-weight: 600;
    margin-bottom: var(--content-gap);
  }

  .desc {
    font-size: 16px;
    color: var(--o-color-info2);
    @include respond('<=pad_v') {
      font-size: 14px;
    }
  }

  @include respond('laptop_s') {
    margin-top: 16px;
    --content-gap: 12px;
    height: 132px;
    padding: 24px;
  }

  @include respond('pad_h') {
    margin-top: 12px;
    --content-gap: 8px;
    height: 110px;
    padding: 16px;
  }

  @include respond('pad_v') {
    margin-top: 12px;
    --content-gap: 8px;
    height: 100px;
    padding: 12px;
  }

  @include respond('phone') {
    background-image: url('/category/training/ogca_item_bg.png');
    margin-top: 12px;
    --content-gap: 8px;
    height: 122px;
    padding: 12px;
  }
}

@include in-dark {
  .title-banner {
    background-image: url('/category/training/ogca_signup_dark.png');
  }
}

.o-card {
  --card-radius: 4px;

  --card-main-padding-v: var(--card-main-padding-h);

  @include respond('laptop_s') {
    --card-main-padding: 24px;
  }

  @include respond('pad_h') {
    --card-main-padding: 16px;
  }

  @include respond('pad_v') {
    --card-main-padding: 12px;
  }

  @include respond('phone') {
    --card-main-padding: 12px;
  }
}

.signup-entry {
  --title-desc-gap: 16px;
  --title-list-gap: 24px;
  --list-item-pading: 24px;
  --list-item-content-gap: 32px;
  --list-item-img-width: 140px;

  --list-item-img-container-w: 200px;
  --list-item-img-container-h: 78px;

  .entry-title {
    @include h2;
    font-weight: 600;
    margin-bottom: var(--title-desc-gap);
  }

  .entry-title-desc {
    color: var(--o-color-info2);
    @include text1;
    @include respond('<=pad_v') {
      font-size: 14px;
    }
  }

  .entry-list-item {
    padding-top: var(--list-item-pading);
    padding-bottom: var(--list-item-pading);
    border-top: 1px solid var(--o-color-control4);
    --wrapper-bg-color: transparent;

    img {
      width: var(--list-item-img-width);
    }

    @include respond('phone') {
      --wrapper-bg-color: rgba(var(--o-mixedgray-2), 0.6);
    }

    &:first-child {
      margin-top: var(--title-list-gap);
    }

    &:last-child {
      padding-bottom: 0;
    }
  }

  .entry-list-item-wrapper {
    display: flex;
    align-items: center;
    background-color: var(--wrapper-bg-color);
    @include respond('phone') {
      display: block;
      padding: 14px 24px;
    }
  }

  .img-container {
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 4px;
    background-color: rgba(var(--o-mixedgray-2), 0.6);
    width: var(--list-item-img-container-w);
    height: var(--list-item-img-container-h);
    margin-right: var(--list-item-content-gap);

    @include respond('phone') {
      padding: 0;
      display: block;
      background-color: unset;
      margin-right: 0;
      width: auto;
      height: auto;
      margin-bottom: var(--list-item-content-gap);
    }
  }

  .entry-list-item-desc {
    font-weight: 600;
    @include h3;
    @include respond('phone') {
      font-size: 14px;
    }
  }

  .signup-btn {
    margin-left: auto;

    @include respond('phone') {
      margin-top: 16px;
    }
  }

  @include respond('laptop_s') {
    --title-desc-gap: 12px;
    --title-list-gap: 16px;
    --list-item-pading: 16px;
    --list-item-content-gap: 24px;
    --list-item-img-width: 112px;

    --list-item-img-container-w: 160px;
    --list-item-img-container-h: 58px;
  }

  @include respond('pad_h') {
    --title-desc-gap: 8px;
    --title-list-gap: 12px;
    --list-item-pading: 12px;
    --list-item-content-gap: 16px;
    --list-item-img-width: 112px;

    --list-item-img-container-w: 144px;
    --list-item-img-container-h: 48px;
  }

  @include respond('pad_v') {
    --title-desc-gap: 8px;
    --title-list-gap: 12px;
    --list-item-pading: 12px;
    --list-item-content-gap: 12px;
    --list-item-img-width: 98px;

    --list-item-img-container-w: 122px;
    --list-item-img-container-h: 40px;
  }

  @include respond('phone') {
    --title-desc-gap: 8px;
    --title-list-gap: 12px;
    --list-item-pading: 12px;
    --list-item-content-gap: 6px;
    --list-item-img-width: 98px;

    --list-item-img-container-w: 98px;
    --list-item-img-container-h: 28px;
  }
}

.course-guide {
  .guide-title {
    @include h2;
    font-weight: 600;
    margin-bottom: var(--title-desc-gap);
  }

  .o-collapse {
    --collapse-padding: 0;
  }

  ul {
    padding-left: 32px;
    list-style: disc;

    @include respond('laptop_s') {
      padding-left: 30px;
    }

    @include respond('pad_h') {
      padding-left: 30px;
    }

    @include respond('pad_v') {
      padding-left: 24px;
    }

    @include respond('phone') {
      padding-left: 0;
    }
  }
}
</style>
