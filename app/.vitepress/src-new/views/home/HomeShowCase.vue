<script lang="ts" setup>
import { ref, computed, Directive, watch, onMounted, onUnmounted } from 'vue';
import { OIcon, OFigure, ODivider, OLink, OScroller, ODropdown, ODropdownItem, OIconEllipsis } from '@opensig/opendesign';
import { useLocale } from '~@/composables/useLocale';
import { useScreen } from '~@/composables/useScreen';
import AppSection from '~@/components/AppSection.vue';
import IconChevronRight from '~icons/app-new/icon-chevron-right.svg';
import showCaseData, { ShowCaseData } from '~@/data/showcase';
import { data as showcaseZhList } from '~@/data/showcase/showcase-zh.data';
import { data as showcaseEnList } from '~@/data/showcase/showcase-en.data';
import { storeToRefs } from 'pinia';
import { useCommon } from '@/stores/common';
import { useOverflowChildren } from '~@/composables/useOverflowChildren';

defineEmits(['result']);

const { t, isZh, locale } = useLocale();
const { isPhone, size } = useScreen();
const { theme } = storeToRefs(useCommon());

const userCase = ref<HTMLElement>();
const caseCategories = showCaseData.category;
const activeTab = ref(caseCategories[0].id);

const tabs = ref();
const activeWidth = ref();
const activeLeft = ref();

// 案列列表改用占位元素撑开父元素高度，父元素不再写死高度
type PlaceholderShowcaseT = Partial<ShowCaseData> & { id: string };

const isPlaceholder = (showcase: ShowCaseData | PlaceholderShowcaseT): showcase is PlaceholderShowcaseT =>
  typeof showcase.id === 'string' && showcase.id.startsWith('placeholder_');

const padArray = (caseArray: ShowCaseData[]) => {
  if (caseArray.length === 4) {
    return caseArray;
  }

  return [...caseArray, ...Array.from({ length: 4 - caseArray.length }, (_, idx) => ({ id: `placeholder_${idx}` }) as PlaceholderShowcaseT)];
};

// -------------------- 获取案例数据（构建时由 createContentLoader 从 user-practice md 页面提取） --------------------
const caseData = computed(() => {
  const data = locale.value === 'zh' ? showcaseZhList : showcaseEnList;
  return data.reduce(
    (acc, curr) => {
      if (!curr.id) return acc;
      if (acc[curr.id]) {
        acc[curr.id].push(curr);
      } else {
        acc[curr.id] = [curr];
      }
      return acc;
    },
    {} as Record<string, ShowCaseData[]>
  );
});

/**
 * 案例跳转地址。
 *
 * detail 为 true 才有站内详情页；detail 为 false 的案例正文为空，构建时已被
 * srcExclude（scripts/filter-empty-practice.ts）排除，拼 `/${path}` 会 404，
 * 因此兜底到企业官网 officialPath。
 */
const caseLink = (item: ShowCaseData | PlaceholderShowcaseT) => {
  if (isPlaceholder(item)) {
    return `javascript:void 0`;
  }
  return item.detail ? `/${item.path}` : item.officialPath || `/${item.path}`;
};

// -------------------- tab切换动效 --------------------
const init = () => {
  activeWidth.value = tabs.value?.children[activeTab.value].offsetWidth + 'px';
  activeLeft.value = tabs.value?.children[activeTab.value].offsetLeft + 'px';
};

// -------------------- 自动切换tab --------------------
const timer = ref();
const changeCase = () => {
  activeTab.value === caseCategories.length - 1 ? (activeTab.value = 0) : activeTab.value++;
  init();
};
const setCaseInterval = () => {
  timer.value = setInterval(changeCase, 500000);
  init();
};
const clearCaseInterval = () => {
  clearInterval(timer.value);
};

// -------------------- 点击切换tab --------------------
/**
 * 选中 tab 后将其滚动进可视区。
 * show-more 按钮悬浮在滚动容器右侧会遮挡尾部 tab，滚动时需要避开其宽度。
 */
