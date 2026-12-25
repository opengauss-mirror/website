<script setup lang="ts">
import { OCard, OIcon, OLink } from '@opensig/opendesign';
import IconOutlink from '~icons/app-new/icon-out-link.svg';
import internshipContent from '#content/internship';

const data = internshipContent.zh;
const internshipTasks = data.tasks.list;
</script>

<template>
  <div class="internship-tasks">
    <OCard class="internship-task-item" v-for="item in internshipTasks" :key="item.title" :title="item.title" hoverable>
      <p class="internship-task-item-desc">{{ item.desc }}</p>
      <OLink variant="text" color="primary" :href="item.url" target="_blank" rel="noopener noreferrer">
        <template #suffix
          ><OIcon><IconOutlink /></OIcon
        ></template>
        {{ data.tasks.link_text }}
      </OLink>
    </OCard>
  </div>
</template>

<style lang="scss" scoped>
.internship-tasks {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  --card-padding: 24px 32px;
  
  @include respond('laptop_s') {
    --card-padding: 16px 24px;
  }

  @include respond('pad_h') {
    gap: 16px;
    --card-padding: 12px 16px;
  }

  @include respond('<=pad_v') {
    gap: 12px;
    --card-padding: 12px 12px;
    grid-template-columns: 1fr;
  }
}

:deep(.o-card-title) {
  font-weight: 600;
}

.internship-task-item {
  --card-main-padding: var(--card-padding);
  --link-margin-top: 24px;

  .o-link {
    margin-top: var(--link-margin-top);
    display: inline-flex;
    align-items: center;
    @include text1;

    @include respond('phone') {
      font-size: 14px;
      line-height: 22px;
    }
  }

  @include respond('laptop_s') {
    --link-margin-top: 20px;
  }

  @include respond('<=pad') {
    --link-margin-top: 16px;
  }

  .o-icon {
    svg {
      fill: currentColor;
    }
  }
}

.internship-task-item-title {
  font-weight: 600;
  @include h3;
}

.internship-task-item-desc {
  margin-top: 8px;
  color: var(--o-color-info3);
  @include text1;
  @include respond('phone') {
    font-size: 14px;
    line-height: 22px;
  }
}
</style>
