/*
 * Copyright (c) 2026 Huawei Technologies Co., Ltd.
 * website is licensed under Mulan PSL v2.
 * You can use this software according to the terms and conditions of the Mulan PSL v2.
 * You may obtain a copy of Mulan PSL v2 at:
 *          http://license.coscl.org.cn/MulanPSL2
 * THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND,
 * EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
 * MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
 * See the following for details.
 */

// 首页会议日历（OMeetingCalendar）本地维护的活动 / 峰会数据 → 组件数据格式转换

// 组件约定 activity_type：1-线下 2-线上 3-线上和线下
export const ACTIVITY_TYPE = {
  OFFLINE: 1,
  ONLINE: 2,
  BOTH: 3,
} as const;

export interface CalendarEventItemT {
  id: number;
  title: string;
  start_date: string;
  end_date: string;
  activity_type: number;
  address: string;
  content_url: string;
}

export interface CalendarSummitItemT {
  id: string;
  name: string;
  url: string;
  dates: string[];
  address: string;
  start_date: string;
  end_date: string;
  activity_type: number;
}

interface RawEventItemT {
  date?: string;
  title?: string;
  location?: string;
  link?: string;
}

interface RawSummitItemT {
  id?: string | number;
  name?: string;
  link?: string;
  dates?: string[];
  address?: string;
  start_date?: string;
  end_date?: string;
  activity_type?: string;
}

export const resolveActivityType = (text?: string): number => {
  const lower = (text || '').toLowerCase();
  const online = lower.includes('线上') || lower.includes('online');
  const offline = lower.includes('线下') || lower.includes('offline');
  if (online && offline) return ACTIVITY_TYPE.BOTH;
  if (online) return ACTIVITY_TYPE.ONLINE;
  return ACTIVITY_TYPE.OFFLINE;
};

const isOnlineOfflineText = (text?: string) => /线上|线下|online|offline/i.test(text || '');

// 活动列表：过滤无日期数据；id 取负数，避免与会议接口的正数自增 id 冲突（折叠面板按 id 取值）
export const toCalendarEvents = (list: RawEventItemT[]): CalendarEventItemT[] => {
  return list
    .filter((item) => Boolean(item.date))
    .map((item, index) => ({
      id: -(index + 1),
      title: item.title || '',
      start_date: item.date as string,
      end_date: item.date as string,
      activity_type: resolveActivityType(item.location),
      // 线上 / 线下语义已由 activity_type 表达，地址只保留具体城市
      address: isOnlineOfflineText(item.location) ? '' : item.location || '',
      content_url: item.link || '',
    }));
};

// 峰会列表：本地数据 link/dates 字段对齐组件的 url/dates 字段
export const toCalendarSummits = (list: RawSummitItemT[]): CalendarSummitItemT[] => {
  return list.map((item, index) => ({
    id: String(item.id ?? `summit-${index}`),
    name: item.name || '',
    url: item.link || '',
    dates: item.dates?.length ? item.dates : item.start_date ? [item.start_date] : [],
    address: item.address || '',
    start_date: item.start_date || '',
    end_date: item.end_date || item.start_date || '',
    activity_type: resolveActivityType(item.activity_type),
  }));
};
