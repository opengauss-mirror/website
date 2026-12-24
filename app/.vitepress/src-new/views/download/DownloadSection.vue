<script lang="ts" setup>
import { ref, computed, watch, onMounted, inject, nextTick } from 'vue';
import { ORadioGroup, ORadio, OToggle, OIcon, OTab, OTabPane, OSelect, OOption, OLayer, OLink, OIconArrowLeft } from '@opensig/opendesign';
import { useCommon } from '~@/stores/common';
import { useScreen } from '~@/composables/useScreen';
import { useLocale } from '~@/composables/useLocale';
import { getCookie } from '~@/utils/common';
import { categoryToNameZh } from '~@/data/download/content-bridge';
import { CombinationMatrix } from '~@/utils/combination-matrix';
import type { FilterSpecItemT } from '~@/utils/combination-matrix';
import type { DownloadPackageItemT, DownloadReleaseNotesT, DownloadResourceGroupT } from '~@/@types/type-download';
import TagFilter from '~@/components/TagFilter.vue';
import DownloadContentItem from './DownloadContentItem.vue';
import DownloadTable from './DownloadTable.vue';
import { oaReport } from '@opendesign-plus/plugins/analytics';
import IconRight from '~icons/app/icon-chevron-right.svg';

const props = withDefaults(
  defineProps<{
    /** 按分类聚合的下载资源分组（分类名 + 该分类全部软件包） */
    group: DownloadResourceGroupT;
    /** 版本展示名（如 "7.0.0-RC3"），用于锚点与埋点 */
    versionName: string;
    /** 版本能力矩阵文档链接，无则不展示入口 */
    versionCapabilityPath?: string;
    /** 隐藏分类标题（外层 tab 已表达分类语义时） */
    hideTitle?: boolean;
    /** 是否 oGRAC 产品线（影响符号表分类查找与发行说明链接） */
    isOgrac?: boolean;
    /** 发行说明链接组，有则在标题下展示入口 */
    releaseNotes?: DownloadReleaseNotesT;
  }>(),
  {
    hideTitle: false,
    isOgrac: false,
  },
);

const { t, isZh } = useLocale();
const { gtPadV } = useScreen();
const commonStore = useCommon();
const isDark = computed(() => commonStore.theme === 'dark');

/** 分类展示名：zh 按对照表译为中文名，en 沿用数据源分类名 */
function categoryLabel(category: string): string {
  return isZh.value ? categoryToNameZh[category] || category : category;
}

/** 分类名 / 版本名拼成导航锚点 id 片段（空格替换为连字符），供跨页 #锚点 跳转定位 */
function categoryAnchorId(value: string): string {
  return value.replace(/ /g, '-');
}

/** 当前版本全部下载资源分组（由 DownloadContent 注入，含 Symbol 等非本页渲染的分类） */
const versionResourceGroups = inject('DOWNLOAD_VERSION_GROUPS', ref<DownloadResourceGroupT[]>([]));

/** 查询某分类下与当前选中架构 / OS 相容的软件包 */
function getPackagesByCategory(category: string): DownloadPackageItemT[] {
  const group = versionResourceGroups.value.find((item) => item.name === category);
  return group?.content.filter((pkg) => pkg.architecture === activeArchitecture.value && pkg.os === activeOs.value) ?? [];
}

/** 架构展示优先级：aarch64 在前，x86_64 次之，其余按数据源出现顺序 */
const archSortOrderMap: Record<string, number> = {
  x86_64: 1,
  aarch64: 0,
};

const architectureList = computed(() => {
  const archList = [...new Set(props.group.content.map((pkg) => pkg.architecture))].filter((arch): arch is string => Boolean(arch));
  return archList.sort((a, b) => {
    if (a.toLowerCase() in archSortOrderMap && b.toLowerCase() in archSortOrderMap) {
      return archSortOrderMap[a.toLowerCase()] - archSortOrderMap[b.toLowerCase()];
    }
    return 0;
  });
});

