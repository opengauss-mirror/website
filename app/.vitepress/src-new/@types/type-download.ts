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

/**
 * 下载页数据模型（content-bridge 折叠后供组件消费的结构）。
 *
 * 数据源为 .content/download/：版本元数据 versions.yaml + 各版本软件包数据 versions/<data_file>.yaml。
 * YAML 字段为 snake_case，双语字段带 _zh / _en 后缀；bridge 按当前语言折叠、去掉后缀，
 * 与语言无关的包字段（down_url / sha_code / edition 等）保持与数据源一致的 snake_case。
 *
 * 这里统一用 type 别名而非 interface：type 别名带隐式 string 索引签名，
 * 可直接流入 OpenDesign 表格组件的 TableRowT 数据入参。
 */

/** 下载页支持的界面语言 */
export type DownloadLangT = 'zh' | 'en';

/** 相关文档链接（versions.yaml docs_list 折叠产物） */
export type DownloadDocLinkT = {
  /** 文档名（中文） */
  name: string;
  /** 文档名（英文，缺失时页面回退中文） */
  nameEn?: string;
  /** 文档路径（中文） */
  path: string;
  /** 文档路径（英文，缺失时页面回退中文） */
  pathEn?: string;
};

/** 发行说明链接组（versions.yaml release_notes_docs，占位符已替换） */
export type DownloadReleaseNotesT = {
  /** openGauss 发行说明（中文） */
  openGauss: string;
  /** openGauss 发行说明（英文，缺失时页面回退中文） */
  openGaussEn?: string;
  /** oGRAC 发行说明（中文） */
  ograc?: string;
  /** oGRAC 发行说明（英文，缺失时页面回退中文） */
  ogracEn?: string;
};

/** 单个软件包（新版格式 3.1.1+，versions/<data_file>.yaml 一条记录折叠后的形态） */
export type DownloadPackageItemT = {
  /** 所属分类，如 openGauss Server / openGauss Connectors / openGauss Tools */
  category: string;
  /** 软件包名称 */
  name: string;
  /** 软件包大小（含单位的展示文本，如 "119MB"） */
  size: string;
  /** 软件包下载地址 */
  down_url: string;
  /** SHA256 校验码 */
  sha_code: string;
  /** 服务器版本类型（enterprise / simple / lite / distributed / enterprise-noLSE），Server 类有 */
  edition?: string;
  /** CPU 架构（如 AArch64 / x86_64），筛选维度之一 */
  architecture?: string;
  /** 操作系统（如 openEuler 24.03 LTS），筛选维度之一 */
  os?: string;
  /** 架构 + 系统的完整描述文本 */
  system?: string;
  /** 安装指南文档（docs_name_* + docs_url 合并折叠） */
  docs?: { name: string; url: string };
  /** 工具类型（如「数据校验」），仅 Tools 分类的分组行有 */
  type?: string;
  /** 工具功能描述，仅 Tools 分类有 */
  description?: string;
  /** 按工具类型分组时的子包列表 */
  children?: DownloadPackageItemT[];
};

/** 新版格式版本数据折叠产物：语言 → 扁平软件包列表 */
export type DownloadLocalizedPackagesT = {
  zh: DownloadPackageItemT[];
  en: DownloadPackageItemT[];
};

/** 旧版格式（1.0.0 ~ 3.1.0）表格行：按平台列各有一套下载地址与校验码 */
export type DownloadLegacyItemT = {
  /** 软件包名称 */
  name: string;
  /** 所属表格标识，'server' 行带版本类型说明 tips */
  table?: string;
  /** 服务器版本类型（enterprise / simple / lite / distributed） */
  edition?: string;
  /** CentOS x86_64 下载地址 */
  centos_url?: string;
  /** CentOS x86_64 校验码 */
  centos_sha?: string;
  /** openEuler aarch64 下载地址 */
  aarch_url?: string;
  /** openEuler aarch64 校验码 */
  aarch_sha?: string;
  /** openEuler x86_64 下载地址（早期版本留空） */
  x86_url?: string;
  /** openEuler x86_64 校验码 */
  x86_sha?: string;
  /** 下载指南文档链接 */
  download_guide_url?: string;
};

/** 旧版格式（1.0.0 ~ 3.1.0）的分类分组，已按语言折叠出 zh / en 行 */
export type DownloadLegacyGroupT = {
  /** 分类名（如 "openGauss Server"） */
  name: string;
  /** 表头：首列为空，其余为平台列标识（如 centos_x86_64 / openeuler_aarch64） */
  thead: string[];
  zh: DownloadLegacyItemT[];
  en: DownloadLegacyItemT[];
};

/** 版本元信息：versions.yaml 一条记录 + 其 data_file 包数据的折叠产物 */
export type DownloadVersionMetaT = {
  /** 版本展示名（如 "7.0.0 (LTS)"、"7.0.0-RC3"） */
  name: string;
  /** 是否新版布局：true 走 DownloadContent 渲染，false（旧格式数据）走 ArchiveContent 渲染 */
  newLayout?: boolean;
  /** 是否需登录下载（登录校验已下线，数据层恒为 false，字段保留） */
  isLogin?: boolean;
  /** 版本包数据：新版格式为 { zh, en } 扁平列表；旧版格式为按分类分组数组；data_file 缺失时 undefined */
  data?: DownloadLocalizedPackagesT | DownloadLegacyGroupT[];
  /** 发布日期（yyyy.MM 或 yyyy.MM.dd） */
  releaseDate: string;
  /** 计划停止维护日期（yyyy.MM 或 yyyy.MM.dd） */
  plannedEOL: string;
  /** 计划停止维护日期是否已到期 */
  isEol: boolean;
  /** 版本描述（中文） */
  descZh: string;
  /** 版本描述（英文，缺失时页面回退中文） */
  descEn?: string;
  /** 历史版本页是否默认选中该版本（全表至多一条 true） */
  initPrevious?: boolean;
  /** 相关文档链接列表 */
  docsList?: DownloadDocLinkT[];
  /** 版本能力矩阵文档链接（{DOCS_ORIGIN} / {ATOMGIT} 占位符已替换） */
  versionCapabilityPath?: string;
  /** 发行说明链接组 */
  releaseNotesDocs?: DownloadReleaseNotesT;
};

/** 页面按分类聚合出的下载资源分组（DownloadContent 产出、DownloadSection 消费） */
export type DownloadResourceGroupT = {
  /** 分类名（如 "openGauss Server"） */
  name: string;
  /** 该分类下的全部软件包 */
  content: DownloadPackageItemT[];
};
