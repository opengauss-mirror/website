---
title: 'openGauss 6.0.7版本正式发布！'
date: '2026-12-09'
banner: '/category/news/2026-12-09/607.png'
tags: ['theme']
author: 'openGauss'
category: 'news'
summary: 'openGauss 6.0.7 版本是 openGauss 6.0.0 Release 的补丁版本。在 6.0.6 版本基础上，回合主干分支的部分缺陷，发布 6.0.7 补丁版本。'
---


## 版本介绍

openGauss 6.0.7 版本是 openGauss 6.0.0 Release 的补丁版本。在 6.0.6 版本基础上，回合主干分支的部分缺陷，发布 6.0.7 补丁版本。

## 需求范围

openGauss 6.0.7 补丁版本无新增需求，仅回合问题单。

## 升级路径支持

| 基础版本                | 目标版本                       |
| ----------------------- | ------------------------------ |
| 5.0.\*(不带 CM + 带 CM) | 6.0.7(不带 CM + 带 CM)         |
| 6.0.\*(不带 CM + 带 CM)  | 6.0.7(不带 CM + 带 CM)         |
| 6.0.7(不带 CM + 带 CM)  | master(不带 CM + 带 CM) |

共享存储升级支持：

| 基础版本                | 目标版本                       |
| ----------------------- | ------------------------------ |
| 6.0.1-6.0.6   |    6.0.7        |
| 6.0.7    |    master    |

## CVE 漏洞修复

本版本无新增三方组件 CVE 漏洞修复。

## 缺陷回合列表

| 版本 | 修复issue |
| ---- | --------- |
| 6.0.7B001 | 内核: 78 <br/>插件: 25  <br/>工具: 5  <br/>驱动: 13  <br/>DDES: 28 |
| 6.0.7B002 | 22 |
| 6.0.7B003 | 2 |

## 6.0.7B001回合转测列表：

