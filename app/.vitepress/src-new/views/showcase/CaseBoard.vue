<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue';
import { OButton, ODateRangePicker, OIcon, OIconSearch, OInput, OOption, OSearch, OSelect, OPagination, OTag, OToggle, useScreen, OIconChevronRight } from '@opensig/opendesign';

import showCaseData, { filterCategory, ShowCaseData } from '~@/data/showcase';
import { data as showcaseZhList } from '~@/data/showcase/showcase-zh.data';
import { data as showcaseEnList } from '~@/data/showcase/showcase-en.data';
import { useLocale } from '~@/composables/useLocale';

import AppEmpty from '~@/components/AppEmpty.vue';
import IconOutLink from '~icons/app-new/icon-out-link.svg';

import cardBgLight from '~@/assets/category/showcase/case-card-bg.png';
import cardBgDark from '~@/assets/category/showcase/case-card-bg-dark.png';

const { t, isZh } = useLocale();
const { lePadV, isPhone } = useScreen();
/** 日期面板挂到时间筛选行内（同 /zh/blogs/），否则面板被传送到 body、scoped 样式覆盖不到 */
const timeFilterRef = useTemplateRef('timeFilterRef');

const caseListAll = computed<ShowCaseData[]>(() => (isZh.value ? showcaseZhList : showcaseEnList));

/**
 * 行业分类（全部 + 各行业），只保留当前语言案例数据里真实出现的行业：
 * 新增行业（政府 / 交通 / AI场景）目前只有中文案例，英文镜像页补齐前英文站不出现空 chip。
 */
const categories = computed(() => {
  const present = new Set(caseListAll.value.map((item) => item.industry).filter(Boolean));
  return filterCategory.filter((item) => present.has(item.type) || present.has(item.typeEn));
});

/** 当前选中的分类下标：0 全部，1~N 对应 categories */
const activeIndex = ref(0);
const keyWord = ref('');
/** 时间筛选：ODateRangePicker 非受控 + change 事件（该版本受控模式提交有缺陷） */
const dateStartTs = ref<number | null>(null);
const dateEndTs = ref<number | null>(null);
const toTs = (v: unknown, endOfDay = false): number | null => {
  if (v === null || v === undefined || v === '') {
    return null;
  }
  if (typeof v === 'number') {
    return v;
  }
  const ts = new Date(`${String(v).replace(/\//g, '-').slice(0, 10)}T${endOfDay ? '23:59:59' : '00:00:00'}`).getTime();
  return Number.isNaN(ts) ? null : ts;
};
const onDateChange = (start?: unknown, end?: unknown) => {
  dateStartTs.value = toTs(start);
  dateEndTs.value = toTs(end, true);
};
const onDateClear = () => {
  dateStartTs.value = null;
  dateEndTs.value = null;
};

const page = ref(1);
const pageSize = ref(12);

/** 首页楼层「查看更多」带 ?industry=N 进入时定位对应分类 tab */
onMounted(() => {
  const matched = window.location.search.match(/industry=(\d+)/);
  if (!matched) {
    return;
  }
  // 链接里的下标是首页楼层 tab 的位置（对应 showCaseData.category 11 类），
  // 列表页分类表更长，按行业名换算成本地分类表的下标
  const target = showCaseData.category[Number(matched[1]) - 1];
  if (!target) {
    return;
  }
  const index = categories.value.findIndex((item) => item.typeEn === target.typeEn);
  if (index >= 0) {
    activeIndex.value = index + 1;
  }
});

/** 按 分类 -> 关键词 -> 时间范围 逐级过滤（时间取 md 的 git 最后提交时间） */
const filteredList = computed<ShowCaseData[]>(() => {
  let list = caseListAll.value;

  if (activeIndex.value > 0) {
    const category = categories.value[activeIndex.value - 1];
    const tag = isZh.value ? category?.type : category?.typeEn;
    if (tag) {
      list = list.filter((item) => item.industry === tag);
    }
  }

  const keyword = keyWord.value.trim();
  if (keyword) {
    list = list.filter((item) => [item.title, item.company, item.summary, item.industry].some((field) => field?.includes(keyword)));
  }

  const start = dateStartTs.value;
  const end = dateEndTs.value;
  if (start !== null || end !== null) {
    list = list.filter((item) => {
      const modified = item.lastModified;
      if (typeof modified !== 'number') {
        return false;
      }
      if (start !== null && modified < start) {
        return false;
      }
      if (end !== null && modified > end) {
        return false;
      }
      return true;
    });
  }

  return list;
});

