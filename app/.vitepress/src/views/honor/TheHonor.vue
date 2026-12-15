<script setup lang="ts">
import { computed, ref } from 'vue';

import BannerLevel2 from '@/components/BannerLevel2.vue';
import AppContent from '@/components/AppContent.vue';
import honorContent from '#content/honor';
import { windowOpen } from '@/shared/utils';
import useWindowResize from '@/components/hooks/useWindowResize';

import banner from '@/assets/illustrations/banner-secondary.png';
import illustration from '@/assets/illustrations/honor.png';
import emailImg from '@/assets/category/member/toemail.svg';
import opengaussIcon from '@/assets/category/honor/opengauss-icon.png';

import IconChecked from '~icons/app/icon-checked.svg';
import IconUnchecked from '~icons/app/icon-unchecked.svg';
import IconRight from '~icons/app/icon-arrow-right.svg';

const honorData = honorContent.zh;

const activeYear = ref('2024');
const showNumber = ref(-1);
const useClickTab = (year: string) => {
  activeYear.value = year;
};
const clickBtn = (href: string) => {
  windowOpen(href, '_blank');
};
const clickDetail = (index: number) => {
  showNumber.value = index;
};

const showedCommentKey = ref(-1);
const showPersonCard = (key: number) => {
  showedCommentKey.value = showedCommentKey.value === key ? -1 : key;
};

const screenWidth = useWindowResize();
const isMobile = computed(() => (screenWidth.value <= 768 ? true : false));
const getCertificateBoxGridTemplateColumns = (length: number, isMobile: boolean) => {
  if (isMobile) {
    return 'repeat(1, 1fr)';
  }
  return `repeat(${length < 3 ? length : 3}, minmax(0, 456px))`;
};
</script>

