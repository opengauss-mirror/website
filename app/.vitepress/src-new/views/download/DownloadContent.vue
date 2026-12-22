<script lang="ts" setup>
import { computed, provide } from 'vue';
import { useData } from 'vitepress';
import { OLink, ODivider, OTag, OTab, OTabPane } from '@opensig/opendesign';
import DownloadSection from './DownloadSection.vue';
import { useLocale } from '~@/composables/useLocale';
import { ATOMGIT_LINK, DOCS_LINK } from '~@/data/url-config';
import { categoryToNameZh } from '~@/data/download/content-bridge';
import type { DownloadLangT, DownloadPackageItemT, DownloadResourceGroupT, DownloadVersionMetaT } from '~@/@types/type-download';

/** 当前版本的元信息（含已按数据源折叠的包数据 data） */
const props = defineProps<{
  versionMeta: DownloadVersionMetaT;
}>();

const { lang } = useData();
const { isZh } = useLocale();

const activeLang = computed<DownloadLangT>(() => (lang.value === 'en' ? 'en' : 'zh'));

/** 当前语言下的全部软件包（新版布局只处理 { zh, en } 形状；旧格式数据由 ArchiveContent 渲染） */
const localizedPackages = computed<DownloadPackageItemT[]>(() => {
  const versionData = props.versionMeta.data;
  if (!versionData || Array.isArray(versionData)) {
    return [];
  }
  return versionData[activeLang.value] ?? [];
});

/** 按 category 聚合的下载资源分组，供各 DownloadSection 渲染 */
const resourceGroups = computed<DownloadResourceGroupT[]>(() => {
  const categories = [...new Set(localizedPackages.value.map((pkg) => pkg.category))];
  return categories.map((category) => ({
    name: category,
    content: localizedPackages.value.filter((pkg) => pkg.category === category),
  }));
});

provide('DOWNLOAD_VERSION_GROUPS', resourceGroups);

/** 相关文档链接列表（语言适配后的显示名 + 完整地址） */
const docsLinks = computed(() =>
  (props.versionMeta.docsList ?? []).map((doc) => ({
    label: isZh.value ? doc.name : doc.nameEn || doc.name,
    href: toFullDocsLink(isZh.value ? doc.path : doc.pathEn || doc.path),
  }))
);

/** /docs/ 开头的文档路径需拼文档站源站与语言段，其余路径原样返回 */
function toFullDocsLink(path: string): string {
  return path.startsWith('/docs/') ? `${DOCS_LINK}/${lang.value}${path}` : path;
}

/** 分类展示名：中文按对照表译为中文名，英文沿用数据源分类名 */
function categoryLabel(category: string): string {
  return isZh.value ? categoryToNameZh[category] || category : category;
}

/** 是否含 oGRAC 数据（决定顶部用 openGauss / oGRAC 双 tab 还是平铺展示） */
const hasOgracResources = computed(() => resourceGroups.value.some((group) => group.name.startsWith('oGRAC')));
</script>

