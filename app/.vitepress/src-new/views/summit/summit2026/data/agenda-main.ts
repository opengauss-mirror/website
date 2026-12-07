/** 嘉宾：姓名 + 职务（职务可空，如「特邀嘉宾」「获奖代表」） */
export interface SummitAgendaPersonItemT {
  name: string;
  post?: string;
}

/** 单个时间段的议程条目 */
export interface SummitAgendaSessionItemT {
  /** 起止时间，如 10:15-10:50 */
  time: string;
  /** 议题名称，多条议题以 \n 分隔同行展示 */
  title: string;
  /** 嘉宾列表 */
  persons?: SummitAgendaPersonItemT[];
}

/** 议程时段（上午 / 下午） */
export interface SummitAgendaPeriodItemT {
  /** 时段标签，如 上午 */
  label: string;
  sessions: SummitAgendaSessionItemT[];
}

/** 主论坛议程，按时段划分 */
const mainForum: SummitAgendaPeriodItemT[] = [
  {
    label: '上午',
    sessions: [
      {
        time: '9:00-10:00',
        title: '展区讲解参观',
        persons: [{ name: '特邀嘉宾' }],
      },
      {
        time: '10:00-10:15',
        title: '大会致辞',
        persons: [{ name: '特邀嘉宾' }],
      },
      {
        time: '10:15-10:50',
        title: '汇聚产业创新力量，共筑Agentic数据底座',
        persons: [
          { name: '熊伟', post: 'openGauss开源社区理事长' },
          { name: '李庆', post: '沙利文中国执行董事' },
        ],
      },
      {
        time: '10:50-10:55',
        title: '可靠性标准证书颁发仪式',
        persons: [{ name: '待定', post: '惠每科技高级工程师' }],
      },
      {
        time: '10:55-11:00',
        title: '2026年度openGauss标杆应用实践颁奖',
        persons: [{ name: '获奖代表' }],
      },
      {
        time: '11:00-11:10',
        title: '中国移动 x openGauss：基于磐维打造的超节点数据库应用实践',
        persons: [{ name: '特邀嘉宾' }],
      },
      {
        time: '11:10-11:20',
        title: '金山云携手openGauss，共探Agent记忆&知识应用实践',
        persons: [{ name: '王天宇', post: '金山云数据库总监' }],
      },
      {
        time: '11:20-11:30',
        title: '国能 x openGauss： 擎源AI助手应用实践',
        persons: [{ name: '平雷', post: '国能数科公司云服务中心主任' }],
      },
      {
        time: '11:30-11:40',
        title: '中国民航携手海量数据在空管综合领域的自主创新改造实践',
        persons: [{ name: '王凯', post: '中南空管局通信网络中心 研发2部部长' }],
      },
      {
        time: '11:40-11:50',
        title: 'openGauss 产业解决方案落地实践',
        persons: [{ name: '特邀嘉宾', post: '华为技术专家' }],
      },
      {
        time: '11:50-11:55',
        title: '2026年度openGauss社区突出贡献单位\n2026年度openGauss社区贡献之星',
        persons: [{ name: '获奖代表' }],
      },
    ],
  },
];

export default mainForum;
