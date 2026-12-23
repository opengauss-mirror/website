import { expect, describe, it } from 'vitest';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import YAML from 'js-yaml';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '../../../../');
const theDownloadPath = resolve(rootDir, 'app/.vitepress/src-new/views/download/TheDownload.vue');
const versionsYamlPath = resolve(rootDir, '.content/download/versions.yaml');

/**
 * 按 tab id 取该 tab 的版本区块名（与 TheDownload.vue 的取数规则同构）。
 * 期望值的真源是 .content/download/versions.yaml 的 version_name，不从渲染结果抄。
 */
function versionNamesOfTab(tabId: string) {
  const data = YAML.load(readFileSync(versionsYamlPath, 'utf-8')) as { version_name: string }[];
  return data
    .filter((meta) => meta.version_name.toUpperCase().includes(tabId.toUpperCase()))
    .slice(0, 3)
    .map((meta) => meta.version_name);
}

// ──────────────────────────────────────────────
// 回归：版本区块曾按「当前选中 tab」取数，导致切一次 tab 把所有已挂载 pane
// （OTabPane 激活后不卸载）的内容整棵销毁重建，隐藏 pane 里还留一份重复 DOM，
// 切换时触发大量强制重排（实测每次切换 300ms+ 长任务）。
// 现在必须按 pane 自身的 tab id 取数。
// ──────────────────────────────────────────────
describe('TheDownload — 版本区块按所属 tab 取数，不随选中态重建', () => {
  const content = readFileSync(theDownloadPath, 'utf-8');

  it('区块列表的过滤键是 tab.id，不是 activeTab', () => {
    expect(content).toContain('meta.name.toUpperCase().includes(tab.id.toUpperCase())');
    expect(content).not.toContain('includes(activeTab.value.toUpperCase())');
  });

  it('pane 内容的数据源是 metasByTab[item.id]', () => {
    expect(content).toMatch(/v-for="meta in metasByTab\[item\.id\]"/);
    expect(content).not.toContain('activeVersionMetaList');
  });

  it('DownloadAll 不在版本区块的 v-for 内，且不再依赖 activeTab', () => {
    expect(content).toMatch(/<DownloadAll\s*\/>/);
    expect(content).not.toContain("activeTab === 'all'");
  });
});

describe('versions.yaml — lts / rc 两个 tab 的版本区块互不重叠', () => {
  const lts = versionNamesOfTab('lts');
  const rc = versionNamesOfTab('rc');

  it('两个 tab 各取到 3 个版本区块', () => {
    expect(lts).toHaveLength(3);
    expect(rc).toHaveLength(3);
  });

  it('lts 区块名都含 LTS，rc 区块名都含 RC（取数规则与 tab 语义一致）', () => {
    for (const name of lts) {
      expect(name.toUpperCase()).toContain('LTS');
    }
    for (const name of rc) {
      expect(name.toUpperCase()).toContain('RC');
    }
  });

  it('两个 tab 的版本集合无交集', () => {
    expect(lts.filter((name) => rc.includes(name))).toEqual([]);
  });

  it('all 匹配不到任何 version_name，故 all tab 只能由 DownloadAll 承载内容', () => {
    expect(versionNamesOfTab('all')).toEqual([]);
  });
});
