<script setup lang="ts">
import { useScreen } from '~@/composables/useScreen';
import { useI18n } from '~@/i18n';
import { computed } from 'vue';
import { OLink } from '@opensig/opendesign';
import { useCommon } from '@/stores/common';
import internshipContent from '#content/internship';

const i18n = useI18n();
const { lePadV } = useScreen();
const commonStore = useCommon();
const data = internshipContent.zh;

const isDark = computed(() => {
  return commonStore.theme === 'dark' ? true : false;
});

const flowImg = computed(() => (isDark.value ? data.submit.flow_img_dark : data.submit.flow_img_light));
</script>

<template>
  <div class="submit-task-container" :class="{'mobile-submit-task': lePadV}">
    <h2 class="submit-task-title">{{ i18n.internship.submitTaskTitle }}</h2>
    <div class="step">
      <span>{{ i18n.internship.issueNum1 }}</span>
      <code class="code">{{ i18n.internship.issueNum2 }}</code>
      <span>{{ i18n.internship.issueNum3 }}</span>
    </div>
    <div class="step">
      <span>{{ i18n.internship.commentPr1 }}</span>
      <code class="code">{{ i18n.internship.commentPr2 }}</code>
      <span>{{ i18n.internship.commentPr3 }}</span>
    </div>
    <div class="step">
      <span>{{ i18n.internship.reviewPr1 }}</span>
      <code class="code">{{ i18n.internship.reviewPr2 }}</code>
      <span>{{ i18n.internship.reviewPr3 }}</span>
    </div>
    <div class="attention">
      <span class="attention-text">{{ i18n.internship.attention1 }}</span>
      <div>
        <span>{{ i18n.internship.attention1Desc }}</span>
        <OLink color="primary" :href="data.submit.ai_coding_url" target="_blank" rel="noopener noreferrer">{{ i18n.internship.attention1Link }}</OLink>
        <span>{{ i18n.internship.attention1Desc2 }}</span>
      </div>
    </div>
    <div class="attention">
      <span class="attention-text">{{ i18n.internship.attention2 }}</span>
      <div>
        <span>{{ i18n.internship.noPoints1 }}</span>
        <code class="code">{{ i18n.internship.noPoints2 }}</code>
        <span>{{ i18n.internship.noPoints3 }}</span>
      </div>
    </div>
    <!-- zh.yaml submit.attentions 的额外注意项，排在内置注意1/注意2之后 -->
    <div class="attention" v-for="(extra, i) in data.submit.attentions" :key="`extra-${i}`">
      <span class="attention-text">{{ extra.label }}</span>
      <div>{{ extra.text }}</div>
    </div>
    <div class="flow-img">
      <img :src="flowImg" alt="flow" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.submit-task-container {
  background-color: var(--content-bg);
  padding: var(--content-padding);
  border-radius: 4px;
  color: var(--o-color-info2);
  @include text1;
  @include respond('<=pad_v') {
    font-size: 14px;
    line-height: 22px;
  }
}

.code {
  padding-left: 4px;
  padding-right: 4px;
  border: 1px solid var(--o-color-control1-light);
  border-radius: 4px;
  background-color: rgb(var(--o-grey-5), 0.4);
  color: var(--o-color-info1);
  margin-left: 4px;
  margin-right: 4px;
  white-space: nowrap;
  line-height: 1.2em !important;
  @include tip1;
  @include respond('<=pad_v') {
    font-size: 14px;
    line-height: 22px;
  }
}

.submit-task-title {
  font-weight: 600;
  @include h3;
  margin-bottom: 16px;
  color: var(--o-color-info1);
}

.step {
   margin-bottom: 8px;

   &:last-child {
    margin-bottom: 16px;
   }
}

.attention {
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;

  .attention-text {
    font-weight: 600;
    margin-right: 8px;
    white-space: nowrap;
    color: var(--o-color-info1);
  }
}

.attention + .attention {
  margin-top: 8px;
}

.flow-img {
  margin-top: 16px;

  img {
    width: 100%;
    max-width: 100%;
    height: auto;
  }
}

.mobile-submit-task {
  padding: 0;
  background-color: transparent;
  border-radius: 0;
}
</style>