### 内核
| 标题 | 关联PR | 关联ISSUE |
| ---- | ------ | --------- |
| fix: 修复memcheck版本跑set_user_defined_variables_test用例出现gsql内存泄漏 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9350 | https://gitcode.com/opengauss/openGauss-server/issues/8207<br/>https://gitcode.com/opengauss/openGauss-server/issues/8230 |
| 修复主备模式开启极致rto后select for update/share core的问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9366 | https://gitcode.com/opengauss/openGauss-server/issues/8235 |
| Fix ustore merge trigger concurrent update | https://gitcode.com/opengauss/openGauss-server/merge_requests/9373 | https://gitcode.com/opengauss/openGauss-server/issues/8244 |
| fdw: update file log access and OBS options | https://gitcode.com/opengauss/openGauss-server/merge_requests/9375 | https://gitcode.com/opengauss/openGauss-server/issues/8255 |
| Fix HNSW ANN execution candidate sizing | https://gitcode.com/opengauss/openGauss-server/merge_requests/9387 | https://gitcode.com/opengauss/openGauss-server/issues/8252 |
| fix: restrict pg_cbm_recycle_file privileges | https://gitcode.com/opengauss/openGauss-server/merge_requests/9389 | https://gitcode.com/opengauss/openGauss-server/issues/7765 |
| reject shell metacharacters in string GUC values | https://gitcode.com/opengauss/openGauss-server/merge_requests/9396 | https://gitcode.com/opengauss/openGauss-server/issues/8271 |
| fix: prefer bm25 index scan after rebuild | https://gitcode.com/opengauss/openGauss-server/merge_requests/9398 | https://gitcode.com/opengauss/openGauss-server/issues/8249<br/>https://gitcode.com/opengauss/openGauss-server/issues/8258 |
| fix(issue8198): 针对plugin仓user_host_test用例偶现失败，分析修复 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9399 | https://gitcode.com/opengauss/openGauss-server/issues/8198 |
| fix: 修复 CTAS 在存储过程内取消执行导致 relation still in use 的问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9405 | https://gitcode.com/opengauss/openGauss-server/issues/8227 |
| fix: show events语法报错 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9407 | https://gitcode.com/opengauss/openGauss-server/issues/8262 |
| [bugfix] fix default_collation for d database in ascii encoding | https://gitcode.com/opengauss/openGauss-server/merge_requests/9416 | https://gitcode.com/opengauss/openGauss-server/issues/8278 |
| audit catch DO..EXCEPTION | https://gitcode.com/opengauss/openGauss-server/merge_requests/9420 | https://gitcode.com/opengauss/openGauss-server/issues/8221 |
| fix(bm25): validate required jieba dictionaries | https://gitcode.com/opengauss/openGauss-server/merge_requests/9431 | https://gitcode.com/opengauss/openGauss-server/issues/8289 |
| fix the rownum aggregate bugs | https://gitcode.com/opengauss/openGauss-server/merge_requests/9452 | https://gitcode.com/opengauss/openGauss-server/issues/8298 |
| fix(db4ai): harden snapshot operations and privileges | https://gitcode.com/opengauss/openGauss-server/merge_requests/9465 | NA |
| fix:修复 CMake 构建 conversion_procs 编译宏不一致导致 B 库 convert 异常 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9481 | https://gitcode.com/opengauss/openGauss-server/issues/8272 |
| 修复关闭sql_mode_full_group后MIN/MAX优化产生core | https://gitcode.com/opengauss/openGauss-server/merge_requests/9517 | https://gitcode.com/opengauss/openGauss-server/issues/8344 |
| refactor(bm25): 优化 tokenizer 默认词典路径与并发缓存 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9489 | https://gitcode.com/opengauss/docs/issues/7270 |
| fix: 修复B库CTAS反引号大写表名执行报错 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9495 | https://gitcode.com/opengauss/openGauss-server/issues/8294 |
| 修复D库设置default_collation后，执行CREATE TABLE AS 使用 sql_variant 列时报错 type sql_variant not support set charset的问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9500 | https://gitcode.com/opengauss/openGauss-server/issues/8224 |
| 修复本地并行流完成消息导致的崩溃 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9598 | https://gitcode.com/opengauss/openGauss-server/issues/8364 |
| 【7.0.0回合master】利用联合索引前缀优化有界排序 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9508 | https://gitcode.com/opengauss/openGauss-server/issues/8331 |
| fix(issue8220): 修复SMP游标锁冲突等待超时 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9591 | https://gitcode.com/opengauss/openGauss-server/issues/8220 |
| Fix UStore COPY foreign key trigger execution | https://gitcode.com/opengauss/openGauss-server/merge_requests/9522 | https://gitcode.com/opengauss/openGauss-server/issues/8360 |
| fix: [server]修复 current_date 计划期常量折叠及事务内跨日期取值错误 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9548 | https://gitcode.com/opengauss/openGauss-server/issues/2401<br/>https://gitcode.com/opengauss/openGauss-server/issues/8377 |
| fix(gs_guc): allow semicolon in ustore_attr value | https://gitcode.com/opengauss/openGauss-server/merge_requests/9559 | https://gitcode.com/opengauss/openGauss-server/issues/8368 |
| Force restore undometa during incremental restore | https://gitcode.com/opengauss/openGauss-server/merge_requests/9560 | https://gitcode.com/opengauss/openGauss-server/issues/8361 |
| fix(diskann): initialize neighbor heap tuple count | https://gitcode.com/opengauss/openGauss-server/merge_requests/9570 | https://gitcode.com/opengauss/openGauss-server/issues/8388 |
| [bugfix] procedure | https://gitcode.com/opengauss/openGauss-server/merge_requests/9581 | https://gitcode.com/opengauss/openGauss-server/issues/8232 |
| 回合master: 修复发布订阅slot残留/slot drop竞态及冲突解决首次冲突崩溃问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9584 | https://gitcode.com/opengauss/openGauss-server/issues/8335 |
| 修复 SPI 异常清理路径下 ExecutorEnd 释放执行器内存上下文后继续使用导致的 UAF 问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9585 | https://gitcode.com/opengauss/openGauss-server/issues/8387<br/>https://gitcode.com/opengauss/openGauss-server/issues/8392 |
| 修复PG_TRY异常处理安全问题（master） | https://gitcode.com/opengauss/openGauss-server/merge_requests/9651 | https://gitcode.com/opengauss/openGauss-server/issues/8196 |
| 修复D库下binary类型导出后导入失败的问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9592 | https://gitcode.com/opengauss/openGauss-server/issues/8401 |
| 修复 unlogged 表创建 HNSW LSG 索引崩溃 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9483 | https://gitcode.com/opengauss/openGauss-server/issues/8290 |
| 开启hsfeedback备机walreceiver给主机直接返回自身的最小事务id，不考虑备机回放cleanup的水位 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9604 | https://gitcode.com/opengauss/openGauss-server/issues/8460 |
| 修复部分索引和表达式索引越权问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9609 | https://gitcode.com/opengauss/openGauss-server/issues/8414 |
| D库binary类型支持charset | https://gitcode.com/opengauss/openGauss-server/merge_requests/9616 | https://gitcode.com/opengauss/openGauss-server/issues/8384 |
| Adapt CFS chunk layout to BLCKSZ | https://gitcode.com/opengauss/openGauss-server/merge_requests/9617 | https://gitcode.com/opengauss/openGauss-server/issues/8380 |
| fix: 修复 EXPLAIN VERBOSE 反解析被优化掉的 RECORD 子查询时报错 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9621 | https://gitcode.com/opengauss/openGauss-server/issues/8424 |
| fix: refine RECORD field EXPLAIN regression coverage | https://gitcode.com/opengauss/openGauss-server/merge_requests/9628 | https://gitcode.com/opengauss/openGauss-server/issues/8424 |
| fix：修复分区 DDL 与 UPSERT 并发执行导致的引用计数泄漏 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9635 | https://gitcode.com/opengauss/openGauss-server/issues/8420 |
| 【bugfix】test alter table | https://gitcode.com/opengauss/openGauss-server/merge_requests/9642 | https://gitcode.com/opengauss/openGauss-server/issues/8438 |
| [Bugfix] 修复分区函数表达式带类型转换导入失败 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9516 | https://gitcode.com/opengauss/openGauss-server/issues/8359 |
| 回合: master-回合 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9655 | https://gitcode.com/opengauss/openGauss-server/issues/8219 |
| fix: 【master】修复 Dolphin B 兼容模式下 AGE 扩展无法安装 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9682 | https://gitcode.com/opengauss/openGauss-server/issues/8440 |
| cmake打包支持pg_archivecleanup | https://gitcode.com/opengauss/openGauss-server/merge_requests/9689 | https://gitcode.com/opengauss/openGauss-server/issues/8432 |
| fix:修复hnsw+ustore报错提示 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9717 | https://gitcode.com/opengauss/openGauss-server/issues/8434 |
| [bugfix] the dolphin is not allowed to be created manually during upgrade | https://gitcode.com/opengauss/openGauss-server/merge_requests/9728 | https://gitcode.com/opengauss/openGauss-server/issues/8459 |
| 修复CRYPT_decrypt 处理全零或空明文时会越界读取的问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9739 | https://gitcode.com/opengauss/openGauss-server/issues/8474 |
| fix(gs_probackup): match the whole option name when redacting secrets | https://gitcode.com/opengauss/openGauss-server/merge_requests/9751 | https://gitcode.com/opengauss/openGauss-server/issues/8475 |
| [master] 修复口令清零、SHOW 清理及加解密问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9762 | https://gitcode.com/opengauss/openGauss-server/issues/8482 <br/>https://gitcode.com/opengauss/openGauss-server/issues/8483<br/>https://gitcode.com/opengauss/openGauss-server/issues/8473 |
| fix: 修复EPQ、游标、自治事务拷贝package等问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9786 | https://gitcode.com/opengauss/openGauss-server/issues/8398 |
| fix：修复嵌套PL/SQL编译、数组访问越界、GEQO等问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9788 | https://gitcode.com/opengauss/openGauss-server/issues/8398 |
| fix：修复 connect_by_root失败、datum下标越界、nodegroup bitmapset 内存生命周期错误等问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9789 | https://gitcode.com/opengauss/openGauss-server/issues/8398 |
| Enforce USTORE Restrictions for DEFERRABLE Constraints and CLUSTER | https://gitcode.com/opengauss/openGauss-server/merge_requests/9797 | https://gitcode.com/opengauss/openGauss-server/issues/8500<br/>https://gitcode.com/opengauss/openGauss-server/issues/8501 |
| 【master】修复 objectproperty 对 public schema 对象返回 NULL 的问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9835 | https://gitcode.com/opengauss/openGauss-server/issues/8524 |
| fix:【700--->master】 SYSADMIN 创建 shark 插件失败 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9845 | https://gitcode.com/opengauss/openGauss-server/issues/8523 |
| fix truncate foreign key semantics under recyclebin | https://gitcode.com/opengauss/openGauss-server/merge_requests/9848 | https://gitcode.com/opengauss/openGauss-server/issues/8527<br/>https://gitcode.com/opengauss/openGauss-server/issues/8528<br/>https://gitcode.com/opengauss/openGauss-server/issues/8531<br/>https://gitcode.com/opengauss/openGauss-server/issues/8532 |
| fix(bm25): validate custom dictionary paths during index creation | https://gitcode.com/opengauss/openGauss-server/merge_requests/9860 | https://gitcode.com/opengauss/openGauss-server/issues/8534 |
| fix：优化 ARM 平台 IVF_RABITQ 查询性能并修复扫描资源生命周期问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9875 | https://gitcode.com/opengauss/org-issue/issues/1309 |
| allow DROP and ALTER on domains | https://gitcode.com/opengauss/openGauss-server/merge_requests/9912 | https://gitcode.com/opengauss/openGauss-server/issues/8529<br/>https://gitcode.com/opengauss/openGauss-server/issues/8530<br/>https://gitcode.com/opengauss/openGauss-server/issues/8563 |
| fastcheck optimize | https://gitcode.com/opengauss/openGauss-server/merge_requests/9913 | https://gitcode.com/opengauss/openGauss-server/issues/8569 |
| 【回合master】include common_cipher.so in the Server package | https://gitcode.com/opengauss/openGauss-server/merge_requests/9916 | https://gitcode.com/opengauss/openGauss-server/issues/8560 |
| 【bugfx】编译选项隔离lse | https://gitcode.com/opengauss/openGauss-server/merge_requests/9917 | https://gitcode.com/opengauss/openGauss-server/issues/8562 |
| fix: 修复视图解耦时其触发器被误删的问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9920 | https://gitcode.com/opengauss/openGauss-server/issues/8542 |
| fix: preserve index comments after ALTER COLUMN TYPE | https://gitcode.com/opengauss/openGauss-server/merge_requests/9922 | https://gitcode.com/opengauss/openGauss-server/issues/8543 |
| fastcheck opt | https://gitcode.com/opengauss/openGauss-server/merge_requests/9927 | https://gitcode.com/opengauss/openGauss-server/issues/8569 |
| reject ALTER TABLE CLUSTER ON and skip ustore in database-wide CLUSTER | https://gitcode.com/opengauss/openGauss-server/merge_requests/9931 | https://gitcode.com/opengauss/openGauss-server/issues/8571 |
| fix: preserve clustered index after ALTER COLUMN TYPE | https://gitcode.com/opengauss/openGauss-server/merge_requests/9936 | https://gitcode.com/opengauss/openGauss-server/issues/8545 |
| fix:[server] PL/SQL存储过程不支持MySQL语法"label: BEGIN ... END label"块标签 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9937 | https://gitcode.com/opengauss/openGauss-server/issues/8570 |
| docs: 文档guc参数修复 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9944 | https://gitcode.com/opengauss/docs/issues/7074 |
| 修复openGauss 在使用 CREATE TABLE ... LIKE ... INCLUDING ALL 复制带注释的 CHECK 约束时触发 InternalError的问题 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9949 | https://gitcode.com/opengauss/openGauss-server/issues/8540 |
| 【master】fix文档：D库系统视图列名及类型与文档不一致 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9961 | https://gitcode.com/opengauss/docs/issues/7318<br/>https://gitcode.com/opengauss/openGauss-server/issues/7318 |
| 【bugfix】适配4k版本带dolphin编译 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9973 | https://gitcode.com/opengauss/openGauss-server/issues/8565 |
| 【bugfix】解决gsql同一进程内有多个-f时，后面文件的salt被丢弃导致解密失败 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9980 | https://gitcode.com/opengauss/openGauss-server/issues/8514 |
| 【bugfix】解决客户端加密模块回调接口存在 ABI 类型不匹配导致的栈破坏 | https://gitcode.com/opengauss/openGauss-server/merge_requests/9988 | https://gitcode.com/opengauss/openGauss-server/issues/8510 |
| 【bugfix】gs_guc分号检查豁免GUC参数ssl_ciphers | https://gitcode.com/opengauss/openGauss-server/merge_requests/9998 | https://gitcode.com/opengauss/openGauss-server/issues/8517 |


