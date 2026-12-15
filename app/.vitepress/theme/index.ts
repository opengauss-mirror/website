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

import type { App } from 'vue';
import { createPinia } from 'pinia';

import '@/shared/styles/element-plus/index.scss';
// import '@/shared/styles/index.scss';
import '@/shared/styles/base.scss';
import '@/shared/styles/gap.scss';
import '@/shared/styles/markdown.scss';
import '@/shared/styles/theme-dark.scss';
import '@/shared/styles/highlight/index.scss';
import '~@/assets/style/mixin/grid.scss';

import Layout from '@/App.vue';
import NotFound from '@/NotFound.vue';

import ElementPlus from 'element-plus';
import OpenDesign from 'opendesign';
import VueDOMPurifyHTML from 'vue-dompurify-html';
import 'element-plus/theme-chalk/dark/css-vars.css';
import i18n from '~@/i18n';

import '@opendesign-plus/components/styles';
import '@opensig/opendesign-token/themes/g.light.token.css';
import '@opensig/opendesign-token/themes/g.dark.token.css';
// 鸿蒙字体按字重引入，只取站点实际用到的三档：400 / 500 / 600
// （src-new 与 @opendesign-plus/components 的 font-weight 全落在这三档）。
// sans-* 是拉丁族、sc-* 是中文族，二者都要引——--o-font_family 靠拉丁族在前、
// 中文族按 unicode-range 兜底 CJK，只引一边会导致另一半字体回退到系统字体。
// 不用包文档里的 fonts/css 全量入口：它一次带 7 字重 + 拉丁斜体，
// 产物多出 100+ 个字体文件。路径以 .css 结尾，也顺带避开该入口的
// "JS 包装器 import .css" 在 SSR 构建里被 Node 直接加载的问题（见 app/vite.config.ts）。
import '@opensig/opendesign-token/fonts/sans-regular/font.min.css';
import '@opensig/opendesign-token/fonts/sans-medium/font.min.css';
import '@opensig/opendesign-token/fonts/sans-semibold/font.min.css';
import '@opensig/opendesign-token/fonts/sc-regular/font.min.css';
import '@opensig/opendesign-token/fonts/sc-medium/font.min.css';
import '@opensig/opendesign-token/fonts/sc-semibold/font.min.css';

// import '~@/assets/style/theme/default-light.token.css';
// import '~@/assets/style/theme/dark.token.css';

import '~@/assets/style/theme/media.token.scss';
import '~@/assets/style/element-plus/index.scss';
import '~@/assets/style/element-plus/theme/index.scss';
import '@opensig/opendesign/es/index.css';
import '~@/assets/style/theme/index.scss';
import { BAIDU_HM } from '@/data/url-config';
import { removeCustomCookie } from '@/shared/utils';
import { reportAnalytics } from '@/api/api-analytics';
import { initOpenDesignAnalytics } from '@opendesign-plus/plugins/analytics'


export default {
  Layout,
  NotFound,
  async enhanceApp({ app }: { app: App }) {
    app.use(VueDOMPurifyHTML);
    app.use(createPinia());

    app.use(ElementPlus);
    app.use(OpenDesign);
    app.use(i18n);
    app.use(initOpenDesignAnalytics, {
      appKey: 'openGauss',
      request(data) {
        reportAnalytics(data);
      },
      isCookieAgreed() {
        return location.pathname.startsWith('/zh') ? true : document.cookie.includes('agreed-cookiepolicy-en=1');
      },
      onPageView(from, to) {
        if (to.startsWith('/zh/cve') || to.startsWith('/en/cve')) {
          return { $service: 'cvemanager' };
        }
      },
      onEnable() {
        // 百度埋点
        const s = document.createElement('script');
        s.src = BAIDU_HM;
        s.classList.add('analytics-script');
        const head = document.getElementsByTagName('HEAD')[0];
        head.appendChild(s);
      },
      onDisable() {
        const scripts = document.querySelectorAll('script.analytics-script');
        scripts.forEach((script) => {
          script.remove();
        });

        const hm = /^hm/i;
        document.cookie
          .split(';')
          .map((c) => c.trim())
          .forEach((c) => {
            const key = decodeURIComponent(c.split('=')[0]);
            if (hm.test(key)) {
              removeCustomCookie(key, { domain: location.hostname });
            }
          });
        [sessionStorage, localStorage].forEach((storage) => {
          const keys = [];
          for (let i = 0; i < storage.length; i++) {
            const key = storage.key(i)!;
            if (hm.test(key)) {
              keys.push(key);
            }
          }
          keys.forEach((key) => storage.removeItem(key));
        });
      },
    });

    // 编辑模式(VITE_EDIT_MODE=true 由 dev:edit 注入)才动态加载 portal-cms 工作台。
    // 必须条件 + 动态 import:普通 dev/build 不加载 SDK 模块图,
    // 否则 editor-plugin 内的 #content-manifest 虚拟模块编译期解析失败 → 页面 500。
    if (import.meta.env.VITE_EDIT_MODE === 'true') {
      const { defineContentEditor } = await import('portal-cms/vitepress');
      app.use(
        defineContentEditor({
          // modules 缺省:自动注册 .content 下全部内容目录(manifest 编译期扫描)
          // routes 例外:目录 ≠ URL 的模块显式声明(纯数据模块声明 null,不做预览导航)
          routes: {
            // 活动列表数据 → 活动列表页
            activity: ['/zh/events/list'],
            // AI 公共数据,被 agent / rag 两个页面共用
            'ai/common': ['/zh/ai/agent', '/zh/ai/rag', '/en/ai/agent', '/en/ai/rag'],
            // 下载版本数据,渲染在下载主页面
            'download/versions': ['/zh/download', '/en/download'],
            // SIG 数据:SIG 列表页 + 邮件列表订阅页
            sig: [
              '/zh/sig/sig-list',
              '/en/sig/sig-list',
              '/zh/online-communication',
              '/en/online-communication',
            ],
            // 纯数据模块:全局布局导航,无独立预览页
            header: null,
          },
        })
      );
    }
  },
};
