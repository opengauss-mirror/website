<script setup lang="ts">
import { computed, onMounted, provide, ref, useTemplateRef } from 'vue';
import { useData, useRoute, useRouter } from 'vitepress';
import { useElementSize } from '@vueuse/core';
import { canonicalPagePath } from '@/shared/page-language';
import { data as pageLangMap } from '@/shared/pages-url-list-loader.data';
import { useScreen } from '~@/composables/useScreen';
import { useCommon } from '@/stores/common';
import { useI18n } from '~@/i18n';
import headerData from '~@/data/header/content-bridge';

import logoLight from '~@/assets/logo.svg';
import logoDark from '~@/assets/logo_dark.svg';
import { OHeader, OHeaderLanguageSwitcher, OHeaderMobile, OHeaderTheme, NavItemT } from '@opendesign-plus/components';
import HeaderTools from './HeaderTools.vue';

const { frontmatter, lang, params } = useData();
const { lePadV } = useScreen();
const router = useRouter();
const route = useRoute();
const commonStore = useCommon();
const i18n = useI18n();

/**
 * 首帧阶段标记：SSG 构建期没有浏览器环境，useScreen 的宽度是写死的桌面初值（1440），
 * 因此产物里恒定预渲染桌面 header（v-else 分支）；真实视口宽度要等 hydration 后
 * onMounted 里才能拿到，手机上就会先画一帧被窄屏压扁的桌面导航。
 * 该标记用于在这段时间撑起一条移动端占位横条（见模板 .header-ssr-shell 与
 * 样式里 html.js 的门控），保证任何时刻 DOM 里只有一份 header，语义与 SEO 不受影响。
 */
const hydrated = ref(false);
onMounted(() => {
  hydrated.value = true;
});