const scrollTabIntoView = (index: number) => {
  const container = document.querySelector('#scrollTab > .o-scroller-container') as HTMLElement | null;
  const tabEl = tabs.value?.children[index] as HTMLElement | undefined;
  if (!container || !tabEl) return;
  const moreWidth = (document.querySelector('#scrollTab .show-more-tabs') as HTMLElement | null)?.offsetWidth ?? 0;
  const containerRect = container.getBoundingClientRect();
  const tabRect = tabEl.getBoundingClientRect();
  if (tabRect.left < containerRect.left) {
    container.scrollTo({ left: container.scrollLeft + tabRect.left - containerRect.left, behavior: 'smooth' });
  } else if (tabRect.right + moreWidth > containerRect.right) {
    container.scrollTo({ left: container.scrollLeft + tabRect.right + moreWidth - containerRect.right, behavior: 'smooth' });
  }
};

const changeTab = (val: number) => {
  activeTab.value = val;
  // 移动端最后一个tab看不见，需要选中的时候tab自动滑动到出现
  scrollTabIntoView(val);
  init();
};

watch(() => size.width, init);

onMounted(() => {
  try {
    if (userCase.value) {
      setCaseInterval();
      userCase.value.addEventListener('mouseover', clearCaseInterval);
      //鼠标移出继续
      userCase.value.addEventListener('mouseout', setCaseInterval);
    }
  } catch (error: any) {
    console.error(error);
  }
});
onUnmounted(() => {
  timer.value.clearInterval;
  userCase.value?.removeEventListener('mouseover', clearCaseInterval);
  userCase.value?.removeEventListener('mouseout', setCaseInterval);
});

const vSvgColor: Directive<HTMLElement> = {
  mounted(el, binding) {
    const svg = el.querySelectorAll(binding.value || 'svg');
    if (svg?.length) {
      svg.forEach((item) => {
        item.setAttribute('fill', 'currentColor');
      });
    }
  },
};

const tabsRef = ref<HTMLDivElement>();
const scrollerContainerRef = computed(() => tabsRef.value?.parentElement);

const { overflowChildren } = useOverflowChildren(scrollerContainerRef, (el) => el.querySelectorAll('li.item-tab') as NodeListOf<HTMLElement>, 0.9);
const rightOverflowTabs = computed(() => {
  const tabEls = tabs.value ? Array.from<HTMLElement>(tabs.value.children) : [];
  return overflowChildren.value
    .filter((item) => item.types.includes('right'))
    .map((item) => {
      return {
        // 直接按元素反查下标：overflowChildren 里可能混有左侧裁剪的项，按数量倒推会错位
        index: tabEls.indexOf(item.target),
        label: item.target.textContent!.trim(),
      };
    });
});
const selectedOverflowTabIndex = computed<number>({
  set(index) {
    activeTab.value = index as number;
    // 从下拉列表选中溢出的 tab 后，tab 列表要滚动到该 tab 出现
    scrollTabIntoView(index as number);
    init();
  },
  get() {
    return activeTab.value;
  },
});
</script>
<template>
  <AppSection
    ref="containerRef"
    :title="t('home.USER_TITLE')"
    class="user-case"
    :footer="t('common.VIEW_MORE')"
    :footer-href="`/${locale}/user-practice/?industry=${activeTab + 1}`"
    v-show="isZh"
  >
    <div ref="userCase">
      <OScroller :disabled-y="true" id="scrollTab" show-type="hover">
        <div class="tab" ref="tabsRef">
          <ul class="tab-list" :class="{ 'tab-list-more': rightOverflowTabs.length }" ref="tabs">
            <li v-for="(tab, i) in caseCategories" :key="i" class="item-tab" :class="{ 'item-tab-active-mb': activeTab === i }" @click="changeTab(i)">
              <OIcon class="nav-item-icon" v-svg-color="'path'">
                <component :is="tab.icon"> </component>
              </OIcon>
              <span>{{ isZh ? tab.type : tab.typeEn }}</span>
            </li>
            <div class="item-tab-active" :style="{ width: activeWidth, left: activeLeft }"></div>
          </ul>
        </div>
        <ODropdown class="show-more-tabs" option-wrap-class="home-showcase-tab-dropdown" v-show="rightOverflowTabs?.length" option-position="br">
          <OIcon><OIconEllipsis /></OIcon>
          <template #dropdown>
            <ODropdownItem
              v-for="item in rightOverflowTabs"
              :key="item.label"
              :label="item.label"
              :value="item.index"
              @click="selectedOverflowTabIndex = item.index"
            >
              <p style="box-sizing: border-box; min-width: 136px; padding: 0 12px; font-size: 14px">{{ item.label }}</p>
            </ODropdownItem>
          </template>
        </ODropdown>
      </OScroller>
      <template v-for="(cat, idx) in caseCategories" :key="cat.id">
        <div class="content" v-show="activeTab === idx">
          <ul class="case-list">
            <template v-for="(item, i) in padArray(caseData[cat.typeEn]?.slice(0, 4) ?? [])" :key="caseLink(item as ShowCaseData)">
              <li flex="0 0 100%" class="item-case" :class="{ 'is-placeholder': isPlaceholder(item) }">
                <ODivider v-if="i !== 0" />
                <OLink :href="caseLink(item as ShowCaseData)" target="_blank" rel="noopener noreferrer" class="item-link">
                  <div class="item-title">
                    <p class="company">{{ item.company ?? '_' }}</p>
                    <OIcon class="company-icon" v-svg-color><IconChevronRight /></OIcon>
                  </div>
                  <p class="summary">{{ item.summary ?? '_' }}</p>
                </OLink>
              </li>
            </template>
          </ul>
          <div v-if="!isPhone" class="case-img">
            <OFigure :src="theme === 'light' ? cat.img : cat.img_dark" colorful class="right-img" />
          </div>
        </div>
      </template>
    </div>
  </AppSection>