<template>
  <BannerLevel2 :background-image="banner" :title="honorData.title" :illustration="illustration" data-cms="title" />
  <ul class="h5-time">
    <li v-for="(item, yearIdx) in honorData.honor_list" :key="item.id" :class="activeYear === item.id ? 'active' : ''" @click="useClickTab(item.id)" :data-cms="`honor_list[${yearIdx}]`">
      {{ item.id }}
    </li>
  </ul>
  <AppContent data-cms="honor_list">
    <div class="honor-time">
      <ul class="o-timeline-list pc-time">
        <li
          v-for="(item, yearIdx) in honorData.honor_list"
          :key="item.id"
          class="o-timeline-item"
          :class="activeYear === item.id ? 'active' : ''"
          @click="useClickTab(item.id)"
          :data-cms="`honor_list[${yearIdx}]`"
        >
          <p class="o-timeline-day">{{ item.id }}</p>
          <IconChecked v-if="activeYear === item.id" class="o-timeline-icon" />
          <IconUnchecked v-else class="o-timeline-icon" />
        </li>
      </ul>
    </div>
    <div class="content">
        <template v-for="(item, yearIdx) in honorData.honor_list" :key="item.id">
        <div
          v-show="activeYear === item.id"
          class="certificate-box"
          :style="`grid-template-columns: ${getCertificateBoxGridTemplateColumns(item.data.length, isMobile)}`"
          :data-cms="`honor_list[${yearIdx}]`"
        >
          <OCard v-for="(subItem, index) in item.data" :key="subItem.name" class="certificate-item" :data-cms="`honor_list[${yearIdx}].data[${index}]`">
            <p>{{ subItem.name }}</p>
            <OButton v-if="subItem.href" class="detail-btn" type="text" animation size="nomral" @click="clickBtn(subItem.href)" data-cms="read_news">
              {{ honorData.read_news }}
              <template #suffixIcon>
                <OIcon class="detail-icon">
                  <IconRight />
                </OIcon>
              </template>
            </OButton>
            <OButton v-if="subItem.img" class="detail-btn" type="text" animation size="nomral" @click="clickDetail(index)" data-cms="view_certificate">
              {{ honorData.view_certificate }}
              <template #suffixIcon>
                <OIcon class="detail-icon">
                  <IconRight />
                </OIcon>
              </template>
            </OButton>
            <div v-if="showNumber === index" class="certificate" @click="clickDetail(-1)"><img :class="'img' + index" :src="subItem.img" alt="" />``</div>
          </OCard>
        </div>
      </template>

      <div class="excellent-panel">
      <template v-for="(item, yearIdx) in honorData.honor_list" :key="item.id">
          <template v-if="activeYear === item.id">
            <!-- openGauss 年度优秀开发者 -->
            <div v-if="item.developer_data" :data-cms="`honor_list[${yearIdx}]`">
              <h2 class="honor-title" data-cms="excellent_developer_title">
                {{ honorData.excellent_developer_title }}
              </h2>
              <div class="developer-wrap">
                <div class="developer-card" v-for="(devItem, idx) in item.developer_data" :key="idx" :data-cms="`honor_list[${yearIdx}].developer_data[${idx}]`">
                  <h3 v-if="devItem.name" class="developer-title">
                    {{ devItem.name }}
                  </h3>
                  <ul class="member-list">
                    <li v-for="(user, i) in devItem.members" :key="i" :data-cms="`honor_list[${yearIdx}].developer_data[${idx}].members[${i}]`">
                      <img class="avatar" :src="user.avatar" :alt="user.name" />
                      <p class="m-name" :title="user.name">{{ user.name }}</p>
                      <p class="m-company m-company-multi-line" :title="user.company">
                        {{ user.company }}
                      </p>
                      <p class="links" v-if="user.show_email">
                        <a :href="`mailto:${user.email}`"><img class="img-email" :src="emailImg" alt="email" /></a>
                      </p>
                    </li>
                  </ul>
                </div>
              </div>

              <div class="rules">
                <div v-for="(rule, i) in item.devoloper_rules" :key="i" :class="rule.type === 'tip' ? 'tip' : ''" :data-cms="`honor_list[${yearIdx}].devoloper_rules[${i}]`">
                  {{ rule.value }}
                </div>
              </div>
            </div>

            <!-- openGauss 年度优秀SIG -->
            <div v-if="item.sig_data" :data-cms="`honor_list[${yearIdx}]`">
              <h2 class="honor-title" :class="item.id === '2022' ? 'common-title-2022' : 'common-title'" data-cms="excellent_sig_title">
                {{ honorData.excellent_sig_title }}
              </h2>
              <div class="sig-wrap">
                <div v-for="(sig, i) in item.sig_data" :key="sig.name" class="sig-card" :data-cms="`honor_list[${yearIdx}].sig_data[${i}]`">
                  <p class="sig-title" :title="sig.name">{{ sig.name }}</p>
                  <OButton class="repo-detail-btn" type="text" animation size="nomral" @click="clickBtn(sig.href)">
                    项目地址
                    <template #suffixIcon>
                      <OIcon class="repo-detail-icon">
                        <IconRight />
                      </OIcon>
                    </template>
                  </OButton>
                </div>
              </div>

              <div class="rules">
                <div v-for="(rule, i) in item.sig_rules" :key="i" :class="rule.type === 'tip' ? 'tip' : ''" :data-cms="`honor_list[${yearIdx}].sig_rules[${i}]`">
                  {{ rule.value }}
                </div>
              </div>
            </div>

            <!-- openGauss 优秀企业贡献奖 -->
            <div v-if="item.enterprise_data" :data-cms="`honor_list[${yearIdx}]`">
              <h2 class="honor-title common-title">
                {{ item.excellent_enterprise_title }}
              </h2>
              <div class="enterprise-wrap">
                <div v-for="(enterprise, i) in item.enterprise_data" :key="enterprise.first_name + enterprise.second_name" class="enterprise-card" :data-cms="`honor_list[${yearIdx}].enterprise_data[${i}]`">
                  <img class="gauss-icon" :src="opengaussIcon" alt="" />
                  <p class="enterprise-title">荣誉证书</p>
                  <div class="enterprise-title-wrap" :title="enterprise.first_name + enterprise.second_name">
                    <template v-if="isMobile">
                      <p class="enterprise-title">{{ enterprise.first_name }}{{ enterprise.second_name }}</p>
                    </template>
                    <template v-else>
                      <p class="enterprise-title">
                        {{ enterprise.first_name }}
                      </p>
                      <p class="enterprise-title">
                        {{ enterprise.second_name }}
                      </p>
                    </template>
                  </div>
                  <p class="enterprise-prize-title">
                    {{ item.excellent_enterprise_title }}
                  </p>
                </div>
              </div>

              <div class="rules">
                <div v-for="(rule, i) in item.enterprise_rules" :key="i" :class="rule.type === 'tip' ? 'tip' : ''" :data-cms="`honor_list[${yearIdx}].enterprise_rules[${i}]`">
                  {{ rule.value }}
                </div>
              </div>
            </div>

            <!-- openGauss 优秀个人贡献奖 -->
            <div v-if="item.person_data" :data-cms="`honor_list[${yearIdx}]`">
              <h2 class="honor-title common-title">
                {{ item.excellent_person_title }}
              </h2>
              <div class="person-wrap">
                <div v-for="(person, i) in item.person_data" :key="i" class="person-card" @mouseenter="showPersonCard(i)" @mouseleave="showPersonCard(-1)" :data-cms="`honor_list[${yearIdx}].person_data[${i}]`">
                  <div>
                    <img class="avatar" :src="person.avatar" :alt="person.name" />
                  </div>
                  <p class="name">{{ person.name }}</p>
                  <p class="company">{{ person.company }}</p>
                  <Transition name="bounce">
                    <div v-if="showedCommentKey === i" class="comment">
                      <template v-for="(c, index) in person.comment" :key="index">
                        <a v-if="typeof c === 'string' && c.startsWith('link: ')" :href="c.replace('link: ', '')" class="link" target="_blank" rel="noopener noreferrer" @click.stop :data-cms="`honor_list[${yearIdx}].person_data[${i}].comment[${index}]`">
                          {{ c.replace('link: ', '') }}
                        </a>
                        <p v-else @click.stop :data-cms="`honor_list[${yearIdx}].person_data[${i}].comment[${index}]`">{{ c }}</p>
                      </template>
                    </div>
                  </Transition>
                </div>
              </div>

              <div class="rules">
                <div v-for="(rule, i) in item.person_rules" :key="i" :class="rule.type === 'tip' ? 'tip' : ''" :data-cms="`honor_list[${yearIdx}].person_rules[${i}]`">
                  {{ rule.value }}
                </div>
              </div>
            </div>
          </template>
        </template>
      </div>
    </div>
  </AppContent>
