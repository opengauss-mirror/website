<script setup lang="ts">
import AppSection from '~@/components/AppSection.vue';
import TheInternshipIntro from './components/intro/TheInternshipIntro.vue';
import TheInternshipFaq from './components/TheInternshipFaq.vue';
import TheInternshipReward from './components/TheInternshipReward.vue';
import TheInternshipTasks from './components/TheInternshipTasks.vue';
import { OIcon, OLink } from '@opensig/opendesign';
import IconOutlink from '~icons/app-new/icon-out-link.svg';
import internshipContent from '#content/internship';
import { useCommon } from '@/stores/common.js';
import { storeToRefs } from 'pinia';
import BannerLevel2 from '~@/components/BannerLevel2.vue';
import { useData } from 'vitepress';

const { isDark } = storeToRefs(useCommon());
const { frontmatter } = useData();
const data = internshipContent.zh;
</script>

<template>
  <BannerLevel2 :background-image="isDark && frontmatter.bannerImgDark ? frontmatter.bannerImgDark : frontmatter.bannerImg" />
  <AppSection :title="data.intro.title">
    <TheInternshipIntro />
  </AppSection>
  <AppSection :title="data.tasks.title">
    <TheInternshipTasks />
    <template #footer>
      <OLink class="view-all-tasks" variant="text" color="primary" :href="data.tasks.view_all_url" target="_blank" rel="noopener noreferrer">
        {{ data.tasks.view_all_text }}
        <template #suffix><OIcon><IconOutlink /></OIcon></template>
      </OLink>
    </template>
  </AppSection>
  <AppSection :title="data.reward.title">
    <TheInternshipReward />
  </AppSection>
  <AppSection :title="data.faq.title">
    <TheInternshipFaq />
  </AppSection>
  <AppSection :title="data.consult.title">
    <div class="internship-consult">
      <img :src="isDark ? data.consult.qr_code_dark : data.consult.qr_code_light" alt="qrcode" class="qrcode">
      <div>
        <p>{{ data.consult.tip }}</p>
        <p>{{ data.consult.contact_label }} <OLink :href="`mailto:${data.contact_email}`" color="primary">{{ data.contact_email }}</OLink></p>
      </div>
    </div>
  </AppSection>
</template>

<style scoped lang="scss">
.view-all-tasks {
  @include text1;
  @include respond('phone') {
    font-size: 14px;
    line-height: 22px;
  }
}

.o-icon svg {
  fill: currentColor;
}

.internship-consult {
  background-color: var(--o-color-fill2);
  border-radius: 4px;
  --padding: 32px;
  padding: var(--padding);
  --img-size: 160px;
  display: flex;
  align-items: center;
  @include text2;

  .qrcode {
    width: var(--img-size);
    height: var(--img-size);
    margin-right: var(--padding);
    @include respond('phone') {
      margin-right: 0;
      margin-bottom: var(--padding);
    }
  }

  @include respond('laptop_s') {
    --padding: 24px;
    --img-size: 120px;
  }
  @include respond('pad_h') {
    --padding: 16px;
    --img-size: 100px;
  }
  @include respond('pad_v') {
    --padding: 12px;
    --img-size: 100px;
  }
  @include respond('phone') {
    flex-direction: column;
    --padding: 12px;
    --img-size: 100px;
  }
}
</style>
