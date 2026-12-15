<script setup lang="ts">
import { ref, onMounted, watch, computed, useTemplateRef } from 'vue';
import { useData } from 'vitepress';

import { v4 as uniqueId } from 'uuid';

import floorImg from '../img/floor-img.png';
import { VHALLYUN_URL } from '@/data/url-config';
import { useElementSize, useWindowSize, watchDebounced } from '@vueuse/core';

const { lang } = useData();

/** 单个直播间，字段对应 zh.yaml 的 live.list[] */
interface RenderData {
  live_id?: string;
  name?: string;
  time?: string;
  /** 直播间访问令牌，作为 token 查询参数拼进播放地址 */
  token?: string;
}

/** 会议直播楼层数据 */
interface LiveDataT {
  title: string;
  /** 标题背景英文水印 */
  title_bg: string;
  list: RenderData[];
}

const props = defineProps<{
  liveData: LiveDataT;
}>();

const { width: screenWidth, height: screenHeight } = useWindowSize();

const liveUrl = ref('');

// 宽度变动时刷新 iframe
const summitLiveSectionRef = useTemplateRef('summitLiveSectionRef');
const { width: sectionWidth } = useElementSize(summitLiveSectionRef);
watchDebounced(
  sectionWidth,
  () => {
    const url = new URL(liveUrl.value);
    url.searchParams.set('_t', String(Date.now())); // 追加时间戳避免缓存/无变化不刷新 [0.6.8]
    liveUrl.value = url.toString();
  },
  { debounce: 500 }
);

const renderData = props.liveData.list;
const roomId = ref(0);
const setLiveRoom = (item: RenderData, index: number): void => {
  roomId.value = index;
  changeLiveUrl(item);
};

const createUserId = () => {
  let userId = uniqueId();
  if (typeof window !== 'undefined' && localStorage.getItem('oa-openGauss-client')) {
    userId = JSON.parse(localStorage.getItem('oa-openGauss-client') || '')?.value?.id;
  }

  return userId;
};
const changeLiveUrl = (item: RenderData) => {
  liveUrl.value = `${VHALLYUN_URL}/v2/watch/${item.live_id}?lang=zh&landScape=true&thirdId=${createUserId()}&token=${item.token || ''}&_t=${Date.now()}`;
};

// iframe 实际宽度（取不到时退化为屏幕宽度）
const getIframeWidth = (): number => sectionWidth.value || screenWidth.value;
// 未开播/已结束：可见区域高度 = 16:9 视频区 + 2px 缓冲。
// 移动版页面此状态下播放区下方是空白的 bottombox/ques-wrapper 占位元素（跨域无法 display:none），
// 通过外层容器裁剪隐藏：iframe 拉高到一屏让内部弹性占满（无内部滚动条），可见区域只保留视频区
const getIdleHeight = (): number => Math.ceil((getIframeWidth() * 9) / 16) + 2;
// 可见区域高度（外层裁剪容器）：直播中/回放中与 iframe 等高；未开播/已结束只保留 16:9 视频区

// 移动版横屏比例判定：宽 ≥ 高*0.75（非明显竖屏）时移动版页面为横屏布局（播放区撑满、互动区在侧边/浮层）
const isLandscapeRatio = (): boolean =>
  getIframeWidth() >= screenHeight.value * 0.75;

// 移动版直播中/回放中：横屏比例下 = 16:9 * 宽 + 60（播放区下方的控制/投票操作条，对应文档公式 +60）；
// 竖屏比例下一屏（视频区在上、互动区在下）
const getMobileLiveHeight = (): number =>
  isLandscapeRatio()
    ? Math.ceil((getIframeWidth() * 9) / 16) + 60
    : Math.round(window.innerHeight);


const livePostHeight = ref('');
const liveState = ref(0);

const videoBoxHeight = computed(() => {
  if (sectionWidth.value >= 1200) {
    return 'auto';
  }
  return (liveState.value === 1 || liveState.value === 3
    ? getMobileLiveHeight()
    : getIdleHeight()) + 'px';
});


// PC 版页面兜底公式（与对面 playerBoxH 的宽度计算一致，用实际嵌入宽度）：
// 直播中/回放中 = (宽度 - 352) / 16 * 9 + 48 + 60；未开播/已结束 = 宽度 / 16 * 9 + 48
const getPcFallbackHeight = (state: number): number => {
  const width = sectionWidth.value;
  return state === 1 || state === 3
    ? Math.ceil(((width - 352) / 16) * 9 + 48 + 60)
    : Math.ceil((width / 16) * 9 + 48);
};

