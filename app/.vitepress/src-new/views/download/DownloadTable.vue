<script lang="ts" setup>
import { OLink, OButton, OPopover, OIcon } from '@opensig/opendesign';
import { useScreen } from '~@/composables/useScreen';
import { useLocale } from '~@/composables/useLocale';
import { useCopyFeedback } from '~@/composables/useCopyFeedback';
import type { DownloadPackageItemT } from '~@/@types/type-download';
import TheTable from '~@/components/TheTable.vue';

import IconDownload from '~icons/app/icon-download.svg';
import IconCopy from '~icons/app/icon-copy2.svg';
import IconTips from '~icons/app/icon-tips.svg';

const props = defineProps<{
  /** 驱动（Connectors）软件包列表，已按当前架构 / OS 筛选 */
  packages: DownloadPackageItemT[];
}>();

const { t } = useLocale();
const { gtPadV } = useScreen();
const { copyText } = useCopyFeedback();

const emit = defineEmits<{
  /** 点击下载，携带包名用于埋点上报 */
  (e: 'report', name: string): void;
}>();

const shaLabel = 'SHA256';

const columns = [
  { label: t('download.TABLE_HEAD[0]'), key: 'name' },
  { label: t('download.TABLE_HEAD[1]'), key: 'size' },
  { label: t('download.TABLE_HEAD[3]'), key: 'sha_code' },
  { label: t('download.TABLE_HEAD[2]'), key: 'down_url' },
];
</script>

<template>
  <!-- pc -->
  <template v-if="gtPadV">
    <TheTable :columns="columns" :data="props.packages" style="width: 100%">
      <template #td_name="{ row }">
        {{ row.name }}
        <template v-if="row.name?.includes('noLSE')">
          <OPopover position="top" trigger="hover">
            <template #target>
              <OIcon> <IconTips class="server-tips" /></OIcon>
            </template>
            <div class="lse-content">
              支持ARMv8.1以下芯片，适配飞腾2000和鲲鹏916平台（LSE即大型系统扩展指令集从ARMv8.1开始引入，ARMv8.1以下芯片不支持该特性）
            </div>
          </OPopover>
        </template>
      </template>
      <template #td_down_url="{ row }">
        <div v-if="row.down_url !== ''" class="down-action">
          <OButton
            round="pill"
            size="small"
            :href="row.down_url"
            @click="emit('report', row.name)"
            variant="outline"
            color="primary"
            v-analytics.bubble="{ level5: row.name, target: t('download.BTN_TEXT') }"
          >
            {{ t('download.BTN_TEXT') }}
            <template #suffixIcon>
              <IconDownload />
            </template>
          </OButton>
        </div>
        <div v-else class="no-data">--</div>
      </template>
      <template #td_sha_code="{ row }">
        <div v-if="row.sha_code !== ''" class="down-action">
          <span class="sha-link" @click="copyText(row.sha_code, $event)" v-analytics.bubble="{ level5: row.name, target: shaLabel }">
            {{ shaLabel
            }}<OIcon>
              <IconCopy />
            </OIcon>
          </span>
        </div>
        <div v-else class="no-data">--</div>
      </template>
    </TheTable>
  </template>
  <!-- 手机端 -->
  <ul v-else class="download-mobile">
    <li v-for="item in props.packages" :key="item.name" class="download-item">
      <p class="title">{{ item.name }}</p>
      <p class="item-text">
        <span>{{ t('download.TABLE_HEAD[1]') }}</span
        ><span class="text-size">{{ item.size }}</span>
      </p>
      <p class="item-text">
        <span>{{ t('download.TABLE_HEAD[3]') }}</span>
        <OLink class="down-copy" size="small" variant="text" @click="copyText(item.sha_code, $event)">
          {{ shaLabel }}
          <template #suffix>
            <IconCopy />
          </template>
        </OLink>
      </p>
      <p class="item-text">
        <span>{{ t('download.TABLE_HEAD[2]') }}</span>
        <a :href="item.down_url" download @click="emit('report', item.name)">
          {{ t('download.BTN_TEXT_MO') }}
        </a>
      </p>
    </li>
  </ul>
</template>

<style lang="scss" scoped>
.o-table {
  --table-head-bg: var(--o-color-control3-light);
  --table-row-hover: var(--o-color-control2-light);
}
.no-data {
  color: var(--o-color-info4);
}
.sha-link {
  color: var(--o-color-info1);
  display: flex;
  align-items: center;
  cursor: pointer;
  @include tip1;
  &:hover {
    color: var(--o-color-primary1);
  }
  .o-icon {
    margin-left: 4px;
  }
  svg {
    width: 20px;
    height: 20px;
  }
}
.lse-content {
  max-width: 310px;
  padding: 3px 5px;
}
.download-mobile {
  margin-top: var(--e-spacing-h5);
  .download-item {
    padding: var(--e-spacing-h5);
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
