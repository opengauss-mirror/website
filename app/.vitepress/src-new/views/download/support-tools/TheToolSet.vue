<script setup lang="ts">
import {
  OButton,
  OIcon,
  OLink,
  OOption,
  OPopover,
  ORadio,
  ORadioGroup,
  OSelect,
  OToggle,
  OCollapse,
  OCollapseItem,
  DataTableColumnT,
} from '@opensig/opendesign';
import TagFilter from '~@/components/TagFilter.vue';
import TheTable from '~@/components/TheTable.vue';
import AppSection from '~@/components/AppSection.vue';
import { CombinationMatrix } from '~@/utils/combination-matrix';
import type { FilterSpecItemT } from '~@/utils/combination-matrix';
import IconCopy from '~icons/app/icon-copy2.svg';
import IconQuestion from '~icons/app/icon-question-mark.svg';
import versionMetas from '~@/data/download/content-bridge';
import { getCookie } from '~@/utils/common';
import { oaReport } from '@opendesign-plus/plugins/analytics';
import { useData } from 'vitepress';
import { computed, nextTick, ref, shallowRef, watch } from 'vue';
import { useCopyFeedback } from '~@/composables/useCopyFeedback';
import { useScreen } from '~@/composables/useScreen';
import { useI18n } from 'vue-i18n';
import type { CSSProperties } from 'vue';
import type { DownloadLangT, DownloadLocalizedPackagesT, DownloadPackageItemT, DownloadVersionMetaT } from '~@/@types/type-download';

type ToolSetVersionT = DownloadVersionMetaT & { data: DownloadLocalizedPackagesT };

/** 工具中心只收录新版布局（数据为 { zh, en } 软件包列表）的版本 */
const toolSetVersions = versionMetas.filter(
  (meta): meta is ToolSetVersionT => Boolean(meta.newLayout) && meta.data !== undefined && !Array.isArray(meta.data)
);

const { gtPadV } = useScreen();
const { lang } = useData();
const { t } = useI18n();
const { copyText } = useCopyFeedback();

// 版本筛选
const versions = toolSetVersions.map((meta) => ({ label: 'openGauss ' + meta.name, value: meta.name }));
const currentVersion = ref(versions[0]?.value ?? '');
const tableFilter = ref<{ prop: string; value: (string | number)[] }>();

const onTableFilterChange = (payload: { prop: string; value: (string | number)[] }) => {
  tableFilter.value = payload;
};

/** 取版本元信息在当前语言下的扁平软件包列表 */
function localizedPackages(meta: ToolSetVersionT | undefined): DownloadPackageItemT[] {
  const activeLang: DownloadLangT = lang.value === 'en' ? 'en' : 'zh';
  return meta?.data[activeLang] ?? [];
}

const currentVersionTools = computed(() => localizedPackages(toolSetVersions.find((meta) => meta.name === currentVersion.value)).filter((pkg) => pkg.category === 'openGauss Tools'));

// 表格布局由当前版本数据的实际结构决定（按工具类型分组的新格式 / 扁平的旧格式），不依赖 versions 列表的排列顺序
const isGroupedByType = computed(() => currentVersionTools.value.length > 0 && currentVersionTools.value.every((item) => Boolean(item.type)));

/** 与当前选中架构、OS 相容的工具包 */
const archOsFilteredTools = computed(() => currentVersionTools.value.filter((tool) => tool.architecture === activeArchitecture.value && tool.os === activeOs.value));

/** 再叠加表格列筛选（如按工具类型）后的可见行 */
const visibleTools = computed(() => {
  const filter = tableFilter.value;
  if (!filter || filter.value.length === 0) {
    return archOsFilteredTools.value;
  }
  const selectedValues = new Set(filter.value);
  return archOsFilteredTools.value.filter((tool) => selectedValues.has((tool as Record<string, unknown>)[filter.prop] as string | number));
});

/** 工具类型列的筛选项 */
const toolTypeOptions = computed(() => [...new Set(archOsFilteredTools.value.map((tool) => tool.type).filter(Boolean))]);

