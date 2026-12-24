<script lang="ts" setup>
import { ref, computed, onMounted, watchEffect } from 'vue';
import { useData, useRouter } from 'vitepress';
import { ORadioGroup, ORadio, OBreadcrumb, OBreadcrumbItem, OSelect, OOption, OIcon } from '@opensig/opendesign';
import { useI18n } from 'vue-i18n';
import versionMetas from '~@/data/download/content-bridge';
import type { DownloadVersionMetaT } from '~@/@types/type-download';
import ContentWrapper from '~@/components/ContentWrapper.vue';
import DownloadContent from './DownloadContent.vue';
import ArchiveContent from './ArchiveContent.vue';
import AppHiddenPageTitle from '~@/components/AppHiddenPageTitle.vue';
import { useScreen } from '~@/composables/useScreen';
import { getUrlParam } from '~@/utils/common';

import IconVersion from '~icons/app-new/icon-version.svg';

const { size, gtPadV } = useScreen();
const { lang } = useData();
const router = useRouter();
const { locale } = useI18n();

watchEffect(() => (locale.value = lang.value ?? 'zh'));

/** 当前选中的版本名（与 versions.yaml 的 version_name 一致，初始为列表首位，挂载后读取 ?version= 参数） */
const activeVersion = ref(versionMetas[0].name);

/** 选中版本的元信息；版本名含无 query 的旧链接片段时按包含匹配，找不到则兜底列表首位 */
const selectedVersionMeta = computed<DownloadVersionMetaT>(() => {
  return versionMetas.find((meta) => meta.name.includes(activeVersion.value)) ?? versionMetas[0];
});

onMounted(() => {
  const urlVersion = decodeURIComponent(getUrlParam('version'));
  if (urlVersion) {
    activeVersion.value = urlVersion;
  }
});

/** 切换版本：写入 ?version= 参数重新进入本页 */
const onChange = (val: string | number | boolean) => {
  router.go(`/${lang.value}/download/archive/?version=${encodeURIComponent(String(val))}`);
};
</script>

<template>
  <ContentWrapper :vertical-padding="['32px', '32px']">
    <AppHiddenPageTitle>
      {{ $t('common.COMMON_CONFIG.DOWNLOAD') }} | {{ $t('download.VERSION_ALL') }} | {{ activeVersion }}
    </AppHiddenPageTitle>
    <OBreadcrumb v-if="gtPadV" class="app-breadcrumb">
      <OBreadcrumbItem>
        <a :href="`/${lang}/download/`"> {{ $t('common.COMMON_CONFIG.DOWNLOAD') }} </a>
      </OBreadcrumbItem>
      <OBreadcrumbItem>
        <a :href="`/${lang}/download/?version=all`"> {{ $t('download.VERSION_ALL') }} </a>
      </OBreadcrumbItem>
      <OBreadcrumbItem>openGauss {{ activeVersion }} </OBreadcrumbItem>
    </OBreadcrumb>
    <div class="download-archive" :class="{ select: size.width <= 1600 }">
      <div class="archive-side">
        <template v-if="size.width > 1600">
          <h3>
            <OIcon><IconVersion /></OIcon>{{ $t('download.VERSIONS') }}
          </h3>
          <ORadioGroup direction="v" v-model="activeVersion" @change="onChange">
            <ORadio
              v-for="(option, i) in versionMetas"
              :key="option.name"
              :value="option.name"
              v-analytics="{
                properties: {
                  module: 'download',
                  level1: $t('common.COMMON_CONFIG.DOWNLOAD'),
                  level2: $t('download.VERSION_ALL'),
                  level3: $t('download.VERSIONS'),
                  target: 'openGauss' + option.name,
                },
              }"
              :data-cms="`download:versions[${i}]`"
            >
              openGauss {{ option.name }}
            </ORadio>
          </ORadioGroup>
        </template>
        <OSelect v-else size="large" v-model="activeVersion" @change="onChange">
          <OOption
            v-for="(item, i) in versionMetas"
            :key="item.name"
            :value="item.name"
            :label="item.name"
            v-analytics="{
              properties: {
                module: 'download',
                level1: $t('common.COMMON_CONFIG.DOWNLOAD'),
                level2: $t('download.VERSION_ALL'),
                level3: $t('download.VERSIONS'),
                target: 'openGauss' + item.name,
              },
            }"
            :data-cms="`download:versions[${i}]`"
          >
            openGauss {{ item.name }}
          </OOption>
        </OSelect>
      </div>
      <div class="archive-main">
        <div class="archive-content">
          <DownloadContent
            v-if="selectedVersionMeta.newLayout"
            :version-meta="selectedVersionMeta"
            v-analytics.catchBubble="{
              properties: {
                module: 'download',
                level1: $t('common.COMMON_CONFIG.DOWNLOAD'),
                level2: $t('download.VERSION_ALL'),
              },
            }"
          />
          <ArchiveContent v-else :versionMeta="selectedVersionMeta" />
        </div>
      </div>
    </div>
  </ContentWrapper>
</template>

<style lang="scss" scoped>
:deep(.o-radio-label) {
  white-space: nowrap;
}

.archive-content {
  border-radius: 4px;
  background: var(--o-color-fill2);
  padding: 32px;
  @include respond('<=pad') {
    padding: 16px;
  }
}
.download-archive {
  display: flex;
  margin-top: 24px;
  &.select {
    flex-direction: column;
    margin-top: 16px;
    @include respond('<=pad_v') {
      margin-top: 0;
    }
    .archive-main {
      width: 100%;
      flex: 1;
      margin-left: 0;
    }
    .archive-side {
      margin-bottom: 16px;
    }
  }

  .archive-side {
    flex: 1;

    h3 {
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      @include text2;
      @include respond('<=pad') {
        margin-bottom: 8px;
      }
      .o-icon {
        margin-right: 8px;
        font-size: 24px;
      }
    }
    :deep(.o-select) {
      min-width: 312px;
    }
    :deep(.o-radio-group-v) {
      align-items: flex-start;
      padding-left: 32px;
      .o-radio + .o-radio {
        margin-left: 0;
      }
    }
  }
  .archive-main {
    margin-left: 32px;
    width: 1180px;

    .app-breadcrumb {
      margin-bottom: 24px;
      @include respond('<=pad') {
        margin-bottom: 12px;
      }
    }
  }
}
</style>
