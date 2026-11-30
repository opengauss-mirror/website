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

declare module '#content/training' {
  export interface TrainingBannerT {
    title: string;
    subtitle: string;
  }

  export interface TrainingSystemItemT {
    name: string;
    level: string;
    des: string;
    detail_url: string;
  }

  export interface TrainingSystemT {
    title: string;
    btn_text: string;
    list: TrainingSystemItemT[];
  }

  export interface TrainingAdvantageItemT {
    title: string;
    desc: string;
  }

  export interface TrainingAdvantagesT {
    title: string;
    list: TrainingAdvantageItemT[];
  }

  export interface TrainingTalentItemT {
    name: string;
    icon_light: string;
    icon_dark: string;
    desc: string;
    url: string;
  }

  export interface TrainingTalentT {
    title: string;
    subtitle: string;
    btn_text: string;
    list: TrainingTalentItemT[];
  }

  export interface TrainingStepItemT {
    icon: string;
    index: string;
    name: string;
  }

  export interface TrainingStepsT {
    title: string;
    expand_text: string;
    arrow_icon: string;
    list: TrainingStepItemT[];
  }

  export interface TrainingQaItemT {
    question: string;
    answer: string | string[];
  }

  export interface TrainingQaT {
    title: string;
    intro: string;
    intro_link_text: string;
    intro_link_url: string;
    contact: string;
    contact_email: string;
    list: TrainingQaItemT[];
  }

  export interface TrainingDataT {
    banner: TrainingBannerT;
    system: TrainingSystemT;
    advantages: TrainingAdvantagesT;
    talent: TrainingTalentT;
    steps: TrainingStepsT;
    qa: TrainingQaT;
  }

  const data: {
    zh: TrainingDataT;
  };

  export default data;
}

interface TrainingSignupContentT {
  breadcrumb: {
    parent_text: string;
    parent_url: string;
    current_text: string;
  };
  banner: {
    title: string;
    desc: string;
  };
  entry: {
    title: string;
    desc: string;
    desc2: string;
    btn_text: string;
    partners: Array<{
      name: string;
      course: string;
      icon_light: string;
      icon_dark: string;
      url: string;
    }>;
  };
  course: {
    title: string;
    guides: Array<{
      title: string;
      guide: string[];
    }>;
  };
}

declare module '#content/training/signup/ogca' {
  const data: {
    zh: TrainingSignupContentT;
  };

  export default data;
}

declare module '#content/training/signup/ogcp' {
  const data: {
    zh: TrainingSignupContentT;
  };

  export default data;
}

declare module '#content/training/signup/ogce' {
  const data: {
    zh: TrainingSignupContentT;
  };

  export default data;
}

declare module '#content/training/*.yaml' {
  const data: unknown;
  export default data;
}

declare module '#content/training/signup/*/*.yaml' {
  const data: unknown;
  export default data;
}
