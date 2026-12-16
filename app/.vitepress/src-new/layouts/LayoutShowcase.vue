<script setup lang="ts">
import { useData } from 'vitepress';
import { OBreadcrumb, OBreadcrumbItem, OTag } from '@opensig/opendesign';
import { OMarkdown } from '@opendesign-plus/components';

import { useLocale } from '~@/composables/useLocale';

import headerDecor from '@/assets/category/news/light.png';
import headerDecorDark from '@/assets/category/news/dark.png';
import { storeToRefs } from 'pinia';
import { useCommon } from '@/stores/common';

const { frontmatter } = useData();
const { t, locale } = useLocale();

const { isDark } = storeToRefs(useCommon());
</script>

<template>
  <div class="layout-showcase">
    <OBreadcrumb class="case-crumb">
      <OBreadcrumbItem :href="`/${locale}/user-practice/`">
        {{ t('common.COMMON_CONFIG.USERPRACTICE') }}
      </OBreadcrumbItem>
      <OBreadcrumbItem>{{ frontmatter.title }}</OBreadcrumbItem>
    </OBreadcrumb>

    <article class="case-card">
      <header class="case-card__header">
        <img class="case-card__decor" :src="isDark ? headerDecorDark : headerDecor" alt="" />
        <div class="case-card__heading">
          <h1 class="case-card__title">{{ frontmatter.title }}</h1>
          <div v-if="frontmatter.industry" class="case-card__tags">
            <OTag class="case-card__tag" variant="outline">{{ frontmatter.industry }}</OTag>
          </div>
        </div>
        <p v-if="frontmatter.summary" class="case-card__summary">{{ frontmatter.summary }}</p>
      </header>
      <div class="case-card__body">
        <OMarkdown class="case-content" :disableH2="true">
          <Content />
        </OMarkdown>
      </div>
    </article>
  </div>
</template>

<style lang="scss" scoped>
.layout-showcase {
  width: var(--o-r-grid-section-width);
  margin: 0 auto;
  padding-top: var(--o-r-gap-6);
  padding-bottom: var(--o-r-gap-10);
}

.case-crumb {
  margin-bottom: var(--o-r-gap-5);
  --breadcrumb-color-hover: var(--o-color-primary1);
  --breadcrumb-color-active: var(--o-color-primary1);
  --breadcrumb-color-selected: var(--o-color-primary1);
}

.case-card {
  display: flex;
  flex-direction: column;
  gap: var(--o-r-gap-6);
  background-color: var(--o-color-fill2);
  border-radius: var(--o-radius-xs);
  overflow: hidden;
}

.case-card__header {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--o-r-gap-4);
  padding: var(--o-r-gap-6);
  overflow: hidden;
}

/* 头部右侧渐变装饰图：贴右缘、垂直居中，超出卡片部分由 overflow 裁切 */
.case-card__decor {
  position: absolute;
  top: 50%;
  right: 0;
  transform: translateY(calc(-50% - 1px));
  height: 180px;
  width: auto;
  max-width: none;
  pointer-events: none;
  user-select: none;
}

.case-card__heading {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--o-r-gap-2);
}