const pagedList = computed(() => filteredList.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));

watch([activeIndex, keyWord, dateStartTs, dateEndTs], () => {
  page.value = 1;
});

/** 案例详情链接（OButton 设 href 后渲染为 <a>，跳转交给浏览器原生行为） */
const caseHref = (path: string) => `/${path.replace('index', '')}`;
</script>

<template>
  <section class="case-board">
    <div class="case-board__filter">
      <div class="case-board__filter-top">
        <div ref="timeFilterRef" class="case-board__time-filter">
          <span class="case-board__label">{{ t('showcase.TIME') }}</span>
          <ODateRangePicker :popup-wrapper="timeFilterRef" class="case-board__date" size="large" clearable no-responsive @change="onDateChange" @clear="onDateClear" />
        </div>
        <!-- 手机段（≤600）：行业筛选改用 OSelect 下拉，与搜索拼进同一个控件框（对齐 /zh/blogs/ 的 .blogs-filter） -->
        <div class="case-board__search-box">
          <template v-if="isPhone">
            <OSelect v-model="activeIndex" class="case-board__select" size="large" trigger="click" variant="outline">
              <OOption :label="t('showcase.ALL')" :value="0" />
              <OOption v-for="(item, i) in categories" :key="item.id" :label="isZh ? item.type : item.typeEn" :value="i + 1" />
            </OSelect>
            <OInput v-model="keyWord" class="case-board__input" size="large" clearable :placeholder="t('showcase.SEARCH_PLACEHOLDER')">
              <template #prefix>
                <OIcon><OIconSearch /></OIcon>
              </template>
            </OInput>
          </template>
          <OSearch v-else v-model="keyWord" class="case-board__search" :placeholder="t('showcase.SEARCH_PLACEHOLDER')" />
        </div>
      </div>
      <div class="case-board__divider" />
      <div class="case-board__category">
        <span class="case-board__label case-board__label--strong">{{ t('showcase.CATEGORY') }}</span>
        <div class="case-board__toggles">
          <OToggle :checked="activeIndex === 0" @click="activeIndex = 0">{{ t('showcase.ALL') }}</OToggle>
          <OToggle
            v-for="(item, i) in categories"
            :key="item.id"
            :checked="activeIndex === i + 1"
            @click="activeIndex = i + 1"
          >
            {{ isZh ? item.type : item.typeEn }}
          </OToggle>
        </div>
      </div>
    </div>

    <AppEmpty v-if="!filteredList.length">{{ t('common.Not_Found') }}</AppEmpty>
    <div v-else class="case-board__grid">
      <article v-for="item in pagedList" :key="item.path" class="case-card">
        <img class="case-card__bg case-card__bg--light" :src="cardBgLight" alt="" />
        <img class="case-card__bg case-card__bg--dark" :src="cardBgDark" alt="" />
        <div class="case-card__main">
          <h3 class="case-card__title">{{ item.company || item.title }}</h3>
          <OTag v-if="item.industry" class="case-card__tag" variant="outline">{{ item.industry }}</OTag>
          <p class="case-card__summary">{{ item.summary }}</p>
        </div>
        <div class="case-card__actions">
          <OButton v-if="item.detail" variant="text" :href="caseHref(item.path)" target="_blank" rel="noopener noreferrer">
            <span>{{ t('showcase.DETAIL') }}</span>
            <template #suffix>
              <OIcon><OIconChevronRight /></OIcon>
            </template>
          </OButton>
          <OButton v-if="item.officialPath" variant="text" :href="item.officialPath" target="_blank" rel="noopener noreferrer">
            <span>{{ t('showcase.WEBSITE') }}</span>
            <template #suffix>
              <OIcon><IconOutLink /></OIcon>
            </template>
          </OButton>
        </div>
      </article>
    </div>

    <ClientOnly v-if="filteredList.length > pageSize">
      <OPagination
        v-model:page="page"
        v-model:page-size="pageSize"
        class="case-board__pagination"
        :simple="lePadV"
        :total="filteredList.length"
        :page-sizes="[12, 24, 48]"
        :layout="['total', 'pagesize', 'pager', 'jumper']"
      />
    </ClientOnly>
  </section>