const onVersionChanged = () => {
  resetActiveTags();
  reportVersionSelect();
};

// 架构筛选
const architectureList = computed(() => [
  ...new Set(currentVersionTools.value.map((tool) => tool.architecture).filter((value): value is string => Boolean(value))),
]);
const activeArchitecture = ref('');

// OS筛选
const osList = computed(() => [
  ...new Set(currentVersionTools.value.map((tool) => tool.os).filter((value): value is string => Boolean(value))),
]);
const activeOs = ref('');

// 重置为相容的架构 / OS 组合：OS 取所选架构下的第一条数据，避免初始就落在无结果的组合上
const resetActiveTags = () => {
  activeArchitecture.value = architectureList.value[0] || '';
  const matched = currentVersionTools.value.find((tool) => tool.architecture === activeArchitecture.value);
  activeOs.value = matched?.os || osList.value[0] || '';
};
resetActiveTags();

// 由当前版本工具数据构建的「架构 × OS」选项邻接矩阵
const filterMatrix = computed(() => {
  const filterSpecList: FilterSpecItemT[] = [];
  if (architectureList.value.length) {
    filterSpecList.push({ name: 'architecture', options: architectureList.value });
  }
  if (osList.value.length) {
    filterSpecList.push({ name: 'os', options: osList.value });
  }
  const matrix = new CombinationMatrix(filterSpecList);
  for (const tool of currentVersionTools.value) {
    if (tool.architecture && tool.os) {
      matrix.addEdges(tool.architecture, tool.os);
    }
  }
  return matrix;
});

// 某筛选项能否与当前选中的架构、OS 同时组合
const isAvailable = (tag: string) => filterMatrix.value.has([activeArchitecture.value, activeOs.value], tag);

const tableColumns = computed<DataTableColumnT[]>(() => {
  if (isGroupedByType.value) {
    const filterOptions = toolTypeOptions.value.map((item) => ({ label: item, value: item }));
    return [
      {
        key: 'type',
        label: t('download.TABLE_HEAD[0]'),
        width: 200,
        filter: { multiple: true, optionsFn: () => filterOptions },
      },
      { key: 'name', label: t('download.TABLE_HEAD[5]'), width: 300 },
      { key: 'description', label: t('download.TABLE_HEAD[6]'), width: 360 },
      { key: 'size', label: t('download.TABLE_HEAD[1]'), width: 150 },
      { key: 'sha_code', label: t('download.TABLE_HEAD[3]'), minWidth: 150 },
      { key: 'download', label: t('download.TABLE_HEAD[2]'), minWidth: 150 },
    ];
  }
  return [
    { key: 'name', label: t('download.TABLE_HEAD[0]') },
    { key: 'size', label: t('download.TABLE_HEAD[1]') },
    { key: 'sha_code', label: t('download.TABLE_HEAD[3]'), minWidth: 150 },
    { key: 'download', label: t('download.TABLE_HEAD[2]') },
  ];
});

/** 分组布局时首列（工具类型列）补右侧分隔线，扁平布局无特殊样式 */
const cellStyle = computed(() => {
  if (isGroupedByType.value) {
    return ({ columnIndex }: { columnIndex: number }): CSSProperties =>
      columnIndex === 0 ? { borderRight: 'var(--el-table-border)' } : {};
  }
  return {} as CSSProperties;
});

// 分组行（如 DataKit）展开 / 收起状态：筛选数据重算后恢复展开
const isGroupedRowExpanded = ref(false);
const tableRef = ref<{ handleTableRef: (fn: (elTable: { toggleRowExpansion: (row: unknown, expanded: boolean) => void }) => void) => void }>();
const lastExpandedRow = shallowRef<DownloadPackageItemT>();
watch(archOsFilteredTools, async () => {
  if (isGroupedRowExpanded.value) {
    await nextTick();
    expandGroupedRow(lastExpandedRow.value);
  }
});
const expandGroupedRow = (row?: DownloadPackageItemT) => {
  if (!row) return;
  lastExpandedRow.value = row;
  isGroupedRowExpanded.value = !isGroupedRowExpanded.value;
  tableRef.value?.handleTableRef((elTable) => {
    elTable.toggleRowExpansion(row, isGroupedRowExpanded.value);
  });
};