const headerRef = useTemplateRef('headerRef');
const headerMobileRef = useTemplateRef('headerMobileRef');
const headerWrap = computed(() => {
  const activeHeader = lePadV.value ? headerMobileRef.value : headerRef.value;
  return activeHeader?.$el.querySelector('.header-wrap');
});
const logo = computed(() => (commonStore.theme === 'light' ? logoLight : logoDark));
const navData = computed(() => headerData.nav[lang.value as 'zh' | 'en']);
const activeIndex = computed(() => {
  const navData = headerData.nav[lang.value as 'zh' | 'en'] as NavItemT[];

  const normalizePath = (value: string) => {
    let path = value.split(/[?#]/)[0];
    if (!path.startsWith('/')) return '';
    path = path.replace(/\/index\.html$/, '/').replace(/\.html$/, '/');
    if (!path.endsWith('/')) path += '/';
    return path.replace(/\/{2,}/g, '/');
  };

  const currentPath = normalizePath(route.path);
  if (currentPath === '/' || currentPath === `/${lang.value}/`) return '';

  const matchHref = (href?: string) => {
    if (!href?.startsWith('/')) return false;
    const hrefPath = normalizePath(href);
    return hrefPath !== `/${lang.value}/` && (currentPath === hrefPath || currentPath.startsWith(hrefPath));
  };

  const traverse = (items: any[]): boolean => {
    for (const item of items) {
      if (matchHref(item.href)) return true;
      if (item.children && traverse(item.children)) return true;
    }
    return false;
  };

  for (const nav of navData) {
    const n = nav as any;
    if (n.id === frontmatter.value.navId) {
      return n.id;
    }
    if (matchHref(n.href)) {
      return n.id;
    }
    if (n.children && traverse(n.children)) {
      return n.id;
    }
    if (n.shortcut && traverse(n.shortcut)) {
      return n.id;
    }
  }
  return '';
});

const { height } = useElementSize(headerWrap);

const availableLangOptions = computed(() => {
  if (/^\/(?:zh|en)\/(?:events|user-practice)\//.test(route.path)) {
    return [];
  }
  if (/^\/(?:zh|en)\/sig\/[^/]+/.test(route.path)) {
    return headerData.langOptions;
  }
  const langs = pageLangMap[canonicalPagePath(route.path)] || [lang.value];
  return headerData.langOptions.filter((option) => langs.includes(option.id));
});

provide('availableLangOptions', availableLangOptions);

const isSimpleHeader = computed(
  () => params.value?.sig || frontmatter.value?.goBackUrl || frontmatter.value.category === 'events' || frontmatter.value.category === 'news' || frontmatter.value.category === 'blog'
);

const headerTitle = computed(() => {
  if (params.value?.sig) {
    return params.value.sig;
  }
  if (frontmatter.value.category === 'events') {
    return '活动列表';
  }
  if (frontmatter.value.category === 'news') {
    return i18n.value.common.COMMON_CONFIG.NEWS;
  }
  if (frontmatter.value.category === 'blog') {
    return i18n.value.common.COMMON_CONFIG.BLOG;
  }
  if (frontmatter.value.goBackUrl) {
    return frontmatter.value.title;
  }
  return '';
});

const goBack = () => {
  if (frontmatter.value?.goBackUrl) {
    router.go(frontmatter.value.goBackUrl);
    return;
  }
  if (frontmatter.value.category === 'events') {
    router.go(`/${lang.value}/events/list/`);
    return;
  }
  if (frontmatter.value.category === 'news') {
    router.go(`/${lang.value}/news/`);
    return;
  }
  if (frontmatter.value.category === 'blog') {
    router.go(`/${lang.value}/blogs/`);
    return;
  }
};

const goHome = () => router.go(`/${lang.value}/`);

const changeTheme = (val: 'light' | 'dark') => commonStore.setTheme(val);

const changeLanguage = ({ id }: { id: string }) => {
  if (lang.value === id) return;
  const { pathname, search } = window.location;
  const newHref = pathname.replace(`/${lang.value}/`, `/${id}/`);
  router.go(newHref + search);
};

defineExpose({
  height,
});
</script>

<template>
  <!--
    移动端首帧占位横条：只在 <=pad_v 可见（样式控制），预渲染产物里就存在，
    用于填补「桌面分支被 CSS 藏掉」到「hydration 换上 OHeaderMobile」之间的空窗。
    刻意不带 nav / 链接 / data-cms，纯视觉占位；hydrated 置真后即从 DOM 移除。
  -->
  <div v-if="!hydrated" class="header-ssr-shell" aria-hidden="true"></div>
  <OHeaderMobile
    v-if="lePadV"
    ref="headerMobileRef"
    :active-index="activeIndex"
    :is-simple-header="isSimpleHeader"
    :header-title="headerTitle"
    :logo="logo"
    :nav-data="navData"
    data-cms="header:nav"
    @go-back="goBack"
    @go-home="goHome"
  >
    <template #toolbar>
      <HeaderTools />
    </template>
    <template #tool>
      <!-- 语言 -->
      <OHeaderLanguageSwitcher
        :disabled="availableLangOptions.length <= 1"
        :options="headerData.langOptions"
        type="mobile"
        @change="changeLanguage"
        :data-cms="lang === 'zh' ? 'header:lang_options' : undefined"
      />
      <!-- 皮肤 -->
      <OHeaderTheme type="mobile" :theme="commonStore.theme" @change="changeTheme" />
    </template>
  </OHeaderMobile>
  <OHeader v-else ref="headerRef" class="header-desktop" community="openGauss" :logo="logo" :nav-data="navData" :active-index="activeIndex" @go-home="goHome" data-cms="header:nav">
    <template #toolbar>
      <HeaderTools />
    </template>
  </OHeader>
</template>

<style lang="scss" scoped>
/*
 * ===== 首帧防闪（SSG 预渲染恒为桌面分支，缘由见 script 里的 hydrated 注释） =====
 * 1) html.js .header-desktop —— 窄屏下先把预渲染的桌面 header 藏掉，杜绝「被压扁的桌面导航」
 *    画出来；hydration 后 v-if 换成 OHeaderMobile，桌面分支已从 DOM 移除，本规则不会误伤。
 * 2) .header-ssr-shell —— 藏掉后到 hydration 之间补一条同高占位横条，避免顶部空一截。
 * 断点 '<=pad_v'(840) 与 useScreen.lePadV 同源，改一处必须同步另一处。
 * html.js 由 head 内同步脚本 public/check-dark-mode-v2.js 打在 <html> 上：禁用 JS 的访客
 * 不进本门控，仍直接显示预渲染的桌面 header（导航链接不被隐藏），行为与改造前一致。
 */
html.js .header-desktop {
  @include respond('<=pad_v') {
    display: none;
  }
}

.header-ssr-shell {
  display: none;
}

html.js .header-ssr-shell {
  @include respond('<=pad_v') {
    background-color: var(--o-color-fill2);
    backdrop-filter: blur(5px);
    box-shadow: var(--o-shadow-1);
    align-items: center;
    position: fixed;
    z-index: 999;
    display: flex;
    top: 0;
    right: 0;
    left: 0;
    height: 56px; // 与 OHeaderMobile 的 --o-header-height 同高，替换时不产生位移
    padding: 0 var(--o-gap-4);
  }
}

header :deep(.o-tag) {
  border-radius: 4px !important;
}

:deep(.header .other-tool .o-theme-switcher) {
  margin-top: 24px;
}

:deep(.header-simple .header-title) {
  font-size: 18px !important;
  line-height: 26px !important;
}

:deep(.opengauss.nav-content) {
  --sub-gap: 24px;
  @include respond('<=laptop_s') {
    --sub-gap: 16px;
  }
}

@mixin grid-header-nav-layout($container-cols: 2) {
  .item-sub {
    flex: 1;
    .content-container {
      display: grid;
      grid-template-columns: repeat($container-cols, 1fr);
      gap: var(--sub-gap);
    }
    .content-item {
      width: 100% !important;
    }
    &:not(:first-child) {
      margin-left: var(--sub-gap);
    }
  }
}

// 下载
:deep(.opengauss.nav-content.download) {
  @include grid-header-nav-layout();
}

// 开发
:deep(.opengauss.nav-content.development) {
  @include grid-header-nav-layout(4);
}

// 文档
:deep(.opengauss.nav-content.document) {
  @include grid-header-nav-layout(4);
}

// 学习
:deep(.opengauss.nav-content.learn) {
  @include grid-header-nav-layout();
}

// 支持
:deep(.opengauss.nav-content.approve) {
  @include grid-header-nav-layout(1);
}

// 社区
:deep(.opengauss.nav-content.community) {
  @include grid-header-nav-layout();
}

// 动态
:deep(.opengauss.nav-content.update) {
  @include grid-header-nav-layout();
}

:deep(.opengauss.nav-content .content-item) {
  margin: 0;
}

.header-tool {
  display: flex;
  align-items: center;
  height: 100%;
  .source-code {
    margin-left: var(--header-tool-gap);
  }
  .header-lang {
    margin-left: var(--header-tool-gap);
  }
  .o-theme-switcher {
    margin-left: var(--header-tool-gap);
  }
  .login {
    height: 100%;
    display: flex;
    align-items: center;
    margin-left: var(--header-tool-gap);
    .o-icon {
      --icon-size: 24px;
    }
    :deep(.info-wrap) {
      margin: 5px 0 !important;
    }
  }
}
</style>
