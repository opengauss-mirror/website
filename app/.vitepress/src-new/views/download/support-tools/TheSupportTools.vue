<script setup lang="ts">
import { ODialog, OIcon, OIconChevronRight, OLink, OOption, ORadio, ORadioGroup, OScroller, OSelect, OTag, OToggle } from '@opensig/opendesign';
import supportToolsContent from '#content/tools';
import type { SupportToolCategoryT, SupportToolItemT } from '#content/tools';
import { useLocale } from '~@/composables/useLocale';
import { computed, ref } from 'vue';
import { useCommon } from '~@/stores/common';
import { useScreen } from '~@/composables/useScreen';
import AppSection from '~@/components/AppSection.vue';

const { gtPadV } = useScreen();
const { isZh, t } = useLocale();

/** 当前语言下的工具分类列表（分类 + 分类下工具） */
const toolCategories = computed<SupportToolCategoryT[]>(() => (isZh.value ? supportToolsContent.zh : supportToolsContent.en));

/** 分类 ID → 分类名，用于把工具的 iden 字段渲染成人类可读的分类标签 */
const typeIdNameMap = computed(() => {
  return toolCategories.value.reduce((map, category) => map.set(category.id, category.name), new Map<string, string>());
});

// 所有工具的类型(id和名称)，首位为「全部」
const toolTypes = computed(() => [{ label: t('common.COMMON_CONFIG.ALL'), value: 'all' }, ...toolCategories.value.map((category) => ({ label: category.name, value: category.id }))]);

// 当前选择的工具类型
const selectedType = ref(toolTypes.value[0].value);

// 筛选后的工具列表
const filteredTools = computed<SupportToolItemT[]>(() => {
  if (selectedType.value === 'all') {
    // 筛选全部工具类型，直接把所有工具分类下的 children 取出来打平成一个 array
    return toolCategories.value.flatMap((category) => category.children);
  }
  // 只返回选定工具类型下的children
  const selectedCategory = toolCategories.value.find((category) => category.id === selectedType.value);
  return selectedCategory ? selectedCategory.children : [];
});

const commonStore = useCommon();
const isDark = computed(() => commonStore.theme === 'dark');

const showDialog = ref(false);
/** 移动端点击工具项后，在弹窗中展示详情的工具 */
const selectedItem = ref<SupportToolItemT>();
const onClickTool = (item: SupportToolItemT) => {
  selectedItem.value = item;
  showDialog.value = true;
};
</script>

<template>
  <AppSection :title="$t('common.COMMON_CONFIG.SUPPORTTOOLS')" data-cms="list">
    <div class="tools-type">
      <p class="label">{{ $t('tools.TOOL_TYPE') }}</p>
      <OScroller v-if="gtPadV" show-type="hover" disabled-y>
        <ORadioGroup v-model="selectedType" style="--radio-group-gap: 8px">
          <ORadio
            v-for="item in toolTypes"
            :key="item.value"
            :value="item.value"
            v-analytics="{
              properties: {
                module: 'download',
                level1: t('tools.TOOL_CENTER'),
                level2: t('common.COMMON_CONFIG.SUPPORTTOOLS'),
                level3: $t('tools.TOOL_TYPE'),
                target: item.label,
              },
            }"
          >
            <template #radio="{ checked }">
              <OToggle :checked="checked">{{ item.label }}</OToggle>
            </template>
          </ORadio>
        </ORadioGroup>
      </OScroller>
      <OSelect v-else v-model="selectedType">
        <OOption v-for="item in toolTypes" :key="item.value" :value="item.value" :label="item.label"></OOption>
      </OSelect>
    </div>
    <div v-if="gtPadV" :class="{ container: true, dark: isDark }">
      <div
        class="item"
        v-for="item in filteredTools"
        :key="item.name"
        v-analytics.catchBubble="{
          properties: {
            module: 'download',
            level1: t('tools.TOOL_CENTER'),
            level2: t('common.COMMON_CONFIG.SUPPORTTOOLS'),
          },
        }"
      >
        <h3>{{ item.name }}</h3>
        <OTag variant="outline">{{ typeIdNameMap.get(item.iden) }}</OTag>
        <p class="desc">{{ item.desc }}</p>
        <div class="links">
          <OLink
            :href="item.address"
            target="_blank"
            rel="noopener noreferrer"
            color="primary"
            v-analytics.bubble.addUrl="(ev: any) => ({
              to: ev.currentTarget.href,
              level3: item.name,
              target: $t('tools.SOURCE_CODE_ADDR'),
            })"
            >{{ $t('tools.SOURCE_CODE_ADDR') }}</OLink
          >
          <OLink
            :href="item.guide"
            target="_blank"
            rel="noopener noreferrer"
            color="primary"
            v-analytics.bubble.addUrl="(ev: any) => ({
              to: ev.currentTarget.href,
              level3: item.name,
              target: $t('tools.OPERATION_GUIDE'),
            })"
            >{{ $t('tools.OPERATION_GUIDE') }}</OLink
          >
        </div>
      </div>
    </div>
    <template v-else>
      <div class="mobile-tool-item" @click="onClickTool(item)" v-for="item in filteredTools" :key="item.name">
        <p>{{ item.name }}</p>
        <OIcon><OIconChevronRight /></OIcon>
      </div>
    </template>
    <ODialog v-model:visible="showDialog" size="medium" style="--dlg-radius: 4px">
      <div v-if="selectedItem" class="support-tools-dlg-content">
        <p class="item-name">{{ selectedItem.name }}</p>
        <OTag variant="outline">{{ typeIdNameMap.get(selectedItem.iden) }}</OTag>
        <p class="desc">{{ selectedItem.desc }}</p>
        <div class="links">
          <OLink :href="selectedItem.address" target="_blank" rel="noopener noreferrer" color="primary">{{ $t('tools.SOURCE_CODE_ADDR') }}</OLink>
          <OLink :href="selectedItem.guide" target="_blank" rel="noopener noreferrer" color="primary">{{ $t('tools.OPERATION_GUIDE') }}</OLink>
        </div>
      </div>
    </ODialog>
  </AppSection>
