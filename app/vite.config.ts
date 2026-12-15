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

import path from 'path';
import { UserConfig } from 'vitepress';
import vueJsx from '@vitejs/plugin-vue-jsx';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import Icons from 'unplugin-icons/vite';
import { FileSystemIconLoader } from 'unplugin-icons/loaders';
import { OPlusYamlContentVitePlugin } from '@opendesign-plus/vite-plugins';
// 注意子路径:contentYamlPlugin 走 'portal-cms/vitepress/plugin'(Node 侧
// dist bundle)。SDK 新版已把该 value re-export 从 'portal-cms/vitepress'
// 移除 —— 那个入口仅剩类型,防止插件把 node:fs 拖进浏览器模块图。
import { contentYamlPlugin } from 'portal-cms/vitepress/plugin';

// 编辑模式开关:与 pnpm dev:edit(VITE_EDIT_MODE=true)配套。
// 普通模式不注册 SDK 插件、不打包编辑器模块图,主站行为与接入前一致。
const isEditMode = process.env.VITE_EDIT_MODE === 'true';

export default {
  build: {},
  // 注意:此处不要给 import.meta.env.VITE_EDIT_MODE 注入 define!
  // 2026-12-09 实测(vite 5.4.14 探针):JSON.stringify(isEditMode) 的替换文本
  // 是布尔字面量 true/false,而 theme 与 editor-plugin 的守卫都是
  // === 'true' 的【字符串】比较 → true === 'true' 折叠为 false,编辑构建
  // 会把 defineContentEditor 安装块(含动态 import 与 routes 配置)整体
  // DCE —— 产物有 cms-version.json 却没有任何编辑器代码,?edit=1 失效
  // (线上 opengauss-cms 编辑站 2026-12-09 事故根因)。
  // 正确机制(删 define 后自然成立):vite 从 loadEnv 逐键注入进程变量
  // VITE_EDIT_MODE,编辑构建下守卫折叠为真、编辑器完整打包;
  // 普通构建下键不存在 → 守卫留作运行时判断,动态 import 由下方别名
  // 解析到空替身,编辑器模块图不进主站产物(C2)。
  publicDir: path.resolve(__dirname, './.vitepress/public'),
  resolve: {
    alias: {
      // 普通构建把 theme 动态 import 的 'portal-cms/vitepress' 解析到空替身:
      // rollup 对动态 import 的解析发生在 DCE 之前,且 vitepress/vite5 的
      // import.meta.env 整体替换使编译期折叠不可行(SDK pitfalls #11 的
      // define 方案在本栈无效)→ 不加别名则普通 build 在
      // "#content-manifest 无法解析"处失败。见 .vitepress/cms-editor-stub.ts。
      ...(isEditMode
        ? {}
        : { 'portal-cms/vitepress': path.resolve(__dirname, './.vitepress/cms-editor-stub.ts') }),
      '@/': `${path.resolve(__dirname, './.vitepress/src')}/`,
      '~@/': `${path.resolve(__dirname, './.vitepress/src-new')}/`,
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        charset: false,
        // 函数形式:返回值会【整体替换】编译源,必须拼回原 content!
        // SDK(portal-cms)的 SCSS 跳过注入,否则 opendesign mixin 会注入
        // SDK 的 element-plus(el-cms)样式导致编译失败
        additionalData: (
          content: string,
          filename?: string | { file?: string }
        ) => {
          const file =
            typeof filename === 'string' ? filename : filename?.file ?? '';
          if (file.includes('portal-cms')) return content;
          return `
        @use "@opensig/opendesign/es/_styles/mixin.scss" as *;
        @use "~@/assets/style/mixin/font.scss" as *;
        @use "~@/assets/style/mixin/common.scss" as *;
        
      ${content}`;
        },
      },
    },
  },
  optimizeDeps: {
    // SDK 源码分发(含 .vue/.scss),交由 vite transform 而非 esbuild 预打包。
    // 否则预打包产物内的 registry 与 .vue 外置源码各自持有一份模块实例,
    // 壳注册的模块在大纲/属性面板里读不到(工作台显示"未选择页面")。
    exclude: ['portal-cms'],
  },
  ssr: {
    // 防线,不是当前构建的必需项:@opensig/opendesign-token 包文档里的字体入口
    // fonts/css 实际是 fonts/css.js —— 一个 "JS 里 import .css" 的包装器。
    // 这类不以 .css 结尾的 id 会被 SSR 构建当普通依赖外置,原样留在 SSR 产物里;
    // vitepress 渲染页面前先 import .vitepress/temp/app.js,Node 没有 .css loader,
    // 于是 ERR_UNKNOWN_FILE_EXTENSION ".css" .../fonts/font-harmony.css,构建中断。
    // 当前 theme 走 fonts/<字重>/font.min.css(以 .css 结尾,vite:css 直接接管,
    // 实测关掉本项也能构建通过),保留 noExternal 是为了下次有人按包 README
    // 改回 fonts/css 时不再踩同一坑——该包唯一的 JS 入口就是这种包装器。
    noExternal: ['@opensig/opendesign-token'],
  },
  plugins: [
    // SDK 插件(enforce:pre 抢先 reactive 化 .content yaml,对上游插件透明):
    // 仅编辑模式注册,普通模式与 build 零侵入
    ...(isEditMode ? [contentYamlPlugin({ editMode: true })] : []),
    OPlusYamlContentVitePlugin({
      root: path.resolve(__dirname, '../.content'),
    }),
    vueJsx({}),
    Icons({
      compiler: 'vue3',
      customCollections: {
        app: FileSystemIconLoader(path.resolve(__dirname, './.vitepress/src/assets/svg-icons')),
        security: FileSystemIconLoader(path.resolve(__dirname, './.vitepress/src/assets/category/security/svg-icons')),
        train: FileSystemIconLoader(path.resolve(__dirname, './.vitepress/src/assets/category/authentication/training/svg-icons')),
        float: FileSystemIconLoader(path.resolve(__dirname, './.vitepress/src/assets/category/float')),
        migration: FileSystemIconLoader(path.resolve(__dirname, './.vitepress/src/assets/category/migration')),
        teamup: FileSystemIconLoader(path.resolve(__dirname, './.vitepress/src/assets/category/team-up')),
        events: FileSystemIconLoader(path.resolve(__dirname, './.vitepress/src-new/assets/category/events/svg-icons')),
        'app-new': FileSystemIconLoader(path.resolve(__dirname, './.vitepress/src-new/assets/svg-icons')),
        'app-new-showcase': FileSystemIconLoader(path.resolve(__dirname, './.vitepress/src-new/assets/svg-icons/category/showcase')),
        'my': FileSystemIconLoader(path.resolve(__dirname, './.vitepress/src-new/assets/svg-icons/category/my')),
        'training': FileSystemIconLoader(path.resolve(__dirname, './.vitepress/src-new/assets/svg-icons/category/training')),
        'internship': FileSystemIconLoader(path.resolve(__dirname, './.vitepress/src-new/assets/svg-icons/category/internship')),
        'sig': FileSystemIconLoader(path.resolve(__dirname, './.vitepress/src-new/assets/svg-icons/category/sig')),
        'home': FileSystemIconLoader(path.resolve(__dirname, './.vitepress/src-new/assets/svg-icons/category/home')),
      },
    }),
    viteStaticCopy({
      targets: [
        {
          src: 'zh/privacy/index.md', // 复制index.md 文件
          dest: 'file/zh/privacy', // 输出到 dist/file 下目录
        },
        {
          src: 'en/privacy/index.md', // 复制index.md 文件
          dest: 'file/en/privacy', // 输出到 dist/file 下目录
        },
        {
          src: 'zh/legal/index.md', // 复制index.md 文件
          dest: 'file/zh/legal', // 输出到 dist/file 下目录
        },
        {
          src: 'en/legal/index.md', // 复制index.md 文件
          dest: 'file/en/legal', // 输出到 dist/file 下目录
        },
      ],
    }),
  ],
  server: {
    proxy: {
      '/api-dsapi/': {
        target: 'https://dsapi.test.osinfra.cn/',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-dsapi/, ''),
        cookieDomainRewrite: 'localhost'
      },
      '/api-magic/': {
        target: 'https://magicapi.test.osinfra.cn/',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-magic/, ''),
      },
      '/api-search/': {
        target: 'https://doc-search-common.osinfra.cn/',
        changeOrigin: true,
        headers: {
          Referer: 'https://openauss.org/',
        },
        rewrite: (path) => path.replace(/^\/api-search/, ''),
      },
      '^/api-.*/': {
        target: 'https://opengauss.org/',
        changeOrigin: true,
        headers: {
          Origin: 'https://opengauss.org',
          Referer: 'https://opengauss.org/zh/',
        },
        cookieDomainRewrite: 'localhost'
      },
    },
  },
} as UserConfig['vite'];