// 下载埋点
const collectDownloadData = (name: string) => {
  const { href } = window.location;
  const downloadTime = new Date();
  const _U_T_ = getCookie('_U_T_') || 'notLog';
  oaReport('download', {
    profileType: 'download',
    origin: href,
    softwareName: name,
    softwareArchitecture: activeArchitecture.value,
    softwareOs: activeOs.value,
    downloadTime,
    _U_T_,
  });
};

// 版本选择埋点
const reportVersionSelect = () => {
  oaReport('click', {
    module: 'download',
    level1: t('tools.TOOL_CENTER'),
    level2: t('tools.TOOLSET'),
    level3: t('download.VERSION'),
    target: currentVersion.value,
  });
};
</script>

<template>
  <AppSection :title="$t('tools.TOOLSET')">
    <div class="card">
      <!-- 版本选择 -->
      <TagFilter v-if="gtPadV" class="architecture-box" :label="$t('download.VERSION')">
        <OSelect v-model="currentVersion" @change="onVersionChanged">
          <OOption v-for="ver in versions" :label="ver.label" :value="ver.value" :key="ver.value"></OOption>
        </OSelect>
      </TagFilter>
      <template v-else>
        <p class="mobile-filter-label">{{ $t('download.VERSION') }}</p>
        <OSelect v-model="currentVersion" @change="onVersionChanged">
          <OOption v-for="ver in versions" :label="ver.label" :value="ver.value" :key="ver.value"></OOption>
        </OSelect>
      </template>
      <!-- 架构选择 -->
      <TagFilter v-if="gtPadV" :label="$t('download.ARCHITECTURE')">
        <ORadioGroup v-model="activeArchitecture" style="--radio-group-gap: 8px">
          <ORadio
            v-for="item in architectureList"
            :key="item"
            :value="item"
            :disabled="!isAvailable(item)"
            v-analytics="{
              properties: { module: 'download', level1: t('tools.TOOL_CENTER'), level2: t('tools.TOOLSET'), level3: t('download.ARCHITECTURE'), target: item },
            }"
          >
            <template #radio="{ checked, disabled }">
              <OToggle :checked="checked" :disabled="disabled">{{ item }}</OToggle>
            </template>
          </ORadio>
        </ORadioGroup>
      </TagFilter>
      <template v-else>
        <p class="mobile-filter-label">{{ $t('download.ARCHITECTURE') }}</p>
        <ORadioGroup v-model="activeArchitecture" style="--radio-group-gap: 8px">
          <ORadio v-for="item in architectureList" :key="item" :value="item" :disabled="!isAvailable(item)">
            <template #radio="{ checked, disabled }">
              <OToggle :checked="checked" :disabled="disabled">{{ item }}</OToggle>
            </template>
          </ORadio>
        </ORadioGroup>
      </template>
      <!-- os选择 -->
      <TagFilter v-if="gtPadV" class="os-box" :label="$t('download.OS')">
        <ORadioGroup v-model="activeOs" style="--radio-group-gap: 8px">
          <ORadio
            v-for="item in osList"
            :key="item"
            :value="item"
            :disabled="!isAvailable(item)"
            v-analytics="{
              properties: { module: 'download', level1: t('tools.TOOL_CENTER'), level2: t('tools.TOOLSET'), level3: t('download.OS'), target: item },
            }"
          >
            <template #radio="{ checked, disabled }">
              <OToggle :checked="checked" :disabled="disabled">{{ item }}</OToggle>
            </template>
          </ORadio>
        </ORadioGroup>
      </TagFilter>
      <template v-else>
        <p class="mobile-filter-label">{{ $t('download.OS') }}</p>
        <OSelect v-model="activeOs">
          <OOption v-for="item in osList" :disabled="!isAvailable(item)" :label="item" :value="item" :key="item"></OOption>
        </OSelect>
      </template>
      <!-- 表格 -->
      <TheTable
        :header-cell-style="{ backgroundColor: 'var(--o-color-control3-light)' }"
        ref="tableRef"
        :cell-style="cellStyle"
        v-if="gtPadV"
        :children-type="isGroupedByType ? 'span' : 'collapse'"
        :columns="tableColumns"
        :data="visibleTools"
        row-key="name"
        @filter-change="onTableFilterChange"
      >
        <!-- 软件包类型 -->
        <template #td_name="{ row }">
          <p style="display: inline-flex; align-items: center">
            <span>{{ row.name }}</span>
            <OPopover v-if="row.name?.includes('noLSE')" position="top" trigger="hover">
              <template #target>
                <OIcon>
                  <IconQuestion />
                </OIcon>
              </template>
              <p class="lse-content">支持ARMv8.1以下芯片，适配飞腾2000和鲲鹏916平台（LSE即大型系统扩展指令集从ARMv8.1开始引入，ARMv8.1以下芯片不支持该特性）</p>
            </OPopover>
          </p>
        </template>
        <!-- 完整性校验 -->
        <template #td_sha_code="{ row }">
          <OLink
            v-if="row.sha_code"
            tag="button"
            @click="copyText(row.sha_code, $event)"
            v-analytics="{
              properties: {
                module: 'download',
                level1: t('tools.TOOL_CENTER'),
                level2: t('tools.TOOLSET'),
                level3: row.name,
                target: 'SHA256',
              },
            }"
          >
            SHA256
            <template #suffix>
              <OIcon><IconCopy /></OIcon>
            </template>
          </OLink>
          <div v-else></div>
        </template>
        <!-- 软件包下载 -->
        <template #td_download="{ row }">
          <div v-if="row.children?.length"></div>
          <template v-else>
            <OButton
              round="pill"
              size="small"
              :disabled="row.children?.length"
              :href="row.down_url"
              @click="collectDownloadData(row.name)"
              variant="outline"
              color="primary"
              v-analytics="{
                properties: {
                  module: 'download',
                  level1: t('tools.TOOL_CENTER'),
                  level2: t('tools.TOOLSET'),
                  level3: row.name,
                  target: $t('download.BTN_TEXT'),
                },
              }"
            >
              {{ $t('download.BTN_TEXT') }}
            </OButton>
          </template>
        </template>
        <!-- 软件包描述 -->
        <template #td_description="{ row }">
          <p class="table-description-cell">{{ row.description }}</p>
        </template>
      </TheTable>
      <template v-else-if="!isGroupedByType">
        <!-- 移动端布局（扁平工具列表） -->
        <div class="mobile-download-item-card" v-for="item in archOsFilteredTools" :key="item.name">
          <p class="item-name">{{ item.name }}</p>
          <p class="desc" v-if="item.name?.includes('noLSE')">
            支持ARMv8.1以下芯片，适配飞腾2000和鲲鹏916平台（LSE即大型系统扩展指令集从ARMv8.1开始引入，ARMv8.1以下芯片不支持该特性）
          </p>
          <div class="info">
            <p>{{ $t('download.TABLE_HEAD[1]') }}</p>
            <p>{{ item.size }}</p>
            <p>{{ $t('download.TABLE_HEAD[3]') }}</p>
            <OLink tag="button" @click="copyText(item.sha_code, $event)">
              SHA256
              <template #suffix>
                <OIcon><IconCopy /></OIcon>
              </template>
            </OLink>
            <p>{{ $t('download.TABLE_HEAD[2]') }}</p>
            <OLink :href="item.down_url" tag="button" @click="collectDownloadData(item.name)" color="primary">
              {{ $t('download.BTN_TEXT') }}
            </OLink>
          </div>
        </div>
      </template>
    </div>

    <!-- 新版移动端布局（按工具类型分组折叠） -->
    <template v-if="!gtPadV && isGroupedByType">
      <div v-for="tool in archOsFilteredTools" :key="tool.type ?? tool.name" class="card" style="padding: 0">
        <OCollapse>
          <OCollapseItem :title="tool.type" :value="tool.type ?? tool.name">
            <template v-if="tool.children?.length">
              <div v-for="item in tool.children" :key="item.name" class="mobile-download-item-card">
                <p class="item-name">{{ item.name }}</p>
                <p class="tool-type-description">{{ item.description }}</p>
                <div class="info" style="padding-top: 12px">
                  <p>{{ $t('download.TABLE_HEAD[1]') }}</p>
                  <p>{{ item.size }}</p>
                  <p>{{ $t('download.TABLE_HEAD[3]') }}</p>
                  <OLink tag="button" @click="copyText(item.sha_code, $event)">
                    SHA256
                    <template #suffix>
                      <OIcon><IconCopy /></OIcon>
                    </template>
                  </OLink>
                  <p>{{ $t('download.TABLE_HEAD[2]') }}</p>
                  <OLink :href="item.down_url" tag="button" @click="collectDownloadData(item.name)" color="primary">
                    {{ $t('download.BTN_TEXT') }}
                  </OLink>
                </div>
              </div>
            </template>
            <div v-else class="mobile-download-item-card">
              <p class="item-name">{{ tool.name }}</p>
              <p class="tool-type-description">{{ tool.description }}</p>
              <div class="info" style="margin-top: 12px">
                <p>{{ $t('download.TABLE_HEAD[1]') }}</p>
                <p>{{ tool.size }}</p>
                <p>{{ $t('download.TABLE_HEAD[3]') }}</p>
                <OLink tag="button" @click="copyText(tool.sha_code, $event)">
                  SHA256
                  <template #suffix>
                    <OIcon><IconCopy /></OIcon>
                  </template>
                </OLink>
                <p>{{ $t('download.TABLE_HEAD[2]') }}</p>
                <OLink :href="tool.down_url" tag="button" @click="collectDownloadData(tool.name)" color="primary">
                  {{ $t('download.BTN_TEXT') }}
                </OLink>
              </div>
            </div>
          </OCollapseItem>
        </OCollapse>
      </div>
    </template>
  </AppSection>
