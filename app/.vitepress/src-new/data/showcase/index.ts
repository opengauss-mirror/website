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

import financeIcon from '~icons/app-new-showcase/finance.svg';
import telecomIcon from '~icons/app-new-showcase/telecom.svg';
import internetIcon from '~icons/app-new-showcase/internet.svg';
import manufactureIcon from '~icons/app-new-showcase/manufacture.svg';
import energyIcon from '~icons/app-new-showcase/energy.svg';
import DBVIcon from '~icons/app-new-showcase/DBV.svg';
import ISVIcon from '~icons/app-new-showcase/ISV.svg';
import eduIcon from '~icons/app-new-showcase/edu.svg';
import enterpriseIcon from '~icons/app-new-showcase/enterprise.svg';
import medicineIcon from '~icons/app-new-showcase/medicine.svg';
import otherIcon from '~icons/app-new-showcase/other.svg';

import financeImg from '~@/assets/category/home/showcase/finance.png';
import telecomImg from '~@/assets/category/home/showcase/telecom.png';
import internetImg from '~@/assets/category/home/showcase/internet.png';
import manufactureImg from '~@/assets/category/home/showcase/manufacture.png';
import energyImg from '~@/assets/category/home/showcase/energy.png';
import DBVImg from '~@/assets/category/home/showcase/DBV.png';
import ISVImg from '~@/assets/category/home/showcase/ISV.png';
import eduImg from '~@/assets/category/home/showcase/edu.png';
import enterpriseImg from '~@/assets/category/home/showcase/enterprise.png';
import medicineImg from '~@/assets/category/home/showcase/medicine.png';
import otherImg from '~@/assets/category/home/showcase/other.png';

import financeImgDark from '~@/assets/category/home/showcase/dark/finance.png';
import telecomImgDark from '~@/assets/category/home/showcase/dark/telecom.png';
import internetImgDark from '~@/assets/category/home/showcase/dark/internet.png';
import manufactureImgDark from '~@/assets/category/home/showcase/dark/manufacture.png';
import energyImgDark from '~@/assets/category/home/showcase/dark/energy.png';
import DBVImgDark from '~@/assets/category/home/showcase/dark/DBV.png';
import ISVImgDark from '~@/assets/category/home/showcase/dark/ISV.png';
import eduImgDark from '~@/assets/category/home/showcase/dark/edu.png';
import enterpriseImgDark from '~@/assets/category/home/showcase/dark/enterprise.png';
import medicineImgDark from '~@/assets/category/home/showcase/dark/medicine.png';
import otherImgDark from '~@/assets/category/home/showcase/dark/other.png';

export interface ShowCaseData {
  id: any;
  title: string;
  company: string;
  summary: string;
  industry: string;
  detail: boolean;
  officialPath: string;
  path: string;
  /** md 文件的最后更新时间（git 提交时间，毫秒时间戳），供列表页时间筛选 */
  lastModified?: number;
}

const category = [
  {
    type: '金融',
    typeEn: 'Finance',
    id: 1,
    icon: financeIcon,
    img: financeImg,
    img_dark: financeImgDark,
  },
  {
    type: '运营商',
    typeEn: 'Carrier',
    id: 2,
    icon: telecomIcon,
    img: telecomImg,
    img_dark: telecomImgDark,
  },
  {
    type: '互联网',
    typeEn: 'Internet',
    id: 3,
    icon: internetIcon,
    img: internetImg,
    img_dark: internetImgDark,
  },
  {
    type: '制造',
    typeEn: 'Manufacture',
    id: 4,
    icon: manufactureIcon,
    img: manufactureImg,
    img_dark: manufactureImgDark,
  },
  {
    type: '能源',
    typeEn: 'Energy',
    id: 5,
    icon: energyIcon,
    img: energyImg,
    img_dark: energyImgDark,
  },
  {
    type: 'DBV',
    typeEn: 'DBV',
    id: 6,
    icon: DBVIcon,
    img: DBVImg,
    img_dark: DBVImgDark,
  },
  {
    type: 'ISV',
    typeEn: 'ISV',
    id: 7,
    icon: ISVIcon,
    img: ISVImg,
    img_dark: ISVImgDark,
  },
  {
    type: '教育',
    typeEn: 'Education',
    id: 8,
    icon: eduIcon,
    img: eduImg,
    img_dark: eduImgDark,
  },
  {
    type: '大企业',
    typeEn: 'Bigbusiness',
    id: 9,
    icon: enterpriseIcon,
    img: enterpriseImg,
    img_dark: enterpriseImgDark,
  },
  {
    type: '医疗',
    typeEn: 'Medical',
    id: 10,
    icon: medicineIcon,
    img: medicineImg,
    img_dark: medicineImgDark,
  },
  {
    type: '其他',
    typeEn: 'Others',
    id: 11,
    icon: otherIcon,
    img: otherImg,
    img_dark: otherImgDark,
  },
];

export default {
  category,
};

/**
 * 列表页行业筛选用的分类 = 首页楼层 11 类 + 新增行业，「其他」按惯例收尾。
 *
 * 新增行业（政府 / 交通 / AI场景）的案例已入库，但首页楼层的 tab 需要 icon 与楼层配图
 * （assets/category/home/showcase/*.png，设计侧尚未产出），所以只并进列表页筛选：
 * 列表页的 chip 与下拉只用到 type / typeEn / id。
 */
const extraCategory = [
  {
    type: '政府',
    typeEn: 'Government',
    id: 12,
  },
  {
    type: '交通',
    typeEn: 'Transport',
    id: 13,
  },
  {
    type: 'AI场景',
    typeEn: 'AI',
    id: 14,
  },
];

export const filterCategory = [...category.slice(0, -1), ...extraCategory, category[category.length - 1]];