const osList = computed(() => [...new Set(props.group.content.map((pkg) => pkg.os))].filter((os): os is string => Boolean(os)));

const activeArchitecture = ref('');
const activeOs = ref('');

/** 初始化选中的架构 / OS：OS 取所选架构下的第一个组合，避免初始就落在无结果的组合上 */
function initActiveFilters() {
  const firstPackage = props.group.content[0];
  if (!firstPackage) {
    return;
  }
  activeArchitecture.value = architectureList.value[0] ?? '';
  const matchedPackage = props.group.content.find((pkg) => pkg.architecture === activeArchitecture.value);
  activeOs.value = matchedPackage?.os ?? firstPackage.os ?? '';
}

/** 由当前分组数据构建的「架构 × OS」选项邻接矩阵，用于判定筛选项可否组合 */
const filterMatrix = computed(() => {
  const filterSpecList: FilterSpecItemT[] = [];
  if (architectureList.value.length) {
    filterSpecList.push({ name: 'architecture', options: architectureList.value });
  }
  if (osList.value.length) {
    filterSpecList.push({ name: 'os', options: osList.value });
  }
  const matrix = new CombinationMatrix(filterSpecList);
  for (const pkg of props.group.content) {
    if (pkg.architecture && pkg.os) {
      matrix.addEdges(pkg.architecture, pkg.os);
    }
  }
  return matrix;
});

/** 某筛选项能否与当前选中的架构、OS 同时组合 */
function isAvailable(tag: string): boolean {
  return filterMatrix.value.has([activeArchitecture.value, activeOs.value], tag);
}

/** 切换架构 / OS 时翻转一次，借 v-if 强制重挂载 OTab 以重置其内部选中状态 */
const isTabReloading = ref(false);
/** 与当前架构 / OS 相容的符号表包（仅企业版 tab 下展示） */
const symbolPackages = ref<DownloadPackageItemT[]>([]);

function refreshSymbolPackages() {
  const symbolCategory = props.isOgrac ? 'oGRAC Symbol' : 'openGauss Symbol';
  symbolPackages.value = getPackagesByCategory(symbolCategory);
  isTabReloading.value = false;
}

/** 重读筛选依赖的数据：先让 tab 区卸载，nextTick 后取符号表数据并重挂载 */
function reloadFilteredData() {
  isTabReloading.value = true;
  nextTick(refreshSymbolPackages);
}

onMounted(() => {
  // 支持从其他页面带 #锚点（分类-版本）跳转，渲染完成后平滑滚到对应区块
  if (window.location.hash) {
    setTimeout(() => {
      const anchorId = window.location.hash.slice(1);
      const top = document.getElementById(anchorId)?.offsetTop;
      window.scrollTo({
        top,
        behavior: 'smooth',
      });
    }, 300);
  }
});

watch([activeOs, activeArchitecture], reloadFilteredData);

watch(
  () => props.group.content,
  () => {
    initActiveFilters();
    reloadFilteredData();
  },
  {
    immediate: true,
  },
);

/** 下载埋点 */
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

/** 服务器版本 edition → 中文展示名 */
const editionNameZhMap: Record<string, string> = {
  enterprise: '企业版',
  simple: '极简版',
  lite: '轻量版',
  distributed: '分布式镜像',
  'enterprise-noLSE': '企业版(noLSE)',
};

/** 版本类型展示名：zh 显示中文名，en 显示数据源 edition 原值 */
function editionLabel(edition?: string): string {
  if (!edition) {
    return '';
  }
  return isZh.value ? editionNameZhMap[edition] || edition : edition;
}

/** 与当前选中架构、OS 都相容的软件包（Server 分组即各版本，Connectors 分组即驱动列表） */
const packagesOfActiveFilters = computed(() =>
  props.group.content.filter((pkg) => pkg.architecture === activeArchitecture.value && pkg.os === activeOs.value),
);

