<script setup lang="ts">
import { computed, ref } from 'vue';

import { ODivider, OIcon, OIconTime, OTab, OTabPane } from '@opensig/opendesign';

import { useCommon } from '@/stores/common';

import IconAddress from '~icons/app/icon-address.svg';

import floorImg from '../img/floor-img.png';
import { useScreen } from '@opendesign-plus/composables';

const props = defineProps({
  agendaData: {
    type: Object,
    required: true,
    default: () => null,
  },
});

const { lePadV } = useScreen();
const commonStore = useCommon();
const isLight = computed(() => (commonStore.theme === 'light' ? true : false));

// 区块标题/英文水印/日期角标/页签文案属呈现层内容，固化在组件内（2026-12-10 从数据
// 撤回，不需要内容侧编辑；议程数据 main_forum / sub_forum 仍由数据驱动）
const TITLE = '会议日程';
const TITLE_BG = 'AGENDA';
const DATE = '12月16日';
const DATE_LATIN = 'DEC 16';

// 主论坛 / 分论坛切换，页签文案数组顺序即页签顺序，下标即 tabType
const FORUM_LIST = ['主论坛', '分论坛'];
const tabType = ref(0);

interface AgendaSession {
  time: string;
  title: string;
  persons?: Array<{ name: string; post?: string }>;
}
interface MainForumEntry {
  session: AgendaSession;
  /** 在 main_forum 数组中的下标（data-cms 标注路径用） */
  index: number;
  /** 在所属时段内的位置（条目间分隔线用） */
  pos: number;
}

/** 主论坛议程条目按起始小时分组（<12 上午，≥12 下午）：时段划分与标签是呈现层逻辑
 *  （2026-12-10 起数据不再带时段结构，main_forum 直接是条目数组），下午议程补充后
 *  直接追加到 main_forum 数组即自动归入下午时段 */
const mainForumGroups = computed(() => {
  const list = (props.agendaData.main_forum ?? []) as AgendaSession[];
  const morning: MainForumEntry[] = [];
  const afternoon: MainForumEntry[] = [];
  list.forEach((session, index) => {
    const hour = Number(String(session.time).split('-')[0].split(':')[0]) || 0;
    const bucket = hour < 12 ? morning : afternoon;
    bucket.push({ session, index, pos: bucket.length });
  });
  return [
    { label: '上午', items: morning },
    { label: '下午', items: afternoon },
  ].filter((g) => g.items.length > 0);
});

// 分论坛整体时段固定为下午
const SUB_FORUM_LABEL = '下午';

