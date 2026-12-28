import { expect, describe, it } from 'vitest';
import { readFileSync } from 'fs';
import yaml from 'js-yaml';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

import internshipZh from '../../../../app/.vitepress/src-new/i18n/internship/internship-zh';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '../../../../');
const submitTaskVuePath = resolve(rootDir, 'app/.vitepress/src-new/views/internship/components/intro/SubmitTask.vue');
const internshipZhPath = resolve(rootDir, 'app/.vitepress/src-new/i18n/internship/internship-zh.ts');
const internshipYamlPath = resolve(rootDir, '.content/internship/zh.yaml');

const AI_LINK_URL = 'https://opengauss.org/zh/ai-coding-assistants/';

describe('SubmitTask i18n - 新增 attention1/attention2 key', () => {
  it('attention1 key 存在且以 "注意1: " 开头', () => {
    expect(internshipZh.attention1).toBe('注意1: ');
  });

  it('attention2 key 存在且以 "注意2: " 开头', () => {
    expect(internshipZh.attention2).toBe('注意2: ');
  });

  it('attention1Link key 存在', () => {
    expect(internshipZh.attention1Link).toBe('社区AI贡献策略');
  });

  it('attention1Desc key 存在且包含 AI 相关文案', () => {
    expect(internshipZh.attention1Desc).toContain('AI');
    expect(internshipZh.attention1Desc).toContain('PR');
  });

  it('attention1Desc2 key 存在且包含披露要求', () => {
    expect(internshipZh.attention1Desc2).toContain('披露');
    expect(internshipZh.attention1Desc2).toContain('Prompt');
  });

  it('原有 attention key 保留不变', () => {
    expect(internshipZh.attention).toBe('注意: ');
  });

  it('原有 noPoints1/2/3 key 保留不变', () => {
    expect(internshipZh.noPoints1).toBeTruthy();
    expect(internshipZh.noPoints2).toBeTruthy();
    expect(internshipZh.noPoints3).toBeTruthy();
  });
});

describe('SubmitTask.vue - 模板拆分为两个 attention 区块', () => {
  const content = readFileSync(submitTaskVuePath, 'utf-8');

  it('包含 OLink 组件导入', () => {
    expect(content).toContain("import { OLink } from '@opensig/opendesign'");
  });

  it('包含 attention1 i18n 引用', () => {
    expect(content).toContain('i18n.internship.attention1');
  });

  it('包含 attention2 i18n 引用', () => {
    expect(content).toContain('i18n.internship.attention2');
  });

  it('attention1 区块包含 OLink 超链接（URL 已提取至 zh.yaml submit.ai_coding_url）', () => {
    const yamlContent = readFileSync(internshipYamlPath, 'utf-8');
    expect(content).toContain('OLink');
    expect(content).toContain('data.submit.ai_coding_url');
    expect(yamlContent).toContain(AI_LINK_URL);
  });

  it('OLink 包含 target="_blank"', () => {
    expect(content).toContain('target="_blank"');
  });

  it('OLink 包含 rel="noopener noreferrer"', () => {
    expect(content).toContain('rel="noopener noreferrer"');
  });

  it('attention1 区块包含 attention1Desc 和 attention1Desc2', () => {
    expect(content).toContain('i18n.internship.attention1Desc');
    expect(content).toContain('i18n.internship.attention1Desc2');
  });

  it('attention1 区块包含 attention1Link 文案', () => {
    expect(content).toContain('i18n.internship.attention1Link');
  });

  it('attention2 区块保留原有 noPoints1/2/3', () => {
    expect(content).toContain('i18n.internship.noPoints1');
    expect(content).toContain('i18n.internship.noPoints2');
    expect(content).toContain('i18n.internship.noPoints3');
  });

  it('内置两个静态注意区块，额外项由 yaml attentions 列表的 v-for 区块承接', () => {
    expect(content.match(/class="attention">/g)).toHaveLength(2);
    expect(content).toContain('class="attention" v-for="(extra, i) in data.submit.attentions"');
  });
});

describe('zh.yaml - 步骤卡注意项与外链列表契约', () => {
  const doc = yaml.load(readFileSync(internshipYamlPath, 'utf-8')) as {
    apply: { summary: string; attentions: string[] };
    receive: { other_internships: { desc: string; links: { text: string; url: string }[]; attentions: string[] } };
    submit: { attentions: { label: string; text: string }[] };
    salary: { attentions: string[] };
  };

  it('apply 提供 summary 与 attentions 列表', () => {
    expect(doc.apply.summary).toBeTruthy();
    expect(Array.isArray(doc.apply.attentions)).toBe(true);
    expect(doc.apply.attentions.length).toBeGreaterThan(0);
  });

  it('receive.other_internships 提供 desc、links（text+url）与 attentions 列表', () => {
    const other = doc.receive.other_internships;
    expect(other.desc).toBeTruthy();
    expect(other.links.length).toBe(4);
    other.links.forEach((link) => {
      expect(link.text).toBeTruthy();
      expect(link.url).toMatch(/^https:\/\//);
    });
    expect(Array.isArray(other.attentions)).toBe(true);
  });

  it('submit.attentions 为数组（内置注意1/注意2不抽取，列表只放追加项）', () => {
    expect(Array.isArray(doc.submit.attentions)).toBe(true);
  });

  it('salary.attentions 迁入原 i18n 三条注意文本', () => {
    expect(doc.salary.attentions).toHaveLength(3);
    expect(doc.salary.attentions[0]).toContain('工资金额');
  });
});

describe('internship i18n - 仅 zh 导出，无 en 需同步', () => {
  const indexContent = readFileSync(internshipZhPath.replace('internship-zh.ts', 'index.ts'), 'utf-8');

  it('index.ts 只导出 zh，不导出 en', () => {
    expect(indexContent).toContain('zh');
    expect(indexContent).not.toContain('internship-en');
  });
});
