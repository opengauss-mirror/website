<script lang="ts" setup>
import { computed } from 'vue';
import { OLink, ODivider, OButton, OPopover, OIcon, OTag } from '@opensig/opendesign';
import { oaReport } from '@opendesign-plus/plugins/analytics';
import { useScreen } from '~@/composables/useScreen';
import { useLocale } from '~@/composables/useLocale';
import { useCopyFeedback } from '~@/composables/useCopyFeedback';
import { categoryToNameZh } from '~@/data/download/content-bridge';
import { ATOMGIT_LINK, DOCS_LINK } from '~@/data/url-config';
import { useI18n } from '~@/i18n';
import type { DownloadLegacyGroupT, DownloadVersionMetaT } from '~@/@types/type-download';

import IconDownload from '~icons/app/icon-download.svg';
import IconCopy from '~icons/app/icon-copy2.svg';
import IconTips from '~icons/app/icon-tips.svg';

/** 旧版布局（1.0.0 ~ 3.1.0）的版本元信息，data 为按分类分组的表格数据 */
const props = defineProps<{
  versionMeta: DownloadVersionMetaT;
}>();

const i18n = useI18n();
const { gtPadV } = useScreen();
const { isZh, $t } = useLocale();
const { copyText } = useCopyFeedback();

const shaLabel = 'SHA256';

/** 旧格式分组列表（新版格式数据不走本组件，兜底空数组） */
const legacyGroups = computed<DownloadLegacyGroupT[]>(() =>
  Array.isArray(props.versionMeta.data) ? props.versionMeta.data : []
);

/** 分组下当前语言的表格行（老版本无英文内容时数据层已回退中文） */
function localizedRows(group: DownloadLegacyGroupT) {
  return isZh.value ? group.zh : group.en;
}

/** 服务器版本 edition 对应的说明 tips */
function editionTip(edition?: string): string {
  switch (edition) {
    case 'enterprise':
      return i18n.value.download.ENTERPRISE;
    case 'simple':
      return i18n.value.download.SIMPLE;
    case 'lite':
      return i18n.value.download.LITE;
    case 'distributed':
      return i18n.value.download.DISTRIBUTED;
    default:
      return '';
  }
}

/** 下载埋点：thead 列名为 "系统_架构"（如 centos_x86_64），拆开后分别上报 */
const collectDownloadData = (name: string, architectureAndOs: string) => {
  const { href } = window.location;
  const downloadTime = new Date();
  const startIndex = architectureAndOs.indexOf('_');
  oaReport('download', {
    origin: href,
    softwareName: name,
    softwareArchitecture: startIndex === -1 ? '' : architectureAndOs.slice(startIndex + 1),
    softwareOs: architectureAndOs.slice(0, startIndex),
    downloadTime,
  });
};

/** 老版本没有英文内容，文档链接固定取 zh 路径 */
function toZhDocsLink(path: string): string {
  return path.startsWith('/docs/') ? `${DOCS_LINK}/zh${path}` : path;
}
</script>

