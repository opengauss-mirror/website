<script setup lang="ts">
import { computed, ref } from 'vue';

import { ODivider, OIcon, OIconTime, OTab, OTabPane } from '@opensig/opendesign';

import { useCommon } from '@/stores/common';

import IconAddress from '~icons/app/icon-address.svg';

import floorImg from '../img/floor-img.png';

defineProps({
  agendaData: {
    type: Object,
    required: true,
    default: () => null,
  },
});

const commonStore = useCommon();
const isLight = computed(() => (commonStore.theme === 'light' ? true : false));

// 主论坛 / 分论坛切换
const forumList = ['主论坛', '分论坛'];
const tabType = ref(0);

const subForumData = [
  {
    tabTitle: '南大通用分论坛',
    location: '侯爵厅1',
    items: [
      {time:'14:00-14:05',title:'领导致辞',host:{name:'刘林超',title:'华为'}},
      {time:'14:05-14:10',title:'南大通用领导致辞',host:{name:'张益',title:'南大通用'}},
      {time:'14:10-14:30',title:'GBase 8c 介绍',host:{name:'王薇',title:'南大通用'}},
      {time:'14:30-14:50',title:'基于 GBase 8c 的金融级高可用架构设计与落地经验分享',host:{name:'待定',title:'惠每科技高级工程师'}},
      {time:'14:50-15:10',title:'高并发写入与实时查询: GBase 8c 赋能电信计费系统数字化转型',host:{name:'待定',title:'华为技术专家'}},
      {time:'15:10-15:30',title:'医疗信创落地实战：基于 GBase 8c 的核心HIS系统迁移与高可用保障',host:{name:'待定',title:''}},
      {time:'15:30-15:50',title:'政务云分布式数据库架构演进: GBase 8c 的多租户与高安全隔离实战',host:{name:'待定',title:'华为技术专家'}},
    ]
  },
  {
    tabTitle: '海量数据分论坛',
    location: '侯爵厅3',
    items: [
      {time:'14:00-14:05',title:'领导致辞',host:{name:'熊伟',title:'华为'}},
      {time:'14:25-14:45',title:'海量数据2026年成就回顾',host:{name:'王艺昕',title:'海量数据市场总监伙伴'}},
      {time:'14:25-14:45',title:'多模原生，融算一体海量数据库多模多态最新能力介绍',host:{name:'黄薇',title:'海量数据产品经理'}},
      {time:'14:45-15:05',title:'船舶制造行业案例分享',host:{name:'待定',title:'黄埔文冲'}},
      {time:'15:05-15:25',title:'金融行业核心系统替换案例分享',host:{name:'待定',title:'中信证券/长城人寿'}},
      {time:'15:25-15:45',title:'宣武医院核心系统升级联合方案分享',host:{name:'待定',title:'科大讯飞'}},
      {time:'15:45-16:05',title:'新开普校园一卡通联合AI方案分享',host:{name:'待定',title:'新开普'}},
    ]
  },
  {
    tabTitle: 'AI原生分论坛',
    location: '宴会厅1',
    items: [
      {time:'14:00-14:05',title:'开场致辞',host:{name:'赵章淳',title:'华为/九问部部长'}},
      {time:'14:05-14:25',title:'【Agent】openJiuwen X openGauss协同实践',host:{name:'李中华、吴家佑',title:'华为/OpenJiuwen社区专家'}},
      {time:'14:25-14:45',title:'【海外AI】openGauss 在海外智能 AI 与大数据场景应用实践',host:{name:'张会昌',title:'瞻言科技'}},
      {time:'14:45-15:05',title:'【AI运维】关于智能体平台的openGauss运维的实践应用',host:{name:'杨廷琨',title:'云和恩墨/数据库资深技术专家'}},
      {time:'15:05-15:25',title:'【边端AI】基于IntarkDB的边端侧AI应用解析',host:{name:'吕政',title:'粤港澳大湾区国家技术创新中心/嵌入式数据库产品CTO'}},
      {time:'15:25-15:45',title:'【推理平台】新大陆基于openGauss的智能体方案实践',host:{name:'待定',title:'科大讯飞'}},
      {time:'15:45-16:00',title:'自由研讨：Agent对数据库有哪些需求，给数据库带来哪些机遇',host:{name:'待定',title:'新开普'}},
    ]
  },
]

// 分论坛对应下午时段
const subForumLabel = '下午';