/** 当前选中的服务器版本（Server 分组内的 edition tab）；上方内容 watcher 的 immediate 回调已同步好筛选，直接取首个可见包 */
const activeEdition = ref(packagesOfActiveFilters.value[0]?.edition ?? '');

// 筛选组合变化后，edition tab 回到该组合下的第一个版本
watch(packagesOfActiveFilters, (pkgs) => {
  if (pkgs.length > 0) {
    activeEdition.value = pkgs[0].edition ?? '';
  }
});

// 移动端：点击版本条目打开全屏详情抽屉
const editionSheetVisible = ref(false);
const selectedEditionPkg = ref<DownloadPackageItemT>();

function openEditionSheet(pkg: DownloadPackageItemT) {
  selectedEditionPkg.value = pkg;
  activeEdition.value = pkg.edition ?? '';
  editionSheetVisible.value = true;
}

/** 版本 tab 标签，与 ?version= 地址参数同键，埋点里作为 level2 */
const versionTabLabels: Record<string, string> = {
  lts: t('download.VERSION_LTS'),
  rc: t('download.VERSION_RCX'),
  all: t('download.VERSION_ALL'),
};

/** edition tab 切换埋点 */
const reportEditionTabChange = (val: string | number) => {
  const edition = String(val);
  const versionKey = new URLSearchParams(location.search).get('version') ?? 'lts';
  oaReport('click', {
    module: 'download',
    level1: t('download.PAGE_TITLE'),
    level2: versionTabLabels[versionKey] || versionTabLabels.lts,
    level3: 'openGauss ' + props.versionName,
    level4: categoryLabel(props.group.name),
    target: editionNameZhMap[edition] || edition,
    type: 'tab',
  });
};
</script>
<template>
  <div
    :id="`${categoryAnchorId(group.name)}-${categoryAnchorId(versionName)}`"
    class="content-item"
    v-analytics.bubble.noTrigger="{
      level3: 'openGauss ' + versionName,
      level4: categoryLabel(group.name),
      architecture: activeArchitecture,
      os: activeOs,
    }"
  >
    <h3 v-if="!hideTitle">{{ categoryLabel(group.name) }}</h3>

    <template v-if="releaseNotes">
      <p class="release-notes-url" v-if="isZh">
        请前往文档中心，直接查看<OLink color="primary" :href="isOgrac ? releaseNotes.ograc : releaseNotes.openGauss" hover-underline
          >{{ isOgrac ? 'oGRAC' : 'openGauss' }}数据库发行说明</OLink
        >。
      </p>
      <p class="release-notes-url" v-else>
        View the
        <OLink color="primary" :href="isOgrac ? releaseNotes.ogracEn || releaseNotes.ograc : releaseNotes.openGaussEn || releaseNotes.openGauss" hover-underline
          >{{ isOgrac ? 'oGRAC' : 'openGauss' }} release notes</OLink
        >
        in the Document Center.
      </p>
    </template>

    <div class="filter-card">
      <TagFilter class="architecture-box" :label="t('download.ARCHITECTURE')">
        <ORadioGroup v-model="activeArchitecture">
          <ORadio v-for="item in architectureList" :value="item" :key="item" :disabled="!isAvailable(item)" class="radio">
            <template #radio="{ checked, disabled }">
              <OToggle
                :checked="checked"
                :disabled="disabled"
                v-analytics.bubble="{
                  level4: categoryLabel(group.name),
                  level5: t('download.ARCHITECTURE'),
                  target: item,
                  type: 'architecture',
                }"
                >{{ item }}</OToggle
              >
            </template>
          </ORadio>
        </ORadioGroup>
      </TagFilter>
      <TagFilter class="os-box" :label="t('download.OS')">
        <ORadioGroup v-if="gtPadV" v-model="activeOs">
          <ORadio v-for="item in osList" :key="item" :value="item" :disabled="!isAvailable(item)" class="radio">
            <template #radio="{ checked, disabled }">
              <OToggle
                :checked="checked"
                :disabled="disabled"
                v-analytics.bubble="{
                  level4: categoryLabel(group.name),
                  level5: t('download.OS'),
                  target: item,
                  type: 'os',
                }"
                >{{ item }}</OToggle
              >
            </template>
          </ORadio>
        </ORadioGroup>
        <OSelect v-else v-model="activeOs" size="large">
          <OOption v-for="item in osList" :disabled="!isAvailable(item)" :key="item" :label="item" :value="item" />
        </OSelect>
      </TagFilter>
    </div>

    <div class="download-pc">
      <template v-if="group.name.endsWith('Server')">
        <!-- openGauss Server：按版本类型分 tab -->
        <OTab
          class="software-type-tab"
          v-if="gtPadV && !isTabReloading"
          v-model="activeEdition"
          variant="text"
          :line="false"
          :class="{ en: !isZh, dark: isDark }"
          @change="reportEditionTabChange"
        >
          <OTabPane v-for="item in packagesOfActiveFilters" :key="item.edition" :label="editionLabel(item.edition)" :value="item.edition">
            <div class="download-panel">
              <p v-if="!isOgrac" class="edition-text">
                {{ t('download.' + item.edition) }}
                <template v-if="versionCapabilityPath">
                  {{ t('download.versionCapability') }}
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    :href="versionCapabilityPath"
                    v-analytics.bubble.addUrl="
                      (ev: MouseEvent) => ({
                        to: (ev.currentTarget as HTMLAnchorElement).href,
                        level3: 'openGauss ' + versionName,
                        level4: categoryLabel(group.name),
                        level5: editionNameZhMap[item.edition ?? ''],
                        target: $t('download.capabilityMatrix'),
                      })
                    "
                    >&ensp;{{ $t('download.capabilityMatrix') }}
                  </a></template
                >
              </p>
              <p class="caption">{{ $t('download.TABLE_HEAD[2]') }}</p>
              <DownloadContentItem
                :pkg="item"
                @report="collectDownloadData"
                v-analytics.bubble.noTrigger="{ level5: editionNameZhMap[item.edition ?? ''], level6: $t('download.TABLE_HEAD[2]') }"
              />

              <!-- openGauss Symbol：仅企业版下展示 -->
              <div v-if="symbolPackages.length && activeEdition === 'enterprise'" class="symbol-enterprise">
                <p class="caption">{{ categoryLabel('openGauss Symbol') }}</p>
                <DownloadContentItem
                  v-for="subitem in symbolPackages"
                  :key="subitem.sha_code"
                  :pkg="subitem"
                  :is-symbol="true"
                  @report="collectDownloadData"
                  v-analytics.bubble.noTrigger="{ level5: editionNameZhMap[item.edition ?? ''], level6: categoryLabel('openGauss Symbol') }"
                />
              </div>
            </div>
          </OTabPane>
        </OTab>
        <!-- 移动端：版本条目列表，点击进详情抽屉 -->
        <ul v-else class="server-list">
          <li v-for="item in packagesOfActiveFilters" :key="item.sha_code">
            <div @click="openEditionSheet(item)" class="server-item" :class="{ en: !isZh }">
              <p class="title">{{ editionLabel(item.edition) }}</p>
              <OIcon><IconRight /></OIcon>
            </div>
          </li>
        </ul>
        <OLayer v-if="editionSheetVisible && !gtPadV && selectedEditionPkg" v-model:visible="editionSheetVisible" :unmount-on-hide="false">
          <div class="edition-wrap">
            <div class="edition-head" :class="{ en: !isZh }">
              <OIcon @click="editionSheetVisible = false"><OIconArrowLeft /></OIcon>
              {{ editionLabel(selectedEditionPkg.edition) }}
            </div>
            <div class="edition-main">
              <div class="edition-panel">
                <p class="text">
                  {{ t('download.' + selectedEditionPkg.edition) }}
                  <template v-if="versionCapabilityPath"
                    >{{ t('download.versionCapability') }} <a target="_blank" rel="noopener noreferrer" :href="versionCapabilityPath">{{ $t('download.capabilityMatrix') }}</a></template
                  >
                </p>
                <p class="caption">{{ $t('download.TABLE_HEAD[2]') }}</p>
                <DownloadContentItem :pkg="selectedEditionPkg" @report="collectDownloadData" />

                <!-- openGauss Symbol -->
                <div v-if="symbolPackages.length && activeEdition === 'enterprise'" class="symbol-enterprise">
                  <p class="caption">{{ categoryLabel('openGauss Symbol') }}</p>
                  <DownloadContentItem
                    v-for="subitem in symbolPackages"
                    :key="subitem.sha_code"
                    :pkg="subitem"
                    :is-symbol="true"
                    @report="collectDownloadData"
                  />
                </div>
              </div>
            </div>
          </div>
        </OLayer>
      </template>
    </div>
    <!-- openGauss / oGRAC Connectors：驱动以表格列表展示 -->
    <DownloadTable v-if="group.name.endsWith(' Connectors')" :packages="packagesOfActiveFilters" @report="collectDownloadData" />
  </div>