### 插件
| 标题 | 关联PR | 关联ISSUE |
| ---- | ------ | --------- |
| fix: 修复 Dolphin 连接时指定不存在的 database 仍成功的问题 | https://gitcode.com/opengauss/Plugin/merge_requests/2628 | https://gitcode.com/opengauss/Plugin/issues/1639 |
| 【bugfix】4k版本编译适配dolphin | https://gitcode.com/opengauss/Plugin/merge_requests/2632 | https://gitcode.com/opengauss/openGauss-server/issues/8565 |
| fix: preserve dolphin index comments after ALTER COLUMN TYPE | https://gitcode.com/opengauss/Plugin/merge_requests/2619 | https://gitcode.com/opengauss/openGauss-server/issues/8543 |
| 修复B库存储过程DECLARE..HANDLER中SET赋值兼容性问题 | https://gitcode.com/opengauss/Plugin/merge_requests/2614 | https://gitcode.com/opengauss/Plugin/issues/1635 |
| fix:[plugin] PL/SQL存储过程不支持MySQL语法"label: BEGIN ... END label"块标签 | https://gitcode.com/opengauss/Plugin/merge_requests/2622 | https://gitcode.com/opengauss/openGauss-server/issues/8570 |
| [Bugfix] 修复 dolphin role 大小写敏感问题 | https://gitcode.com/opengauss/Plugin/merge_requests/2589 | https://gitcode.com/opengauss/Plugin/issues/1633 |
| fix: 列存表 ALTER COLUMN TYPE 时空指针解引用导致 gaussdb 崩溃 | https://gitcode.com/opengauss/Plugin/merge_requests/2564 | https://gitcode.com/opengauss/Plugin/issues/1623 |
| huihe: 回合 master | https://gitcode.com/opengauss/Plugin/merge_requests/2555 | https://gitcode.com/opengauss/openGauss-server/issues/8219 |
| 修复插件PG_TRY异常处理安全问题（master） | https://gitcode.com/opengauss/Plugin/merge_requests/2547 | https://gitcode.com/opengauss/openGauss-server/issues/8196 |
| 修改用例 | https://gitcode.com/opengauss/Plugin/merge_requests/2559 | https://gitcode.com/opengauss/Plugin/issues/189 |
| 【回合master】[bugfix] alter table #2543 | https://gitcode.com/opengauss/Plugin/merge_requests/2554 | https://gitcode.com/opengauss/openGauss-server/issues/8430 |
| fix：修复 Dolphin 解析器及标识符截断逻辑中的 3 个内存问题 | https://gitcode.com/opengauss/Plugin/merge_requests/2540 | https://gitcode.com/opengauss/Plugin/issues/189 |
| fix: 修改创建存储过程失败，并添加测试用例 | https://gitcode.com/opengauss/Plugin/merge_requests/2534 | https://gitcode.com/opengauss/openGauss-server/issues/8232 |
| [bugfix] repair alter table | https://gitcode.com/opengauss/Plugin/merge_requests/2532 | https://gitcode.com/opengauss/Plugin/issues/1621<br/>https://gitcode.com/opengauss/openGauss-server/issues/8413 |
| [Bugfix] 同步修复分区函数表达式带类型转换导入失败 | https://gitcode.com/opengauss/Plugin/merge_requests/2510 | https://gitcode.com/opengauss/openGauss-server/issues/8359 |
| 补充关闭sql_mode_full_group后的MIN/MAX优化回归用例 | https://gitcode.com/opengauss/Plugin/merge_requests/2511 | https://gitcode.com/opengauss/openGauss-server/issues/8344 |
| fix b format reorganize slower than merge/split | https://gitcode.com/opengauss/Plugin/merge_requests/2525 | https://gitcode.com/opengauss/openGauss-server/issues/8222 |
| fix: [plugin]修复 current_date 计划期常量折叠及事务内跨日期取值错误 | https://gitcode.com/opengauss/Plugin/merge_requests/2515 | https://gitcode.com/opengauss/openGauss-server/issues/2401<br/>https://gitcode.com/opengauss/openGauss-server/issues/8377 |
| Remove committed Dolphin test secrets | https://gitcode.com/opengauss/Plugin/merge_requests/2502 | https://gitcode.com/opengauss/openGauss-server/issues/8364 |
| fix: 修复B库CTAS反引号大写表名执行报错 | https://gitcode.com/opengauss/Plugin/merge_requests/2504 | https://gitcode.com/opengauss/openGauss-server/issues/8294 |
| fix: set不存在的schema信息，B库desc table_name出现core 添加测试用例 | https://gitcode.com/opengauss/Plugin/merge_requests/2506 | https://gitcode.com/opengauss/Plugin/issues/1617 |
| fix: B库select yearweek(date(20220102), 2 * 2);结果与MySQL不一致 | https://gitcode.com/opengauss/Plugin/merge_requests/2500 | https://gitcode.com/opengauss/openGauss-server/issues/8330 |
| fix:修复 B库不开参数enable_modify_column情况下,修改数据表列会丢失not null约束 | https://gitcode.com/opengauss/Plugin/merge_requests/2496 | https://gitcode.com/opengauss/Plugin/issues/1618 |
| add test case for alter table rename column in b_format(mysql) database | https://gitcode.com/opengauss/Plugin/merge_requests/2489 | https://gitcode.com/opengauss/openGauss-server/issues/8288 |
| 修复MySQL全量迁移时，对于创建函数中有返回值的函数不能正确迁移的问题 | https://gitcode.com/opengauss/Plugin/merge_requests/2454 | https://gitcode.com/opengauss/openGauss-tools-chameleon/issues/313 |