</template>

<style lang="scss" scoped>
.case-board {
  width: var(--o-r-grid-section-width);
  margin: 0 auto;
  padding-top: var(--o-r-gap-6);
  padding-bottom: var(--o-r-gap-10);
  display: flex;
  flex-direction: column;
  gap: var(--o-r-gap-6);
}

/* ---------------- 筛选区 ---------------- */
.case-board__filter {
  display: flex;
  flex-direction: column;
  gap: var(--o-r-gap-4);
  padding: var(--o-r-gap-5) var(--o-r-gap-6);
  background-color: var(--o-color-fill2);
  border-radius: var(--o-radius-xs);
}

.case-board__filter-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--o-r-gap-6);
}

.case-board__time-filter {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--o-r-gap-6);

  @include respond('pad_v') {
    min-width: 0;
  }
}

.case-board__label {
  flex: none;
  font-size: var(--o-r-font_size-text1);
  line-height: var(--o-r-line_height-text1);
  color: var(--o-color-info1);

  &--strong {
    font-weight: 500;
  }
}

.case-board__date {
  width: 320px;

  /* 601~840 与搜索框同行：固定 320px 会撑破筛选卡，改为随列宽伸缩（上限仍取桌面态 320px） */
  @include respond('pad_v') {
    flex: 1 1 auto;
    width: auto;
    max-width: 320px;
    min-width: 0;
  }

  :deep(label.o-input-wrap) {
    padding-left: 0;
  }

  :deep(.o_box-main) {
    padding-top: var(--o-r-gap-2);
    padding-bottom: var(--o-r-gap-2);
    padding-left: var(--o-r-gap-4);
    padding-right: var(--o-r-gap-4);
  }

  :deep(.o_input-suffix-icon) {
    --icon-size: var(--o-icon_size_control-m);
  }
}

.case-board__search {
  width: 320px;

  @include respond('pad_v') {
    width: auto;
    max-width: 320px;
    min-width: 0;

    /* OSearch 内部输入框宽度写死在 --search-input-width: 320px，不覆盖会撑出容器 */
    --search-input-width: 100%;
  }
}

/* 搜索槽位：桌面/平板段只是透明外壳（display: contents，让 OSearch 继续做 filter-top 的直接 flex 项），
   手机段变成「行业下拉 + 搜索」共用的控件框 */
.case-board__search-box {
  display: contents;

  @include respond('phone') {
    display: flex;
    align-items: stretch;
    width: 100%;
    height: var(--o-control_size-l);
    box-sizing: border-box;
    overflow: hidden;
    background-color: var(--o-color-fill2);
    border: 1px solid var(--o-color-control1);
    border-radius: var(--o-radius-xs);
  }
}

/* 手机段的行业下拉：贴左，右侧以竖线隔开搜索框（同 .blogs-filter-select 里的 .o-select） */
.case-board__select {
  @include respond('phone') {
    flex: none;
    width: 40%;
    height: auto;
    min-height: 0;
    border: none;
    border-right: 1px solid var(--o-color-control1);
    border-radius: 0;
    --select-bg-color: var(--o-color-fill2);
    --select-bg-color-hover: var(--o-color-fill2);
    --select-bg-color-focus: var(--o-color-fill2);
    --select-icon-size: var(--o-icon_size-m);
  }
}

/* 手机段的搜索输入：占满剩余宽度，外框描边交给父级控件框 */
.case-board__input {
  @include respond('phone') {
    flex: 1;
    min-width: 0;
    height: auto;
    --_box-bg-color: var(--o-color-fill2);
    --_box-bg-color-hover: var(--o-color-fill2);
    --_box-bg-color-focus: var(--o-color-fill2);

    :deep(.o_box-main) {
      border: none;
    }

    :deep(.o_input-prefix .o-icon),
    :deep(.o-icon) {
      font-size: var(--o-icon_size-m);
    }
  }
}

