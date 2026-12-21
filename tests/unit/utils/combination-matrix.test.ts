import { describe, expect, it } from 'vitest';
import { CombinationMatrix, FilterSpecItemT } from '~@/utils/combination-matrix';

describe('CombinationMatrix constructor', () => {
  it('registers all options and auto-connects same-dimension options', () => {
    const matrix = new CombinationMatrix([
      { name: 'arch', options: ['A', 'B'] },
      { name: 'os', options: ['x', 'y', 'z'] },
    ]);

    // 同维度 = 替换选中项，互不约束：任一选中项下，同维度其余选项都应兼容
    expect(matrix.has(['A'], 'B')).toBe(true);
    expect(matrix.has(['B'], 'A')).toBe(true);
    expect(matrix.has(['x'], 'y')).toBe(true);
    expect(matrix.has(['z'], 'x')).toBe(true);

    // 跨维度无数据边时不兼容（同维度全连不产生跨维度边）
    expect(matrix.has(['A'], 'x')).toBe(false);
    expect(matrix.has(['x'], 'A')).toBe(false);
  });

  it('keeps the self bit so a selected option never disables itself', () => {
    const matrix = new CombinationMatrix([{ name: 'arch', options: ['A'] }]);
    expect(matrix.has(['A'], 'A')).toBe(true);
  });

  it('treats a duplicated option name as one shared node', () => {
    const matrix = new CombinationMatrix([
      { name: 'arch', options: ['shared', 'A'] },
      { name: 'os', options: ['shared', 'z'] },
    ]);

    // shared 在两维度各参与一次全连，行位图为两个维度的并集
    expect(matrix.has(['shared'], 'A')).toBe(true);
    expect(matrix.has(['shared'], 'z')).toBe(true);
    // A 只与 arch 维度同组相连，够不到 os 维度
    expect(matrix.has(['A'], 'z')).toBe(false);
  });

  it('accepts an empty spec list', () => {
    const matrix = new CombinationMatrix([]);
    expect(matrix.has([], 'anything')).toBe(false);
  });
});

describe('CombinationMatrix.addEdges', () => {
  it('connects two values as an undirected edge', () => {
    const matrix = new CombinationMatrix([
      { name: 'arch', options: ['A', 'B'] },
      { name: 'os', options: ['x'] },
    ]);
    matrix.addEdges('A', 'x');

    expect(matrix.has(['A'], 'x')).toBe(true);
    expect(matrix.has(['x'], 'A')).toBe(true);
    // B 没有指向 x 的边，选中 x 时 B 应被禁用
    expect(matrix.has(['x'], 'B')).toBe(false);
  });

  it('connects three or more values as a full clique', () => {
    const matrix = new CombinationMatrix([
      { name: 'arch', options: ['A'] },
      { name: 'os', options: ['x'] },
      { name: 'tool', options: ['t'] },
    ]);
    matrix.addEdges('A', 'x', 't');

    expect(matrix.has(['A', 'x'], 't')).toBe(true);
    expect(matrix.has(['x', 't'], 'A')).toBe(true);
    expect(matrix.has(['A', 't'], 'x')).toBe(true);
  });

  it('skips the whole group when any value is unregistered', () => {
    const matrix = new CombinationMatrix([
      { name: 'arch', options: ['A', 'B'] },
      { name: 'os', options: ['x'] },
    ]);

    matrix.addEdges('A', 'unknown', 'x'); // 含未登记值 → 整组无效
    expect(matrix.has(['A'], 'x')).toBe(false);

    matrix.addEdges('A', 'x'); // 合法调用立即生效
    expect(matrix.has(['A'], 'x')).toBe(true);
  });

  it('is idempotent for repeated groups', () => {
    const matrix = new CombinationMatrix([
      { name: 'arch', options: ['A'] },
      { name: 'os', options: ['x'] },
    ]);
    matrix.addEdges('A', 'x');
    matrix.addEdges('A', 'x');

    expect(matrix.has(['A'], 'x')).toBe(true);
    expect(matrix.has(['x'], 'A')).toBe(true);
  });
});

describe('CombinationMatrix.has', () => {
  const specs: FilterSpecItemT[] = [
    { name: 'arch', options: ['A', 'B'] },
    { name: 'os', options: ['x', 'y'] },
  ];

  it('returns false for unregistered options', () => {
    const matrix = new CombinationMatrix(specs);
    expect(matrix.has(['A'], 'nope')).toBe(false);
  });

  it('imposes no constraint when nothing is effectively selected', () => {
    const matrix = new CombinationMatrix(specs);
    // 交集单位元：空选中 / 未登记选中 / 非字符串选中都不产生约束
    expect(matrix.has([], 'A')).toBe(true);
    expect(matrix.has(['unregistered'], 'A')).toBe(true);
    expect(matrix.has(['', undefined], 'y')).toBe(true);
  });

  it('intersects the adjacency bitmaps of all selected options', () => {
    const matrix = new CombinationMatrix(specs);
    matrix.addEdges('A', 'x');
    matrix.addEdges('B', 'y');

    // 选中合法组合 A × x：候选必须同时与 A、x 相邻。
    // B 只提供 y、y 只挂在 B 上，都被排除；A 与 x 靠自环 + 组合边通过
    expect(matrix.has(['A', 'x'], 'B')).toBe(false);
    expect(matrix.has(['A', 'x'], 'y')).toBe(false);
    expect(matrix.has(['A', 'x'], 'A')).toBe(true);
    expect(matrix.has(['A', 'x'], 'x')).toBe(true);
  });
});