### 工具
| 标题 | 关联PR | 关联ISSUE |
| ---- | ------ | --------- |
| 修复gs_checkse B5执行失败问题 | https://gitcode.com/opengauss/openGauss-OM/merge_requests/1310 | https://gitcode.com/opengauss/openGauss-OM/issues/780 |
| 修复卸载后环境清理问题;优化清理流程中om_tool目录获取 | https://gitcode.com/opengauss/openGauss-OM/merge_requests/1308 | https://gitcode.com/opengauss/openGauss-OM/issues/779 |
| 修复openGauss环境变量冲突导致ip命令不可达问题 修复环境变量白名单不一致问题 修复psutil版本升级bug | https://gitcode.com/opengauss/openGauss-OM/merge_requests/1297 | https://gitcode.com/opengauss/openGauss-server/issues/8304<br/>https://gitcode.com/opengauss/openGauss-server/issues/8324 |
| 优化collector异常信息 | https://gitcode.com/opengauss/openGauss-OM/merge_requests/1293 | https://gitcode.com/opengauss/openGauss-server/issues/8268<br/>https://gitcode.com/opengauss/openGauss-server/issues/8304 |
| 修复quote_ident中identifier为空异常处理 | https://gitcode.com/opengauss/openGauss-OM/merge_requests/1291 | https://gitcode.com/opengauss/openGauss-server/issues/8269<br/>https://gitcode.com/opengauss/openGauss-server/issues/8273<br/>https://gitcode.com/opengauss/openGauss-server/issues/8276 |