.case-board__divider {
  height: 1px;
  background-color: var(--o-color-control4);
}

.case-board__category {
  display: flex;
  align-items: center;
  gap: var(--o-r-gap-7);
}

.case-board__toggles {
  display: flex;
  flex-wrap: wrap;
  gap: var(--o-r-gap-2);

  /* 设计稿选择块：4px 圆角、4/16 内边距，选中态描边+主色文字为组件默认 */
  .o-toggle {
    --toggle-radius: var(--o-radius_control-xs);
    --toggle-padding: var(--o-r-gap-1) var(--o-r-gap-4);
  }
}

/* ---------------- 案例卡片 ---------------- */
.case-board__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--o-r-gap-6);

  @include respond('pad_h') {
    grid-template-columns: repeat(2, 1fr);
  }
  @include respond('<=pad_v') {
    grid-template-columns: 1fr;
  }
}

.case-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--o-r-gap-5);
  padding: var(--o-r-gap-5) var(--o-r-gap-6);
  background-color: var(--o-color-fill2);
  border-radius: var(--o-radius-xs);
  overflow: hidden;
}

/* 右下渐变折线装饰，铺满卡片；深浅色各一张，随 html.dark 切换 */
.case-card__bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  user-select: none;

  &--dark {
    display: none;
  }
}

.case-card__main {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--o-r-gap-2);
}

.case-card__title {
  margin: 0;
  font-size: var(--o-r-font_size-h3);
  line-height: var(--o-r-line_height-h3);
  font-weight: 600;
  color: var(--o-color-info1);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.case-card__tag {
  align-self: flex-start;
  --tag-height: var(--tag-text-height);
  box-sizing: content-box;
  --tag-padding: 3px 12px;
  --tag-bg-color: transparent;
  --tag-bd-color: var(--o-color-control4);
  --tag-color: var(--o-color-info1);
}

.case-card__summary {
  /* 标签到摘要间距放宽到 24px（设计稿），叠加 gap 后补足 */
  margin: calc(var(--o-r-gap-5) - var(--o-r-gap-2)) 0 0;
  font-size: var(--o-r-font_size-text1);
  line-height: var(--o-r-line_height-text1);
  height: calc(var(--o-r-line_height-text1) * 2);
  color: var(--o-color-info3);
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.case-card__actions {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--o-r-gap-5);

  .o-btn {
    --btn-color: var(--o-color-info2);
    --btn-color-hover: var(--o-color-info1);
    --btn-color-active: var(--o-color-info1);
  }
}

/* ---------------- 分页 ---------------- */
.case-board__pagination {
  --pagination-radius: 4px;
  --pagination-item-bg-color: transparent;
  align-self: flex-end;
}

/* 深色模式换用专属深色卡片底图 */
.dark {
  .case-card__bg--light {
    display: none;
  }
  .case-card__bg--dark {
    display: block;
  }
}

/* 手机段（≤600）：筛选区改成 /zh/blogs/ 同宽下 .blogs-filter 的排布 ——
   时间独占一行，行业筛选（OSelect）与搜索拼成同一个控件框再占一行 */
@include respond('phone') {
  .case-board__filter-top {
    flex-direction: column;
    align-items: stretch;
    gap: var(--o-gap-5);
  }
  .case-board__time-filter {
    gap: var(--o-gap-4);
  }
  .case-board__date {
    width: 100%;
    max-width: 100%;
  }
  /* 手机段两个月历上下堆叠（同 .blogs-filter-item 的处理），避免左右并排被压满整屏。
     面板由 popup-wrapper 挂在这一行容器下，不在 .case-board__date 内，故覆盖写在此层 */
  .case-board__time-filter {
    :deep(.o-date-range-panel-body) {
      flex-direction: column;
    }
  }
  /* 行业筛选已由下拉接管，选择块与其标题行、分隔线一并收起 */
  .case-board__divider,
  .case-board__category {
    display: none;
  }
}
</style>