</template>

<style lang="scss" scoped>
.honor-time {
  .o-timeline-list {
    max-width: 660px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;

    .o-timeline-item {
      position: relative;
      z-index: 3;
      list-style: none;
      text-align: center;
      cursor: pointer;

      .o-timeline-day {
        font-size: var(--e-font-size-h6);
        color: var(--e-color-text4);
        line-height: var(--e-line-height-h6);
        margin-bottom: var(--e-spacing-h10);
        transition: all 0.2s;
      }

      .o-timeline-icon {
        cursor: pointer;
        width: var(--e-font-size-h5);
        height: var(--e-font-size-h5);
        color: var(--e-color-text4);
        display: inline-block;
        background-color: var(--e-color-bg1);
        transition: all 0.2s;
      }

      &.active .o-timeline-day,
      &.active .o-timeline-icon {
        color: var(--e-color-brand1);
      }
    }

    &::after {
      width: 89%;
      height: 2px;
      background-color: var(--e-color-neutral11);
      content: '';
      display: block;
      position: absolute;
      top: 43px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2;
    }
  }

  .pc-time {
    @media (max-width: 768px) {
      display: none;
    }
  }
}

.h5-time {
  display: none;

  @media (max-width: 768px) {
    display: flex;
    justify-content: center;
    width: 100%;
    background-color: var(--e-color-bg2);
    height: 34px;
  }

  li {
    font-size: var(--e-font-size-text);
    line-height: 34px;
    color: var(--e-color-text1);
    margin-right: 20px;

    &:last-child {
      margin-right: 0;
    }

    &::after {
      content: '';
      display: block;
      width: 100%;
      height: 2px;
      background-color: transparent;
    }
  }

  .active {
    color: var(--e-color-brand1);

    &::after {
      background-color: var(--e-color-brand1);
    }
  }
}