### DDES
| 标题 | 关联PR | 关联ISSUE |
| ---- | ------ | --------- |
| 删除冗余Third_Party_Open_Source_Software_Notice | https://gitcode.com/opengauss/CM/merge_requests/558 | https://gitcode.com/opengauss/CM/issues/281 |
| 【回合至master】add Third_Party_Open_Source_Software_Notice | https://gitcode.com/opengauss/CM/merge_requests/557 | https://gitcode.com/opengauss/CM/issues/281 |
| 【700回合】安全问题回合 | https://gitcode.com/opengauss/CM/merge_requests/556 | https://gitcode.com/opengauss/CM/issues/282 |
| 增加日志打印 | https://gitcode.com/opengauss/CM/merge_requests/524 | https://gitcode.com/opengauss/CM/issues/275 |
| 添加pre_commit | https://gitcode.com/opengauss/CM/merge_requests/523 | https://gitcode.com/opengauss/CM/issues/255 |
| 修复cm_server无法正常选主问题 | https://gitcode.com/opengauss/CM/merge_requests/521 | https://gitcode.com/opengauss/openGauss-server/issues/8355 |
| 修复空指针问题 | https://gitcode.com/opengauss/CM/merge_requests/517 | https://gitcode.com/opengauss/CM/issues/274 |
| 修复db term值增长过快溢出问题 | https://gitcode.com/opengauss/CM/merge_requests/515 | https://gitcode.com/opengauss/CM/issues/272 |
| build状态判断增加重试 | https://gitcode.com/opengauss/CM/merge_requests/511 | https://gitcode.com/opengauss/openGauss-server/issues/8257 |
| 修复结构体未初始化导致返回异常值问题 | https://gitcode.com/opengauss/CM/merge_requests/493 | https://gitcode.com/opengauss/openGauss-OM/issues/769 |
| 【回合至master】add Third_Party_Open_Source_Software_Notice | https://gitcode.com/opengauss/DSS/merge_requests/720 | https://gitcode.com/opengauss/DSS/issues/394 |
| 【700回合】安全问题回合 | https://gitcode.com/opengauss/DSS/merge_requests/719 | https://gitcode.com/opengauss/DSS/issues/392 |
| fix安全问题 | https://gitcode.com/opengauss/DSS/merge_requests/705 | https://gitcode.com/opengauss/DSS/issues/392 |
| add pre-commit | https://gitcode.com/opengauss/DCC/merge_requests/75 | https://gitcode.com/opengauss/DCC/issues/39 |
| optimization | https://gitcode.com/opengauss/DCC/merge_requests/74 | https://gitcode.com/opengauss/DCC/issues/38 |
| bugfix:修复dcc build的core问题8 | https://gitcode.com/opengauss/DCC/merge_requests/72 | https://gitcode.com/opengauss/DCC/issues/29 |
| bugfix:修复dcc build的core问题6 | https://gitcode.com/opengauss/DCC/merge_requests/70 | https://gitcode.com/opengauss/DCC/issues/29 |
| bugfix:修复dcc build的core问题5 | https://gitcode.com/opengauss/DCC/merge_requests/69 | https://gitcode.com/opengauss/DCC/issues/29 |
| bugfix:修复dcc build的core问题2 | https://gitcode.com/opengauss/DCC/merge_requests/62 | https://gitcode.com/opengauss/DCC/issues/29 |
| bugfix:修复dcc build的core问题4 | https://gitcode.com/opengauss/DCC/merge_requests/61 | https://gitcode.com/opengauss/DCC/issues/29 |
| bugfix:修复dcc build的core问题3 | https://gitcode.com/opengauss/DCC/merge_requests/60 | https://gitcode.com/opengauss/DCC/issues/29 |
| bugfix:修复dcc build的core问题3 | https://gitcode.com/opengauss/DCC/merge_requests/58 | https://gitcode.com/opengauss/DCC/issues/29 |
| bugfix:修复dcc build的core问题2 | https://gitcode.com/opengauss/DCC/merge_requests/57 | https://gitcode.com/opengauss/DCC/issues/29 |
| Optimize | https://gitcode.com/opengauss/DCF/merge_requests/63 | https://gitcode.com/opengauss/DCF/issues/27 |
| 增加sleep，减少cpu占用 | https://gitcode.com/opengauss/DCF/merge_requests/59 | https://gitcode.com/opengauss/DCC/issues/37 |
| Optimization | https://gitcode.com/opengauss/DCF/merge_requests/57 | https://gitcode.com/opengauss/DCF/issues/21 |
| 修复建联失败，连接不释放问题 | https://gitcode.com/opengauss/DCF/merge_requests/56 | https://gitcode.com/opengauss/CM/issues/271 |
| fix: free entry & 修复spin_lock死锁问题 | https://gitcode.com/opengauss/DCF/merge_requests/53 | https://gitcode.com/opengauss/DCF/issues/20 |


