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

// 活动列表（英文）：直接加载 app/en/events/**/*.md 的 frontmatter
// en 侧历史 md 的 category 为 event，日期目录缺失 date 时按目录名兜底

import { createContentLoader } from 'vitepress';
import { pickEvents, type EventRecordT } from './event-md-utils';

declare const data: EventRecordT[];
export { data };

export default createContentLoader('en/events/**/*.md', {
  includeSrc: false,
  render: false,
  transform(raw) {
    return pickEvents(raw, ['event', 'events']);
  },
});
