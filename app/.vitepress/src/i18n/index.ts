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
import { useData } from 'vitepress';

import common from './common';
import security from './security';
import ogsp from './ogsp';
import showcase from './showcase';
import connect from './connect';
import search from './search';
import brand from './brand';
import meetup from './meetup';
import cookie from './cookie';

import home from './home';
import compatibility from './compatibility';
import onlineCommunication from './community/onlineCommunication';
import download from './download';
import supporttools from './supporttools';
import finance from './finance';
import bigshot from './bigshot';

const i18n: { [key: string]: any } = {
  zh: {
    home: home.zh,
    common: common.zh,
    security: security.zh,
    onlineCommunication: onlineCommunication.zh,
    ogsp: ogsp.zh,
    download: download.zh,
    supporttools: supporttools.zh,
    showcase: showcase.zh,
    connect: connect.zh,
    search: search.zh,
    brand: brand.zh,
    compatibility: compatibility.zh,
    cookie: cookie.zh,
    meetup: meetup.zh,
    finance: finance.zh,
    bigshot: bigshot.zh
  },
  en: {
    home: home.en,
    common: common.en,
    security: security.en,
    onlineCommunication: onlineCommunication.en,
    ogsp: ogsp.en,
    download: download.en,
    supporttools: supporttools.en,
    showcase: showcase.en,
    connect: connect.en,
    search: search.en,
    brand: brand.en,
    compatibility: compatibility.en,
    cookie: cookie.en,
  },
};

export function useI18n() {
  const { lang } = useData();
  return computed(() => i18n[lang.value]);
}

export default i18n;
