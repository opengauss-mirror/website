---
title: 'openGauss 7.0.0(LTS) 版本正式上线！'
date: '2026-09-30'
tags: ['7.0.0 LTS', '版本发布']
banner: '/category/news/2026-09-30/cover.png'
category: 'news'
author: 'openGauss'
summary: 'openGauss 7.0.0(LTS) 正式发布'
---

2026年9月30日，openGauss 7.0.0(LTS) 版本正式上线发布！

openGauss 7.0.0(LTS)是社区最新发布的长期支持版本，版本生命周期为3年。围绕openGauss “1+2”战略，openGauss 7.0.0(LTS)版本在内核底座、多模数据库、oGRAC多主数据库方面全面增强！

## 01 新增特性：

在7.0.0-RC3版本功能的基础上，7.0.0 (LTS) 版本新增如下特性：

高性能：鲲鹏超节点软硬结合性能优化

MES灵衢内存语义通信优化，适用于资源池化架构，基于鲲鹏超节点 UBS Memory 服务与 ub_dist_comm_queue （ubs-atomic库能力）分布式通信队列，在节点间建立共享内存环形缓冲区，实现零拷贝消息收发。

事务快照传输性能优化，适用于资源池化架构，基于鲲鹏超节点提供的UB（Unified Bus）共享内存能力，在资源池化集群中为CLOG、CSNLOG、Snapshot和OldestXmin建立共享内存加速通道，将高频事务元数据访问从"消息获取"优化为"共享内存直读"，降低跨节点访问时延，减轻主机消息处理压力，提升资源池化场景的事务处理效率。

高可用: 鲲鹏超节点软硬结合可靠性提升
CM支持订阅sysSentry，及时获取节点级故障通知，故障检测时间<1s。

高安全：黑匣子增加查询查询内存、cpu、nfs设备io接口，文件名称列表接口优化支持排序。

高智能：
1.oGMemory记忆框架支持对接OpenClaw，多轮对话准确率提升30%，场景化用例测试任务Token开销降低50%。
2.支持自定义BM25索引jieba分词器的词典。
3.实现BM25索引可变块特性，减少索引空间占用40%。

ServerlessDB能力：
1.支持LFC（Local File Cache）与prefetch预取。
2.Pageserver 支持并行回放，降低多个页面同时触发 WAL redo 时的排队时间。
3.支持分支合并，比较和合入两个数据分支之间的数据差异。

oGRAC多写数据库能力增强：
1.结合线程绑核动态配置、表锁优化、undo page预分配等优化性能。
2.支持RBPS(Recovery buffer pool server)，数据库可在恢复过程中使用 RBPS 中保存的页面，从而缩短节点故障恢复场景下的RTO时间。
3.全量备份及全量/增量恢复均支持离线操作。
4.ogsql支持readline，关键字自动补齐。
5.支持查看DSS设备信息、SQL语句历史执行计划及各计划执行信息、慢SQL信息、本地节点的缓存区页面信息、本地锁信息、本地节点缓冲区控制块信息视图。
6.支持Oracle到oGRAC的全量数据迁移工具。提供了从 Oracle 到 oGRAC 全量数据和对象的迁移能力，全量数据迁移采用多表并行迁移，全量对象支持表、约束、索引、外键、视图、函数、触发器、存储过程和序列的迁移。

企业级能力增强：
1.支持GS_XMLDOM高级包，内置基于PL/Python语言实现，将底层的Python XML DOM操作封装成符合规范的PL/pgSQL函数，包内定义了一系列自定义数据类型，用于在SQL层面表示不同的DOM对象。
2.支持INSERT ON CONFLICT语法，指定在发生唯一约束或者主键约束导致冲突时的行为，例如执行更新操作而不是插入新数据，或者忽略冲突而不进行任何操作等。
3.支持全局sequence cache，序列缓存是全局缓存，所有session共享。
4.建表时列属性支持GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY，通过语法指定列为自增列。
5.新增pg_stat_progress_copy视图，支持监控COPY导入数据进度，展示已导入行数及被过滤行数（where filter）。
6.支持NOTIFY/LISTEN功能，实现不同会话间通信的能力。
7.支持CREATE FORCE VIEW语法，强制创建视图，而不管视图所依赖的基表、视图或函数是否存在。
8.使用共享内存进行统计信息收集，消除pgstat后台线程，降低CPU/IO消耗。

DataKit迁移工具增强：
1.支持在MySQL全量迁移流程中迁移用户，在openGauss创建同名用户并赋权。
2.支持完全跳过数据校验进程，对于不需要数据校验的迁移场景，可以有效提升迁移效率。
3.支持在卸载DataKit时通过选项控制是否同步卸载prometheus、portal等组件。
4.MySQL全量迁移支持断点续传，如果迁移过程中途断掉，支持对已完成数据迁移的表不再重复迁移，实现表级断点续传。

## 02 发行说明：

openGauss数据库：

https://docs.opengauss.org/zh/docs/7.0.0/release_notes/release_notes.html

oGRAC数据库：

https://docs.opengauss.org/zh/docs/7.0.0/ograc/release_notes/release_notes.html

社区邮件列表：
community@opengauss.org

立即体验openGauss 7.0.0(LTS) 版本：
https://opengauss.org/zh/download/?version=lts

## 03 致 谢

我们衷心感谢参与和协助 openGauss 7.0.0(LTS) 版本发布的所有开发者和伙伴，包括华为技术有限公司、北京海量数据技术股份有限公司、中移动信息技术有限公司、天津神舟通用数据技术有限公司、天津南大通用数据技术股份有限公司、云和恩墨（北京）信息技术有限公司、粤港澳大湾区（广东）国创中心、北京思特奇信息技术股份有限公司、邮储银行、民生银行、国能信息、海康威视、浙江大华等组织单位。

openGauss持续以用户真实需求为动力，致力于产品竞争力提升。我们特别感谢每一位用户对openGauss的支持，openGauss 7.0.0(LTS)作为最新的长周期版本，也期待聆听每一位用户的反馈意见。

![alt text](image/01.png)