</template>
<style lang="scss" scoped>
.o-table {
  --table-radius: 4px;
}
.release-notes-url {
  @include text1;
}
:deep(.markdown) {
  margin: 0;
  width: 100%;
  min-height: auto;
  background: none;
  box-shadow: none;
  padding: 0;
  pre {
    padding: 0;
    margin: 0;
    box-shadow: none;
  }
}
.o-tab.software-type-tab {
  --tab-radius: 8px;
  --height: 64px;

  --sectopn-color: #e7ecff;
  --tab-color: #f0f4ff;
  --border-color: #d3dcff;
  &.dark {
    --sectopn-color: #2b2b2f;
    --tab-color: #353539;
    --border-color: rgba(255, 255, 255, 0.1);
  }

  border-radius: var(--tab-radius);
  background: var(--sectopn-color);

  &.en {
    :deep(.o-tab-nav) {
      text-transform: capitalize;
    }
  }
  @include respond('<=pad') {
    --height: 48px;
    --tab-radius: 4px;
  }
  :deep(.o-tab-head) {
    background: var(--tab-color);
    border-radius: var(--tab-radius) var(--tab-radius) 0 0;
    .o-tab-navs-container {
      overflow-x: visible;
      width: 100%;
    }
    .o-tab-navs-wrap {
      overflow: inherit;
    }
    .o-tab-nav-anchor {
      top: 0;
      height: calc(var(--height) + 2px);
      background: var(--sectopn-color);
      border-radius: var(--tab-radius) var(--tab-radius) 0 0;
      border: 2px solid var(--border-color);
      border-bottom: 2px solid var(--sectopn-color);
      transition: none;
      .o-tab-nav-anchor-line {
        position: absolute;
        bottom: -2px;
        left: 0;
        background-color: var(--sectopn-color);
        width: 100%;
      }
    }
    .o-tab-nav-list {
      // 库内 .width-measurement 是隐藏的宽度测量节点（默认 width: fit-content），组件靠它的
      // 固有宽度与容器宽度比较来判断是否需要折叠出省略号。下面的拉伸样式必须排除该节点，
      // 否则测出的宽度恒等于容器宽度，折叠判定只剩亚像素误差，
      // 会在 1900 / 1881 / 1600 / 1500 / 1350 / 1280 / 1150 等宽度误把最后一个 tab 折成省略号。
      &:not(.width-measurement) {
        width: 100%;
        display: flex;
        justify-content: space-between;
        position: relative;
        z-index: 9;
        .o-tab-nav {
          flex: 1;
          margin-right: 0;
          justify-content: center;
          line-height: var(--height);
          padding: 0;
          &.o-tab-nav-active {
            color: var(--o-color-primary1);
            position: relative;
            z-index: 3;
          }
        }
      }
    }
  }
  :deep(.o-tab-body) {
    border: 2px solid var(--border-color);
    border-radius: 0 0 var(--tab-radius) var(--tab-radius);
    .o-tab-pane {
      padding: 24px;
      @include respond('<=pad') {
        padding: 12px;
      }
    }
    .download-panel {
      background: var(--o-color-fill2);
      border-radius: var(--tab-radius);
      padding: 24px;
      @include respond('<=pad') {
        padding: 12px;
      }
      .edition-text {
        @include tip1;
        color: var(--o-color-info2);
        margin-bottom: 16px;
        // display: flex;
        // align-items: center;
      }
      .command-box {
        margin-bottom: 16px;
      }
      .command-title,
      .caption {
        @include text1;
        color: var(--o-color-info1);
        font-weight: 500;
        margin-bottom: 16px;
      }
    }
  }
}
.server-list {
  li {
    + li {
      margin-top: 12px;
    }
    .server-item {
      padding: 12px 8px;
      border-radius: 4px;
      position: relative;
      background: var(--o-color-fill1);
      position: relative;
      &.en .title {
        text-transform: capitalize;
      }
    }
    .title {
      @include text2;
      color: var(--o-color-info1);
      font-weight: 500;
    }
    .o-icon {
      position: absolute;
      top: 50%;
      right: 16px;
      transform: translateY(-50%);
    }
  }
}
.edition-wrap {
  background: var(--o-color-fill1);
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  .edition-head {
    height: 48px;
    background: var(--o-color-fill2);
    padding: 0 24px;
    display: flex;
    align-items: center;
    gap: 16px;
    .o-icon {
      font-size: 24px;
    }
    &.en {
      text-transform: capitalize;
    }
  }
  .edition-main {
    flex: 1;
    padding: 16px 24px;
    display: flex;
    flex-direction: column;
    .edition-panel {
      flex: 1;
      background: var(--o-color-fill2);
      padding: 12px;
      border-radius: 8px;
      .symbol-enterprise {
        margin-top: 24px;
      }
      .text {
        @include text2;
        color: var(--o-color-info2);
        font-weight: 500;
        margin-bottom: 16px;
      }
      .caption {
        @include text2;
        color: var(--o-color-info1);
        font-weight: 500;
        margin-bottom: 16px;
      }
    }
  }
}