</template>

<style>
.home-showcase-tab-dropdown .o-dropdown-item {
  --dropdown-item-radius: 4px;
}
</style>

<style scoped lang="scss">
.o-link-normal {
  --link-color: var(--o-color-info1);
}
// show-more 按钮宽度（按钮与 tab 列表预留的避让宽度共用）
#scrollTab {
  --show-more-width: 48px;
  @include respond('<=pad_v') {
    --show-more-width: 32px;
  }
}
.show-more-tabs {
  cursor: pointer;
  position: absolute;
  right: 0;
  top: 0;
  height: 100%;
  background-color: var(--o-color-fill1);
  @include hover {
    color: var(--o-color-primary1);
  }
  z-index: 100;
  width: var(--show-more-width);
  display: flex;
  align-items: center;
  justify-content: center;
  &::before {
    content: '';
    position: absolute;
    left: -8px;
    top: 0;
    width: 8px;
    height: 100%;
    background: linear-gradient(90deg, rgba(var(--o-grey-9), 0) 0%, rgb(var(--o-grey-9)) 100%);
    opacity: 0.1;
  }
}
.tab {
  text-align: center;
}
.tab-list {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  background-color: rgb(var(--o-grey-3));
  padding: 6px;
  border-radius: 4px;
  white-space: nowrap;
  position: relative;
  @include respond('<=laptop_s') {
    padding: 4px 6px;
  }
  // show-more 按钮悬浮遮挡滚动区右侧，溢出时给列表尾部预留按钮宽度，保证最后一个 tab 也能完整滚出来
  &.tab-list-more {
    padding-right: var(--show-more-width);
  }
}
.item-tab {
  --item-gap: 8px;
  &:not(:last-child) {
    margin-right: var(--item-gap);
  }
  display: flex;
  align-items: center;
  @include text2;
  color: var(--o-color-info1);
  border-radius: var(--o-radius-xs);
  cursor: pointer;
  z-index: 2;
  @include hover {
    color: var(--o-color-primary1);
  }
  padding: 8px 16px;
  @include respond('laptop_s') {
    padding: 4px 12px;
  }
  @include respond('pad_h') {
    padding: 4px 8px;
  }
  @include respond('<=pad_v') {
    --item-gap: 16px;
    @include text2;
    color: var(--o-color-info2);
    padding: 0;
    cursor: pointer;
  }
}

:deep(.o-scrollbar-x) {
  --scrollbar-x-top: calc(100% + 4px);
}
.nav-item-icon {
  margin-right: 8px;
  @include h2;
}
.item-tab-active {
  position: absolute;
  height: 40px;
  left: 6px;
  color: var(--o-color-primary1);
  background-color: var(--o-color-fill2);
  box-shadow: 0 3px 8px 0 rgba(0, 0, 0, 0.08);
  border-radius: 4px;
  z-index: 1;
  transition: left 0.2s cubic-bezier(0.2, 0, 0, 1);
  @include respond('laptop_s') {
    height: 30px;
  }
  @include respond('pad_h') {
    height: 30px;
  }
}
.item-tab-active-mb {
  color: var(--o-color-primary1);
}

