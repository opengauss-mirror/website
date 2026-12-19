<script setup lang="ts">
import { DataTableColumnT, DataTableSpanMethod, ODataTable, TableRowT } from '@opensig/opendesign';
import { defineComponent, useSlots } from 'vue';
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    data: TableRowT[];
    columns?: DataTableColumnT[];
    /** 树形数据时，用展开/收起，还是行合并（根据当前业务场景，行合并仅限首列）。 collapse：展开/收起，span：行合并 */
    childrenType?: 'collapse' | 'span';
  }>(),
  {
    childrenType: 'collapse',
  }
);

const emit = defineEmits<{
  (e: 'filterChange', v: { prop: string; value: (string | number)[] }): void;
}>();

const slots = useSlots();

const tableColumns = computed(() => {
  if (!props.columns) return [];
  return props.columns.map((col) => {
    // 收集 slots 渲染函数，转成 DataTableColumnT.formatter ，兼容 td_ 前缀
    const cellRenderFn = slots[col.key] || slots[`td_${col.key}`];
    if (typeof cellRenderFn === 'function') {
      return {
        ...col,
        formatter: (payload) => defineComponent({ render: () => cellRenderFn(payload) }),
      } as DataTableColumnT;
    }
    return col;
  });
});

const tableRef = ref();
const tableData = computed(() => {
  if (props.childrenType === 'collapse') {
    const setKey = (parentKey?: string | number) => (item: TableRowT, index: number): TableRowT => {
      if (item.children?.length) {
        return {
          key: parentKey !== undefined ? `${parentKey}_${index}` : `${index}`,
          ...item,
          children: item.children.map(setKey(index))
        };
      }
      return {
        key: parentKey !== undefined ? `${parentKey}_${index}` : `${index}`,
        ...item,
      };
    }
    return props.data.map(setKey());
  }
  return props.data.flatMap<TableRowT>((item) => {
    if (Array.isArray(item.children)) {
      const childrenLen = item.children.length;
      return item.children.map((child, index) => ({
        ...child,
        span: index === 0 ? { rowSpan: childrenLen, colSpan: 1 } : { rowSpan: 0, colSpan: 0 },
      }));
    }
    return item;
  });
});

const tableSpan: DataTableSpanMethod = ({ row, colIndex }) => {
  if (colIndex === 0) {
    return row.span ?? { rowSpan: 1, colSpan: 1 };
  }
};

const handleTableRef = (fn: (ref: any) => void) => {
  if (tableRef.value) fn(tableRef.value);
};

const onFilterChange = (payload: any) => {
  emit('filterChange', { prop: payload.key as string, value: payload.newVal as (string | number)[] });
};

defineExpose({
  handleTableRef,
});
</script>

<template>
  <ODataTable
    :class="{ 'is-span': childrenType === 'span' }"
    :columns="tableColumns"
    header-style="fill"
    :data="tableData"
    :span-method="tableSpan"
    @condition-update="onFilterChange"
  ></ODataTable>
</template>

<style lang="scss" scoped>
.o-table {
  --table-radius: var(--o-radius_control-xs);

  &.is-span {
    :deep(td.o-cell-first-col) {
      border-right: var(--table-border-width) solid var(--o-color-control4);
    }
  }
}
</style>
