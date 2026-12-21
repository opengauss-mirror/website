<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useData } from 'vitepress';
import { useMessage } from '@opensig/opendesign';
import { MeetingGroupType, OMeetingCalendar } from '@opendesign-plus/components';

import { useLocale } from '~@/composables/useLocale';
import { getMeetingDateListApi, getSigList } from '~@/api/api-sig';
import { getGroupInfosApi, getMeetingListApi } from '@/api/api-meeting';
import { doLogin, getUserAuth } from '@/shared/login';
import { windowOpen } from '@/shared/utils';
import type { GroupItemT } from '@/shared/@types/type-meeting';
import { listData as eventsListData } from '~@/data/events/content-bridge';
import summitData from '~@/data/summit';
import { toCalendarEvents, toCalendarSummits } from './calendar-data';
import AppSection from '~@/components/AppSection.vue';

const { lang } = useData();
const { t } = useLocale();
const message = useMessage(null);

// --------------------活动 / 峰会本地数据 -> 组件数据格式-----------------------------
const eventList = computed(() => {
  return toCalendarEvents(lang.value === 'zh' ? eventsListData.zh : eventsListData.en);
});

const summitList = computed(() => toCalendarSummits(summitData));

// --------------------OMeetingCalendar 数据请求-----------------------------
// 组件内部对 getDateListRequest 等请求不做异常捕获，这里统一兜底返回空列表
const getDateListRequest = async (date: string, group: string): Promise<string[]> => {
  try {
    return (await getMeetingDateListApi(date, group)) || [];
  } catch {
    return [];
  }
};

const getMeetingListRequest = async (date: string, group: string) => {
  try {
    return (await getMeetingListApi(date, group || '')) || [];
  } catch {
    return [];
  }
};

const getSummitListRequest = async (date: string) => {
  return summitList.value.filter((item) => item.dates?.includes(date));
};

const getSummitDatesRequest = async () => {
  return [...new Set(summitList.value.flatMap((item) => item.dates || []))];
};

const getEventsListRequest = async (date: string) => {
  return eventList.value.filter((item) => item.start_date === date);
};

const getEventsDatesRequest = async () => {
  return eventList.value.map((item) => item.start_date);
};

// --------------------SIG 组筛选项-----------------------------
const groups = ref<string[]>([]);
const getGroups = async () => {
  try {
    const res = await getSigList();
    groups.value = (res?.data ?? []).map((v: { name?: string }) => v.name).filter(Boolean);
  } catch {
    groups.value = [];
  }
};

onMounted(() => {
  getGroups();
});

// --------------------创建会议-----------------------------
const { csrfToken } = getUserAuth();
const userSigs = ref<GroupItemT[]>([]);

const getSigData = async () => {
  if (userSigs.value.length) {
    return;
  }
  try {
    userSigs.value = (await getGroupInfosApi()) || [];
  } catch {
    userSigs.value = [];
  }
};

const toCreateMeeting = async () => {
  if (!csrfToken) {
    doLogin();
    return;
  }
  await getSigData();
  if (!userSigs.value.length) {
    message.warning({
      content: t('home.HOME_CALENDAR.LOGIN_TEXT'),
    });
    return;
  }
  const language = lang.value === 'zh' ? 'zh' : 'en';
  windowOpen(`${import.meta.env.VITE_MAIN_DOMAIN_URL}/${language}/my/create-meeting`, '_blank');
};
</script>
<template>
  <AppSection :title="t('home.HOME_CALENDAR.developerCalendar')" id="calendar" class="home-calendar">
    <OMeetingCalendar
      :get-date-list-request="getDateListRequest"
      :get-meeting-list-request="getMeetingListRequest"
      :get-summit-list-request="getSummitListRequest"
      :get-summit-dates-request="getSummitDatesRequest"
      :get-events-list-request="getEventsListRequest"
      :get-events-dates-request="getEventsDatesRequest"
      :group-type="MeetingGroupType.SIG"
      :groups="groups"
      :show-desc="true"
      :replay-path="null"
      @create="toCreateMeeting"
    >
    </OMeetingCalendar>
  </AppSection>
</template>
