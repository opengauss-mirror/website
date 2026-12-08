// 普通构建的 'portal-cms/vitepress' 替身(app/vite.config.ts 的 alias 注入,
// 仅 isEditMode=false 时生效)。
// 为什么需要:theme/index.ts 里 `if (import.meta.env.VITE_EDIT_MODE === 'true')
// { await import('portal-cms/vitepress') }` 的守卫无法编译期折叠 ——
// vitepress/vite5 对 import.meta.env 是整体对象替换(展开为
// `import.meta.env = {...}; import.meta.env.X` 的运行时成员访问),
// 而 rollup 对动态 import 的解析发生在死代码消除之前 → 不加替身时
// 普通构建必然把编辑器模块图拽进依赖图,并在 "#content-manifest" 虚拟
// 模块(contentYamlPlugin 只在编辑模式注册)解析失败处中断。
// 替身把解析落在这个空实现上,编辑器代码完全离开主站产物(C2 验收:
// 产物 grep portal-cms-channel 为 0);编辑站构建不注入本别名,
// 真实 defineContentEditor 照常生效。
import type { Plugin } from 'vue';

/** 空实现:即便被加载(理论不会),install 也只是无操作 */
export function defineContentEditor(_options?: Record<string, unknown>): Plugin {
  return { install() {} };
}