.o-radio-group {
  --radio-group-gap: 8px;
}

.content-item {
  margin-top: 24px;
  + .content-item {
    margin-top: 48px;
    @include respond('<=pad_v') {
      margin-top: 16px;
    }
  }

  h3 {
    @include h2;
    font-weight: 500;
    color: var(--o-color-info1);
  }
  .filter-card {
    margin-top: 24px;
    @include respond('<=pad_v') {
      margin-top: 12px;
    }
    :deep(.o-radio-group-h) {
      @include respond('<=pad_v') {
        --radio-group-gap: 8px;
      }
    }
    :deep(.tag-filter) {
      padding: 0;
      display: flex;
      justify-content: start;

      @include respond('<=pad_v') {
        flex-direction: column;
        gap: 8px;
      }

      &.architecture-box {
        @media (max-width: 1100px) {
          padding-left: 0;
        }
      }
      &.os-box {
        margin-top: var(--e-spacing-h5);
        @media (max-width: 1100px) {
          margin-top: 12px;
        }
        .disable {
          color: var(--e-color-text5);
          cursor: not-allowed;
        }
      }
      .o-select {
        width: 100%;
      }
      .label {
        white-space: nowrap;
      }
      .tag-filter-box {
        @include respond('<=pad_v') {
          width: 100%;
        }
        .o-tag {
          @media (max-width: 1100px) {
            font-size: var(--e-font-size-tip);
            line-height: var(--e-line-height-tip);
            padding: 3px 8px;
            margin-bottom: 2px;
          }
        }
      }
    }
  }

  .download-pc {
    margin-top: 24px;
    @media (max-width: 1100px) {
      margin-top: var(--e-spacing-h5);
    }
    .symbol-enterprise {
      margin: 16px 0 0;
    }
  }
}
</style>