describe('SKU-like scenario: arch × os download matrix', () => {
  const specs: FilterSpecItemT[] = [
    { name: 'architecture', options: ['AArch64', 'x86_64'] },
    { name: 'os', options: ['openEuler 24.03 LTS', 'openEuler 22.03 LTS', 'Centos 7.6', 'Docker'] },
  ];
  // 独立真源：数据里真实存在的组合（AArch64 不提供 Centos 7.6）
  const combos: Array<[string, string]> = [
    ['AArch64', 'openEuler 24.03 LTS'],
    ['AArch64', 'openEuler 22.03 LTS'],
    ['AArch64', 'Docker'],
    ['x86_64', 'openEuler 24.03 LTS'],
    ['x86_64', 'openEuler 22.03 LTS'],
    ['x86_64', 'Centos 7.6'],
    ['x86_64', 'Docker'],
  ];

  const buildMatrix = () => {
    const matrix = new CombinationMatrix(specs);
    for (const [arch, os] of combos) {
      matrix.addEdges(arch, os);
    }
    return matrix;
  };

  // 期望禁用规则由 combos 直接推导，不经过被测实现：
  // 在合法选中 (A, O) 下——架构 A' 可选 ⟺ O ∈ combos(A')；OS O' 可选 ⟺ O' ∈ combos(A)
  const expectedAvailable = (arch: string, os: string) => {
    const avail = new Map<string, boolean>();
    for (const candidate of specs[0].options) {
      avail.set(candidate, combos.some(([a, o]) => a === candidate && o === os));
    }
    for (const candidate of specs[1].options) {
      avail.set(candidate, combos.some(([a, o]) => a === arch && o === candidate));
    }
    return avail;
  };

  it('matches the brute-force compatibility model for every valid state', () => {
    const matrix = buildMatrix();
    for (const [arch, os] of combos) {
      const selected = [arch, os];
      const expected = expectedAvailable(arch, os);
      for (const [candidate, available] of expected) {
        expect(matrix.has(selected, candidate), `state ${arch} × ${os}, candidate ${candidate}`).toBe(available);
      }
    }
  });

  it('always keeps both selected options available in a valid state', () => {
    const matrix = buildMatrix();
    for (const [arch, os] of combos) {
      expect(matrix.has([arch, os], arch)).toBe(true);
      expect(matrix.has([arch, os], os)).toBe(true);
    }
  });

  it('never lets a same-dimension switch land on an invalid combination', () => {
    // 从任一合法组合出发，has 为 true 的同维度候选切换后仍是合法组合
    const matrix = buildMatrix();
    const valid = new Set(combos.map(([a, o]) => `${a}|${o}`));
    for (const [arch, os] of combos) {
      for (const nextArch of specs[0].options) {
        if (matrix.has([arch, os], nextArch)) {
          expect(valid.has(`${nextArch}|${os}`), `arch ${arch}->${nextArch} with os ${os}`).toBe(true);
        }
      }
      for (const nextOs of specs[1].options) {
        if (matrix.has([arch, os], nextOs)) {
          expect(valid.has(`${arch}|${nextOs}`), `os ${os}->${nextOs} with arch ${arch}`).toBe(true);
        }
      }
    }
  });

  it('disables AArch64 while Centos 7.6 is selected', () => {
    const matrix = buildMatrix();
    expect(matrix.has(['x86_64', 'Centos 7.6'], 'AArch64')).toBe(false);
    expect(matrix.has(['x86_64', 'Centos 7.6'], 'x86_64')).toBe(true);
    // 同维度其余 OS 仍应可切换（星形 vs 全连接的回归钉）
    expect(matrix.has(['x86_64', 'Centos 7.6'], 'Docker')).toBe(true);
    expect(matrix.has(['x86_64', 'Centos 7.6'], 'openEuler 22.03 LTS')).toBe(true);
  });
});

describe('int32 bitmap boundary', () => {
  it('handles the 32nd node (bit 31, negative int32) correctly', () => {
    const archs = Array.from({ length: 16 }, (_, i) => `a${i}`);
    const oses = Array.from({ length: 16 }, (_, i) => `o${i}`); // o15 落在 bit 31
    const matrix = new CombinationMatrix([
      { name: 'arch', options: archs },
      { name: 'os', options: oses },
    ]);
    matrix.addEdges('a15', 'o0');
    matrix.addEdges('a0', 'o15');

    // 有效组合两侧互认
    expect(matrix.has(['a15', 'o0'], 'o15')).toBe(false); // a15 不提供 o15
    expect(matrix.has(['a0', 'o15'], 'o15')).toBe(true); // 选中项自环保底
    expect(matrix.has(['a0', 'o15'], 'a0')).toBe(true);
    expect(matrix.has(['a15', 'o0'], 'a0')).toBe(false); // a0 不提供 o0
    expect(matrix.has(['a15', 'o0'], 'a15')).toBe(true);
    // 同维度不受影响
    expect(matrix.has(['a15', 'o0'], 'o0')).toBe(true);
  });
});
