/*
 * Copyright (c) 2026 Huawei Technologies Co., Ltd.
 * website is licensed under Mulan PSL v2.
 * You can use this software according to the terms and conditions of the Mulan PSL v2.
 * You may obtain a copy of Mulan PSL v2 at:
 *          http://license.coscl.org.cn/MulanPSL2
 * THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND,
 * EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
 * MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
 * See the Mulan PSL v2 for more details.
 */

/**
 * 多维度组合筛选（类 SKU）场景的选项邻接矩阵。
 *
 * 节点是各筛选维度的选项值（跨维度不可重名），边表示「可同选组合」，用法：
 * 1. 构造时传入维度规格（各维度全部选项），同维度选项自动全连接——同维度切换是
 *    替换选中项而非叠加组合，全连接使本维度不产生互相禁用；
 * 2. 跨维度按数据中实际存在的组合加边，如 addEdges(architecture, os)；
 * 3. has(selected, option) 对各选中项的邻接位图取交集，
 *    option 与全部选中项（含自身）都兼容才为 true，用于渲染筛选项的可选/禁用态。
 *
 * 位图为 int32，节点总数（各维度选项数之和）须 ≤ 32，超出会位回绕串位。
 */

/** 单个筛选维度：维度名 + 该维度的全部选项值 */
export interface FilterSpecItemT {
  name: string;
  options: string[];
}

export class CombinationMatrix {
  /** 选项值 -> 行列索引 */
  private index = new Map<string, number>();
  /** 每行一个 int32 位图，rows[i] 的第 j 位表示 i 与 j 是否相连 */
  private rows: number[] = [];

  /**
   * @param specs 各筛选维度，同维度选项自动两两全连
   */
  constructor(specs: FilterSpecItemT[]) {
    for (const { options } of specs) {
      for (const name of options) {
        if (!this.index.has(name)) {
          this.index.set(name, this.rows.length);
          this.rows.push(0);
        }
      }
      this.addEdges(...options);
    }
  }

  /**
   * 在 vals 之间建立全连接（二元调用即加一条无向边）
   * @param vals 选项值组，含未登记值时整组跳过
   */
  addEdges(...vals: string[]) {
    const idxs: number[] = [];
    for (const v of vals) {
      const i = this.index.get(v);
      if (i === undefined) return;
      idxs.push(i);
    }

    // 行位图即各邻接位的并集：整组 bit 合成一个掩码后逐行 OR 一次，
    // 与两两加边等价，复杂度从 O(k²) 次写位降到 O(k)
    const mask = idxs.reduce((m, i) => m | (1 << i), 0);
    for (const i of idxs) {
      this.rows[i] |= mask;
    }
  }

  /**
   * 判断 option 能否与全部选中项同时组合
   * @param selected 当前选中项（空值 / 未登记值不参与约束）
   * @param option 待判断的选项值
   */
  has(selected: Array<string | undefined>, option: string): boolean {
    const checkIndex = this.index.get(option);
    if (checkIndex === undefined) return false;
    let res = -1; // 全 1 位图：交集的单位元，无有效选中项时不产生任何约束
    for (const name of selected) {
      const rowIndex = typeof name === 'string' ? this.index.get(name) : undefined;
      if (rowIndex === undefined) continue;
      res &= this.rows[rowIndex];
    }
    return (res & (1 << checkIndex)) !== 0;
  }
}
