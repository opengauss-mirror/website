<script setup lang="ts">
import { OIcon, OLink } from '@opensig/opendesign';
import { createSvgIcon } from '@opendesign-plus/components';
import IconCheckMark from '~icons/app-new/icon-checkmark.svg';
import internshipContent from '#content/internship';
import { useI18n } from '~@/i18n';
import { useCommon } from '@/stores/common';
import { computed } from 'vue';

const i18n = useI18n();
const commonStore = useCommon();

const data = internshipContent.zh;
const contactEmail = data.contact_email;
const [salaryCard, certificateCard, outstandingCard] = data.reward.cards;

const isDark = computed(() => {
  return commonStore.theme === 'dark' ? true : false;
});

const rewardCards = computed(() => [
  {
    title: i18n.value.internship.rewardCardTitle1,
    icon: salaryCard.icon,
    bg: isDark.value ? salaryCard.bg_dark : salaryCard.bg_light,
    items: [
      i18n.value.internship.rewardSalary1,
    ],
    tips: [
      i18n.value.internship.rewardSalary2
    ],
  },
  {
    title: i18n.value.internship.rewardCardTitle2,
    icon: certificateCard.icon,
    bg: isDark.value ? certificateCard.bg_dark : certificateCard.bg_light,
    items: [
      i18n.value.internship.report1,
      i18n.value.internship.report2,
      i18n.value.internship.report3,
    ],
    desc: i18n.value.internship.rewardCardDesc2,
  },
  {
    title: i18n.value.internship.rewardCardTitle3,
    icon: outstandingCard.icon,
    bg: isDark.value ? outstandingCard.bg_dark : outstandingCard.bg_light,
    items: [
      i18n.value.internship.excellentComment1,
      i18n.value.internship.excellentComment2,
    ],
    desc: i18n.value.internship.rewardCardDesc3,
    hasEmail: true,
  },
]);
</script>

<template>
  <div class="internship-reward-container">
    <ul class="reward-card-list">
      <li
        v-for="(card, index) in rewardCards"
        :key="index"
        class="reward-card"
        :style="{ backgroundImage: `url(${card.bg})` }"
      >
        <div class="card-header">
          <OIcon class="card-icon"><component :is="createSvgIcon(card.icon)" /></OIcon>
          <h3 class="card-title">{{ card.title }}</h3>
        </div>
        <div class="reward-content">
          <ul class="card-items">
            <li v-for="(item, i) in card.items" :key="i" class="card-item">
              <OIcon class="check-icon"><IconCheckMark /></OIcon>
              <span>{{ item }}</span>
            </li>
            <template v-if="card.tips">
              <li v-for="item in card.tips" :key="item" class="card-item">
                <OIcon class="check-icon is-tip"><IconCheckMark /></OIcon>
                <span>{{ item }}</span>
              </li>
            </template>
          </ul>
          <p v-if="card.desc" class="card-desc">
            {{ card.desc }}
            <OLink v-if="card.hasEmail" color="primary" :href="`mailto:${contactEmail}`">{{ contactEmail }}</OLink>
          </p>
        </div>
      </li>
    </ul>
  </div>
</template>

<style lang="scss" scoped>
.internship-reward-container {
  border-radius: 4px;
}

.reward-card-list {
  display: flex;
  gap: 16px;

  @include respond('<=pad_v') {
    flex-direction: column;
  }
}

.reward-content {
  background-color: var(--o-color-info3-inverse);
  flex: 1;
  border-radius: 4px;
  border: 1px solid var(--o-color-fill2);
  color: var(--o-color-info2);
  display: flex;
  flex-direction: column;
  @include text1;
  @include respond('phone') {
    font-size: 14px;
    line-height: 22px;
  }
  padding: 24px;
  @include respond('laptop_s') {
    padding: 16px;
  }

  @include respond('<=pad') {
    padding: 12px;
  }
}

.reward-card {
  flex: 1 0;
  border-radius: 4px;
  background-size: cover;
  background-position: top center;
  background-repeat: no-repeat;
  display: flex;
  flex-direction: column;
  
  padding: 24px;
  @include respond('laptop_s') {
    padding: 16px;
  }

  @include respond('<=pad') {
    padding: 12px;
  }
}

.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 24px;

  @include respond('laptop_s') {
    margin-bottom: 20px;
  }

  @include respond('<=pad') {
    margin-bottom: 12px;
  }

  .card-icon {
    --icon-size: 24px;
    margin-right: 8px;
    color: var(--o-color-info1);

    svg {
      fill: none;
    }

    :deep(path) {
      fill: currentColor;
    }
  }

  .card-title {
    @include h4;
    font-weight: 600;
  }
}

.card-items {
  list-style: none;
  padding: 0;
  margin: 0 0 12px;
}

.card-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 10px;

  svg {
    fill: none;
    color: var(--o-color-info1);
  }

  :deep(path) {
    fill: currentColor;
  }

  &:last-child {
    margin-bottom: 0;
  }

  .check-icon {
    --icon-size: 16px;
    margin-right: 6px;
    flex-shrink: 0;
    margin-top: 4px;
    color: var(--o-color-info2);
  }

  .check-icon.is-tip {
    color: transparent;
  }
}

.card-desc {
  color: var(--o-color-text2);
  font-size: 14px;
  line-height: 22px;
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--o-color-control4);

  .o-link {
    overflow-wrap: anywhere;
  }
}
</style>
