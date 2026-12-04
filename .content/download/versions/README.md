# 各版本下载数据

下载页各版本的详细下载数据，每个 YAML 文件对应一个版本（文件名即 `../versions.yaml` 中 `data_file` 字段的值）。由 `#content/download/versions` 虚拟模块按文件名（slug）聚合，`src-new/data/download/content-bridge.ts` 读取。

## 文件说明

| 文件 | 说明 |
|------|------|
| `download1.0.0.yaml` ~ `download3.1.0.yaml` | 旧格式：按分类分组，`items[]` 内含各平台下载地址与校验码，`thead` 为表头 |
| `download3.1.1.yaml` ~ `download7.0.0.yaml` | 新格式：扁平字段（分类、名称、大小、下载地址、校验码、安装指南、架构、操作系统） |
| `download-finance.yaml` | 金融版下载页的分类列表 |

字段中文名见同目录 `_schema.yaml`（逐版本声明，因新旧格式字段形状不同）。

## 新增版本

1. 复制最近版本的文件并改名（如 `download7.0.1.yaml`）
2. 在 `../versions.yaml` 顶部添加版本元数据，`data_file` 指向新文件名
3. 在 `_schema.yaml` 的 `sections` 下为新文件名补一条区块配置（可复制上一版本的条目）
4. 提 PR

## 设计原则

- **snake_case**：所有字段名下划线连接
- **多语言**：`name_zh` / `name_en`、`docs_name_zh` / `docs_name_en` 为双语字段，其余字段与语言无关
- **不改旧格式文件**：1.0.0 ~ 3.1.0 为历史版本，保留旧格式，由 `content-bridge.ts` 的 `foldOldFormat` 兼容读取
