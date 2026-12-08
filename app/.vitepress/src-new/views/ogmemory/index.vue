<script setup lang="ts">
import AppSection from '~@/components/AppSection.vue';
import BannerLevel2 from '~@/components/BannerLevel2.vue';
import { OButton, ODivider, OIcon, OIconChevronRight, OLink } from '@opensig/opendesign';
import { createSvgIcon } from '@opendesign-plus/components';
import ogmemoryContent from '#content/ogmemory';

const DOCS_ORIGIN = import.meta.env.VITE_DOCS_ORIGIN;
// 页面仅中文版（站点无 /en/ogmemory/），固定取 zh 数据
const data = ogmemoryContent.zh;

/** 替换 yaml 中的 {DOCS_ORIGIN} 占位符为文档站点环境变量 */
const docsUrl = (href: string) => href.replace('{DOCS_ORIGIN}', DOCS_ORIGIN);
</script>

<template>
  <BannerLevel2 :title="data.banner.title" :subtitle="data.banner.subtitle" :background-image="data.banner.background" class="ogmemory-banner" />

  <AppSection :title="data.quickstart.title">
    <div class="quickstart-grid" data-cms="quickstart.cards">
      <div v-for="(card, index) in data.quickstart.cards" :key="card.title" class="quickstart-item" :data-cms="`quickstart.cards[${index}]`">
        <div class="quickstart-header">
          <h3 class="quickstart-title" :data-cms="`quickstart.cards[${index}].title`">{{ card.title }}</h3>
          <OButton
            color="primary"
            round="pill"
            variant="outline"
            :href="docsUrl(card.href)"
            target="_blank"
            rel="noopener noreferrer"
            :data-cms="`quickstart.cards[${index}].btn_text`"
            >{{ card.btn_text }}</OButton
          >
        </div>
        <div class="quickstart-body">
          <div v-if="card.code" :class="{ 'code-example': card.code_example }" :data-cms="`quickstart.cards[${index}].code`">
            <pre><code>{{ card.code }}</code></pre>
          </div>
          <template v-if="card.desc">
            <p class="best-practice-title" :data-cms="`quickstart.cards[${index}].desc`">{{ card.desc }}</p>
            <ul class="list-container" :data-cms="`quickstart.cards[${index}].apis`">
              <li v-for="(api, apiIdx) in card.apis" :key="api.endpoint" class="list-item" :data-cms="`quickstart.cards[${index}].apis[${apiIdx}]`">
                <span :data-cms="`quickstart.cards[${index}].apis[${apiIdx}].endpoint`">{{ api.endpoint }}</span>
                <span :data-cms="`quickstart.cards[${index}].apis[${apiIdx}].desc`">{{ api.desc }}</span>
              </li>
            </ul>
          </template>
        </div>
      </div>
    </div>
  </AppSection>

  <AppSection :title="data.design.title" :footer="data.design.footer_text" :footer-href="docsUrl(data.design.footer_href)">
    <div class="design-content">
      <div class="design-content-main" data-cms="design.list">
        <template v-for="(item, index) in data.design.list" :key="item.title">
          <div class="design-content-main-item" :data-cms="`design.list[${index}]`">
            <OIcon class="design-item-icon" :data-cms="`design.list[${index}].icon`"><component :is="createSvgIcon(item.icon)" /></OIcon>
            <p class="design-item-title" :data-cms="`design.list[${index}].title`">{{ item.title }}</p>
            <p class="design-item-desc" :data-cms="`design.list[${index}].desc`">{{ item.desc }}</p>
          </div>
          <ODivider style="height: unset; align-self: stretch" v-if="index < data.design.list.length - 1" direction="v" />
        </template>
      </div>
    </div>
  </AppSection>

  <AppSection :title="data.case.title">
    <div class="typical-case" data-cms="case">
      <p class="typical-case-title" data-cms="case.card_title">{{ data.case.card_title }}</p>
      <p class="typical-case-desc" data-cms="case.desc">{{ data.case.desc }}</p>
      <OLink class="typical-case-link" :href="docsUrl(data.case.href)" target="_blank" data-cms="case.link_text">
        {{ data.case.link_text }}
        <template #suffix>
          <OIcon><OIconChevronRight /> </OIcon>
        </template>
      </OLink>
    </div>
  </AppSection>

  <AppSection :title="data.faq.title">
    <ol class="ogmemory-faq list-container" data-cms="faq.list">
      <li v-for="(item, index) in data.faq.list" :key="item.question" class="list-item" :data-cms="`faq.list[${index}]`">
        <p class="faq-question" :data-cms="`faq.list[${index}].question`">{{ item.question }}</p>
        <p class="faq-answer" :data-cms="`faq.list[${index}].answer`">{{ item.answer }}</p>
      </li>
    </ol>
  </AppSection>