### 驱动
| 标题 | 关联PR | 关联ISSUE |
| ---- | ------ | --------- |
| Fix_find_14 | https://gitcode.com/opengauss/openGauss-connector-jdbc/merge_requests/451 | https://gitcode.com/opengauss/openGauss-connector-jdbc/issues/683 |
| fix_find_12 | https://gitcode.com/opengauss/openGauss-connector-jdbc/merge_requests/444 | https://gitcode.com/opengauss/openGauss-connector-jdbc/issues/683 |
| fix_find_9 | https://gitcode.com/opengauss/openGauss-connector-jdbc/merge_requests/438 | https://gitcode.com/opengauss/openGauss-connector-jdbc/issues/683 |
| fix: escape startup client_encoding SQL | https://gitcode.com/opengauss/openGauss-connector-jdbc/merge_requests/437 | https://gitcode.com/opengauss/openGauss-connector-jdbc/issues/680 |
| fix_find_7 | https://gitcode.com/opengauss/openGauss-connector-jdbc/merge_requests/436 | https://gitcode.com/opengauss/openGauss-connector-jdbc/issues/683 |
| fix: validate bitOutput before issuing SET | https://gitcode.com/opengauss/openGauss-connector-jdbc/merge_requests/435 | https://gitcode.com/opengauss/openGauss-connector-jdbc/issues/680 |
| Fix scoped Kerberos server hostname for GSS auth | https://gitcode.com/opengauss/openGauss-connector-jdbc/merge_requests/430 | https://gitcode.com/opengauss/openGauss-connector-jdbc/issues/680 |
| fix: block non-validating SSL verification | https://gitcode.com/opengauss/openGauss-connector-jdbc/merge_requests/429 | https://gitcode.com/opengauss/openGauss-connector-jdbc/issues/680 |
| BaseDataSource修改序列化格式 | https://gitcode.com/opengauss/openGauss-connector-jdbc/merge_requests/427 | https://gitcode.com/opengauss/openGauss-connector-jdbc/issues/679 |
| fix: validate replication slot names and output plugin | https://gitcode.com/opengauss/openGauss-connector-jdbc/merge_requests/426 | https://gitcode.com/opengauss/openGauss-connector-jdbc/issues/680 |
| LogFactory在初始化之前先进行类型校验 | https://gitcode.com/opengauss/openGauss-connector-jdbc/merge_requests/423 | https://gitcode.com/opengauss/openGauss-connector-jdbc/issues/675<br/>https://gitcode.com/opengauss/openGauss-connector-jdbc/issues/676<br/>https://gitcode.com/opengauss/openGauss-connector-jdbc/issues/678 |
| fix: harden vector SQL construction and batch params | https://gitcode.com/opengauss/openGauss-connector-python-psycopg2/merge_requests/81 | https://gitcode.com/opengauss/openGauss-connector-python-psycopg2/issues/53 |
| Fix SQL injection and batch overflow issues | https://gitcode.com/opengauss/openGauss-connector-python-psycopg2/merge_requests/78 | https://gitcode.com/opengauss/openGauss-connector-python-psycopg2/issues/52 |



