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

import financeContent from '#content/finance';
import { data as showcaseZhList } from '~@/data/showcase/showcase-zh.data';

/**
 * 金融专区精选案例：按 md 路径中的目录名（slug）匹配 user-practice showcase loader 数据。
 * 案例文案（company/summary/officialPath 等）单一来源于 zh/user-practice md frontmatter，
 * yaml 只维护 slug 选择列表，勿在此复制文案。
 */
export const financeCaseList = financeContent.zh.cases.case_slugs
  .map((slug) => showcaseZhList.find((item) => item.path.includes(slug)))
  .filter(Boolean);

export default financeContent.zh;