</template>

<style scoped lang="scss">
.ogmemory-banner {
  @include respond('<=pad_v') {
    background-color: transparent;
    padding-top: 16px;
    :deep(.banner-bg) {
      display: none;
    }

    :deep(.wrap .banner-text) {
      max-width: 100%;
    }
  }
}

.code-example {
  padding: 12px 16px;
  background-color: rgba(var(--o-trafficpurple-1), 0.4);
  color: var(--o-color-info1);
}

:root.dark .code-example {
  background-color: rgba(var(--o-grey-5), 0.4);
}

.quickstart-grid {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 16px;

  @include respond('<=pad_v') {
    flex-direction: column;
  }
}

.quickstart-item {
  flex: 1;
  border-radius: 4px;
  background: var(--o-color-fill2);
  display: flex;
  flex-direction: column;
  background-repeat: no-repeat;
  background-position: right bottom;
  background-size: cover;
  &:nth-child(1) {
    background-image: url('/category/ogmemory-png/quickstart1-light.png');
  }
  &:nth-child(2) {
    background-image: url('/category/ogmemory-png/quickstart2-light.png');
  }
  &:nth-child(3) {
    background-image: url('/category/ogmemory-png/quickstart3-light.png');
  }
  @include respond('<=pad_v') {
    background-image: none !important;
  }
}

:root.dark .quickstart-item {
  &:nth-child(1) {
    background-image: url('/category/ogmemory-png/quickstart1-dark.png');
  }
  &:nth-child(2) {
    background-image: url('/category/ogmemory-png/quickstart2-dark.png');
  }
  &:nth-child(3) {
    background-image: url('/category/ogmemory-png/quickstart3-dark.png');
  }
  @include respond('<=pad_v') {
    background-image: none !important;
  }
}