<template>
  <div class="download-content">
    <h2 class="title">{{ 'openGauss ' + versionMeta.name }} <OTag v-if="versionMeta.isEol"> {{ $t('download.EOM') }} </OTag></h2>
    <div v-if="versionMeta.plannedEOL" class="subtitle">{{ $t('download.EOM_DATE') }} ：{{ versionMeta.plannedEOL }}</div>
    <div class="other-link">
      <template v-if="!hasOgracResources">
        <template v-for="doc in docsLinks" :key="doc.label">
          <OLink
            color="primary"
            :href="doc.href"
            target="_blank"
            rel="noopener noreferrer"
            v-analytics.bubble.addUrl="
              (ev: MouseEvent) => ({
                to: (ev.currentTarget as HTMLAnchorElement).href,
                target: doc.label,
                level3: 'openGauss ' + versionMeta.name,
              })
            "
            >{{ doc.label }}
          </OLink>
          <ODivider direction="v" />
        </template>
      </template>
      <OLink
        color="primary"
        :href="`${ATOMGIT_LINK}/opengauss/community/issues`"
        target="_blank"
        rel="noopener noreferrer"
        v-analytics.bubble.addUrl="
          (ev: MouseEvent) => ({
            to: (ev.currentTarget as HTMLAnchorElement).href,
            target: $t('download.FEEDBACK_QUESTION'),
            level3: 'openGauss ' + versionMeta.name,
          })
        "
        >{{ $t('download.FEEDBACK_QUESTION') }}
      </OLink>
      <ODivider direction="v" />
      <OLink
        color="primary"
        :href="`/${lang}/download/life-cycle/`"
        target="_blank"
        rel="noopener noreferrer"
        v-analytics.bubble.addUrl="
          (ev: MouseEvent) => ({
            to: (ev.currentTarget as HTMLAnchorElement).href,
            target: $t('download.lifeCycle'),
            level3: 'openGauss ' + versionMeta.name,
          })
        "
        >{{ $t('download.lifeCycle') }}
      </OLink>
    </div>
    <p v-if="versionMeta.descZh || versionMeta.descEn" class="desc">{{ isZh ? versionMeta.descZh : versionMeta.descEn || versionMeta.descZh }}</p>

    <ODivider v-if="!hasOgracResources" class="divider-line" />

    <template v-if="hasOgracResources">
      <!-- openGauss / oGRAC 数据库 -->
      <OTab variant="text" size="medium" round="pill" line style="margin-top: 32px">
        <OTabPane :label="categoryLabel('openGauss Server')">
          <DownloadSection
            v-for="group in resourceGroups.filter((group) => group.name === 'openGauss Server')"
            :key="group.name"
            :hide-title="true"
            :group="group"
            :version-name="versionMeta.name"
            :version-capability-path="versionMeta.versionCapabilityPath"
            :release-notes="versionMeta.releaseNotesDocs"
          />
        </OTabPane>
        <OTabPane :label="categoryLabel('oGRAC Server')">
          <DownloadSection
            v-for="group in resourceGroups.filter((group) => group.name === 'oGRAC Server')"
            :key="group.name"
            :hide-title="true"
            :group="group"
            :version-name="versionMeta.name"
            :version-capability-path="versionMeta.versionCapabilityPath"
            :release-notes="versionMeta.releaseNotesDocs"
            :is-ograc="true"
          />
        </OTabPane>
      </OTab>

      <!-- openGauss / oGRAC 驱动 -->
      <OTab variant="text" size="medium" round="pill" line style="margin-top: 32px">
        <OTabPane :label="categoryLabel('openGauss Connectors')">
          <DownloadSection
            v-for="group in resourceGroups.filter((group) => group.name === 'openGauss Connectors')"
            :key="group.name"
            :hide-title="true"
            :group="group"
            :version-name="versionMeta.name"
            :version-capability-path="versionMeta.versionCapabilityPath"
          />
        </OTabPane>
        <OTabPane :label="categoryLabel('oGRAC Connectors')">
          <DownloadSection
            v-for="group in resourceGroups.filter((group) => group.name === 'oGRAC Connectors')"
            :key="group.name"
            :hide-title="true"
            :group="group"
            :version-name="versionMeta.name"
            :version-capability-path="versionMeta.versionCapabilityPath"
            :is-ograc="true"
          />
        </OTabPane>
      </OTab>
    </template>

    <!-- openGauss 数据库 / 驱动 -->
    <template v-else>
      <DownloadSection
        v-for="group in resourceGroups.filter((group) => group.name === 'openGauss Server' || group.name === 'openGauss Connectors')"
        :key="group.name"
        :group="group"
        :version-name="versionMeta.name"
        :version-capability-path="versionMeta.versionCapabilityPath"
      />
    </template>
  </div>
</template>

<style lang="scss" scoped>
:deep(.o-tab-navs) {
  justify-content: start;
}
.o-tab {
  --tab-nav-justify: start;
}
.download-content {
  color: var(--o-color-info2);
  .title {
    @include h1;
    color: var(--o-color-info1);
    display: flex;
    align-items: center;
    gap: 32px;
    font-weight: 500;

    .o-tag {
      --tag-height: 32px;
      --tag-bg-color: var(--o-color-control2-light);
      --tag-bd-color: var(--o-color-control2-light);
      :deep(.o-tag-label) {
        @include text1;
      }
    }
  }
  .subtitle {
    margin-top: 8px;
    @include text1;
  }
  .other-link {
    margin-top: 16px;
    @include text1;
    @include respond('<=pad_v') {
      margin-top: 8px;
    }
  }
  .divider-line {
    --o-divider-gap: 32px;
    @include respond('<=pad_v') {
      --o-divider-gap: 16px;
    }
  }
  .desc {
    margin-top: 8px;
    @include text1;
  }
}
</style>