</template>
<style lang="scss">
.o-toggle:not(.o-toggle-disabled):not(.o-toggle-checked) {
  --toggle-size: 32px;
  --toggle-padding: 3px 15px;
  --toggle-radius: 4px;
  max-height: 32px;
  color: var(--o-color-info1);
  --toggle-bg-color: var(--o-color-fill1);
  --toggle-bg-color-hover: var(--o-color-control2-light);
  @include text1;

  &.active {
    background-color: transparent;
    border: 1px solid var(--o-color-primary1);
  }
}

.support-tools-dlg-content {
  width: 100vh;
  .item-name {
    @include h2;
    margin-bottom: 8px;
  }
  .o-tag-label {
    @include text2;
  }
  .desc {
    @include text2;
    color: var(--o-color-info3);
    margin-top: 12px;
    margin-bottom: 21px;
  }
  .links {
    display: flex;
    flex-direction: column;
  }
  .o-link {
    @include h3;
    &:last-child {
      margin-top: 26px;
    }
  }
}
</style>
<style lang="scss" scoped>
.o-scroller {
  --scroller-padding: 28px 0;
  width: 0;
  flex-grow: 1;
}

.mobile-tool-item {
  align-self: stretch;
  border-radius: 4px;
  padding: 13px;
  background-color: var(--o-color-fill2);
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 12px;
  @include text2;

  .o-icon {
    font-size: 32px;
  }
}

.tools-type {
  display: flex;
  align-items: center;
  background: var(--o-color-fill2);
  padding: 0 var(--o-r-gap-6);
  border-radius: 4px;
  width: 100%;
  max-width: 100%;

  @include respond('<=pad_v') {
    display: block;
    padding: 16px 12px;
    margin-top: 16px;
  }

  .label {
    margin-right: 40px;
    white-space: nowrap;
    @include respond('<=pad_v') {
      margin-bottom: 8px;
    }
  }
}

.o-radio-group {
  width: fit-content;
  flex-wrap: nowrap;
}

.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  column-gap: var(--o-r-gap-6);
  row-gap: var(--o-r-gap-6);
  margin-top: var(--o-r-gap-6);
  width: 100%;

  --item-bg-1: url('~@/assets/category/download/supporttools/tool-bg1_light.png');
  --item-bg-2: url('~@/assets/category/download/supporttools/tool-bg2_light.png');
  --item-bg-3: url('~@/assets/category/download/supporttools/tool-bg3_light.png');
  --item-bg-4: url('~@/assets/category/download/supporttools/tool-bg4_light.png');

  &.dark {
    --item-bg-1: url('~@/assets/category/download/supporttools/tool-bg1_dark.png');
    --item-bg-2: url('~@/assets/category/download/supporttools/tool-bg2_dark.png');
    --item-bg-3: url('~@/assets/category/download/supporttools/tool-bg3_dark.png');
    --item-bg-4: url('~@/assets/category/download/supporttools/tool-bg4_dark.png');
  }

  .item {
    padding: var(--o-r-gap-5) var(--o-r-gap-6);
    background-color: var(--o-color-fill2);
    background-size: cover;
    height: 216px;
    position: relative;
    border-radius: 4px;

    &:nth-child(4n + 1) {
      background-image: var(--item-bg-1);
    }
    &:nth-child(4n + 2) {
      background-image: var(--item-bg-2);
    }
    &:nth-child(4n + 3) {
      background-image: var(--item-bg-3);
    }
    &:nth-child(4n + 4) {
      background-image: var(--item-bg-4);
    }

    transition: box-shadow 0.2s ease-in-out;

    @include hover {
      box-shadow: var(--o-shadow-2);
    }

    h3 {
      font-weight: 500;
      @include h3;
    }

    .o-tag {
      --o-tag-font-color_active: inherit;
      &:active {
        border: 1px solid var(--tag-bd-color);
      }
      margin-top: 8px;
      @include tip2;
    }

    .desc {
      margin-top: 24px;
      @include tip1;
    }

    .links {
      margin-top: 38px;
      display: flex;
      position: absolute;
      bottom: 24px;
      left: 32px;

      .o-link {
        @include tip1;
        &:first-child {
          margin-right: 32px;
        }
      }
    }
  }
}
</style>
