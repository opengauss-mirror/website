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

declare module '#content/home' {
  interface OrganizationItemT {
    name: string;
    img_light: string;
    img_dark: string;
  }

  const data: {
    organization: OrganizationItemT[];
  };
  export default data;
}

declare module '#content/download' {
  /** versions.yaml docs_list 一条相关文档（YAML 原始字段，未折叠） */
  interface DocItemT {
    name_zh: string;
    name_en?: string;
    path_zh: string;
    path_en?: string;
  }

  /** versions.yaml release_notes_docs 发行说明链接组（值可含 {DOCS_ORIGIN} 占位符） */
  interface ReleaseNotesDocsT {
    openGauss: string;
    openGaussEn?: string;
    ograc?: string;
    ogracEn?: string;
  }

  /** versions.yaml 一条版本元数据（YAML 原始字段，snake_case） */
  interface VersionMetaT {
    version_name: string;
    new_layout?: boolean;
    is_login?: boolean;
    data_file: string;
    release_date: string;
    planned_eol: string;
    desc_zh?: string;
    desc_en?: string;
    init_previous?: boolean;
    docs_list?: DocItemT[];
    /** 版本能力矩阵文档链接，含 {ATOMGIT} / {DOCS_ORIGIN} 占位符 */
    version_capability_path?: string;
    release_notes_docs?: ReleaseNotesDocsT;
  }

  const data: {
    versions: VersionMetaT[];
  };
  export default data;
}

declare module '#content/home/*.yaml' {
  const data: unknown;
  export default data;
}

declare module '#content/download/*.yaml' {
  const data: unknown;
  export default data;
}

declare module '#content/download/versions' {
  const data: Record<string, any[]>;
  export default data;
}
