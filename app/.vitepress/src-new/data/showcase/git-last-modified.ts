/*
 * Copyright (c) 2026 Huawei Technologies Co., Ltd.
 * website is licensed under Mulan PSL v2.
 * You can use this software according to the terms and conditions of the Mulan PSL v2.
 * You may obtain a copy of Mulan PSL v2 at:
 *          http://license.coscl.org.cn/MulanPSL2
 * THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND,
 * EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
 * MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
 * See the Mulan PSL v2 for more details.
 */

/**
 * 案例 md 的最后更新时间。
 *
 * vitepress 1.x 的 createContentLoader 不提供 lastModified 选项，这里用一次
 * `git log --name-only` 批量拿到 user-practice 目录下所有文件的最后提交时间
 * （git log 输出按时间倒序，首次出现即最新一次提交），未入库/无 git 环境回退到
 * 文件 mtime。仅在构建期（data loader）运行，不进入浏览器产物。
 */
import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';
import { join, resolve } from 'node:path';

/** key: 相对仓库根的文件路径；value: 毫秒时间戳 */
let gitTimeMap: Map<string, number> | null = null;

/** 仓库根 = 运行目录（pnpm dev/build 均在项目根执行）。globalThis 取值以避开浏览器向 eslint globals 限制 */
function repoRoot(): string {
  return (globalThis as unknown as { process: { cwd: () => string } }).process.cwd();
}

function ensureGitTimeMap(root: string): Map<string, number> {
  if (gitTimeMap) {
    return gitTimeMap;
  }
  const map = new Map<string, number>();
  try {
    const out = execFileSync('git', ['log', '--format=%at', '--name-only', '--', 'app/zh/user-practice', 'app/en/user-practice'], {
      cwd: root,
      encoding: 'utf-8',
      maxBuffer: 64 * 1024 * 1024,
    });
    let stamp = 0;
    for (const line of out.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed) {
        continue;
      }
      if (/^\d+$/.test(trimmed)) {
        stamp = Number(trimmed) * 1000;
      } else if (!map.has(trimmed)) {
        map.set(trimmed, stamp);
      }
    }
  } catch {
    // 非 git 环境（CI 产物目录等）：保持空表，逐个回退 mtime
  }
  gitTimeMap = map;
  return map;
}

/**
 * 取某个案例 md 的最后更新时间。
 * @param relFromApp 相对 app/ 的 md 路径，如 `zh/user-practice/ai/tianyi/index.md`
 */
export function caseLastModified(relFromApp: string): number | undefined {
  const root = repoRoot();
  const abs = resolve(join(root, 'app', relFromApp));
  const gitPath = `app/${relFromApp}`;
  const fromGit = ensureGitTimeMap(root).get(gitPath);
  if (fromGit) {
    return fromGit;
  }
  try {
    return statSync(abs).mtimeMs;
  } catch {
    return undefined;
  }
}
