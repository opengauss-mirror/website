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

// 活动数据 bridge：数据源为 events-*.data.ts（createContentLoader 读取 zh/en events md），
// 这里只做列表页展示所需的补充映射（城市封面图、状态等），不再单独维护 YAML / src/data 副本

import { data as zhEventRecords } from './events-zh.data';
import { data as enEventRecords } from './events-en.data';
import type { EventRecordT } from './event-md-utils';
import beijing from '~@/assets/category/events/list-posters/beijing.png';
import xian from '~@/assets/category/events/list-posters/xian.png';
import chengdu from '~@/assets/category/events/list-posters/chengdu.png';
import guangzhou from '~@/assets/category/events/list-posters/guangzhou.png';
import hangzhou from '~@/assets/category/events/list-posters/hangzhou.png';
import nanjing from '~@/assets/category/events/list-posters/nanjing.png';
import shanghai from '~@/assets/category/events/list-posters/shanghai.png';
import shenzhen from '~@/assets/category/events/list-posters/shenzhen1.png';
import suzhou from '~@/assets/category/events/list-posters/suzhou.png';
import tianjin from '~@/assets/category/events/list-posters/tianjin.png';
import wuhan from '~@/assets/category/events/list-posters/wuhan.png';
import wuxi from '~@/assets/category/events/list-posters/wuxi.png';
import zhengzhou from '~@/assets/category/events/list-posters/zhengzhou.png';
import defaultPic from '~@/assets/category/events/list-posters/default.png';

const cityPicMap = new Map([
  ['成都', chengdu],
  ['北京', beijing],
  ['西安', xian],
  ['杭州', hangzhou],
  ['广州', guangzhou],
  ['南京', nanjing],
  ['深圳', shenzhen],
  ['苏州', suzhou],
  ['天津', tianjin],
  ['武汉', wuhan],
  ['无锡', wuxi],
  ['郑州', zhengzhou],
  ['上海', shanghai],
]);

export const EventState = new Map([
  [0, { value: 0, label: { zh: '全部', en: 'All' } }],
  [2, { value: 2, label: { zh: '进行中', en: 'Ongoing' } }],
  [1, { value: 1, label: { zh: '已结束', en: 'Completed' } }],
]);

export interface EventListItemT extends EventRecordT {
  category: 'events';
  name: string;
  city: string;
  status: 'ended' | 'ongoing';
  pic: string;
  id: number;
}

// 状态由日期推导，不再手工维护（列表页筛选 / 角标本身也按日期计算）
const isOngoing = (dateStr: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const date = new Date(dateStr.replace(/\//g, '-').substring(0, 10));
  return date.getTime() >= today.getTime();
};

const toListItems = (records: EventRecordT[]): EventListItemT[] =>
  records.map((item, id) => ({
    ...item,
    category: 'events',
    name: item.title,
    city: item.location,
    status: isOngoing(item.date) ? 'ongoing' : 'ended',
    pic: cityPicMap.get(item.location) || defaultPic,
    id,
  }));

export const listData = {
  zh: toListItems(zhEventRecords),
  en: toListItems(enEventRecords),
};
