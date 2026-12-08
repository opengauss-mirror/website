<script setup lang="ts">
import { computed } from 'vue';

import { useCommon } from '@/stores/common';

import floorImg from '../img/floor-img.png';

defineProps({
  guestData: {
    type: Object,
    required: true,
    default: () => null,
  },
});

const commonStore = useCommon();
const isLight = computed(() => (commonStore.theme === 'light' ? true : false));
</script>

<template>
  <div class="summit-guests" data-cms="guests">
    <h2 class="title-box" :class="{ 'title-box-dark': !isLight }">
      <p class="title-bg" data-cms="guests.title_bg">{{ guestData.title_bg }}</p>
      <p class="title" data-cms="guests.title">{{ guestData.title }}</p>
      <img class="floor-img" :src="floorImg" alt="" />
    </h2>
    <ul class="guest-list" data-cms="guests.list">
      <li v-for="(item, index) in guestData.list" :key="item.name" class="guest-item" :data-cms="`guests.list[${index}]`">
        <img class="guest-avatar" :src="item.avatar" :alt="item.name" :data-cms="`guests.list[${index}].avatar`" />
        <p class="guest-name" :data-cms="`guests.list[${index}].name`">{{ item.name }}</p>
        <p class="guest-post" :data-cms="`guests.list[${index}].post`">{{ item.post }}</p>
      </li>
    </ul>
  </div>
</template>

<style lang="scss" scoped>
.summit-guests {
  margin-top: 44px;
  @media (max-width: 767px) {
    margin-top: 31px;
  }
}

// PC 为 1488 / 4 = 372 等宽四列；<=840px 改为 2 行 2 列
.guest-list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin-top: var(--o-r-gap-7);
  @include respond('<=pad_v') {
    grid-template-columns: repeat(2, 1fr);
    row-gap: 20px;
  }
}

.guest-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.guest-avatar {
  width: 120px;
  height: 120px;
  object-fit: cover;
}

.guest-name {
  width: 100%;
  margin-top: var(--o-gap-2);
  font-size: var(--o-r-font_size-text1);
  line-height: var(--o-r-line_height-text1);
  font-weight: 500;
  color: var(--o-color-info1);
  text-align: center;
}

.guest-post {
  width: 100%;
  margin-top: var(--o-gap-2);
  font-size: var(--o-r-font_size-tip1);
  line-height: var(--o-r-line_height-tip1);
  font-weight: 400;
  color: var(--o-color-info1);
  text-align: center;
}
</style>
