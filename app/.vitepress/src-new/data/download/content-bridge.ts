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

import downloadContent from '#content/download';
import versionDataMap from '#content/download/versions';
import { ATOMGIT_LINK } from '~@/data/url-config';
import type {
  DownloadLangT,
  DownloadLegacyGroupT,
  DownloadLegacyItemT,
  DownloadLocalizedPackagesT,
  DownloadPackageItemT,
  DownloadVersionMetaT,
} from '~@/@types/type-download';

/** 版本数据 YAML 里一条原始记录（折叠前，字段可能带 _zh / _en 双语后缀） */
type RawEntryT = Record<string, any>;

const DOCS_ORIGIN = import.meta.env.VITE_DOCS_ORIGIN as string;

/** 双语后缀字段名：xxx_zh / xxx_en → 基名 xxx */
const BILINGUAL_KEY_RE = /^(.+)_(zh|en)$/;

/**
 * 版本日期字符串格式：yyyy.MM 或 yyyy.MM.dd（发布日期与计划停止维护日期共用）
 */
export const VERSION_DATE_PATTERN = /^\d{4}\.\d{2}(\.\d{2})?$/;

/**
 * 判断版本的计划停止维护日期是否已到期
 * @param plannedEOL 计划停止维护时间，格式 yyyy.MM 或 yyyy.MM.dd
 * @param now 比较基准时间，默认当前时间
 */
function checkIsEol(plannedEOL?: string, now: Date = new Date()): boolean {
  if (!plannedEOL || !VERSION_DATE_PATTERN.test(plannedEOL)) {
    return false;
  }
  const [year, month, day] = plannedEOL.split('.').map(Number);
  // 无日片段时取当月最后一天（构造 Date 的 0 日即上个月最后一天）
  return day ? now > new Date(year, month - 1, day) : now > new Date(year, month, 0);
}

/**
 * 递归替换 YAML 数据中的 {ATOMGIT} / {DOCS_ORIGIN} 占位符为真实链接
 */
function resolvePlaceholders<T>(value: T): T {
  if (typeof value === 'string') {
    return value.replace(/\{ATOMGIT\}/g, ATOMGIT_LINK).replace(/\{DOCS_ORIGIN\}/g, DOCS_ORIGIN) as T;
  }
  if (Array.isArray(value)) {
    return value.map(resolvePlaceholders) as T;
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, val]) => [key, resolvePlaceholders(val)])) as T;
  }
  return value;
}

/**
 * 把一条带双语后缀的原始记录折叠成单语言对象：
 * xxx_zh / xxx_en → xxx（优先当前语言，缺失回退无后缀字段，再回退另一语言）；无后缀字段原样保留
 */
function foldBilingualFields(raw: RawEntryT, lang: DownloadLangT): RawEntryT {
  const otherLang: DownloadLangT = lang === 'zh' ? 'en' : 'zh';
  const folded: RawEntryT = {};
  for (const key of Object.keys(raw)) {
    const baseKey = BILINGUAL_KEY_RE.exec(key)?.[1] ?? key;
    if (baseKey in folded) {
      continue;
    }
    folded[baseKey] = raw[`${baseKey}_${lang}`] ?? raw[baseKey] ?? raw[`${baseKey}_${otherLang}`];
  }
  return folded;
}

/**
 * 新版格式（3.1.1+）的一条记录折叠为单语言软件包；
 * docs_name_* / docs_url 合并为 docs 对象，children（Tools 分类的分组子包）递归折叠
 */
function foldPackage(raw: RawEntryT, lang: DownloadLangT): DownloadPackageItemT {
  const { docs_name: docsName, docs_url: docsUrl, children, ...fields } = foldBilingualFields(raw, lang);
  const pkg = fields as DownloadPackageItemT;
  if (docsName !== undefined || docsUrl !== undefined) {
    pkg.docs = { name: docsName ?? '', url: docsUrl ?? '' };
  }
  if (Array.isArray(children)) {
    pkg.children = children.map((child: RawEntryT) => foldPackage(child, lang));
  }
  return pkg;
}

/** 新版格式版本数据：扁平记录列表 → 按语言折叠的软件包列表 */
function foldNewFormatPackages(records: RawEntryT[]): DownloadLocalizedPackagesT {
  return {
    zh: records.map((record) => foldPackage(record, 'zh')),
    en: records.map((record) => foldPackage(record, 'en')),
  };
}

/** 旧版格式（1.0.0 ~ 3.1.0）的分组内条目 → 单语言表格行 */
function foldLegacyItems(items: RawEntryT[], lang: DownloadLangT): DownloadLegacyItemT[] {
  return items.map((item) => foldBilingualFields(item, lang) as DownloadLegacyItemT);
}

/** 旧版格式版本数据：按分类分组（含 items / thead）→ 双语表格行分组列表 */
function foldLegacyGroups(groups: RawEntryT[]): DownloadLegacyGroupT[] {
  return groups.map((group) => ({
    name: group.name,
    thead: group.thead,
    zh: foldLegacyItems(group.items ?? [], 'zh'),
    en: foldLegacyItems(group.items ?? [], 'en'),
  }));
}

/** 按 versions.yaml 的 data_file 读取版本包数据，按数据形状自动走新 / 旧格式折叠 */
function loadVersionData(dataFile: string): DownloadVersionMetaT['data'] {
  const records = versionDataMap[dataFile] as RawEntryT[] | undefined;
  if (!records) {
    return undefined;
  }
  // 旧格式首条是含 items[] 的分组对象，新格式是扁平的软件包记录
  if (records[0]?.items) {
    return foldLegacyGroups(records);
  }
  return foldNewFormatPackages(records);
}

/** 下载页版本元信息列表（顺序即页面展示顺序），versions.yaml + 各版本包数据的折叠产物 */
const versionMetas: DownloadVersionMetaT[] = downloadContent.versions.map((meta) => ({
  name: meta.version_name,
  newLayout: meta.new_layout,
  isLogin: meta.is_login,
  data: loadVersionData(meta.data_file),
  releaseDate: meta.release_date,
  plannedEOL: meta.planned_eol,
  isEol: checkIsEol(meta.planned_eol),
  descZh: meta.desc_zh ?? '',
  descEn: meta.desc_en,
  initPrevious: meta.init_previous,
  docsList: meta.docs_list?.map((doc) => ({
    name: doc.name_zh,
    nameEn: doc.name_en,
    path: doc.path_zh,
    pathEn: doc.path_en,
  })),
  versionCapabilityPath: meta.version_capability_path ? resolvePlaceholders(meta.version_capability_path) : undefined,
  releaseNotesDocs: meta.release_notes_docs ? resolvePlaceholders(meta.release_notes_docs) : undefined,
}));

/** 下载分类 → 中文展示名（zh 页面把 YAML 里的英文分类名显示为中文） */
const categoryNameZhList: { category: string; nameZh: string }[] = [
  { category: 'openGauss Server', nameZh: 'openGauss数据库' },
  { category: 'oGRAC Server', nameZh: 'oGRAC数据库' },
  { category: 'openGauss Connectors', nameZh: 'openGauss驱动' },
  { category: 'oGRAC Connectors', nameZh: 'oGRAC驱动' },
  { category: 'openGauss Symbol', nameZh: 'openGauss符号表下载' },
  { category: 'openGauss Tools', nameZh: 'openGauss工具集' },
];

export const categoryToNameZh: Record<string, string> = Object.fromEntries(
  categoryNameZhList.map(({ category, nameZh }) => [category, nameZh]),
);

export default versionMetas;
