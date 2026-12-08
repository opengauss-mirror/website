<script setup lang="ts">
import { OButton, OCarousel, OCarouselItem, OFigure, OIcon, OIconArrowRight } from '@opensig/opendesign';
import { computed, ref, watchEffect } from 'vue';
import { useData } from 'vitepress';
import homeContent from '#content/home';
import { useScreen } from '~@/composables/useScreen';
import { useLocale } from '~@/composables/useLocale';
import { useCommon } from '@/stores/common';
import { storeToRefs } from 'pinia';

const { theme } = storeToRefs(useCommon());
const { lePadV, gtPadV, current, gtPhone } = useScreen();
const { locale } = useLocale();
const { lang } = useData();
watchEffect(() => (locale.value = lang.value ?? 'zh'));

function foldBanner(raw: any, langCode: string) {
  const s = (field: string) => raw[`${field}_${langCode}`] ?? raw[field];
  // bg / bg_dark 为 { default, pad_h, pad_v, phone } 图映射，未配置的尺寸 key 回退到 default
  const bgProxy = (map: Record<string, string>) => new Proxy(map, { get: (t, p) => (p in t ? Reflect.get(t, p) : t.default) });
  // 按钮当前最多支持 2 个：第 1 个为 solid 主按钮，第 2 个为 outline 次要按钮
  const buttons = ((s('buttons') ?? []) as any[]).slice(0, 2).map((btn) => ({
    text: btn.text ?? '',
    link: btn.href ?? '',
    target: btn.blank ? '_blank' : '_self',
  }));
  // 整图链接：无按钮项用 href 配置；有按钮时回退到第 1 个按钮的链接
  const link = s('href') ?? buttons[0]?.link ?? '';
  return {
    bg: raw.bg ? bgProxy(raw.bg) : null,
    bgDark: raw.bg_dark ? bgProxy(raw.bg_dark) : null,
    isLightBg: raw.bg_theme === 'light',
    title: s('title') ?? '',
    titleMb: raw[`title_mb_${langCode}`] ?? [],
    subtitle: s('subtitle') ?? '',
    desc: s('desc') ?? [],
    buttons,
    link,
    target: raw.is_blank ? '_blank' : (buttons[0]?.target ?? '_self'),
    imgAlt: s('alt') ?? '',
    textImg: raw[`text_image_${langCode}`] ?? '',
    textImgPad: raw[`text_image_pad_${langCode}`] ?? '',
    textImgMb: raw[`text_image_mb_${langCode}`] ?? '',
    className: raw.class_name ?? '',
    rightInset: raw.attach ?? '',
    rightLink: raw.attach_href ?? '',
    ...(raw.banner_img_position && { bannerImgPosition: raw.banner_img_position }),
    ...(raw.hide_subtitle_le_pad && { hideSubTitleLePad: raw.hide_subtitle_le_pad }),
  };
}

const homeBanner = computed(() => {
  const currentLang = lang.value ?? 'zh';
  return (homeContent.banner as any[])
    .filter((item) => {
      if (!item.locale) return true;
      return item.locale
        .split(',')
        .map((s: string) => s.trim())
        .includes(currentLang);
    })
    .map((item) => foldBanner(item, currentLang));
});

function figureAlt(item: any) {
  const hasCopy = !!(item.title.trim() || item.subtitle || item.desc.length);
  return hasCopy ? '' : item.imgAlt;
}

const figureAttrs = (item: any) => {
  const clickable = (!item.buttons.length || lePadV.value) && !!item.link;
  if (!clickable) return {};
  return {
    href: item.link,
    target: item.target,
    rel: item.target === '_blank' ? 'noopener noreferrer' : undefined,
  };
};

const buttonAttrs = (btn: any) => {
  if (!btn.link || lePadV.value) return {};
  return {
    href: btn.link,
    target: btn.target,
    rel: btn.target === '_blank' ? 'noopener noreferrer' : undefined,
  };
};

const index = ref(0);
const currentItem = computed(() => homeBanner.value[index.value]);
const currentBgTheme = computed(() => {
  if (currentItem.value.isLightBg) {
    return 'g.light';
  }
  return 'g.dark';
});
</script>