.content {
  margin-top: var(--e-spacing-h3);

  @media (max-width: 768px) {
    margin-top: 0;
  }

  .certificate-box {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--e-spacing-h4);
    justify-content: center;

    @media (max-width: 768px) {
      grid-template-columns: repeat(1, 1fr);
      gap: var(--e-spacing-h5);
    }

    .certificate-item {
      background-image: url(@/assets/category/honor/bg.png);
      background-repeat: no-repeat;
      background-size: cover;
      position: relative;
      padding: var(--e-spacing-h2);

      @media (max-width: 768px) {
        padding: var(--e-spacing-h5);
      }

      :deep(.el-card__body) {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        height: 100%;
        padding: 0;
      }

      p {
        min-height: 64px;
        font-size: var(--e-font-size-h5);
        line-height: var(--e-line-height-h5);
        color: var(--e-color-text1);
        font-weight: 500;
        @media (max-width: 768px) {
          max-width: 100%;
          min-height: auto;
          font-size: var(--e-font-size-h8);
          line-height: var(--e-line-height-h8);
        }
      }

      .detail-btn {
        margin-top: 26px;
        padding-left: 0;
        padding-bottom: 0;
        color: var(--e-color-text3);
        font-size: var(--e-font-size-text);
        line-height: var(--e-line-height-text);

        @media (max-width: 768px) {
          margin-top: 24px;
          font-size: var(--e-font-size-tip);
          line-height: var(--e-line-height-tip);
          padding-bottom: 0;
          padding-top: 0;
        }

        .detail-icon {
          color: var(--e-color-brand1);
          font-size: 16px;
        }
      }

      .certificate {
        position: fixed;
        left: 0;
        top: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0, 0, 0, 0.4);
        z-index: 99;
        display: flex;
        justify-content: center;
        align-items: center;

        img {
          height: 72vh;
          position: relative;

          @media (max-width: 768px) {
            width: 80%;
            height: auto;
          }
        }
      }
    }
  }

  .excellent-panel {
    padding: var(--e-spacing-h1) 0 0 0;
    color: var(--e-color-text1);

    @media (max-width: 768px) {
      padding: var(--e-spacing-h5) 0 0 0;
    }

    .honor-title {
      margin-bottom: var(--e-spacing-h2);
      line-height: var(--e-line-height-h3);
      text-align: center;
      font-size: var(--e-font-size-h3);
      font-weight: 200;

      @media (max-width: 768px) {
        margin-bottom: var(--e-spacing-h5);
        font-size: var(--e-font-size-h7);
      }
    }

    .common-title-2022 {
      margin-top: 172px;
    }

    .common-title {
      margin-top: var(--e-spacing-h1);
    }

    .rules {
      margin-top: var(--e-spacing-h4);
      line-height: 16px;
      font-size: var(--e-font-size-tip);
      color: #4d4d4d;

      .tip {
        margin-bottom: var(--e-spacing-h8);
      }
    }

    .avatar {
      border-radius: 50%;
      width: 100px;
      height: 100px;
    }

    .developer-wrap {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--e-spacing-h4);

      .developer-card:first-child {
        grid-column: 1 / span 2;

        @media (max-width: 768px) {
          grid-column: auto;
        }
      }

      @media (max-width: 768px) {
        grid-template-columns: repeat(1, 1fr);
        gap: var(--e-spacing-h5);
      }

      .developer-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: var(--e-spacing-h2);
        background: var(--e-color-bg2);
        box-shadow: 0 1px 5px 0 rgba(45, 47, 51, 0.1);

        @media (max-width: 768px) {
          padding: var(--e-spacing-h4);
          grid-column: auto;
        }

        .developer-title {
          margin-bottom: var(--e-spacing-h4);
          text-align: center;
          font-size: var(-o-font-size-h5);
          font-weight: 500;

          @media (max-width: 768px) {
            font-size: var(--e-font-size-h7);
          }
        }

        .member-list {
          display: grid;
          grid-template-columns: repeat(auto-fit, 100px);
          gap: 0 64px;
          width: 100%;
          justify-content: center;

          @media (max-width: 768px) {
            gap: 0 32px;
          }

          li {
            vertical-align: top;
            text-align: center;

            .m-name {
              margin-top: var(--e-spacing-h8);
              font-size: var(--e-font-size-h8);
              line-height: var(--e-line-height-h8);
            }

            .m-company {
              min-height: var(--e-line-height-h4);
              margin-top: var(--e-spacing-h10);
              color: #999999;
              font-size: var(--e-font-size-tip);
              line-height: var(--e-line-height-tip);
              text-align: center;
            }

            .m-company-multi-line {
              max-width: 100px;
              word-break: break-all;
              text-overflow: ellipsis;
              display: -webkit-box;
              -webkit-box-orient: vertical;
              -webkit-line-clamp: 2;
              overflow: hidden;
            }

            p {
              font-size: var(-o-font-size-h8);
              line-height: var(--e-line-height-h8);
              overflow: hidden;
              text-overflow: ellipsis;
              display: -webkit-box;
              -webkit-line-clamp: 1;
              -webkit-box-orient: vertical;
            }

            .links {
              margin-top: var(--e-spacing-h8);
              padding: 4px 2px;
              text-align: center;

              .img-email {
                width: 20px;
                height: 16px;
              }
            }
          }
        }
      }
    }

    .sig-wrap {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--e-spacing-h4);

      @media (max-width: 768px) {
        grid-template-columns: repeat(1, 1fr);
        gap: var(--e-spacing-h5);
      }

      .sig-card {
        padding: var(--e-spacing-h4) var(--e-spacing-h3);
        background-color: var(--e-color-bg2);
        background-image: url(@/assets/category/honor/sig-item-bg.png);
        background-repeat: no-repeat;
        background-size: 100% 100%;
        box-shadow: 0 1px 5px 0 rgba(45, 47, 51, 0.1);

        @media (max-width: 768px) {
          padding: var(--e-spacing-h5) var(--e-spacing-h4);
          gap: var(--e-spacing-h5);
        }

        .sig-title {
          font-size: var(--e-font-size-h5);
          letter-spacing: 0;
          line-height: var(--e-line-height-h5);
          font-weight: 500;

          @media (max-width: 768px) {
            font-size: var(--e-font-size-h6);
            line-height: var(--e-line-height-h6);
          }
        }

        .repo-detail-btn {
          margin-top: var(--e-spacing-h6);
          padding-left: 0;
          padding-bottom: 0;
          color: var(--e-color-text3);
          font-size: var(--e-font-size-text);
          line-height: var(--e-line-height-text);

          @media (max-width: 768px) {
            margin-top: 24px;
            font-size: var(--e-font-size-tip);
            line-height: var(--e-line-height-tip);
            padding-bottom: 0;
            padding-top: 0;
          }

          .repo-detail-icon {
            color: var(--e-color-brand1);
            font-size: var(--e-font-size-h8);
          }
        }
      }
    }

    .enterprise-wrap {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: var(--e-spacing-h4);

      @media (max-width: 1500px) {
        grid-template-columns: repeat(4, 1fr);
      }

      @media (max-width: 1200px) {
        grid-template-columns: repeat(3, 1fr);
      }

      @media (max-width: 900px) {
        grid-template-columns: repeat(2, 1fr);
        gap: var(--e-spacing-h6);
      }

      .enterprise-card {
        padding: 25px 10px 16px;
        background: var(--e-color-bg2);
        box-shadow: 0 1px 5px 0 rgba(45, 47, 51, 0.1);
        background-color: var(--e-color-bg2);
        background-image: url(@/assets/category/honor/enterprise-item-bg.png);
        background-repeat: no-repeat;
        background-size: 100% 100%;
        background-position: center;
        text-align: center;
        color: #ffd499;

        @media (max-width: 768px) {
          padding: 16px 8px 8px;
          line-height: var(--e-line-height-text);
          font-size: var(--e-font-size-text);
        }

        .gauss-icon {
          width: 50px;
          height: 40px;
          margin-bottom: 4px;
        }

        .enterprise-title-wrap {
          min-height: 52px;
          margin: 40px 0 90px;

          @media (max-width: 768px) {
            min-height: 44px;
            margin: 12px 0 30px;
          }
        }

        .enterprise-title {
          line-height: var(--e-line-height-h7);
          font-size: var(--e-font-size-h7);
          font-weight: 500;

          @media (max-width: 900px) {
            line-height: var(--e-line-height-h8);
            font-size: var(--e-font-size-h8);
          }

          @media (max-width: 768px) {
            line-height: var(--e-line-height-text);
            font-size: var(--e-font-size-text);
          }
        }

        .enterprise-prize-title {
          line-height: var(--e-line-height-h8);
          font-size: var(--e-font-size-h8);

          @media (max-width: 900px) {
            line-height: var(--e-line-height-text);
            font-size: var(--e-font-size-text);
          }

          @media (max-width: 768px) {
            font-size: 10px;
          }
        }
      }
    }

    .person-wrap {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: var(--e-spacing-h4);

      @media (max-width: 1500px) {
        grid-template-columns: repeat(3, 1fr);
      }

      @media (max-width: 1100px) {
        grid-template-columns: repeat(2, 1fr);
      }

      @media (max-width: 800px) {
        grid-template-columns: repeat(1, 1fr);
        gap: var(--e-spacing-h5);
      }

      .person-card {
        position: relative;
        padding: 102px 118px;
        background: var(--e-color-bg2);
        box-shadow: 0 1px 5px 0 rgba(45, 47, 51, 0.1);
        text-align: center;
        overflow: visible;

        .name {
          margin-top: var(--e-spacing-h8);
          font-size: var(--e-font-size-h8);
          line-height: var(--e-line-height-h8);
        }

        .company {
          margin-top: var(--e-spacing-h8);
          font-size: var(--e-font-size-tip);
          line-height: var(--e-line-height-tip);
          color: #999999;
        }

        .comment {
          z-index: 1;
          position: absolute;
          top: 0;
          right: 0;
          bottom: 0;
          left: 0;
          display: flex;
          flex-direction: column;
          // 溢出时从顶部开始排布，配合下面首尾元素的 auto 外边距：
          // 内容不满一屏时垂直居中，内容超出时不会把首行顶到滚不到的负偏移里
          justify-content: flex-start;
          align-items: flex-start;
          overflow-y: auto;
          padding: 16px;
          line-height: 20px;
          background: #2d0a60;
          color: var(--e-color-white);
          opacity: 0.9;
          font-size: var(--e-font-size-text);
          text-align: left;

          > :first-child {
            margin-top: auto;
          }

          > :last-child {
            margin-bottom: auto;
          }

          @media (max-width: 768px) {
            font-size: var(--e-font-size-tip);
          }

          .link {
            word-wrap: break-word;
            word-break: break-all;
            color: white;
          }

          &::-webkit-scrollbar {
            width: 6px;
          }

          &::-webkit-scrollbar-track {
            background: transparent;
          }

          &::-webkit-scrollbar-thumb {
            border-radius: 4px;
            background: rgba(255, 255, 255, 0.4);
          }
        }
      }
    }
  }
}

.bounce-enter-active {
  animation: anim-bounce-in 0.2s;
}
.bounce-leave-active {
  animation: anim-bounce-in 0.1s reverse;
}

@keyframes anim-bounce-in {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
