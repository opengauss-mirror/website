<script setup lang="ts">
import { isArray, OButton } from '@opensig/opendesign';

import OIcon from 'opendesign/icon/OIcon.vue';
import { ref, watch } from 'vue';
import IconChevronRight from '~icons/app-new/icon-chevron-right.svg';

interface SectionPropsT {
  title?: string | Array<string>;
  subtitle?: string;
  full?: boolean;
  headerJustifyCenter?: boolean;
  footer?: string;
  footerHref?: string;
}

const props = withDefaults(defineProps<SectionPropsT>(), {
  title: undefined,
  subtitle: undefined,
  full: false,
  headerJustifyCenter: true,
  footer: undefined,
  footerHref: undefined,
});

const footerIconRef = ref<InstanceType<typeof OIcon>>();

watch(footerIconRef, (iconRef) => {
  if (iconRef) {
    (iconRef.$el as HTMLElement).querySelector('svg')?.setAttribute('fill', 'currentColor');
  }
});
</script>

<template>
  <section class="app-section" :class="{ 'is-full': props.full }">
    <div class="section-wrapper">
      <slot name="main">
        <!-- header -->
        <header v-if="$slots.header || props.title || props.subtitle" class="section-header" :class="{ 'is-left': !props.headerJustifyCenter }">
          <slot name="header">
            <template v-if="isArray(props.title)">
              <h2 v-for="item in props.title" :key="item" class="section-title">
                {{ item }}
              </h2>
            </template>
            <h2 v-else-if="$slots.title || props.title" class="section-title">
              <slot name="title">
                {{ props.title }}
              </slot>
            </h2>
            <p v-if="$slots.subtitle || props.subtitle" class="section-subtitle">
              <slot name="subtitle">
                {{ props.subtitle }}
              </slot>
            </p>
          </slot>
        </header>

        <!-- body -->
        <div v-if="$slots.default" class="section-body">
          <slot></slot>
        </div>

        <!-- footer -->
        <footer v-if="$slots.footer || props.footer" class="section-footer">
          <slot name="footer">
            <OButton :href="props.footerHref" color="normal" size="large" variant="text" target="_blank">
              {{ props.footer }}
              <template #suffix>
                <OIcon ref="footerIconRef"><IconChevronRight /> </OIcon>
              </template>
            </OButton>
          </slot>
        </footer>
      </slot>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.app-section {
  .section-wrapper {
    margin: var(--o-gap-t2c) auto 0;
  }
  
  & ~ & .section-wrapper {
    margin: var(--o-gap-section) auto 0;
  }

  &.is-full {
    .section-body {
      max-width: 100%;
      width: 100%;
      padding: 0;
    }
  }

  &:last-child {
    .section-wrapper {
      padding-bottom: var(--o-gap-section);
    }
  }

  .section-header {
    &.is-left {
      .section-title,
      .section-subtitle {
        justify-content: start;
      }
    }
  }

  .section-title {
    max-width: var(--layout-new-content-max-width);
    padding: 0 var(--layout-content-padding);
    margin: 0 auto;

    display: flex;
    justify-content: center;
    color: var(--o-color-info1);
    text-align: center;
    @include display3;
    font-weight: 500;
  }

  .section-subtitle {
    width: var(--o-r-grid-section-width);
    margin: 0 auto;
    text-align: center;

    display: flex;
    justify-content: center;
    margin-top: 12px;
    color: var(--o-color-info2);
    @include text1;

    @include respond-to('pad-laptop') {
      margin-top: 8px;
    }

    @include respond('phone') {
      margin-top: 12px;
      font-size: 14px;
      text-align: center;
    }
  }

  .section-body {
    width: var(--o-r-grid-section-width);
    margin: 0 auto;

    &:not(:first-child) {
      margin-top: var(--o-gap-t2c);
    }
  }

  .section-footer {
    max-width: var(--layout-content-max-width);
    padding: 0 var(--layout-content-padding);
    margin: 0 auto;
    margin-top: 32px;

    display: flex;
    justify-content: center;

    .o-btn {
      --btn-color: var(--o-color-info1);
      --btn-icon-size: var(--o-r-line_height-text1);
    }

    @include text1;
    @include respond('<=laptop_s') {
      margin-top: 16px;
    }

    @include respond('phone') {
      margin-top: 12px;
    }
  }
}
</style>