</template>

<style lang="scss" scoped>
.o-link-normal {
  --link-color: var(--o-color-info1);
}
.el-table {
  --el-table-row-hover-bg-color: var(--o-color-control2-light);
}
.table-description-cell {
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}
.row-expand-icon {
  margin-left: 8px;
  cursor: pointer;
  transform: rotate(0deg);
  transition: transform 0.2s;
  &.expanded {
    transform: rotate(90deg);
  }
}

.mobile-filter-label {
  @include text2;
  margin-bottom: 8px;
  &:not(:first-of-type) {
    margin-top: 12px;
  }
}

.mobile-download-item-card {
  border-radius: 4px;
  background-color: var(--o-color-fill1);
  &:not(:first-child) {
    margin-top: 12px;
  }
  padding: 16px;
  @include text2;
  .item-name {
    margin-bottom: 12px;
  }
  .desc {
    @include tip1;
  }
  .info {
    display: grid;
    grid-template-columns: auto auto;
    column-gap: 16px;
    row-gap: 12px;
    .o-link {
      text-align: start;
    }
  }
}

.tool-type-description {
  @include text1;
  opacity: 0.8;
}

:deep(.o-collapse-item-header) {
  align-items: center;
}

.o-link {
  @include text1;
  .o-icon {
    @include h2;
  }
  --btn-bg-color-hover: transparent;
  --btn-bg-color-active: transparent;
}

.lse-content {
  max-width: 310px;
  padding: 3px 5px;
}

.tag-filter {
  padding: 0;
  &:not(:last-child) {
    margin-bottom: 16px;
  }
  grid-template-columns: 100px auto;
  :deep(.label) {
    width: 100px;
  }
}

.o-toggle {
  --toggle-bg-color: rgb(var(--o-grey-4));
}

.card {
  width: 100%;
  padding: var(--o-r-gap-6);
  border-radius: 4px;
  background: var(--o-color-fill2);
  @include respond('<=pad_v') {
    margin-top: 12px;
  }
  .architecture-box {
    @media (max-width: 1100px) {
      padding-left: 0;
    }
  }
}
</style>
