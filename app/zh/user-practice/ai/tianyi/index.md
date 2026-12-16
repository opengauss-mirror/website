---
title: 天翼云
category: showcase
industry: AI场景
company: 天翼云
summary: "基于鲲鹏底座&openGauss的智能体长期记忆实践"
officialPath: https://opengauss.org/zh/
detail: true
id: AI
---

## 应用场景

简单问答智能体难以胜任企业复杂长周期、多角色协同的长序列任务，传统智能体架构存在两大痛点：

长序列任务准确度较低
- 初期任务信息易丢失；
- 缺少全局最优规划；
- 缺乏自我修正机制

Token消耗巨大
- Token消耗随轮次指数级膨胀；
- 历史上下文不可压缩；
- 失败重试与冗余路径。

## 解决方案

对历史信息进行筛选、压缩与长期存储。保留关键记忆，降低推理过程中的 Token 开销。整个过程中会结合openGauss与鲲鹏CPU的软硬协同能力，实现对于检索加速、利用CPU进行向量化Embedding以及存储压缩加速。

![](./o1.png)

## 客户收益

![](./o2.png)

## 合作伙伴

![](./o3.png)