<template>
  <div class="download-version">
    <h2 class="title">
      {{ 'openGauss ' + versionMeta.name }} <OTag v-if="versionMeta.isEol"> {{ $t('download.EOM') }} </OTag>
    </h2>
    <div v-if="versionMeta.plannedEOL" class="subtitle">{{ $t('download.EOM_DATE') }} ：{{ versionMeta.plannedEOL }}</div>
    <div class="other-link">
      <template v-for="doc in versionMeta.docsList" :key="doc.name">
        <OLink :href="toZhDocsLink(doc.path)" color="primary" target="_blank" rel="noopener noreferrer">{{ isZh ? doc.name : doc.nameEn || doc.name }}</OLink>
        <ODivider direction="v" />
      </template>
      <OLink :href="ATOMGIT_LINK + '/opengauss/community/issues'" color="primary" target="_blank" rel="noopener noreferrer">{{
        i18n.download.FEEDBACK_QUESTION
      }}</OLink>
    </div>
    <p v-if="versionMeta.descZh" class="desc">{{ versionMeta.descZh }}</p>
    <ODivider class="divider-line" />
  </div>
  <div v-for="item in legacyGroups" :key="item.name" class="download-panel">
    <h2 class="title">{{ isZh ? categoryToNameZh[item.name.trim()] || item.name : item.name }}</h2>

    <!-- pc  -->
    <template v-if="gtPadV">
      <OTable v-if="item.name.trim() !== 'openGauss Tools'" :data="localizedRows(item)" class="download-pc" style="width: 100%">
        <el-table-column :label="item.thead[0]" prop="name" width="286">
          <template #default="scope">
            <div class="name-info">
              {{ scope.row.name }}
              <template v-if="scope.row.table === 'server'">
                <OPopover position="top" trigger="hover">
                  <template #target>
                    <OIcon> <IconTips class="server-tips" /></OIcon>
                  </template>
                  <div class="lse-content">
                    {{ editionTip(scope.row.edition) }}
                  </div>
                </OPopover>
              </template>
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="item.thead[1]" prop="centos_url">
          <template #default="scope">
            <div v-if="scope.row.centos_url !== ''" class="down-action">
              <OButton round="pill" variant="outline" size="small" color="primary" :href="scope.row.centos_url" @click="collectDownloadData(scope.row.name, item.thead[1])">
                {{ i18n.download.BTN_TEXT }}
              </OButton>

              <OLink class="down-copy" size="small" @click="copyText(scope.row.centos_sha, $event)">
                {{ shaLabel }}
                <OIcon>
                  <IconCopy />
                </OIcon>
              </OLink>

              <OLink v-if="scope.row.download_guide_url" size="small" :href="scope.row.download_guide_url">
                {{ i18n.download.DOCS_TEXT }}
              </OLink>
            </div>
            <div v-else class="no-data">--</div>
          </template>
        </el-table-column>
        <el-table-column :label="item.thead[2]" prop="aarch_url">
          <template #default="scope">
            <div v-if="scope.row.aarch_url !== ''" class="down-action">
              <OButton round="pill" variant="outline" size="small" color="primary" :href="scope.row.aarch_url" @click="collectDownloadData(scope.row.name, item.thead[2])">
                {{ i18n.download.BTN_TEXT }}
              </OButton>

              <OLink class="down-copy" size="small" animation @click="copyText(scope.row.aarch_sha, $event)">
                {{ shaLabel }}
                <OIcon>
                  <IconCopy />
                </OIcon>
              </OLink>
            </div>
            <div v-else class="no-data">--</div>
          </template>
        </el-table-column>
        <el-table-column :label="item.thead[3]" prop="x86_url">
          <template #default="scope">
            <template v-if="item.thead[3]">
              <div v-if="scope.row.x86_url !== ''" class="down-action">
                <OButton round="pill" variant="outline" size="small" color="primary" :href="scope.row.x86_url" @click="collectDownloadData(scope.row.name, item.thead[3])">
                  {{ i18n.download.BTN_TEXT }}
                </OButton>

                <OLink class="down-copy" size="small" @click="copyText(scope.row.x86_sha, $event)">
                  {{ shaLabel }}
                  <OIcon>
                    <IconCopy />
                  </OIcon>
                </OLink>
              </div>
              <div v-else class="no-data">--</div>
            </template>
          </template>
        </el-table-column>
      </OTable>
      <OTable v-else :data="localizedRows(item)" class="download-pc" style="width: 100%">
        <el-table-column :label="item.thead[0]" prop="name" width="286">
          <template #default="scope">
            <div class="name-info">
              {{ scope.row.name }}
              <template v-if="scope.row.table === 'server'">
                <OPopover position="top" trigger="hover">
                  <template #target>
                    <OIcon> <IconTips class="server-tips" /></OIcon>
                  </template>
                  <div class="lse-content">
                    {{ editionTip(scope.row.edition) }}
                  </div>
                </OPopover>
              </template>
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="item.thead[1]" prop="centos_url">
          <template #default="scope">
            <div v-if="scope.row.centos_url !== ''" class="down-action">
              <OButton round="pill" variant="outline" size="small" color="primary" :href="scope.row.centos_url" @click="collectDownloadData(scope.row.name, item.thead[1])">
                {{ i18n.download.BTN_TEXT }}
              </OButton>

              <OLink class="down-copy" size="small" @click="copyText(scope.row.centos_sha, $event)">
                {{ shaLabel }}
                <OIcon>
                  <IconCopy />
                </OIcon>
              </OLink>

              <OLink v-if="scope.row.download_guide_url" size="small" :href="scope.row.download_guide_url">
                {{ i18n.download.DOCS_TEXT }}
              </OLink>
            </div>
            <div v-else class="no-data">--</div>
          </template>
        </el-table-column>
        <el-table-column :label="item.thead[2]" prop="aarch_url">
          <template #default="scope">
            <template v-if="item.thead[2]">
              <div v-if="scope.row.aarch_url !== ''" class="down-action">
                <OButton round="pill" variant="outline" size="small" color="primary" :href="scope.row.aarch_url" @click="collectDownloadData(scope.row.name, item.thead[2])">
                  {{ i18n.download.BTN_TEXT }}
                </OButton>

                <OLink class="down-copy" size="small" animation @click="copyText(scope.row.aarch_sha, $event)">
                  {{ shaLabel }}
                  <OIcon>
                    <IconCopy />
                  </OIcon>
                </OLink>
              </div>
              <div v-else class="no-data">--</div>
            </template>
          </template>
        </el-table-column>
      </OTable>
    </template>

    <!-- 手机端 -->
    <ul v-else class="download-mobile">
      <li v-for="subitem in localizedRows(item)" :key="subitem.name" class="download-item">
        <p class="title">{{ subitem.name }}</p>
        <div class="carousel-mobile-img">
          <p v-if="subitem.table === 'server'" class="text tips">
            {{ editionTip(subitem.edition) }}
          </p>
          <template v-if="subitem.centos_url !== ''">
            <p class="text">{{ item.thead[1] }}</p>
            <div class="down-action lable-name2">
              <a :href="subitem.centos_url" @click="collectDownloadData(subitem.name, item.thead[1])" rel="noopener noreferrer">
                <OButton round="pill" variant="outline" size="small" color="primary">
                  {{ i18n.download.BTN_TEXT }}
                </OButton>
              </a>
              <OLink variant="text" size="small" class="down-copy" @click="copyText(subitem.centos_sha, $event)">
                {{ shaLabel }}
                <OIcon>
                  <IconCopy />
                </OIcon>
              </OLink>
              <OLink v-if="subitem.download_guide_url" size="small" :href="subitem.download_guide_url">
                {{ i18n.download.DOCS_TEXT }}
              </OLink>
            </div>
          </template>
          <template v-if="subitem.aarch_url !== ''">
            <p class="text">{{ item.thead[2] }}</p>
            <div class="down-action lable-name3">
              <OButton round="pill" :href="subitem.aarch_url" @click="collectDownloadData(subitem.name, item.thead[2])" variant="outline" size="small" color="primary">
                {{ i18n.download.BTN_TEXT }}
              </OButton>
              <OLink class="down-copy lable-name3" size="small" @click="copyText(subitem.aarch_sha, $event)">
                {{ shaLabel }}
                <OIcon>
                  <IconCopy />
                </OIcon>
              </OLink>
            </div>
          </template>
          <template v-if="subitem.x86_url !== ''">
            <p class="text">{{ item.thead[3] }}</p>
            <div class="down-action">
              <OButton
                round="pill"
                :href="subitem.x86_url"
                @click="collectDownloadData(subitem.name, item.thead[3])"
                variant="outline"
                size="small"
                color="primary"
                animation
              >
                {{ i18n.download.BTN_TEXT }}
                <template #suffixIcon>
                  <IconDownload />
                </template>
              </OButton>

              <OLink class="down-copy lable-name6" size="small" @click="copyText(subitem.x86_sha, $event)">
                {{ shaLabel }}
                <OIcon>
                  <IconCopy />
                </OIcon>
              </OLink>
            </div>
          </template>
        </div>
      </li>
    </ul>
  </div>
