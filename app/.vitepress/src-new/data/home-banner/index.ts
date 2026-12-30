/*
 * Copyright (c) 2026 Huawei Technologies Co., Ltd.
 * website is licensed under Mulan PSL v2.
 * You can use this software according to the terms and conditions of the Mulan PSL v2.
 * You may obtain a copy of Mulan PSL v2 at:
 *          http://license.coscl.org.cn/MulanPSL2
 * THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND,
 * EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
 * MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
 * See the Mulan PSL v2 for the specific language governing permissions and
 * limitations under the License.
 */

/**
 * 首页轮播图数据（/zh/、/en/ 首页 banner 楼层）
 *
 * 导出数组的顺序即轮播顺序（最新排前面）。图片资源统一放
 * `~@/assets/category/home-banners/`，以模块 import 引用（构建期由 Vite 解析为资源 URL）。
 *
 * 【断点形态】图片 / 文案 / 按钮类字段（bg、bg_dark、text_image_*、banner_img_position、
 * attach、title_*、title_mb_*、subtitle_*、desc_*、buttons_*、href_*、alt_*）的值支持两种形态：
 *   1) 普通形态：单个字符串（或数组），所有屏幕分级共用；
 *   2) 断点对象形态：键对应 useScreen 中 current 的屏幕分级名——
 *      phone(≤600) | pad_v(601-840) | pad_h(841-1200) | laptop(1201-1680) | pc(1681-1920) | gtPc(>1920)，
 *      组件按当前屏幕分级匹配取值；未配置该分级时回退 default 键。
 *      default 是兜底档，强烈建议配置，避免某些分级匹配不到而内容落空。
 *      某分级需要隐藏该字段（如小屏不展示副标题）时，把对应键显式置为 ''（空字符串）即可。
 *   示例：
 *     title_zh: '全尺寸共用标题'
 *     title_zh: { default: '桌面端标题', pad_v: '平板标题', phone: '移动端标题' }
 *     buttons_zh: { default: [{ text: '立即查看', href: '/zh/download/' }], phone: [{ text: '下载', href: '/zh/download/' }] }
 */

import type { ScreenSizeT } from '~@/composables/useScreen';

import bannerSummit2026 from '~@/assets/category/home-banners/banner-summit2026.jpg';
import bannerSummit2026Pad from '~@/assets/category/home-banners/banner-summit2026_pad.jpg';
import bannerSummit2026Mb from '~@/assets/category/home-banners/banner-summit2026_mb.png';
import bannerSummit2026TextPc from '~@/assets/category/home-banners/banner-summit2026-text_pc.png';
import banner605 from '~@/assets/category/home-banners/banner-605.png';
import banner605Mo from '~@/assets/category/home-banners/banner-605_mo.png';
import bannerInternshipPc from '~@/assets/category/home-banners/banner-internship_pc.png';
import bannerInternshipMo from '~@/assets/category/home-banners/banner-internship_mo.png';
import bannerAiCoding from '~@/assets/category/home-banners/banner-ai-coding.png';
import bannerAiCodingPad from '~@/assets/category/home-banners/banner-ai-coding_pad.png';
import bannerAiCodingMo from '~@/assets/category/home-banners/banner-ai-coding_mo.png';
import bannerNewYear2027GeLaptop from '~@/assets/category/home-banners/2027-new-year/geLaptop.jpg';
import bannerNewYear2027GeLaptopDark from '~@/assets/category/home-banners/2027-new-year/geLaptop-dark.jpg';
import bannerNewYear2027GtPadV from '~@/assets/category/home-banners/2027-new-year/gtPadV.jpg';
import bannerNewYear2027GtPadVDark from '~@/assets/category/home-banners/2027-new-year/gtPadV-dark.jpg';
import bannerNewYear2027GtPadVText from '~@/assets/category/home-banners/2027-new-year/gtPadV-text.png';
import bannerNewYear2027GtPadVTextEn from '~@/assets/category/home-banners/2027-new-year/en/gtPadV-text.png';
import bannerNewYear2027LePadV from '~@/assets/category/home-banners/2027-new-year/lePadV.jpg';
import bannerNewYear2027LePadVDark from '~@/assets/category/home-banners/2027-new-year/lePadV-dark.jpg';
import bannerNewYear2027LePadVEn from '~@/assets/category/home-banners/2027-new-year/en/lePadV.jpg';
import bannerNewYear2027LePadVDarkEn from '~@/assets/category/home-banners/2027-new-year/en/lePadV-dark.jpg';
import { YEAR_2026 } from '../url-config';

