<script setup lang="ts">
import { OButton, OCarousel, OCarouselItem, OFigure, OIcon, OIconArrowRight } from '@opensig/opendesign';
import { computed, ref, watchEffect } from 'vue';
import { useData } from 'vitepress';
import homeBannerData, { type HomeBannerButtonT, type HomeBannerItemT } from '~@/data/home-banner';
import { useScreen, type ScreenSizeT } from '~@/composables/useScreen';
import { useLocale } from '~@/composables/useLocale';
import { useCommon } from '@/stores/common';
import { storeToRefs } from 'pinia';

const { theme } = storeToRefs(useCommon());
const { lePadV, gtPadV, current, gtPhone } = useScreen();
const { locale } = useLocale();
const { lang } = useData();
watchEffect(() => (locale.value = lang.value ?? 'zh'));

// 字段值形态：普通值（字符串/数组，全尺寸共用），或断点对象——键对应 useScreen current 的屏幕分级名
//（phone / pad_v / pad_h / laptop / pc / gtPc），default 为兜底键
type ResponsiveValueT<V> = V | Partial<Record<ScreenSizeT | 'default', V>>;

/**
 * 解析响应式字段值：标量/数组原样返回；断点对象按 current 屏幕分级取匹配值，
 * 未配置该分级回退 default，两者皆无返回 undefined（视同未配置）。
 * 内部读取 current，在 homeBanner computed 中调用即可随断点切换自动重算。
 */
function pick<V>(val: ResponsiveValueT<V> | null | undefined): V | undefined {
  if (val === null || val === undefined) return undefined;
  if (typeof val !== 'object' || Array.isArray(val)) return val as V;
  const map = val as Partial<Record<ScreenSizeT | 'default', V>>;
  if (current.value in map) return map[current.value];
  return map.default;
}

function foldBanner(raw: HomeBannerItemT, langCode: string) {
  // 字段名带 _zh / _en 语言后缀，按模板键动态取值
  const dyn = raw as Record<string, any>;
  const s = (field: string) => dyn[`${field}_${langCode}`] ?? dyn[field];
  // 按钮当前最多支持 2 个：第 1 个为 solid 主按钮，第 2 个为 outline 次要按钮
  const buttons = ((pick(s('buttons')) ?? []) as HomeBannerButtonT[]).slice(0, 2).map((btn) => ({
    text: btn.text ?? '',
    link: btn.href ?? '',
    target: btn.blank ? '_blank' : '_self',
  }));
  // 整图链接：无按钮项用 href 配置；有按钮时回退到第 1 个按钮的链接
  const link = pick(s('href')) ?? buttons[0]?.link ?? '';
  return {
    // bg / bg_dark 为背景图配置（字符串或 { default, phone, pad_v, pad_h, laptop, pc, gtPc } 断点对象），按屏幕分级取图，未配置的尺寸回退 default
    bg: raw.bg ? pick<string>(raw.bg) : null,
    bgDark: raw.bg_dark ? pick<string>(raw.bg_dark) : null,
    isLightBg: raw.bg_theme === 'light',
    title: pick(s('title')) ?? '',
    titleMb: pick(dyn[`title_mb_${langCode}`]) ?? [],
    subtitle: pick(s('subtitle')) ?? '',
    desc: pick(s('desc')) ?? [],
    buttons,
    link,
    target: raw.is_blank ? '_blank' : (buttons[0]?.target ?? '_self'),
    imgAlt: pick(s('alt')) ?? '',
    textImg: pick(dyn[`text_image_${langCode}`]) ?? '',
    textImgPad: pick(dyn[`text_image_pad_${langCode}`]) ?? '',
    textImgMb: pick(dyn[`text_image_mb_${langCode}`]) ?? '',
    className: raw.class_name ?? '',
    rightInset: pick(raw.attach) ?? '',
    rightLink: raw.attach_href ?? '',
    ...(raw.banner_img_position && { bannerImgPosition: pick(raw.banner_img_position) }),
  };
}

const homeBanner = computed(() => {
  const currentLang = lang.value ?? 'zh';
  return homeBannerData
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
          :class="{ 'banner-bg': true, 'use-dark-style': !item.bgDark }"
          :src="(theme === 'dark' && item.bgDark) || item.bg!"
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
                <p v-if="item.subtitle" class="subtitle">{{ item.subtitle }}</p>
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
