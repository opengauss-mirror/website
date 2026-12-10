<script lang="ts" setup>
import { computed } from 'vue';
import { useCommon } from '@/stores/common';
import floorImg from '../img/floor-img.png';

defineProps({
  partnerData: {
    type: Object,
    required: true,
    default: () => {
      return {
        content: [],
      };
    },
  },
});

const commonStore = useCommon();
const isLight = computed(() => (commonStore.theme === 'light' ? true : false));

// 区块标题与英文水印属呈现层装饰，固化在组件内（2026-12-10 从数据撤回，
// 不需要内容侧编辑；编辑站的区块显示名来自 yaml 头部注释，不受影响）
const TITLE = '共建单位';
const TITLE_BG = 'COLLABORATOR';
</script>

<template>
  <div class="summit-partner" data-cms="partner">
    <h2 class="title-box" :class="{ 'title-box-dark': !isLight }">
      <p class="title-bg">{{ TITLE_BG }}</p>
      <p class="title">{{ TITLE }}</p>
      <img class="floor-img" :src="floorImg" alt="" />
    </h2>
    <div class="partner" data-cms="partner.content">
      <div v-for="(item, index) in partnerData.content" :key="item.title" class="content-item" :data-cms="`partner.content[${index}]`">
        <h3 class="item-title" :data-cms="`partner.content[${index}].title`">{{ item.title }}</h3>
        <div class="item-name" :data-cms="`partner.content[${index}].name`">
          <p class="item-name-text" v-for="itemName in item.name.split('\n')" :key="itemName">
            {{ itemName }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.summit-partner {
  margin-top: 44px;
  @media (max-width: 767px) {
    margin-top: 31px;
  }
}
.partner {
  background-color: var(--e-color-bg2);
  margin-top: var(--e-spacing-h2);
  padding: 24px 32px;
  .content-item {
    padding: 16px 8px;
    & + .content-item {
      border-top: 1px solid var(--e-color-border2);
    }
    .item-title {
      color: var(--o-color-info1);
      font-weight: 500;
      @include h3;
    }
    .item-name {
      margin-top: var(--e-spacing-h8);
      .item-name-text {
        font-weight: 400;
        color: var(--o-color-info3);
        @include text2;
      }
    }
  }
}

@include respond('<=pad') {
  .partner {
    padding: 16px 24px;
    margin-top: 24px;
  }
}
@include respond('<=pad_v') {
  .partner {
    padding: 10px 16px;
    margin-top: 16px;
    .content-item {
      padding: 6px 0;
      .item-title {
        @include text2;
      }
      .item-name {
        margin-top: 4px;
        .item-name-text {
          @include text1;
        }
      }
    }
  }
}
</style>