/** useScreen current 的屏幕分级名，default 为断点对象的兜底键 */
export type HomeBannerSizeKeyT = ScreenSizeT | 'default';

/** 字段值形态：普通值（字符串/数组，全尺寸共用）或按断点分组的对象（未匹配分级回退 default） */
export type HomeBannerResponsiveT<V> = V | Partial<Record<HomeBannerSizeKeyT, V>>;

export interface HomeBannerButtonT {
  /** 按钮文案 */
  text?: string;
  /** 跳转链接 */
  href?: string;
  /** 是否新窗口打开（可选，默认同窗口） */
  blank?: boolean;
}

export interface HomeBannerItemT {
  /** 背景图（字符串或断点对象），按屏幕分级取图，未配置的分级回退到 default */
  bg?: HomeBannerResponsiveT<string>;
  /** 暗色主题背景图（形态同 bg，可选，未配置时暗色沿用 bg） */
  bg_dark?: HomeBannerResponsiveT<string>;
  /** 背景主题（可选，组件据此适配 banner 文字与按钮的明暗配色；缺省按 dark 处理） */
  bg_theme?: 'light' | 'dark';
  /** PC 端文字图（字符串或断点对象，可选） */
  text_image_zh?: HomeBannerResponsiveT<string>;
  /** PC 端英文文字图（字符串或断点对象，可选） */
  text_image_en?: HomeBannerResponsiveT<string>;
  /** banner 背景图的 object-position 样式（可选） */
  banner_img_position?: HomeBannerResponsiveT<string>;
  /** 中文标题（字符串、数组或断点对象） */
  title_zh?: HomeBannerResponsiveT<string | string[]>;
  /** 英文标题（字符串、数组或断点对象） */
  title_en?: HomeBannerResponsiveT<string | string[]>;
  /** 移动端标题数组（可选） */
  title_mb_zh?: HomeBannerResponsiveT<string[]>;
  /** 中文副标题（可选） */
  subtitle_zh?: HomeBannerResponsiveT<string>;
  /** 英文副标题（可选） */
  subtitle_en?: HomeBannerResponsiveT<string>;
  /** 中文描述数组（可选） */
  desc_zh?: HomeBannerResponsiveT<string[]>;
  /** 英文描述数组（可选） */
  desc_en?: HomeBannerResponsiveT<string[]>;
  /** 中文按钮配置（数组或按断点分组的对象；当前最多渲染 2 个：第 1 个 solid 主按钮，第 2 个 outline 次要按钮） */
  buttons_zh?: HomeBannerResponsiveT<HomeBannerButtonT[]>;
  /** 英文按钮配置（同 buttons_zh） */
  buttons_en?: HomeBannerResponsiveT<HomeBannerButtonT[]>;
  /** 中文整图跳转链接（无按钮时整图可点击；有按钮时回退到第 1 个按钮的链接） */
  href_zh?: HomeBannerResponsiveT<string>;
  /** 英文整图跳转链接 */
  href_en?: HomeBannerResponsiveT<string>;
  /** 中文背景图 alt 文案（仅当轮播项没有任何文案描述、且图片内含文字时填写） */
  alt_zh?: HomeBannerResponsiveT<string>;
  /** 英文背景图 alt 文案 */
  alt_en?: HomeBannerResponsiveT<string>;
  /** 整图链接是否新窗口打开（可选） */
  is_blank?: boolean;
  /** CSS 类名（供组件样式匹配，新增轮播项一般无需填写） */
  class_name?: string;
  /** 右侧装饰图（可选） */
  attach?: HomeBannerResponsiveT<string>;
  /** 装饰图链接（可选） */
  attach_href?: string;
  /** 可见语言 zh / en / zh,en（可选，默认 zh,en） */
  locale?: string;
}