const height = computed(() => {
  let h;
  if (livePostHeight.value.endsWith('px')) { // 采用 postmessage 接收的高度
    h = parseInt(livePostHeight.value.slice(0, -2));
  } else if (sectionWidth.value > 1200) { // 是 auto ，根据状态自算高度
    h = getPcFallbackHeight(liveState.value);
  } else { // 是移动端且没上报高度，用手机一屏的高度
    h = screenHeight.value;
  }
  return h;
});


const registerMessageEvent = () => {
  window.addEventListener(
    'message',
    function (event) {
      let data: any;
      try {
        data = JSON.parse(event.data);
      } catch {
        data = event.data;
      }

      if (data.name === 'setIframeHeight' || data.name === 'setMobIframeHeight') {
        livePostHeight.value = data.height;
      }
      if (data.name === 'roomStatue') {
        liveState.value = data.state;
      }
    },
    false
  );
};

onMounted(async () => {
  changeLiveUrl(renderData[0]);
  registerMessageEvent();
});

const liveRoom = ref(renderData[0].name);
watch(
  lang,
  () => {
    liveRoom.value = renderData[0].name;
  },
  {
    immediate: true,
  }
);

const changeLive = (val: string): void => {
  const item = renderData.find((it) => it.live_id === val);
  if (item) changeLiveUrl(item);
};
</script>

<template>
  <div ref="summitLiveSectionRef" class="summit-live">
    <h2 class="title-box">
      <p class="title-bg">{{ liveData.title_bg }}</p>
      <p class="title">{{ liveData.title }}</p>
      <img class="floor-img" :src="floorImg" alt="" />
    </h2>
    <ClientOnly>
      <div class="select-room">
        <OSelect v-model="liveRoom" clearable filterable @change="changeLive">
          <OOption v-for="item in renderData" :key="item.live_id" :label="item.name" :value="item.live_id" />
        </OSelect>
      </div>
      
      <div
        class="live-room-video-box"
        :style="{ height: videoBoxHeight }"
      >
        <iframe
          :height="height"
          allow="camera *;microphone *;"
          border="0"
          scolling="no"
          :src="liveUrl"
          allowfullscreen="true"
          webkitallowfullscreen="true"
          mozallowfullscreen="true"
          class="live-video"
        ></iframe>
      </div>
      <div class="live-room-web">
        <div class="live-room-web-itembox live-btn">
          <div
            v-for="(item, index) in renderData"
            :key="item.live_id"
            :class="['link', roomId === index ? 'link-active' : '', index === 0 ? 'link-main' : ' ']"
            @click="setLiveRoom(item, index)"
          >
            <p class="name">{{ item.name }}</p>
          </div>
        </div>
      </div>
    </ClientOnly>
  </div>
</template>

<style scoped lang="scss">
.select-room {
  display: none;
  :deep(.e-select) {
    width: 100%;
    .el-input {
      height: 48px;
    }
  }
  @media (max-width: 1100px) {
    display: block;
    margin-top: var(--e-spacing-h5);
  }
}
@include in-dark {
  .summit-live {
    --live-change-btn-bg: linear-gradient(180deg, #26193A 0%, #171717 100%);

    .live-room-web .live-room-web-itembox .link-active {
      background-image: url('../img/live-active-dark.png');
    }
  }
}
.summit-live {
  --live-change-btn-bg: linear-gradient(180deg, rgb(249.51, 245.73, 255) 0%, #fff 100%);
  margin-top: var(--o-r-gap-10);
  .live-room-video-box {
    width: 100%;
    margin: var(--o-r-gap-7) 0;
    overflow: hidden;
  }
  .live-video {
    width: 100%;
    display: block;
    border: none;
  }
  .live-room-web {
    display: block;
    @media (max-width: 1100px) {
      display: none;
    }
    .live-room-web-itembox {
      display: flex;
      flex-direction: row;
      width: 100%;
      flex-wrap: wrap;
      justify-content: space-between;
      &.live-btn {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 24px 32px;
        width: 100%;
        .link-main {
          grid-column: 1 / 3;
        }
      }
      .link {
        flex: 1;
        padding: var(--e-spacing-h6) 0;
        cursor: pointer;
        background: var(--live-change-btn-bg);
        height: 94px;
        text-align: center;
        display: grid;
        align-items: center;
        border-radius: 4px;
        p {
          color: var(--e-color-text1);
          font-size: var(--e-font-size-h7);
          line-height: var(--e-line-height-h7);
        }

        &:hover {
          box-shadow: var(--e-shadow-l2_hover);
        }
      }

      .link-active {
        background-image: url('../img/live-active.png');
        background-size: cover;
        background-repeat: no-repeat;
        background-position: right top;
        border: none;
      }
    }
  }
}
</style>