## 6.0.7B002转测列表：

| 序号 | 标题 | ISSUE链接 |
| ---- | ---- | --------- |
| 1 | [缺陷]: opengauss官网下载605版本，包内sha256文件为空 | https://gitcode.com/opengauss/website/issues/197 |
| 2 | [Bug]: 【升级】【传统主备】6.0.3后的补丁版本升级到6.0.7，存在元数据校验失败项 | https://gitcode.com/opengauss/openGauss-server/issues/8693 |
| 3 | [Bug]: 【升级】【资源池化】6.0.3后的补丁版本升级到6.0.7，存在元数据校验失败项 | https://gitcode.com/opengauss/openGauss-server/issues/8720 |
| 4 | [Bug]: 【升级】【资源池化】6.0.1升级到6.0.7，存在元数据校验失败项 | https://gitcode.com/opengauss/openGauss-server/issues/8722 |
| 5 | [Bug]show events执行失败 | https://gitcode.com/opengauss/openGauss-server/issues/8728 |
| 6 | [Bug]: array_position函数返回结果有误 | https://gitcode.com/opengauss/openGauss-server/issues/8733 |
| 7 | [Bug]: memcheck包执行存储过程失败 | https://gitcode.com/opengauss/openGauss-server/issues/8739 |
| 8 | [Bug]: COMPATIBILITY Protocol 用例随机选取 dolphin_server_port 与临时端口冲突，实例重启 PANIC 并产生 core | https://gitcode.com/opengauss/openGauss-server/issues/8791 |
| 9 | [6.0.3 Bug]: thread_pool 开启且 client_min_messages=debug 时会话退出触发 OgRecordStat 空指针，DN SIGSEGV | https://gitcode.com/opengauss/openGauss-server/issues/8727 |
| 10 | [Bug]: gs_ctl kill 传入非法 PID（如 '?'）时按 atoi 转 0，对调用者进程组发 SIGABRT，gs_ctl 与 shell 一起中止并落 core | https://gitcode.com/opengauss/openGauss-server/issues/8742 |
| 11 | [Bug]: data_replicate_buffer_size 在 6.0.x 下限登记为 0，与文档 4096kB 不一致（master 已修 b41410cab，6.0.x 未回合） | https://gitcode.com/opengauss/openGauss-server/issues/8743 |
| 12 | [Bug]: 【长稳】6.0.7 备机读并发下回放 XLOG_XACT_COMMIT 释放恢复锁失败，standby.cpp:714 Assert（8.0.0 同点位 :721）致备机 TRAP 且不再自愈（与 #8634 同类，6.0.x 独立复现） | https://gitcode.com/opengauss/openGauss-server/issues/8726 |
| 13 | [Bug]: 6.0.3 备机恢复期启动 PANIC: too many replication slots active before shutdown（反复重启、起不来） | https://gitcode.com/opengauss/openGauss-server/issues/8745 |
| 14 | [Bug]: 6.0.3 B 兼容库 dolphin.so 权限异常时 backend 启动期插件加载失败升级为 PANIC，实例崩溃重启 | https://gitcode.com/opengauss/openGauss-server/issues/8747 |
| 15 | [Bug]: 6.0.7 pg_log 目录不可读时 gs_om -t start 永久挂起（gaussdb 卡 pipe_write），gs_ctl stop 无法终止、需 kill -9 | https://gitcode.com/opengauss/openGauss-server/issues/8767 |
| 16 | [Bug]: 6.0.7 主 DN 控制文件丢失 PANIC 后 gs_om -t stop 误报失败（server does not shut down/GAUSS-53609），实际集群已全部停止 | https://gitcode.com/opengauss/openGauss-server/issues/8768 |
| 17 | [Bug]: 6.0.7 表空间目录权限 000 触发主 DN PANIC(Coredump) 后，恢复权限 gs_om -t start 报 another server might be running，集群 Unavailable 不能自愈 | https://gitcode.com/opengauss/openGauss-server/issues/8769 |
| 18 | [Bug]: 607B库 between 运算符日期时间场景下，左数为字符串场景下进入 between_and 函数，与 MySQL 行为不一致 | https://gitcode.com/opengauss/Plugin/issues/1674 |
| 19 | [Bug]: 6.0.x 回合引入：JDBC 参数化 DDL（DEFAULT ?）报内部错误 param_info should not be NULL | https://gitcode.com/opengauss/openGauss-server/issues/8777 |
| 20 | [Bug]: B 兼容库 gs_restore 恢复 SECURITY DEFINER 存储过程时 definer 丢失 | https://gitcode.com/opengauss/openGauss-server/issues/8782 |
| 21 | [Bug]: 【升级】【资源池化】6.0.6升级到6.0.7，存在元数据校验失败项 | https://gitcode.com/opengauss/openGauss-server/issues/8796 |
| 22 | [Bug]: 【升级】【传统主备】6.0.6升级到6.0.7，存在元数据校验失败项 | https://gitcode.com/opengauss/openGauss-server/issues/8806 |


## 6.0.7B003转测列表：

| 序号 | 标题 | ISSUE链接 |
| ---- | ---- | --------- |
| 1 | [Bug]: 【升级】【资源池化】6.0.6升级到6.0.7，存在元数据校验失败项 | https://gitcode.com/opengauss/openGauss-server/issues/8796 |
| 2 | [Bug]: 【升级】【传统主备】6.0.6升级到6.0.7，存在元数据校验失败项 | https://gitcode.com/opengauss/openGauss-server/issues/8806 |