<template>
  <!-- banner 按 locale 过滤(丢失原始下标),仅标区块级 -->
  <div class="home-banner-wrap" data-cms="banner">
    <OCarousel
      v-model:active-index="index"
      ref="slidesRef"
      effect="toggle"
      indicator-click
      loop
      active-class="current-slide"
      class="home-banner"
      pause-on-hover
      :auto-play="true"
      :data-o-theme="currentBgTheme"
    >
      <OCarouselItem v-for="item in homeBanner" :key="item.title" class="home-banner-item">
        <OFigure
          :class="{ 'banner-bg': true, 'use-dark-style': !item.bgDark?.[current] }"
          :src="(theme === 'dark' && item.bgDark?.[current]) || item.bg[current]"
          :alt="figureAlt(item)"
          :style="item.bannerImgPosition ? { '--figure-position': item.bannerImgPosition } : {}"
          v-bind="figureAttrs(item)"
        >
          <div class="banner-content">
            <div class="content-left" :class="{ 'content-left-img': item.textImg && item.textImgMb, 'teamup-content-left': item.link.includes('team-up') }">
              <div class="content-text" :class="{ 'content-text-img': item.textImg && item.textImgMb }">
                <div v-if="lePadV && item.titleMb.length" class="title">
                  <p v-for="itemTitleMb in item.titleMb" :key="itemTitleMb">
                    {{ itemTitleMb }}
                  </p>
                </div>
                <p v-else class="title" :class="{ 'teamup-title': item.link.includes('team-up') }">
                  {{ item.title }}
                </p>
                <p v-if="item.subtitle && (!lePadV || !item.hideSubTitleLePad)" class="subtitle">{{ item.subtitle }}</p>
                <p v-if="item.desc.length" class="desc">
                  <span v-for="itemDesc in item.desc" :key="itemDesc">{{ itemDesc }}</span>
                </p>
                <img
                  v-if="item.textImg || item.textImgPad || item.textImgMb"
                  class="text-img"
                  :src="gtPadV ? item.textImg : item.textImgPad && gtPhone ? item.textImgPad : item.textImgMb"
                  alt=""
                />
              </div>
              <div v-if="item.buttons.length" class="btn-box">
                <OButton
                  v-for="(btn, i) in item.buttons"
                  :key="btn.text"
                  class="home-banner-btn"
                  :class="{ secondary: (i as number) > 0 }"
                  round="pill"
                  :variant="i === 0 ? 'solid' : 'outline'"
                  color="primary"
                  :size="lePadV ? 'medium' : 'large'"
                  v-bind="buttonAttrs(btn)"
                >
                  {{ btn.text }}
                  <template #suffixIcon
                    ><OIcon><OIconArrowRight /></OIcon
                  ></template>
                </OButton>
              </div>
            </div>
            <div v-if="item.rightInset && gtPadV" class="content-right">
              <img class="video-player-btn" :src="item.rightInset" :alt="item.title" @click.stop="clickRightInset(item.rightLink)" />
            </div>
          </div>
        </OFigure>
      </OCarouselItem>
    </OCarousel>
  </div>
</template>

<style lang="scss" scoped>
:root.dark {
  .banner-bg.use-dark-style {
    :deep(.o-figure-img) {
      filter: brightness(80%) grayscale(20%) contrast(1.2);
    }
  }
}

.home-banner-wrap {
  --banner-height: 460px;

  @include respond('laptop_s') {
    --banner-height: 400px;
  }
  @include respond('pad_h') {
    --banner-height: 320px;
  }
  @include respond('pad_v') {
    --banner-height: 184px;
    padding: 2px 32px 0;
  }
  @include respond('phone') {
    width: var(--o-r-grid-section-width);
    margin: 0 auto;
    padding: 16px 0;
    --banner-height: 184px;
  }
}

.home-banner-item {
  height: var(--banner-height);
}

