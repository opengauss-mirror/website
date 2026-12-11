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

import { defineConfig } from 'vitest/config';

// 产物契约层（contract）的独立配置，与单测层（vitest.config.ts）分开。
//
// 为什么独立配置而不是合并成多 project（改前先想清楚）：
// 本仓 `test:unit` 是裸 `vitest`、`test:cov` 是 `vitest --coverage`，命令值是
// 历史约定不能动。若把 contract 并进同一份配置，这两条命令会连带收集
// contract 层——contract 断言的是构建产物，没跑过 `pnpm build` 时会因产物
// 目录缺失直接报错，单测快环被拖垮。独立配置让每条入口只管自己那层。
//
// contract 层形态（零浏览器）：
// - node 环境，用例只做 fetch 与文件读取；
// - globalSetup 起零依赖静态服务托管 `pnpm build` 产物（app/.vitepress/dist），
//   并把服务地址注入测试上下文（用例侧 `inject('contractBaseUrl')` 取值）；
// - 产物目录缺失时 globalSetup 直接报错并给出先跑构建的指引，不静默降级。
export default defineConfig({
  test: {
    name: 'contract',
    include: ['./tests/contract/**'],
    environment: 'node',
    globalSetup: ['./tests/helpers/contract-global-setup.ts'],
  },
});
