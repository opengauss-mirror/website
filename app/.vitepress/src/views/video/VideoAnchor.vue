<script lang="ts" setup>
import { PropType, onMounted, onUnmounted, ref, nextTick } from 'vue';

interface NavItemT {
  key: string;
  name: string;
}

const props = defineProps({
  target: {
    type: Object as PropType<HTMLElement>,
    default: () => {},
  },
  list: {
    type: Array<NavItemT>,
    default: () => [],
  },
  currentIndex: {
    type: Number,
    default: 0,
  },
});

const emits = defineEmits(['update:currentIndex']);

const left = ref('0');
const top = ref('0');

const updatePosition = () => {
  if (props.target) {
    const rect = props.target.getBoundingClientRect();
    left.value = `${rect.left + rect.width + 24}px`;
    top.value = `${rect.top < 104 ? 104 : rect.top}px`;
  }
};

// 滚动到指定位置
let scrolling = false;
let scrollTimer = 0;
const scrollToTarget = (id: string) => {
  const el = document.body.querySelector(id) as HTMLElement;
  if (!el) return;
  // 根滚动元素被滚动时其自身 rect.top 恒为 -scrollTop，不能再用「元素 rect.top 减容器 rect.top」换算偏移（会把当前滚动量重复计入，导致目标越算越向下）
  const y = window.scrollY + el.getBoundingClientRect().top - 100;
  window.scrollTo({
    top: y,
    behavior: 'smooth',
  });
};

const onClick = (index: number, key: string) => {
  scrolling = true;
  emits('update:currentIndex', index);
  scrollToTarget(`#${key}`);
  // 平滑滚动约 500ms，期间抑制滚动监听对高亮位的回写；计时随每次点击重置
  window.clearTimeout(scrollTimer);
  scrollTimer = window.setTimeout(() => {
    scrolling = false;
  }, 800);
};

// 滚动激活导航
const onScrollTop = () => {
  updatePosition();

  if (scrolling) {
    return;
  }

  const activeList: Array<number> = [];
  props.list.forEach((item: NavItemT, index: number) => {
    const el = document.body.querySelector(`#${item.key}`) as HTMLElement;
    if (el && el.getBoundingClientRect().top < 200) {
      activeList.push(index);
    }
  });

  if (activeList.length) {
    emits('update:currentIndex', activeList[activeList.length - 1]);
  }
};

// 窗口位置变化
const onResize = () => {
  updatePosition();
};

// 监听/移除事件（页面根滚动事件在 Chromium 下不会派发到根元素，监听目标用 window）
onMounted(() => {
  window.addEventListener('resize', onResize);
  window.addEventListener('scroll', onScrollTop, { passive: true });
  nextTick(() => {
    updatePosition();
  });
});

onUnmounted(() => {
  window.removeEventListener('scroll', onScrollTop);
  window.removeEventListener('resize', onResize);
  window.clearTimeout(scrollTimer);
});
</script>

<template>
  <ul class="title-nav">
    <li v-for="(item, index) in list" :key="index" :class="index === currentIndex ? 'active' : ''" @click="onClick(index, item.key)">
      <a rel="noopener noreferrer">
        {{ item.name }}
      </a>
    </li>
  </ul>
</template>

<style lang="scss" scoped>
.title-nav {
  position: fixed;
  cursor: pointer;
  left: v-bind(left);
  top: v-bind(top);
  z-index: 2;
  display: block;
  @media screen and (max-width: 1800px) {
    display: none;
  }
  li {
    width: 100%;
    padding: 8px 16px;
    border-left: 1px solid var(--e-color-border2);
    a {
      color: var(--e-color-text4);
      font-size: var(--e-font-size-text);
      line-height: var(--e-line-height-text);
    }
  }
  .active {
    border-left: 1px solid var(--e-color-brand1);
    a {
      color: var(--e-color-brand1);
    }
  }
}
</style>