.case-card__title {
  margin: 0;
  font-size: var(--o-r-font_size-h1);
  line-height: var(--o-r-line_height-h1);
  font-weight: 600;
  color: var(--o-color-info1);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.case-card__tags {
  display: flex;
  align-items: center;
  gap: var(--o-r-gap-4);
}

.case-card__tag {
  --tag-height: var(--tag-text-height);
  box-sizing: content-box;
  --tag-padding: 3px 12px;
  --tag-bg-color: transparent;
  --tag-bd-color: var(--o-color-control4);
  --tag-color: var(--o-color-info1);
}

.case-card__summary {
  position: relative;
  margin: 0;
  font-size: var(--o-r-font_size-text1);
  line-height: var(--o-r-line_height-text1);
  color: var(--o-color-info2);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.case-card__body {
  padding: 0 var(--o-r-gap-6) var(--o-r-gap-6);
}

@include respond('<=pad_v') {
  .case-crumb,
  .case-card__decor {
    display: none;
  }
  .case-card__title {
    white-space: normal;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }
}
</style>

<style lang="scss">
/* OMarkdown 增强层样式（非 scoped：作用到组件内部渲染的 DOM） */
.case-content {
  /* 卡片自身已带白底与内边距，去掉组件默认的内容区底板与留白 */
  .o-markdown-content {
    padding: 0;
    background-color: transparent;
    border-radius: 0;
  }

  /* 设计稿图片卡片：内边距 12px */
  .o-md-img {
    padding: var(--o-r-gap-3);
  }

  .o-md-svg {
    padding: var(--o-r-gap-3);
  }

  /* 正文首元素上边距由 hideFirstElementMarginTop 归零，这里兜底首个 h2 */
  h2:first-child {
    margin-top: 0;
  }

  /* 图文并排（个别案例页使用）：文字在左、配图贴右 */
  .img-right {
    display: flex;
    flex-wrap: wrap;
    gap: var(--o-r-gap-4);
    align-items: center;
    justify-content: space-between;

    img,
    .o-md-img {
      max-width: 360px;
      margin-left: auto;
    }

    .o-md-img img {
      width: 100%;
    }
  }

  /* 合作伙伴 logo 墙：描边圆角卡片，两枚 logo 以竖线分隔 */
  .logo {
    display: inline-flex;
    align-items: center;
    gap: var(--o-r-gap-4);
    padding: var(--o-r-gap-3);
    background-color: var(--o-color-fill2);
    border: 1px solid var(--o-color-control4);
    border-radius: var(--o-radius-xs);

    /* logo 已在卡片内：只去掉 OMarkdown 图片增强的二次描边与内距，
       放大交互（光标 / hover 蒙版 / 阴影 / 放大图标 / 点击预览）与正文普通图片保持一致 */
    .o-md-img {
      padding: 0;
      border: none;
      margin: 0;
    }

    img:not(.o-md-img-icon-zoom) {
      width: auto;
      background-color: #ffffff;
      height: 100px;

      /* 放大图标与点击预览由 OMarkdown 按「渲染宽 >= 216px」判定：窄长比 logo（如 248x120 按
         height:100 换算只有 206.7px）会被判为不可放大，导致同一面墙里两张 logo 表现不一致。
         给 216px 下限并用 contain 装原图——只补留白、不拉伸；下限只在放大图标会出现的 >pad_v 段
         生效，避免窄屏下两枚 216px 的 logo 撑破卡片 */
      @include respond('>pad_v') {
        min-width: 216px;
        object-fit: contain;
      }

      @media (max-width: 768px) {
        height: 60px;
      }
    }

    /* 相邻 logo 间竖线分隔：分隔线画在 ::before 上，而不是 border-left ——
       OMarkdown 的图片卡片自带 4px 圆角，border 会沿圆角弯掉；绝对定位的 1px 矩形不受圆角影响。
       裸 img 是被替换元素，不生成 ::before，且本身无圆角，故仍用 border-left（仅水合前生效） */
    .o-md-img + .o-md-img {
      position: relative;
      padding-left: var(--o-r-gap-4);

      &::before {
        content: '';
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        width: 1px;
        background-color: var(--o-color-control4);
      }
    }

    img + img {
      padding-left: var(--o-r-gap-4);
      border-left: 1px solid var(--o-color-control4);
    }
  }

  /* 表格型正文（cloud-table 手写 table，保留旧版列宽约定） */
  .cloud-table {
    tr {
      border: 1px solid var(--o-color-control4);

      td:nth-of-type(1) {
        width: 20%;
        border-right: 1px solid var(--o-color-control4);
      }
    }
  }
}

.dark .case-content .o-md-img img {
  filter: brightness(80%) grayscale(20%) contrast(1.2);
}
</style>