// 当前展示的分论坛
const subForumIndex = ref(0);
const currentSubForum = computed(() => props.agendaData.sub_forum.list[subForumIndex.value]);
</script>
<template>
  <div class="summit-agenda" data-cms="agenda">
    <h2 class="title-box" :class="{ 'title-box-dark': !isLight }">
      <p class="title-bg">{{ TITLE_BG }}</p>
      <p class="title">{{ TITLE }}</p>
      <img class="floor-img" :src="floorImg" alt="" />
    </h2>
    <div>
      <div class="agenda-header">
        <OTab v-model="tabType" :line="false" variant="solid" class="forum-tabs">
          <OTabPane v-for="(item, index) in FORUM_LIST" :key="item" :value="index">
            <!-- 页签文案已固化在组件 FORUM_LIST 常量,无需 data-cms 标注 -->
            <template #nav>{{ item }}</template>
          </OTabPane>
        </OTab>
        <div class="forum-date">
          <span class="date-cn">{{ DATE }}</span>
          <span class="date-en">{{ DATE_LATIN }}</span>
        </div>
        <div class="date-divider"></div>
      </div>

      <!-- 主论坛议程:main_forum 为条目数组,组件按起始小时分上午/下午时段渲染 -->
      <template v-if="tabType === 0">
        <div v-for="group in mainForumGroups" :key="group.label" class="agenda-period">
          <span class="period-label">{{ group.label }}</span>
          <div class="period-card">
            <div class="card-list">
              <template v-for="{ session, index, pos } in group.items" :key="session.time">
                <div class="agenda-row" :data-cms="`agenda.main_forum[${index}]`">
                  <div class="row-time">
                    <OIcon class="row-icon"><OIconTime /></OIcon>
                    <span :data-cms="`agenda.main_forum[${index}].time`">{{ session.time }}</span>
                  </div>
                  <div class="row-body">
                    <p class="row-title" :data-cms="`agenda.main_forum[${index}].title`">
                      <span v-for="line in session.title.split('\n')" :key="line">{{ line }}</span>
                    </p>
                    <div class="row-persons">
                      <div v-for="(person, hIdx) in session.persons" :key="person.name" class="person" :data-cms="`agenda.main_forum[${index}].persons[${hIdx}]`">
                        <span class="person-name" :data-cms="`agenda.main_forum[${index}].persons[${hIdx}].name`">{{ person.name }}</span>
                        <span v-if="person.post" class="person-post" :data-cms="`agenda.main_forum[${index}].persons[${hIdx}].post`">{{ person.post }}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <ODivider v-if="pos < group.items.length - 1" class="row-divider" />
              </template>
            </div>
          </div>
        </div>
      </template>

      <!-- 分论坛议程 -->
      <div v-else class="agenda-period">
        <span class="period-label">{{ SUB_FORUM_LABEL }}</span>
        <div class="period-card sub-forum-card">
          <OTab v-model="subForumIndex" variant="text" :line="lePadV" class="sub-forum-tabs">
            <OTabPane v-for="(item, index) in agendaData.sub_forum.list" :key="item.tab_title" :value="index">
              <!-- 同上:子页签(南大通用/…切换)是页内导航,不带标注,保证编辑态可切换 -->
              <template #nav>{{ item.tab_title }}</template>
            </OTabPane>
          </OTab>
          <div class="sub-forum-body">
            <p class="sub-forum-location" :data-cms="`agenda.sub_forum.list[${subForumIndex}].location`">
              <OIcon class="location-icon"><IconAddress /></OIcon>
              <span>{{ currentSubForum.location }}</span>
            </p>
            <ODivider class="row-divider" />
            <template v-for="(item, index) in currentSubForum.items" :key="item.time">
              <div class="agenda-row" :data-cms="`agenda.sub_forum.list[${subForumIndex}].items[${index}]`">
                <div class="row-time">
                  <OIcon class="row-icon"><OIconTime /></OIcon>
                  <span :data-cms="`agenda.sub_forum.list[${subForumIndex}].items[${index}].time`">{{ item.time }}</span>
                </div>
                <div class="row-body">
                  <p class="row-title" :data-cms="`agenda.sub_forum.list[${subForumIndex}].items[${index}].title`">{{ item.title }}</p>
                  <div class="row-persons">
                    <div class="person" :data-cms="`agenda.sub_forum.list[${subForumIndex}].items[${index}].host`">
                      <span class="person-name" :data-cms="`agenda.sub_forum.list[${subForumIndex}].items[${index}].host.name`">{{ item.host.name }}</span>
                      <span v-if="item.host.post" class="person-post" :data-cms="`agenda.sub_forum.list[${subForumIndex}].items[${index}].host.post`">{{ item.host.post }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <ODivider v-if="index as number < currentSubForum.items.length - 1" class="row-divider" />
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.summit-agenda {
  margin-top: var(--o-r-gap-10);
}
.agenda-header {
  display: flex;
  flex-direction: column;
  gap: var(--o-r-gap-4);
  margin-top: 24px;
}

.forum-tabs {
  align-self: center;

  :deep(.o-tab-head) {
    --tab-nav-gap: 0;
    --tab-solid-nav-gap: 0;
    // 设计稿描边内收，12px 24px 减去 1px 边框后为 11px 23px，使页签为 114 x 54
    --tab-solid-nav-padding: 11px 23px;
    --tab-nav-text-size: var(--o-r-font_size-h3);
    --tab-nav-text-height: var(--o-r-line_height-h3);
    --tab-nav-bd-color: var(--o-color-control1);
    --tab-nav-bd-color-hover: var(--o-color-primary1);
    --tab-nav-bd-color-active: var(--o-color-primary1);
    --tab-nav-bg-color: var(--o-color-white);
    --tab-nav-bg-color-hover: var(--o-color-white);
    --tab-nav-bg-color-active: var(--o-color-primary1);
    --tab-nav-color: var(--o-color-control1);
    --tab-nav-color-hover: var(--o-color-primary1);
    --tab-nav-color-active: var(--o-color-white);
    // 页签文字色取自 --tab-icon-color，需一并覆盖
    --tab-icon-color: var(--o-color-control1);
  }

  // 两个页签首尾相接，需补回被组件去掉的底部边框
  :deep(.o-tab-nav) {
    font-size: var(--o-r-font_size-h3);
    line-height: var(--o-r-line_height-h3);
    font-weight: 500;
    border-bottom-width: 1px;
  }

  :deep(.o-tab-nav:first-child) {
    border-radius: var(--o-radius-xs) 0 0 var(--o-radius-xs);
  }

  // 页签列表末尾常驻省略号节点，:last-child 会落空，两个页签固定取第二个
  :deep(.o-tab-nav:nth-child(2)) {
    border-radius: 0 var(--o-radius-xs) var(--o-radius-xs) 0;
  }

  :deep(.o-tab-nav-ellipsis) {
    display: none;
  }

  :deep(.o-tab-nav-active) {
    font-weight: 500;
  }

  // 页签内容由下方议程单独渲染，空面板不占位
  :deep(.o-tab-content) {
    display: none;
  }
}

.forum-date {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;

  .date-cn {
    font-size: var(--o-r-font_size-h3);
    line-height: var(--o-r-line_height-h3);
    font-weight: 500;
    color: var(--o-color-primary1);
  }

  .date-en {
    font-size: var(--o-r-font_size-h1);
    line-height: var(--o-r-line_height-h1);
    font-weight: 500;
    color: var(--o-color-primary1);
    text-align: right;
    opacity: 0.25;
  }
}

// 整条浅色分割线 + 左侧 95px 高亮段
.date-divider {
  position: relative;
  height: 2px;

  &::before {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 1px;
    content: '';
    background-color: var(--o-color-primary1);
    opacity: 0.2;
  }

  &::after {
    position: absolute;
    top: 0;
    left: 0;
    width: 95px;
    height: 2px;
    content: '';
    background-color: var(--o-color-primary1);
  }
}

.agenda-period {
  display: flex;
  flex-direction: column;
  gap: var(--o-r-gap-7);
  margin-top: var(--o-r-gap-7);
}

// 时段标签：左侧品牌色向右淡出的渐变条
.period-label {
  display: flex;
  box-sizing: border-box;
  width: 184px;
  align-items: center;
  padding: 4px var(--o-r-gap-5);
  font-size: var(--o-r-font_size-h4);
  line-height: var(--o-r-line_height-h4);
  font-weight: 500;
  color: var(--o-color-white);
  background-image: linear-gradient(90deg, var(--o-color-primary1) 0%, rgba(var(--o-brand-6), 0) 100%);
  border-radius: var(--o-radius-xs);
}

.period-card {
  position: relative;
  overflow: hidden;
  background-color: var(--o-color-fill2);
  border-radius: var(--o-radius-xs);

  // 装饰蒙版：切图已内嵌设计稿 0.22 透明度，按 cover 保持比例并贴右上角裁切
  &::before {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;

    // 图层高度钉成常量，不让它跟随卡片高度。
    // agenda-bg-pc.png 比例 2.105，比卡片扁得多，cover 的缩放由「高度」主导，
    // 于是主论坛 916 / 分论坛 744 / 696 会各自算出 0.649 / 0.527 / 0.501 三种缩放，
    // 切换页签时背景整张缩放跳动。取当前最高的主论坛卡片高 916 钉住后缩放恒定；
    // max(100%, …) 兜底：万一将来出现比钉住值更高的卡片，退回按高度铺满而不留接缝
    // （图底部是 alpha≈56 的半透明紫调，缩放随卡片变会重新出现跳动，
    //  议程数据增删导致最高卡片变化时需同步更新此常量）。
    height: max(100%, 916px);
    content: '';
    background: url('../img/agenda-bg-pc.png') no-repeat right top;
    background-size: cover;
    pointer-events: none;
  }
}

// 相对定位使议程内容绘制在蒙版之上
.card-list {
  position: relative;
  // 38px 为设计稿顶部占位画板高度，1px 为首条（不可见）分隔线
  padding: 39px var(--o-r-gap-6) var(--o-r-gap-7);
}

.agenda-row {
  display: flex;
  // 与时间列加宽等量互抵：140 + 16 = 124 + 32 = 156，议题列仍起于 x=212
  gap: var(--o-r-gap-4);
  align-items: center;
  padding: var(--o-r-gap-5);

  .row-time {
    display: flex;
    flex: none;
    gap: var(--o-r-gap-3);
    align-items: flex-start;
    // 站点字体栈（PingFang SC / Microsoft YaHei，无设计稿的 HarmonyHeiTi）下
    // 11 位时间串实测 84px，原 124px 列扣除图标与间距只剩 88px，Windows 上会挤到换行
    width: 140px;
    white-space: nowrap;
    font-size: var(--o-r-font_size-text1);
    line-height: var(--o-r-line_height-text1);
    color: var(--o-color-info1);

    .row-icon {
      font-size: var(--o-icon_size-m);
    }
  }

  .row-body {
    display: flex;
    flex: 1;
    gap: 131px; // 设计稿议题列与嘉宾列的固定间距
    align-items: center;
    min-width: 0;
  }

  .row-title {
    // 1488 画板下剩余空间充足，列宽即为设计稿的 500px；窗口变窄时允许收缩换行，避免嘉宾列溢出
    flex: 0 1 500px;
    min-width: 0;
    font-size: var(--o-r-font_size-text1);
    line-height: var(--o-r-line_height-text1);
    font-weight: 500;
    color: var(--o-color-info1);

    span {
      display: block;

      // 同一时段多条议题（如年度颁奖）之间留 12px
      & + span {
        margin-top: var(--o-r-gap-3);
      }
    }
  }

  .row-persons {
    display: flex;
    // basis 265 + grow：嘉宾列吃满议题列右侧剩余宽度，左缘由议题列固定宽决定、逐行对齐；
    // 不再随最宽一行的 max-content 撑宽反噬议题列（AI原生分论坛第 2/5 行长职务曾把整列顶偏）
    flex: 1 1 265px;
    flex-direction: column;
    min-width: 265px;

    .person {
      display: flex;
      gap: var(--o-gap-2);
      font-size: var(--o-r-font_size-text1);
      line-height: var(--o-r-line_height-text1);
      // 列宽足够时姓名与职务同行；列不够宽时长职务在列内换行，而不是撑宽整列
      white-space: normal;
    }

    .person-name {
      // 姓名列不固定宽度，仅与职务之间留 8px 间距；
      // 固定宽度会让「李中华、吴家佑」这类长姓名溢出并与职务重叠
      flex: none;
      color: var(--o-color-info1);
    }

    .person-post {
      color: var(--o-color-info3);
    }
  }
}

// 分论坛卡片：页签栏与正文同处一张白卡，卡片自身承担内边距
.sub-forum-card {
  display: flex;
  flex-direction: column;
  padding: var(--o-r-gap-7) var(--o-r-gap-6);

  // 议题列 460px：短议题单行、长议题（医疗信创 / 政务云两条）两行，与设计稿逐行一致；
  // 460 + 170 = 630，使嘉宾列起始 x=842，与主论坛 843 对齐
  .row-title {
    flex-basis: 460px;
  }

  .row-body {
    gap: 170px;
  }
}

// 分论坛文字型页签：22px/30px，选中态加粗变色并带 2px 下划线（组件默认即为 2px 品牌色）
.sub-forum-tabs {
  // 页签与正文间距：设计稿 16px + 1px 占位分割线 + 卡片 4px gap
  margin-bottom: 21px;

  // 页签栏占满卡片宽度、由组件自身的 --tab-nav-justify 居中；
  // 若收缩为 fit-content，OTab 会把省略号宽度一并计入而误判溢出、折叠掉最后一个页签
  :deep(.o-tab-head) {
    --tab-nav-justify: center;
    --tab-nav-text-size: var(--o-r-font_size-h3);
    --tab-nav-text-height: var(--o-r-line_height-h3);
    --tab-nav-padding: 0 0 16px;
    --tab-nav-color: var(--o-color-info1);
    // 页签文字色取自 --tab-icon-color，需一并覆盖
    --tab-icon-color: var(--o-color-info1);
  }

  :deep(.o-tab-nav-anchor-line) {
    width: 100%;
  }

  :deep(.o-tab-nav-active) {
    font-weight: 500;
  }

  // 页签内容由下方正文单独渲染，空面板不占位
  :deep(.o-tab-content) {
    display: none;
  }
}

.sub-forum-body {
  display: flex;
  flex-direction: column;
  z-index: 1;
}

// 会场位置
.sub-forum-location {
  display: flex;
  gap: 6px;
  align-items: center;
  justify-content: center;
  padding-bottom: var(--o-gap-2);
  font-size: var(--o-r-font_size-h3);
  line-height: var(--o-r-line_height-h3);
  font-weight: 400;
  color: var(--o-color-info1);

  .location-icon {
    // 设计稿地址图标为 27 x 27，比议程行的 24px 时间图标略大
    font-size: 27px;
  }
}

// 行分隔线去掉组件默认上下间距
.row-divider {
  --o-divider-gap: 0;
  --o-divider-bd-color: rgba(0, 47, 167, 0.1);
}

// 601–1200px 无对应设计稿，但 PC 三列固定宽合计 1052px 会溢出卡片（620px 时还会撑出横向滚动），
// 故与手机一致改为「时间 / 议题 / 嘉宾」纵向堆叠。
// 议题与嘉宾字号沿用 --o-r-font_size-text1，其在 <=1200px 即为设计稿的 14px/22px
@include respond('<=pad_v') {
  // 卡片内改为弹性列，行与分隔线之间统一 8px
  .card-list {
    display: flex;
    flex-direction: column;
    gap: var(--o-gap-2);
    padding: var(--o-gap-4);
  }

  // 分论坛正文不走 .card-list，内边距由卡片自身承担
  .sub-forum-card {
    padding: var(--o-gap-4);
  }

  // 正文自身补行与分隔线之间的间距：窄屏下 .agenda-row 的 padding 归零，
  // 不补则议程行与分隔线紧贴
  .sub-forum-body {
    gap: var(--o-r-gap-4);
  }

  // 窄屏卡片较窄，会场信息靠左
  .sub-forum-location {
    justify-content: flex-start;
  }

  // 移动端切图 900x1431 竖幅、透明底，立方体在右上：
  // 按卡片宽度等比缩放并贴右上角，保证整个立方体不被裁掉
  .period-card::before {
    height: 100%;
    background-image: url('../img/agenda-bg-mb.png');
    background-position: right top;
    background-size: 100% auto;
  }

  .agenda-row {
    flex-direction: column;
    gap: var(--o-gap-4);
    align-items: flex-start;
    padding: 0;

    .row-time {
      gap: var(--o-gap-1);
      align-items: center;
      width: auto;
      font-size: var(--o-r-font_size-tip1);
      line-height: var(--o-r-line_height-tip1);

      .row-icon {
        font-size: var(--o-icon_size-xs);
      }
    }

    .row-body {
      flex-direction: column;
      gap: var(--o-gap-2);
      align-items: flex-start;
    }

    .row-title {
      // 纵向布局下需撤销 PC 的 flex-basis: 500px，否则它会变成行高
      flex: none;
      width: auto;
      min-width: 0;

      span + span {
        margin-top: var(--o-gap-2);
      }
    }

    .row-persons {
      // 纵向堆叠后 flex-grow 作用于高度，需撤销 PC 的 1 1 265px
      flex: none;
      gap: var(--o-gap-3);
      min-width: 0;

      // 姓名与职务改为行内连排，随容器宽度自然换行
      .person {
        display: block;
        white-space: normal;
      }

      .person-name {
        display: inline;
        margin-right: var(--o-gap-2);
      }

      .person-post {
        display: inline;
      }
    }
  }
}

// 深色模式
@include in-dark {
  .row-divider {
    --o-divider-bd-color: rgba(255,255,255,.15);
  }
  .period-card {
    // 底色与 agenda-bg-mb_dark.png 的平涂色取同一个值，这样窄屏竖幅切图按宽度铺时，
    // 下方未被覆盖的区域不会露出色差。token 表里没有 48,48,48 这一档
    // （grey-5=43,43,47、grey-6=53,53,57），故按切图实测值写死。
    background-color: rgb(48, 48, 48);

    &::before {
      background: url('../img/agenda-bg-pc_dark.png') no-repeat right top;
      background-size: cover;
    }

    @include respond('<=pad_v') {
      &::before {
        background-image: url('../img/agenda-bg-mb_dark.png');

        // 不用 cover：这张图比例 0.629，窄屏卡片高宽比一旦超过它（508px 及以下可达 1.85~2.9），
        // cover 就转为高度主导，三个分论坛卡片高度不同（849 / 871）会让背景跟着跳。
        // 与浅色态一样按卡片宽度等比铺，缩放只与视口有关、与卡片高度无关，且立方体不被裁。
        background-size: 100% auto;
      }
    }
  }

  // solid 页签的非选中项底色同样硬编码了白色；选中项用 --o-color-primary1 自适应，无需覆盖
  .forum-tabs {
    :deep(.o-tab-head) {
      --tab-nav-bg-color: var(--o-color-fill1);
      --tab-nav-bg-color-hover: var(--o-color-fill2);
    }
  }
}
</style>