.content-text {
  --d: 10px;
  color: var(--o-color-info1);

  @include respond('<=pad_v') {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
}

@keyframes fade-up {
  from {
    transform: translateY(var(--d));
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.current-slide {
  .content-text {
    animation: fade-up 400ms ease-in;
  }
  .btn-box {
    animation: fade-up 400ms ease-in;
  }
}

.home-banner {
  height: var(--banner-height);
  max-width: 100vw;
  overflow: hidden;
  @include respond('<=pad_v') {
    border-radius: 4px;
  }
  --carousel-indicator-bg-color-selected: var(--o-color-info1);
  .banner-bg {
    height: 100%;
    width: 100%;
    .banner-content {
      box-sizing: border-box;
      width: var(--o-r-grid-section-width);
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      height: 100%;
      position: relative;
      .content-left {
        display: flex;
        flex-direction: column;
        justify-content: center;
        width: 100%;
        .content-text {
          .title {
            @include display1;
            font-weight: 500;
            white-space: pre-wrap;
            @include respond('>laptop') {
              max-width: calc(var(--o-r-grid-12) + 1em);
            }
            @include respond('laptop') {
              max-width: calc(var(--o-r-grid-14) + 1em);
            }
            @include respond('pad_h') {
              max-width: var(--o-r-grid-7);
            }
            @include respond('<=pad_v') {
              max-width: var(--o-r-grid-3);
            }
            @include respond('<=pad_v') {
              font-size: 22px;
              line-height: 30px;
              line-height: var(--e-line-height-h4);
              text-align: center;
            }
          }
          .subtitle {
            margin-top: var(--e-spacing-h8);
            font-size: 30px;
            line-height: 40px;
            font-weight: normal;
            @include respond('<=pad_v') {
              margin-top: 8px;
              font-size: var(--e-font-size-h7);
              line-height: var(--e-line-height-h7);
              text-align: center;
            }
          }
          .desc {
            margin-top: 16px;
            @include respond('<=pad_v') {
              text-align: center;
              margin-top: 8px;
            }
            span {
              font-size: var(--e-font-size-h5);
              line-height: 40px;
              @include respond('<=pad_v') {
                font-size: var(--e-font-size-text);
                line-height: 24px;
              }
              @include respond('phone') {
                font-size: 12px;
                line-height: 18px;
              }
            }
          }
          .teamup-title {
            font-size: 56px;
            line-height: 84px;
            font-weight: 600;
            @include respond('<=laptop_s') {
              font-size: var(--e-font-size-h3);
              line-height: var(--e-line-height-h3);
            }
            @include respond('<=pad_v') {
              padding-bottom: var(--e-spacing-h5);
              font-size: 20px;
              line-height: 30px;
              text-align: center;
            }
          }
        }
        .content-text-img {
          @include respond('<=pad_v') {
            display: flex;
            justify-content: center;
          }
        }
        .btn-box {
          margin-top: var(--e-spacing-h3);
          --d: 20px;
          display: flex;
          align-items: center;
          gap: var(--o-r-gap-4);
          @include respond('<=pad_v') {
            display: none;
          }
          .home-banner-btn {
            &:not(.secondary) {
              color: var(--e-color-white);
            }
          }
        }
        @include respond('phone') {
          justify-content: end;
          padding-bottom: 1.2em;
        }
      }
      .content-left-img {
        @include respond('<=pad_v') {
          justify-content: start;
          padding-top: 10px;
        }
      }
      .teamup-content-left {
        @include respond('<=pad_v') {
          justify-content: flex-end;
        }
      }
      .content-right {
        img {
          width: 100%;
        }
      }
    }
    &.banner-video {
      .banner-content {
        .content-right {
          margin-right: 11%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          img {
            width: 98px;
            cursor: pointer;
          }
        }
      }
    }
    &.no-btn {
      cursor: pointer;
    }
  }
  .text-img {
    object-fit: cover;
    height: 180px;
    display: block;
    @include respond('laptop_s') {
      width: inherit;
      height: 160px;
    }
    @include respond('pad_h') {
      width: inherit;
      height: 120px;
    }
    @include respond('<=pad_v') {
      width: inherit;
      height: 110px;
    }
  }
  .video-box {
    :deep(.el-dialog__header) {
      display: none;
    }
    :deep(.el-dialog__body) {
      padding: 0;
    }
    .home-banner-video {
      display: block;
      margin: 0 auto;
      width: 100%;
    }
  }
  :deep(.el-carousel__indicators) {
    width: 100%;
    max-width: 1504px;
    padding: 0 44px;
    @include respond('laptop_s') {
      padding: 0 24px;
    }
    @include respond('pad_h') {
      padding: 0 16px;
    }
    @include respond('<=pad_v') {
      text-align: center;
    }
    .el-carousel__indicator {
      .el-carousel__button {
        width: 40px;
        @include respond('<=pad_v') {
          width: 20px;
        }
      }
      &.is-active {
        .el-carousel__button {
          background-color: var(--e-color-yellow5);
        }
      }
    }
  }
}
</style>
