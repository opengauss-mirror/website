<script setup lang="ts">
import { isArray, OIcon, OButton, OIconChevronRight } from '@opensig/opendesign';

export interface SectionPropsT {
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
</script>

<template>
  <section class="app-section" :class="{ 'is-full': props.full }">
    <slot name="main">
      <!-- header -->
      <header
        v-if="$slots.header || props.title || props.subtitle"
        class="section-header"
        :class="{ 'is-left': !props.headerJustifyCenter }"
      >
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
              <OIcon ref="footerIconRef"><OIconChevronRight /> </OIcon>
            </template>
          </OButton>
        </slot>
      </footer>
    </slot>
  </section>
</template>

<style lang="scss" scoped>
.app-section {
  padding: var(--o-r-gap-10) 0;
  width: var(--o-r-grid-section-width);
  margin: 0 auto;

  &.is-full {
    max-width: 100%;
    width: 100%;
  }

  & + .app-section {
    padding-top: 0;
  }

  @include respond('<=pad_v') {
    .banner-level2 + & {
      padding-top: 0;
    }
  }


  .section-header {
    width: 100%;
    &.is-left {
      .section-title,
      .section-subtitle {
        text-align: left;
      }
    }

    .section-title {
      font-weight: 600;
      text-align: center;
      @include display3;
    }

    .section-subtitle {
      color: var(--o-color-info2);
      font-weight: 400;
      margin-top: var(--o-r-gap-4);
      text-align: center;
      @include text1;
    }
  }

  .section-body {
    width: 100%;
    &:not(:first-child) {
      margin-top: var(--o-r-gap-7);
    }
  }

  .section-footer {
    width: 100%;
    margin-top: var(--o-r-gap-5);
    display: flex;
    justify-content: center;
    @include text1;

    .section-footer-icon {
      font-size: 16px;
    }
  }
}
</style>
