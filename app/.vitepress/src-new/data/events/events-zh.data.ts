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

// 活动列表（中文）：直接加载 app/zh/events/**/*.md 的 frontmatter，不再另存 YAML / src/data 副本

import { createContentLoader } from 'vitepress';
import { pickEvents, type EventRecordT } from './event-md-utils';

declare const data: EventRecordT[];
export { data };

export default createContentLoader('zh/events/**/*.md', {
  includeSrc: false,
  render: false,
  transform(raw) {
    return pickEvents(raw, ['events']);
  },
});