.quickstart-header {
  padding: 24px;
  @include respond('phone') {
    padding: 12px;
  }
  border-bottom: 1px solid var(--o-color-control4);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.quickstart-title {
  margin: 0;
  @include h3;
  font-weight: 600;
}

.quickstart-body {
  padding: 24px;
  @include respond('phone') {
    padding: 12px;
  }
  color: var(--o-color-info2);
  line-height: 1.6;
  pre {
    margin: 0;
    line-height: inherit;
    white-space: pre-wrap;
  }
  code {
    font-family:
      'SF Mono',
      ui-monospace,
      SFMono-Regular,
      Menlo,
      Consolas,
      Liberation Mono,
      monospace;
  }
  p {
    margin: 0;
  }
  .best-practice-title {
    margin-bottom: 24px;
    @include respond('phone') {
      margin-bottom: 12px;
    }
  }
  .list-item {
    @include respond('pad_h') {
      flex-direction: column;
      span:last-child {
        margin-top: 8px;
      }
    }
  }
  @include text1;
  @include respond('>laptop') {
    font-size: 14px;
  }
}

.list-container {
  .list-item {
    display: flex;
    justify-content: space-between;
    padding: 12px 0;
    &:not(:last-child) {
      border-bottom: 1px solid var(--o-color-control4);
    }

    @include respond('phone') {
      padding: 8px 0;
    }

    &:first-child {
      padding-top: 0;
    }

    &:last-child {
      padding-bottom: 0;
    }
  }
}

.design-content {
  border: 2px solid var(--e-color-bg2);
  border-radius: 4px;
  box-sizing: border-box;
  backdrop-filter: blur(32px);
  background: linear-gradient(180deg, rgb(255, 255, 255, 0.45) 0%, rgb(254.74, 254.83, 255, 0.9) 100%);
  padding: 32px;
  @include respond('laptop_s') {
    padding: 24px;
  }
  @include respond('pad_h') {
    padding: 16px;
  }
  @include respond('pad_v') {
    padding: 16px 8px;
  }
  @include respond('phone') {
    padding: 16px 8px 12px;
  }
}

:root.dark .design-content {
  background: linear-gradient(180deg, rgb(36, 36, 39, 0.45) 0%, rgb(36, 36, 39, 0.9) 100%);
}

.design-content-main {
  display: flex;
  flex-wrap: nowrap;
  align-items: start;
  width: 100%;
  min-width: 0;

  .o-divider {
    height: 100%;
    flex-shrink: 0;
  }
}

.design-content-main-item {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  color: var(--o-color-info1);

  .design-item-icon {
    font-size: 40px;
    @include respond('laptop_s') {
      font-size: 32px;
    }
    @include respond('pad_h') {
      font-size: 32px;
    }
    @include respond('<=pad_v') {
      font-size: 24px;
    }
    color: inherit;
  }

  .design-item-title {
    font-weight: 600;
    align-self: stretch;
    text-align: center;
    word-break: break-word;
    margin-top: 16px;
    @include h4;
    @include respond('phone') {
      margin-top: 4px;
      @include text1;
    }
  }

  .design-item-desc {
    text-align: center;
    color: var(--o-color-info3);
    margin-top: 8px;
    @include text1;
    @include respond('<=pad_v') {
      display: none;
    }
  }
}

.typical-case {
  border-radius: 4px;
  padding: 32px 32px 24px 32px;
  background-image: url('/category/ogmemory-png/case-bg-light.png');
  background-position: bottom right;
  background-size: cover;
  @include respond('phone') {
    padding: 12px;
    background-image: url('/category/ogmemory-png/case-bg-light-phone.png');
  }

  @include hover {
    box-shadow: var(--o-shadow-2);
  }

  .typical-case-title {
    font-weight: 600;
    @include h3;
    margin-bottom: 12px;
    @include respond('phone') {
      margin-bottom: 8px;
    }
  }

  .typical-case-desc {
    color: var(--o-color-info3);
    @include text1;
  }

  .typical-case-link {
    width: max-content;
    @include text1;
    display: flex;
    align-items: center;
    margin-top: 24px;
    @include respond('phone') {
      margin-top: 16px;
    }
    .o-icon {
      font-size: 24px;
    }
  }
}

:root.dark .typical-case {
  background-image: url('/category/ogmemory-png/case-bg-dark.png');
  @include respond('phone') {
    background-image: url('/category/ogmemory-png/case-bg-dark-phone.png');
  }
}

.ogmemory-faq {
  padding: 16px 32px;
  background-color: var(--o-color-fill2);
  border-radius: 4px;

  @include respond('phone') {
    padding: 12px;
  }

  .list-item {
    display: block;
    padding: 16px 0;
    @include respond('phone') {
      padding: 8px 0;
    }
  }

  .faq-question {
    font-weight: 600;
    @include text1;
    margin-bottom: 12px;
    @include respond('phone') {
      margin-bottom: 8px;
    }
  }
  .faq-answer {
    @include text1;
    color: var(--o-color-info3);
  }
}
</style>