.content {
  width: 100%;
  background: linear-gradient(226.57deg, rgba(230, 230, 255, 0.8) 7%, rgba(255, 255, 255, 0.8) 56%, rgba(241, 245, 254, 0.8) 96%);
  border-radius: var(--o-radius-xs);
  margin-top: 32px;
  position: relative;
  display: flex;
  &::after {
    content: '';
    position: absolute;
    width: 8px;
    height: 100%;
    left: 0;
    top: 0;
    z-index: 9;
    background-image: linear-gradient(135deg, rgb(184, 137, 251), rgb(125, 50, 234) 100%);
    border-radius: var(--o-radius-xs);
  }
}

:root.dark .content {
  background: unset;
  background-color: rgb(36, 36, 39);
}

.case-list {
  width: 52%;
  margin-left: 48px;
  padding: 32px 0 40px;
  .o-divider {
    --o-divider-gap: var(--o-r-gap-5) 0 var(--o-r-gap-5);
    --o-divider-color: rgba(var(--o-grey-14), 0.1);
  }
}
.item-case {
  cursor: pointer;
  @include hover {
    .company {
      color: var(--o-color-link1);
    }
  }

  &.is-placeholder {
    visibility: hidden;
    pointer-events: none;
  }
}
.item-link {
  display: block;
  width: 100%;
  padding: 0;
}
.item-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .company {
    @include h2;
    color: var(--o-color-info1);
    font-weight: 500;
    @include text-truncate(1);
  }
  .company-icon {
    font-size: var(--o-r-font_size-h1);
  }
}
.summary {
  @include text1;
  color: var(--o-color-info2);
  margin-top: var(--o-r-gap-3);
  @include text-truncate(1);
}

.case-img {
  width: 48%;
  margin-left: 72px;
  text-align: center;
}
.right-img {
  width: 520px;
}

.o-col {
  min-width: 0;
}

@include respond('laptop_s') {
  .content {
    margin-top: 24px;
    &::after {
      width: 12px;
    }
  }
  .case-list {
    width: 48%;
    margin-left: 36px;
    padding: 24px 0 32px;
  }
  .case-img {
    width: 38%;
    margin-left: auto;
  }
  .right-img {
    width: 100%;
  }
}

@include respond('<=pad') {
  .tab-list {
    padding: 4px;
  }
  // .item-tab {
  //   padding: 4px 20px;
  // }
  .case-list {
    width: 48%;
    margin-left: 36px;
    padding: 24px 0;
  }
  .case-img {
    width: 40%;
    margin-left: auto;
  }
  .right-img {
    width: 100%;
  }
  .content {
    margin-top: 24px;
    &::after {
      width: 12px;
    }
  }
}

@include respond('<=pad_v') {
  .nav-item-icon {
    width: 16px;
    margin-right: 4px;
  }
  .case-img {
    width: 47%;
    margin-left: auto;
  }
  .right-img {
    width: 100%;
  }
  .content {
    margin-top: 16px;
    &::after {
      width: 8px;
    }
  }
  .case-list {
    width: 47%;
    margin-left: 16px;
    padding: 12px 0;
  }
  .item-title {
    .company {
      @include h3;
    }
  }
}

@media screen and (max-width: 840px) {
  .tab {
    height: 26px;
  }
  .tab-list {
    background-color: transparent;
    padding: 0;
    white-space: nowrap;
  }
  .nav-item-icon {
    display: none;
  }
  .item-tab-active {
    display: none;
  }
  .item-tab-active-mb {
    color: var(--o-color-primary1);
    background-color: transparent;
    box-shadow: none;
    position: relative;
    &::after {
      content: '';
      position: absolute;
      display: block;
      width: 16px;
      height: 2px;
      left: 50%;
      transform: translateX(-50%);
      bottom: -4px;
      background-color: var(--o-color-primary1);
      border-radius: 1px;
    }
  }
}

@include respond('phone') {
  .title {
    margin-bottom: 12px;
  }
  .content {
    margin-top: 16px;
    &::after {
      width: 8px;
    }
  }
  .case-list {
    width: 100%;
    margin-left: 8px;
    padding: 12px 0;
    .o-divider {
      --o-divider-color: rgba(var(--o-grey-14), 0.1);
    }
  }
  .item-link {
    &:hover {
      color: var(--o-color-info2);
    }
    &:active {
      color: var(--o-color-info2);
    }
  }
  .item-title {
    padding: 0 16px 0 8px;
    .company {
      @include text2;
    }
  }
  .summary {
    padding: 0 16px 0 8px;
    @include tip1;
  }
}
</style>
