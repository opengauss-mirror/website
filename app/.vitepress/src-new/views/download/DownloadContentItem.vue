<script lang="ts" setup>
import { OButton, OIcon } from '@opensig/opendesign';
import { useCopyFeedback } from '~@/composables/useCopyFeedback';
import { useScreen } from '~@/composables/useScreen';
import { useLocale } from '~@/composables/useLocale';
import type { DownloadPackageItemT } from '~@/@types/type-download';

import IconDownload from '~icons/app/icon-download.svg';
import IconCopy from '~icons/app/icon-copy2.svg';

defineProps<{
  /** 软件包数据（名称 / 大小 / 下载地址 / SHA256 校验码） */
  pkg: DownloadPackageItemT;
  /** 是否为符号表包：符号表行首展示包名 + 尺寸标签，而非「软件包大小」文案 */
  isSymbol?: boolean;
}>();

const { t } = useLocale();
const { lePadV } = useScreen();
const { copyText } = useCopyFeedback();

const shaLabel = 'SHA256';

const emit = defineEmits<{
  /** 点击下载，携带包名用于埋点上报 */
  (e: 'report', name: string): void;
}>();
</script>

<template>
  <div class="software-box">
    <div class="software-size">
      <p v-if="isSymbol">
        {{ pkg.name }} <span class="tag">{{ pkg.size }}</span>
      </p>
      <p v-else>
        <span class="text">{{ t('download.TABLE_HEAD[1]') }}：</span><span class="size">{{ pkg.size }}</span>
      </p>
    </div>
    <div class="software-info">
      <div class="software-code">
        <span class="text">{{ t('download.TABLE_HEAD[3]') }}：</span>
        <span
          v-if="pkg.sha_code !== ''"
          class="sha-link"
          @click="copyText(pkg.sha_code, $event)"
          v-analytics.bubble="{
            target: shaLabel,
            ...(isSymbol ? { level7: pkg.name } : {}),
          }"
        >
          {{ shaLabel
          }}<OIcon>
            <IconCopy />
          </OIcon>
        </span>
      </div>
      <div v-if="pkg.down_url !== ''" class="down-action">
        <span v-if="lePadV" class="text">{{ t('download.TABLE_HEAD[1]') }}：</span>
        <OButton
          round="pill"
          size="small"
          :href="pkg.down_url"
          @click="emit('report', pkg.name)"
          :variant="lePadV ? 'text' : isSymbol ? 'outline' : 'solid'"
          color="primary"
          v-analytics.bubble="{
            ...(isSymbol ? { level7: pkg.name } : {}),
            target: t('download.BTN_TEXT'),
          }"
        >
          {{ t('download.BTN_TEXT') }}
          <template #suffixIcon>
            <IconDownload />
          </template>
        </OButton>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.software-box {
  display: flex;
  --card-radius: 8px;
  border-radius: var(--card-radius);
  justify-content: space-between;
  background: var(--o-color-fill1);
  padding: 16px;
  @include tip1;
  color: var(--o-color-info1);
  + .software-box {
    margin-top: 16px;
  }
  .software-size {
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .text {
    color: var(--o-color-info2);
  }
  .tag {
    display: inline-block;
    @include tip1;
    color: var(--o-color-info1);
    border-radius: 4px;
    border: 1px solid var(--o-color-control4);
    padding: 0 8px;
  }
  .software-info {
    display: flex;
    justify-content: space-between;
    @include respond('<=pad_v') {
      flex-direction: column;
      gap: 8px;
    }
  }
  .size {
    @include respond('<=pad_v') {
      margin-left: 8px;
    }
  }
  .software-code {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-right: 64px;

    @include respond('<=pad_v') {
      margin-right: 0;
      justify-content: flex-start;
    }
    .sha-link {
      margin-left: 8px;
      color: var(--o-color-info2);
      display: flex;
      align-items: center;
      cursor: pointer;
      @include tip1;
      @include respond('phone') {
        @include text2;
      }
      .o-icon {
        margin-left: 4px;
      }

      &:hover {
        color: var(--o-color-primary1);
      }
    }
  }
  .sha-link {
    svg {
      width: 20px;
      height: 20px;
    }
  }
  @include respond('<=pad_v') {
    --card-radius: 4px;
    padding: 12px 16px;
    flex-direction: column;
    gap: 8px;
    @include text2;
  }
}
</style>
