import xiongwei from '../img/guests/xiongwei.png';
import pinglei from '../img/guests/pinglei.png';
import wangtianyu from '../img/guests/wangtianyu.png';
import liqing from '../img/guests/liqing.png';

/** 活动嘉宾 */
export interface SummitGuestItemT {
  /** 头像，120 x 120 展示 */
  avatar: string;
  /** 姓名 */
  name: string;
  /** 职务 */
  post: string;
}

const guests: SummitGuestItemT[] = [
  { avatar: xiongwei, name: '熊伟', post: 'openGauss开源社区理事长' },
  { avatar: pinglei, name: '平雷', post: '国能数科公司云服务中心主任' },
  { avatar: wangtianyu, name: '王天宇', post: '金山云数据库总监' },
  { avatar: liqing, name: '李庆', post: '沙利文中国执行董事' },
];

export default guests;