// 当前展示的分论坛
const subForumIndex = ref(0);
const currentSubForum = computed(() => subForumData[subForumIndex.value]);
</script>
<template>
  <div class="summit-agenda">
    <h2 class="title-box" :class="{ 'title-box-dark': !isLight }">
      <p class="title-bg">{{ agendaData.titleBg }}</p>
      <p class="title">{{ agendaData.title }}</p>
      <img class="floor-img" :src="floorImg" alt="" />
    </h2>
    <div>
      <div class="agenda-header">
        <OTab v-model="tabType" :line="false" variant="solid" class="forum-tabs">
          <OTabPane v-for="(item, index) in forumList" :key="item" :value="index">
            <template #nav>{{ item }}</template>
          </OTabPane>
        </OTab>
        <div class="forum-date">
          <span class="date-cn">{{ agendaData.date }}</span>
          <span class="date-en">{{ agendaData.dateEn }}</span>
        </div>
        <div class="date-divider"></div>
      </div>

      <!-- 主论坛议程 -->
      <template v-if="tabType === 0">
        <div v-for="period in agendaData.mainForum" :key="period.label" class="agenda-period">
          <span class="period-label">{{ period.label }}</span>
          <div class="period-card">
            <div class="card-list">
              <template v-for="(session, index) in period.sessions" :key="session.time">
                <div class="agenda-row">
                  <div class="row-time">
                    <OIcon class="row-icon"><OIconTime /></OIcon>
                    <span>{{ session.time }}</span>
                  </div>
                  <div class="row-body">
                    <p class="row-title">
                      <span v-for="line in session.title.split('\n')" :key="line">{{ line }}</span>
                    </p>
                    <div class="row-persons">
                      <div v-for="person in session.persons" :key="person.name" class="person">
                        <span class="person-name">{{ person.name }}</span>
                        <span v-if="person.post" class="person-post">{{ person.post }}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <ODivider v-if="index as number < period.sessions.length - 1" class="row-divider" />
              </template>
            </div>
          </div>
        </div>
      </template>

      <!-- 分论坛议程 -->
      <div v-else class="agenda-period">
        <span class="period-label">{{ subForumLabel }}</span>
        <div class="period-card sub-forum-card">
          <OTab v-model="subForumIndex" variant="text" :line="false" class="sub-forum-tabs">
            <OTabPane v-for="(item, index) in subForumData" :key="item.tabTitle" :value="index">
              <template #nav>{{ item.tabTitle }}</template>
            </OTabPane>
          </OTab>
          <div class="sub-forum-body">
            <p class="sub-forum-location">
              <OIcon class="location-icon"><IconAddress /></OIcon>
              <span>{{ currentSubForum.location }}</span>
            </p>
            <ODivider class="row-divider" />
            <template v-for="(item, index) in currentSubForum.items" :key="item.time">
              <div class="agenda-row">
                <div class="row-time">
                  <OIcon class="row-icon"><OIconTime /></OIcon>
                  <span>{{ item.time }}</span>
                </div>
                <div class="row-body">
                  <p class="row-title">{{ item.title }}</p>
                  <div class="row-persons">
                    <div class="person">
                      <span class="person-name">{{ item.host.name }}</span>
                      <span v-if="item.host.title" class="person-post">{{ item.host.title }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <ODivider v-if="index < currentSubForum.items.length - 1" class="row-divider" />
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.summit-agenda {
  margin-top: 44px;
  @media (max-width: 767px) {
    margin-top: 31px;
  }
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
    border-radius: var(--o-radius-s) 0 0 var(--o-radius-s);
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
  background-color: var(--o-color-white);
  border-radius: var(--o-radius-xs);

  // 装饰蒙版：切图已内嵌设计稿 0.22 透明度，按 cover 保持比例并贴右上角裁切
  &::before {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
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
    flex: none;
    flex-direction: column;
    min-width: 265px;

    .person {
      display: flex;
      gap: var(--o-gap-2);
      font-size: var(--o-r-font_size-text1);
      line-height: var(--o-r-line_height-text1);
      // 宽屏保持姓名与职务同行；窄屏改为行内流式换行
      white-space: nowrap;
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
    --tab-nav-color: var(--o-color-info1);
    // 页签文字色取自 --tab-icon-color，需一并覆盖
    --tab-icon-color: var(--o-color-info1);
  }

  :deep(.o-tab-nav) {
    font-size: var(--o-r-font_size-h3);
    line-height: var(--o-r-line_height-h3);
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
  --o-divider-bd-color: var(--o-color-control1);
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

  // 三个分论坛名称较长（12–16px 下合计 291–383px），窄屏容器只有 280–310px，
  // 会被 .o-tab-navs-container 的 overflow 裁掉且 OTab 折叠判定不触发；
  // 故改为等宽三列居中，字号取 12px 保证 360px 下也不溢出
  .sub-forum-tabs {
    // 页签自带下内边距，窄屏不再叠加 PC 的 21px
    margin-bottom: var(--o-gap-2);

    :deep(.o-tab-nav-list) {
      width: 100%;
    }

    :deep(.o-tab-nav) {
      flex: 1;
      min-width: 0;
      justify-content: center;
      margin-right: 0;
      font-size: var(--o-r-font_size-tip1);
      line-height: var(--o-r-line_height-tip1);
    }

    :deep(.o-tab-nav + .o-tab-nav) {
      margin-left: 0;
    }
  }

  // 移动端切图 900x1431 竖幅、透明底，立方体在右上：
  // 按卡片宽度等比缩放并贴右上角，保证整个立方体不被裁掉
  .period-card::before {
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
</style>
