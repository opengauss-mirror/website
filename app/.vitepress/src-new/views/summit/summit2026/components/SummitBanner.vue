<script setup lang="ts">
import { OButton } from '@opensig/opendesign';
import { EVENTS01_LINK } from '~@/data/url-config';

defineProps<{
  bg: string;
  bg_pad: string;
  bg_mo: string;
  text_alt?: string;
  text_img?: string;
  link_title?: string;
}>();

// const reviewLive = () => {
//   (document.getElementById('live') as HTMLElement).scrollIntoView({
//     behavior: 'smooth',
//     block: 'start',
//   });
// };
</script>
<template>
  <div class="summit-banner" data-cms="banner">
    <img class="banner-img pc" :src="bg" alt="" data-cms="banner.bg" />
    <img class="banner-img pad" :src="bg_pad" alt="" data-cms="banner.bg_pad" />
    <img class="banner-img mo" :src="bg_mo" alt="" data-cms="banner.bg_mo" />
    <div class="inner" data-o-theme="dark">
      <div>
        <img v-if="text_img" class="cover" :src="text_img" :alt="text_alt ?? ''" data-cms="banner.text_img" />
        <OButton size="large" round="pill" color="primary" variant="solid" :href="`${EVENTS01_LINK}t/bu6zim`" target="_blank" data-cms="banner.link_title">{{ link_title! }}</OButton>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.summit-banner {
  height: 380px;
  position: relative;
  .banner-img {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    object-fit: cover;
    height: 100%;
    width: 100%;
    display: none;
    @include respond('>pad') {
      &.pc {
        display: block;
      }
    }
    @include respond('pad') {
      &.pad {
        display: block;
      }
    }
    @include respond('phone') {
      position: static;
      &.mo {
        display: block;
      }
    }
  }
  .inner {
    width: var(--o-r-grid-section-width);
    margin: 0 auto;
    height: 100%;
    display: flex;
    align-items: center;
    position: relative;
    color: var(--o-color-info1);
    @include respond('phone') {
      display: none;
    }
    .o-btn {
      margin-top: 24px;
      @include respond('<=pad_v') {
        display: none;
      }
    }
    .cover {
      object-fit: cover;
      height: 201px;
      display: block;
    }
  }
  @include respond('phone') {
    height: auto;
  }
}
@include in-dark {
  .summit-banner {
    @include img-in-dark;
  }
}
</style>
