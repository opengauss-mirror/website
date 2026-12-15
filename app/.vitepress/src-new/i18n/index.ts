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

import { computed } from 'vue';
import { createI18n } from 'vue-i18n';
import { useData } from 'vitepress';
import { getCurrentLocale } from '~@/utils/locale';
import home from './home';

import common from './common';
import download from './download';
import tools from './tools';
import header from './header';
import footer from './footer';
import notifications from './notifications';
import events from './events';
import search from './search';
import internship from './internship';
import sig from './sig';
import maillist from './maillist';
import ai from './ai';
import showcase from './showcase';

const messages = {
  zh: {
    // 公共模块
    common: common.zh,
    header: header.zh,
    footer: footer.zh,

    // 业务
    download: download.zh,
    tools: tools.zh,
    home: home.zh,
    notifications: notifications.zh,
    events: events.zh,
    search: search.zh,
    internship: internship.zh,
    sig: sig.zh,
    maillist: maillist.zh,
    ai: ai.zh,
    showcase: showcase.zh,
  },
  en: {
    // 公共模块
    common: common.en,
    header: header.en,
    footer: footer.en,

    // 业务
    download: download.en,
    tools: tools.en,
    home: home.en,
    notifications: notifications.en,
    events: events.en,
    search: search.en,
    sig: sig.en,
    maillist: maillist.en,
    ai: ai.en,
    showcase: showcase.en,
  },
};

const locale = getCurrentLocale();
const i18n = createI18n({
  globalInjection: true,
  locale,
  legacy: false,
  fallbackLocale: 'zh',
  messages,
  global: true,
});

export function useI18n() {
  const { lang } = useData();
  return computed(() => messages[lang.value as 'zh' | 'en']);
}

export default i18n;
