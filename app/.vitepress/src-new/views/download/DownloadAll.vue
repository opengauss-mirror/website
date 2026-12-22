<script lang="ts" setup>
import { OIcon, OIconArrowRight, OLink, OOption, ORadio, ORadioGroup, OScroller, OSelect, OTag, OToggle } from '@opensig/opendesign';
import { useData } from 'vitepress';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import TheTable from '~@/components/TheTable.vue';
import { useScreen } from '~@/composables/useScreen';
import versionMetas, { VERSION_DATE_PATTERN } from '~@/data/download/content-bridge';
import type { DownloadVersionMetaT } from '~@/@types/type-download';

const { t } = useI18n();

const { gtPadV } = useScreen();

/** 版本类型筛选（all 全量 / lts 长期支持 / rc 创新版本） */
type VersionFilterT = 'all' | 'lts' | 'rc';

const filterOptions: { label: string; value: VersionFilterT }[] = [
  { label: t('download.downloadAll.ALL'), value: 'all' },
  { label: t('download.downloadAll.LTS'), value: 'lts' },
  { label: t('download.downloadAll.RCX'), value: 'rc' },
];

const selectedFilter = ref<VersionFilterT>('all');

/** 版本名以 " (LTS)" 结尾即长期支持版本，其余归为 RC 创新版本 */
const LTS_SUFFIX = '(LTS)';
const ltsVersions = versionMetas.filter((meta) => meta.name.endsWith(LTS_SUFFIX));
const rcVersions = versionMetas.filter((meta) => !meta.name.endsWith(LTS_SUFFIX));

const displayData = computed<DownloadVersionMetaT[]>(() => {
  if (selectedFilter.value === 'lts') {
    return ltsVersions;
  }
  if (selectedFilter.value === 'rc') {
    return rcVersions;
  }
  return versionMetas;
});

const { lang } = useData();

/** 跳转历史版本页并带上版本名 */
const goToDownloadHref = (versionName: string) => `/${lang.value}/download/archive/?version=${encodeURIComponent(versionName)}`;

/** yyyy.MM[.dd] → yyyy/MM（列表仅展示到月），非法或缺失值返回 '' 走空占位 */
const formatYearMonth = (date: string | undefined) => (date && VERSION_DATE_PATTERN.test(date) ? date.slice(0, 7).replace('.', '/') : '');

const tableColumns = [
  { key: 'name', label: t('download.PKG_TYPE') },
  { key: 'releaseDate', label: t('download.RELEASE_DATE') },
  { key: 'plannedEOL', label: t('download.EOM_DATE') },
  { key: 'action', label: t('download.DOWNLOAD_URL') },
];
</script>

<template>
  <div class="all-versions" data-cms="versions">
    <div class="tag-filter">
      <p class="label">{{ $t('download.VERSION_TYPE') }}</p>
      <ORadioGroup v-if="gtPadV" v-model="selectedFilter" style="--radio-group-gap: 8px">
        <ORadio
          v-for="item in filterOptions"
          :key="item.value"
          :value="item.value"
          v-analytics.bubble="{
            level3: $t('download.VERSION_TYPE'),
            target: item.label,
          }"
        >
          <template #radio="{ checked }">
            <OToggle :checked="checked">{{ item.label }}</OToggle>
          </template>
        </ORadio>
      </ORadioGroup>
      <OSelect v-else v-model="selectedFilter">
        <OOption v-for="item in filterOptions" :key="item.value" :value="item.value" :label="item.label"></OOption>
      </OSelect>
    </div>
    <TheTable
      v-if="gtPadV"
      :data="displayData"
      :columns="tableColumns"
      :header-cell-style="{ backgroundColor: 'var(--o-color-control3-light)' }"
      style="width: 100%"
      height="550"
    >
      <template #td_name="{ row }">
        <span class="name-col-cell">
          <span>openGauss {{ row.name }} </span>
          <OTag v-if="row.isEol" size="medium"> {{ $t('download.EOM') }} </OTag>
        </span>
      </template>
      <template #td_releaseDate="{ row }">
        <span v-if="formatYearMonth(row.releaseDate)">
          {{ formatYearMonth(row.releaseDate) }}
        </span>
        <span v-else class="no-data">--</span>
      </template>
      <template #td_plannedEOL="{ row }">
        <span v-if="formatYearMonth(row.plannedEOL)">
          {{ formatYearMonth(row.plannedEOL) }}
        </span>
        <span v-else class="no-data">--</span>
      </template>
      <template #td_action="{ row }">
        <OLink
          tag="a"
          color="primary"
          :href="goToDownloadHref(row.name)"
          v-analytics.bubble="{
            level3: row.name,
            target: $t('download.GOTO_DOWNLOAD'),
          }"
        >
          {{ $t('download.GOTO_DOWNLOAD') }}
          <template #suffix>
            <OIcon><OIconArrowRight /></OIcon>
          </template>
        </OLink>
      </template>
    </TheTable>
    <OScroller v-else style="margin-top: 12px; max-height: 400px; align-self: stretch">
      <div class="mobile-download-item-card" v-for="item in displayData" :key="item.name">
        <p class="item-name">
          openGauss {{ item.name }}
          <OTag v-if="item.isEol" size="small"> {{ $t('download.EOM') }} </OTag>
        </p>
        <div class="info">
          <p>{{ $t('download.RELEASE_DATE') }}</p>
          <p>
            <span v-if="formatYearMonth(item.releaseDate)">{{ formatYearMonth(item.releaseDate) }}</span>
            <span v-else class="no-data">--</span>
          </p>
          <p>{{ $t('download.EOM_DATE') }}</p>
          <p>
            <span v-if="formatYearMonth(item.plannedEOL)">
              {{ formatYearMonth(item.plannedEOL) }}
            </span>
            <span v-else class="no-data">--</span>
          </p>
          <p>{{ $t('download.DOWNLOAD_URL') }}</p>
          <OLink tag="a" color="primary" :href="goToDownloadHref(item.name)">
            {{ $t('download.GOTO_DOWNLOAD') }}
            <template #suffix>
              <OIcon><OIconArrowRight /></OIcon>
            </template>
          </OLink>
        </div>
      </div>
    </OScroller>
  </div>
</template>

<style lang="scss" scoped>
.name-col-cell {
  display: inline-flex;
  align-items: center;

  .o-tag {
    margin-left: 2px;
  }
}

.el-table {
  --el-table-row-hover-bg-color: var(--o-color-control2-light);
}
.no-data {
  color: var(--o-color-info4);
}

.o-tag {
  --tag-bg-color: var(--o-color-control2-light);
  --tag-bd-color: var(--o-color-control2-light);
}

.mobile-download-item-card {
  border-radius: 4px;
  background-color: var(--o-color-fill1);
  padding: 16px;
  margin-top: 12px;
  @include text2;
  .item-name {
    margin-bottom: 12px;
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

.all-versions {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;

  .tag-filter {
    width: 100%;
    margin-bottom: 24px;
    display: flex;
    align-items: center;

    @include respond('<=pad_v') {
      margin-bottom: 0;
      display: block;
    }

    .label {
      margin-right: 32px;
      @include respond('<=pad_v') {
        margin-bottom: 8px;
      }
    }
  }

  .o-link {
    @include text1;
  }
}
</style>