const homeBannerList: HomeBannerItemT[] = [
  {
    // 2027 元旦（英文）：桌面 / pad_h 档底图与中文条目共用，≤pad_v 档与文字图换 en/ 目录的英文版；
    // 小屏档「Unfold the Data Horizon + Happy new year」已烧在背景图里，故该档隐藏文字图，改由 alt 承载文案
    locale: 'en',
    bg: { default: bannerNewYear2027GeLaptop, pad_h: bannerNewYear2027GtPadV, pad_v: bannerNewYear2027LePadVEn, phone: bannerNewYear2027LePadVEn },
    bg_dark: { default: bannerNewYear2027GeLaptopDark, pad_h: bannerNewYear2027GtPadVDark, pad_v: bannerNewYear2027LePadVDarkEn, phone: bannerNewYear2027LePadVDarkEn },
    bg_theme: 'light',
    text_image_en: { default: bannerNewYear2027GtPadVTextEn, pad_v: '', phone: '' },
    title_en: '',
    buttons_en: [
      { text: 'Explore your Year in Review', href: `${YEAR_2026}/en`, blank: true },
    ],
    alt_en: 'Happy new year 2027 from openGauss: Unfold the Data Horizon, building the database open source ecosystem together',
  },
  {
    // 2027 元旦：三档背景图各配亮暗两套（geLaptop → default，即 laptop/pc/gtPc；gtPadV → pad_h；
    // lePadV → pad_v/phone）；≤pad_v 档「聚数启新 笃行致远 + 祝福语」已烧在背景图里，
    // 故该档隐藏文字图，改由 alt 承载文案
    locale: 'zh',
    bg: { default: bannerNewYear2027GeLaptop, pad_h: bannerNewYear2027GtPadV, pad_v: bannerNewYear2027LePadV, phone: bannerNewYear2027LePadV },
    bg_dark: { default: bannerNewYear2027GeLaptopDark, pad_h: bannerNewYear2027GtPadVDark, pad_v: bannerNewYear2027LePadVDark, phone: bannerNewYear2027LePadVDark },
    bg_theme: 'light',
    text_image_zh: { default: bannerNewYear2027GtPadVText, pad_v: '', phone: '' },
    title_zh: '',
    buttons_zh: [
      { text: '查看您的年度贡献报告', href: YEAR_2026, blank: true },
    ],
    alt_zh: 'openGauss 祝您 2027 元旦快乐：聚数启新，笃行致远，同心共建数据库开源生态',
  },
  {
    locale: 'zh',
    bg: { default: bannerSummit2026, pad_h: bannerSummit2026Pad, pad_v: bannerSummit2026Mb, phone: bannerSummit2026Mb },
    bg_dark: { default: bannerSummit2026, pad_h: bannerSummit2026Pad, pad_v: bannerSummit2026Mb, phone: bannerSummit2026Mb },
    text_image_zh: bannerSummit2026TextPc,
    bg_theme: 'dark',
    alt_zh: '汇聚产业创新力量，共筑AI时代数据库新范式 openGauss Summit 2026，时间：2026年12月16日，地点：中国北京',
    title_zh: '',
    title_en: '',
    buttons_zh: [
      { text: '查看详情', href: '/zh/summit/summit2026/' },
    ],
  },
  {
    locale: 'zh,en',
    bg: { default: banner605, pad_v: banner605Mo, phone: banner605Mo },
    bg_theme: 'light',
    title_zh: 'openGauss 7.0.0-LTS 版本正式发布',
    title_en: 'openGauss Officially Releases Version 7.0.0 LTS',
    buttons_zh: [{ text: '立即查看', href: '/zh/download/?version=lts', blank: true }],
    buttons_en: [{ text: 'Learn More', href: '/en/download/?version=lts', blank: true }],
    class_name: 'banner-version',
  },
  {
    locale: 'zh',
    bg: { default: bannerInternshipPc, pad_v: bannerInternshipMo, phone: bannerInternshipMo },
    bg_theme: 'light',
    title_zh: '欢迎参加 openGauss 开源实习',
    subtitle_zh: {
      gtPc: '项目实战 | 远程参与 | 导师带教 | 实习薪资 | 实习证明',
      pc: '项目实战 | 远程参与 | 导师带教 | 实习薪资 | 实习证明',
      laptop: '项目实战 | 远程参与 | 导师带教 | 实习薪资 | 实习证明',
      pad_h: '项目实战 | 远程参与 | 导师带教 | 实习薪资 | 实习证明',
    },
    buttons_zh: [{ text: '了解更多', href: '/zh/internship/' }],
  },
  {
    locale: 'zh,en',
    bg: { default: bannerAiCoding, pad_h: bannerAiCodingPad, pad_v: bannerAiCodingMo, phone: bannerAiCodingMo },
    bg_theme: 'light',
    title_zh: '《openGauss社区生成式AI工具使用与开源贡献策略》正式发布',
    title_en: 'openGauss Community Generative AI Tool Usage and Open Source Contribution Strategy Released',
    href_zh: '/zh/ai-coding-assistants/',
    href_en: '/en/ai-coding-assistants/',
    is_blank: false,
  }
];

export default homeBannerList;
