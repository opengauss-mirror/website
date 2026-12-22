/*
 * Copyright (c) 2026 Huawei Technologies Co., Ltd.
 * website is licensed under Mulan PSL v2.
 * You can use this software according to the terms and conditions of the Mulan PSL v2.
 * You may obtain a copy of Mulan PSL v2 at:
 *          http://license.coscl.org.cn/MulanPSL2
 * THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND,
 * EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
 * MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
 * See the Mulan PSL v2 for more details.
 */

import { ref } from 'vue';
import { useMessage } from '@opensig/opendesign';
import { useClipboard } from '~@/composables/useClipboard';
import { useI18n } from '~@/i18n';

/**
 * 带结果提示的点击复制（下载页 SHA256 校验码复制等场景）：
 * 复制进行中忽略重复点击，成功 / 失败弹出对应提示。
 */
export const useCopyFeedback = () => {
  const message = useMessage();
  const i18n = useI18n();
  /** 上一次复制已结束（clipboard 实例销毁），可以响应新的点击 */
  const isIdle = ref(true);

  const copyText = (text: string | undefined, e: MouseEvent) => {
    if (!text || !isIdle.value) {
      return;
    }
    isIdle.value = false;
    useClipboard({
      text,
      target: e,
      success: () => {
        message.success({ content: i18n.value.common.COPY_SUCCESS });
        isIdle.value = true;
      },
      error: () => {
        message.danger({ content: i18n.value.common.COPY_FAILED });
        isIdle.value = true;
      },
    });
  };

  return { copyText };
};