</template>

<style lang="scss" scoped>
.no-data {
  color: var(--o-color-info4);
}
.download-version {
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
.download-panel {
  &:not(:last-child) {
    margin-bottom: var(--e-spacing-h1);
    @include respond('<=pad_v') {
      margin-bottom: 24px;
    }
  }
  > .title {
    @include h2;
    color: var(--o-color-info1);
    margin-bottom: 24px;
    font-weight: 500;
    @include respond('<=pad_v') {
      margin-bottom: 12px;
    }
  }
  .caption {
    font-size: var(--e-font-size-text);
    line-height: var(--e-line-height-text);
  }
  :deep(.o-table.el-table) {
    --e-shadow-l1: none;
    th {
      font-weight: 500;
    }
  }
  .name-info {
    display: flex;
    align-items: center;
    gap: var(--e-spacing-h8);
    color: var(--o-color-info1);
  }
  .down-action {
    display: flex;
    align-items: center;
    gap: var(--e-spacing-h8);

    @include respond('>laptop') {
      white-space: nowrap;
    }
    @include respond('<=laptop_s') {
      flex-wrap: wrap;
    }

    .down-copy {
      :deep(.o-link-main) {
        display: flex;
        align-items: center;
      }
      .o-icon {
        margin-left: 4px;
        font-size: 20px;
      }
    }
  }
  .download-guide-btn {
    margin: var(--e-spacing-h8) 0 0;
    width: 186px;
    .o-btn {
      width: 100%;
      justify-content: center;
    }
    @media screen and (max-width: 1100px) {
      margin: 0;
    }
  }
}
.download-mobile {
  margin-top: 12px;
  .download-item {
    padding: 16px;
    background-color: var(--o-color-fill1);
    border-radius: 4px;
    + .download-item {
      margin-top: 12px;
    }
    .title {
      @include text2;
      color: var(--o-color-info2);
      margin-bottom: 12px;
      font-weight: 500;
    }
    .text {
      @include text2;
      color: var(--o-color-info2);
    }
    .tips {
      @include text1;
      margin-bottom: 12px;
    }

    .download-guide-btn {
      margin-top: 6px;
    }
    .down-action {
      margin-top: 8px;
      ~ .text {
        margin-top: 16px;
      }
    }
    .item-text {
      @include text2;
      color: var(--o-color-info2);
      display: flex;
      & ~ .item-text {
        margin-top: var(--e-spacing-h8);
      }
      span {
        display: inline-block;
        &:nth-of-type(1) {
          width: 86px;
          color: var(--o-color-info2);
        }
      }

      .down-copy {
        color: var(--o-color-info1);
        svg {
          width: 16px;
          height: 16px;
        }
      }
      .tips-box {
        display: flex;
        align-items: center;
        position: relative;
        .server-name {
          position: absolute;
          left: 0;
          top: -46px;
          background-color: var(--e-color-bg2);
          padding: var(--e-spacing-h9);
        }
        .server-tips {
          width: var(--e-font-size-tip);
          height: var(--e-font-size-tip);
          color: var(--e-color-text4);
          margin-left: var(--e-spacing-h9);
        }
        .mask-mobile {
          position: fixed;
          left: 0;
          top: 0;
          width: 100vw;
          height: 100vh;
          z-index: 99;
        }
      }
    }
  }
}
</style>
