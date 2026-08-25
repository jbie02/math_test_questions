import type { KnowledgeNode } from '../types'

// 高中数学四级知识点树（基于新课标人教A版教材体系）
export const knowledgeTree: KnowledgeNode[] = [
  {
    id: 'kp-1',
    name: '集合与常用逻辑用语',
    level: 1,
    children: [
      {
        id: 'kp-1-1',
        name: '集合',
        level: 2,
        children: [
          {
            id: 'kp-1-1-1',
            name: '集合的概念与表示',
            level: 3,
            children: [
              { id: 'kp-1-1-1-1', name: '集合的概念', level: 4 },
              { id: 'kp-1-1-1-2', name: '集合的表示法', level: 4 },
              { id: 'kp-1-1-1-3', name: '元素与集合的关系', level: 4 },
            ],
          },
          {
            id: 'kp-1-1-2',
            name: '集合间的基本关系',
            level: 3,
            children: [
              { id: 'kp-1-1-2-1', name: '子集与真子集', level: 4 },
              { id: 'kp-1-1-2-2', name: '集合相等', level: 4 },
              { id: 'kp-1-1-2-3', name: '空集', level: 4 },
            ],
          },
          {
            id: 'kp-1-1-3',
            name: '集合的基本运算',
            level: 3,
            children: [
              { id: 'kp-1-1-3-1', name: '交集', level: 4 },
              { id: 'kp-1-1-3-2', name: '并集', level: 4 },
              { id: 'kp-1-1-3-3', name: '补集', level: 4 },
              { id: 'kp-1-1-3-4', name: '集合运算的综合应用', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-1-2',
        name: '常用逻辑用语',
        level: 2,
        children: [
          {
            id: 'kp-1-2-1',
            name: '充分条件与必要条件',
            level: 3,
            children: [
              { id: 'kp-1-2-1-1', name: '充分条件', level: 4 },
              { id: 'kp-1-2-1-2', name: '必要条件', level: 4 },
              { id: 'kp-1-2-1-3', name: '充要条件', level: 4 },
            ],
          },
          {
            id: 'kp-1-2-2',
            name: '全称量词与存在量词',
            level: 3,
            children: [
              { id: 'kp-1-2-2-1', name: '全称量词命题', level: 4 },
              { id: 'kp-1-2-2-2', name: '存在量词命题', level: 4 },
              { id: 'kp-1-2-2-3', name: '命题的否定', level: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'kp-2',
    name: '函数与导数',
    level: 1,
    children: [
      {
        id: 'kp-2-1',
        name: '函数概念与基本初等函数',
        level: 2,
        children: [
          {
            id: 'kp-2-1-1',
            name: '函数的概念及其表示',
            level: 3,
            children: [
              { id: 'kp-2-1-1-1', name: '函数的定义', level: 4 },
              { id: 'kp-2-1-1-2', name: '定义域与值域', level: 4 },
              { id: 'kp-2-1-1-3', name: '函数的表示法', level: 4 },
              { id: 'kp-2-1-1-4', name: '分段函数', level: 4 },
              { id: 'kp-2-1-1-5', name: '映射', level: 4 },
            ],
          },
          {
            id: 'kp-2-1-2',
            name: '函数的基本性质',
            level: 3,
            children: [
              { id: 'kp-2-1-2-1', name: '单调性', level: 4 },
              { id: 'kp-2-1-2-2', name: '奇偶性', level: 4 },
              { id: 'kp-2-1-2-3', name: '周期性', level: 4 },
              { id: 'kp-2-1-2-4', name: '对称性', level: 4 },
              { id: 'kp-2-1-2-5', name: '函数性质的综合应用', level: 4 },
            ],
          },
          {
            id: 'kp-2-1-3',
            name: '二次函数',
            level: 3,
            children: [
              { id: 'kp-2-1-3-1', name: '二次函数的图像', level: 4 },
              { id: 'kp-2-1-3-2', name: '二次函数的性质', level: 4 },
              { id: 'kp-2-1-3-3', name: '二次函数的最值', level: 4 },
              { id: 'kp-2-1-3-4', name: '二次方程根的分布', level: 4 },
            ],
          },
          {
            id: 'kp-2-1-4',
            name: '指数与指数函数',
            level: 3,
            children: [
              { id: 'kp-2-1-4-1', name: '指数幂的运算', level: 4 },
              { id: 'kp-2-1-4-2', name: '指数函数的图像', level: 4 },
              { id: 'kp-2-1-4-3', name: '指数函数的性质', level: 4 },
            ],
          },
          {
            id: 'kp-2-1-5',
            name: '对数与对数函数',
            level: 3,
            children: [
              { id: 'kp-2-1-5-1', name: '对数的运算', level: 4 },
              { id: 'kp-2-1-5-2', name: '对数函数的图像', level: 4 },
              { id: 'kp-2-1-5-3', name: '对数函数的性质', level: 4 },
              { id: 'kp-2-1-5-4', name: '反函数', level: 4 },
            ],
          },
          {
            id: 'kp-2-1-6',
            name: '幂函数',
            level: 3,
            children: [
              { id: 'kp-2-1-6-1', name: '幂函数的定义', level: 4 },
              { id: 'kp-2-1-6-2', name: '幂函数的图像与性质', level: 4 },
            ],
          },
          {
            id: 'kp-2-1-7',
            name: '函数的应用',
            level: 3,
            children: [
              { id: 'kp-2-1-7-1', name: '函数零点', level: 4 },
              { id: 'kp-2-1-7-2', name: '二分法', level: 4 },
              { id: 'kp-2-1-7-3', name: '函数模型的应用', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-2-2',
        name: '导数及其应用',
        level: 2,
        children: [
          {
            id: 'kp-2-2-1',
            name: '导数的概念与计算',
            level: 3,
            children: [
              { id: 'kp-2-2-1-1', name: '导数的概念', level: 4 },
              { id: 'kp-2-2-1-2', name: '导数的几何意义', level: 4 },
              { id: 'kp-2-2-1-3', name: '基本初等函数的导数', level: 4 },
              { id: 'kp-2-2-1-4', name: '导数的四则运算法则', level: 4 },
              { id: 'kp-2-2-1-5', name: '复合函数求导', level: 4 },
            ],
          },
          {
            id: 'kp-2-2-2',
            name: '导数的应用',
            level: 3,
            children: [
              { id: 'kp-2-2-2-1', name: '单调性与导数', level: 4 },
              { id: 'kp-2-2-2-2', name: '极值与导数', level: 4 },
              { id: 'kp-2-2-2-3', name: '最值与导数', level: 4 },
              { id: 'kp-2-2-2-4', name: '导数与零点问题', level: 4 },
              { id: 'kp-2-2-2-5', name: '导数与不等式证明', level: 4 },
              { id: 'kp-2-2-2-6', name: '导数与优化问题', level: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'kp-3',
    name: '三角函数与解三角形',
    level: 1,
    children: [
      {
        id: 'kp-3-1',
        name: '三角函数',
        level: 2,
        children: [
          {
            id: 'kp-3-1-1',
            name: '任意角与弧度制',
            level: 3,
            children: [
              { id: 'kp-3-1-1-1', name: '任意角', level: 4 },
              { id: 'kp-3-1-1-2', name: '弧度制', level: 4 },
              { id: 'kp-3-1-1-3', name: '扇形面积与弧长公式', level: 4 },
            ],
          },
          {
            id: 'kp-3-1-2',
            name: '三角函数的定义',
            level: 3,
            children: [
              { id: 'kp-3-1-2-1', name: '三角函数的定义', level: 4 },
              { id: 'kp-3-1-2-2', name: '同角三角函数关系', level: 4 },
              { id: 'kp-3-1-2-3', name: '诱导公式', level: 4 },
            ],
          },
          {
            id: 'kp-3-1-3',
            name: '三角函数的图像与性质',
            level: 3,
            children: [
              { id: 'kp-3-1-3-1', name: '正弦函数的图像与性质', level: 4 },
              { id: 'kp-3-1-3-2', name: '余弦函数的图像与性质', level: 4 },
              { id: 'kp-3-1-3-3', name: '正切函数的图像与性质', level: 4 },
              { id: 'kp-3-1-3-4', name: '函数y=Asin(wx+phi)', level: 4 },
            ],
          },
          {
            id: 'kp-3-1-4',
            name: '三角恒等变换',
            level: 3,
            children: [
              { id: 'kp-3-1-4-1', name: '两角和与差公式', level: 4 },
              { id: 'kp-3-1-4-2', name: '二倍角公式', level: 4 },
              { id: 'kp-3-1-4-3', name: '半角公式', level: 4 },
              { id: 'kp-3-1-4-4', name: '辅助角公式', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-3-2',
        name: '解三角形',
        level: 2,
        children: [
          {
            id: 'kp-3-2-1',
            name: '正弦定理与余弦定理',
            level: 3,
            children: [
              { id: 'kp-3-2-1-1', name: '正弦定理', level: 4 },
              { id: 'kp-3-2-1-2', name: '余弦定理', level: 4 },
              { id: 'kp-3-2-1-3', name: '三角形面积公式', level: 4 },
            ],
          },
          {
            id: 'kp-3-2-2',
            name: '解三角形的应用',
            level: 3,
            children: [
              { id: 'kp-3-2-2-1', name: '测量问题', level: 4 },
              { id: 'kp-3-2-2-2', name: '三角形中的最值问题', level: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'kp-4',
    name: '数列',
    level: 1,
    children: [
      {
        id: 'kp-4-1',
        name: '数列的概念',
        level: 2,
        children: [
          {
            id: 'kp-4-1-1',
            name: '数列的基本概念',
            level: 3,
            children: [
              { id: 'kp-4-1-1-1', name: '数列的定义', level: 4 },
              { id: 'kp-4-1-1-2', name: '通项公式', level: 4 },
              { id: 'kp-4-1-1-3', name: '递推公式', level: 4 },
              { id: 'kp-4-1-1-4', name: '前n项和', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-4-2',
        name: '等差数列',
        level: 2,
        children: [
          {
            id: 'kp-4-2-1',
            name: '等差数列',
            level: 3,
            children: [
              { id: 'kp-4-2-1-1', name: '等差数列的定义与通项', level: 4 },
              { id: 'kp-4-2-1-2', name: '等差数列的前n项和', level: 4 },
              { id: 'kp-4-2-1-3', name: '等差数列的性质', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-4-3',
        name: '等比数列',
        level: 2,
        children: [
          {
            id: 'kp-4-3-1',
            name: '等比数列',
            level: 3,
            children: [
              { id: 'kp-4-3-1-1', name: '等比数列的定义与通项', level: 4 },
              { id: 'kp-4-3-1-2', name: '等比数列的前n项和', level: 4 },
              { id: 'kp-4-3-1-3', name: '等比数列的性质', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-4-4',
        name: '数列综合应用',
        level: 2,
        children: [
          {
            id: 'kp-4-4-1',
            name: '数列求和方法',
            level: 3,
            children: [
              { id: 'kp-4-4-1-1', name: '错位相减法', level: 4 },
              { id: 'kp-4-4-1-2', name: '裂项相消法', level: 4 },
              { id: 'kp-4-4-1-3', name: '分组求和法', level: 4 },
              { id: 'kp-4-4-1-4', name: '倒序相加法', level: 4 },
            ],
          },
          {
            id: 'kp-4-4-2',
            name: '数列与不等式',
            level: 3,
            children: [
              { id: 'kp-4-4-2-1', name: '数列不等式证明', level: 4 },
              { id: 'kp-4-4-2-2', name: '数列中的存在性问题', level: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'kp-5',
    name: '不等式',
    level: 1,
    children: [
      {
        id: 'kp-5-1',
        name: '不等式的基本性质',
        level: 2,
        children: [
          {
            id: 'kp-5-1-1',
            name: '不等式的性质',
            level: 3,
            children: [
              { id: 'kp-5-1-1-1', name: '不等式的基本性质', level: 4 },
              { id: 'kp-5-1-1-2', name: '比较大小', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-5-2',
        name: '一元二次不等式',
        level: 2,
        children: [
          {
            id: 'kp-5-2-1',
            name: '一元二次不等式',
            level: 3,
            children: [
              { id: 'kp-5-2-1-1', name: '一元二次不等式的解法', level: 4 },
              { id: 'kp-5-2-1-2', name: '三个二次之间的关系', level: 4 },
              { id: 'kp-5-2-1-3', name: '含参数的不等式', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-5-3',
        name: '基本不等式',
        level: 2,
        children: [
          {
            id: 'kp-5-3-1',
            name: '基本不等式',
            level: 3,
            children: [
              { id: 'kp-5-3-1-1', name: '基本不等式的应用', level: 4 },
              { id: 'kp-5-3-1-2', name: '最值问题', level: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'kp-6',
    name: '立体几何',
    level: 1,
    children: [
      {
        id: 'kp-6-1',
        name: '空间几何体',
        level: 2,
        children: [
          {
            id: 'kp-6-1-1',
            name: '空间几何体的结构特征',
            level: 3,
            children: [
              { id: 'kp-6-1-1-1', name: '棱柱', level: 4 },
              { id: 'kp-6-1-1-2', name: '棱锥', level: 4 },
              { id: 'kp-6-1-1-3', name: '棱台', level: 4 },
              { id: 'kp-6-1-1-4', name: '圆柱、圆锥、圆台', level: 4 },
              { id: 'kp-6-1-1-5', name: '球', level: 4 },
            ],
          },
          {
            id: 'kp-6-1-2',
            name: '三视图与直观图',
            level: 3,
            children: [
              { id: 'kp-6-1-2-1', name: '三视图', level: 4 },
              { id: 'kp-6-1-2-2', name: '直观图（斜二测画法）', level: 4 },
            ],
          },
          {
            id: 'kp-6-1-3',
            name: '表面积与体积',
            level: 3,
            children: [
              { id: 'kp-6-1-3-1', name: '柱体、锥体、台体的表面积', level: 4 },
              { id: 'kp-6-1-3-2', name: '柱体、锥体、台体的体积', level: 4 },
              { id: 'kp-6-1-3-3', name: '球的表面积与体积', level: 4 },
              { id: 'kp-6-1-3-4', name: '外接球与内切球', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-6-2',
        name: '点、直线、平面之间的位置关系',
        level: 2,
        children: [
          {
            id: 'kp-6-2-1',
            name: '空间中的平行关系',
            level: 3,
            children: [
              { id: 'kp-6-2-1-1', name: '线面平行', level: 4 },
              { id: 'kp-6-2-1-2', name: '面面平行', level: 4 },
              { id: 'kp-6-2-1-3', name: '平行关系的综合应用', level: 4 },
            ],
          },
          {
            id: 'kp-6-2-2',
            name: '空间中的垂直关系',
            level: 3,
            children: [
              { id: 'kp-6-2-2-1', name: '线面垂直', level: 4 },
              { id: 'kp-6-2-2-2', name: '面面垂直', level: 4 },
              { id: 'kp-6-2-2-3', name: '垂直关系的综合应用', level: 4 },
            ],
          },
          {
            id: 'kp-6-2-3',
            name: '空间角',
            level: 3,
            children: [
              { id: 'kp-6-2-3-1', name: '线线角', level: 4 },
              { id: 'kp-6-2-3-2', name: '线面角', level: 4 },
              { id: 'kp-6-2-3-3', name: '二面角', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-6-3',
        name: '空间向量与立体几何',
        level: 2,
        children: [
          {
            id: 'kp-6-3-1',
            name: '空间向量',
            level: 3,
            children: [
              { id: 'kp-6-3-1-1', name: '空间向量的概念与运算', level: 4 },
              { id: 'kp-6-3-1-2', name: '空间向量的坐标表示', level: 4 },
              { id: 'kp-6-3-1-3', name: '空间向量的数量积', level: 4 },
            ],
          },
          {
            id: 'kp-6-3-2',
            name: '向量法解立体几何',
            level: 3,
            children: [
              { id: 'kp-6-3-2-1', name: '向量法证平行与垂直', level: 4 },
              { id: 'kp-6-3-2-2', name: '向量法求空间角', level: 4 },
              { id: 'kp-6-3-2-3', name: '向量法求距离', level: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'kp-7',
    name: '平面解析几何',
    level: 1,
    children: [
      {
        id: 'kp-7-1',
        name: '直线与方程',
        level: 2,
        children: [
          {
            id: 'kp-7-1-1',
            name: '直线的方程',
            level: 3,
            children: [
              { id: 'kp-7-1-1-1', name: '直线的倾斜角与斜率', level: 4 },
              { id: 'kp-7-1-1-2', name: '直线方程的形式', level: 4 },
              { id: 'kp-7-1-1-3', name: '两条直线的位置关系', level: 4 },
              { id: 'kp-7-1-1-4', name: '距离公式', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-7-2',
        name: '圆与方程',
        level: 2,
        children: [
          {
            id: 'kp-7-2-1',
            name: '圆的方程',
            level: 3,
            children: [
              { id: 'kp-7-2-1-1', name: '圆的标准方程', level: 4 },
              { id: 'kp-7-2-1-2', name: '圆的一般方程', level: 4 },
            ],
          },
          {
            id: 'kp-7-2-2',
            name: '直线与圆的位置关系',
            level: 3,
            children: [
              { id: 'kp-7-2-2-1', name: '直线与圆的位置关系', level: 4 },
              { id: 'kp-7-2-2-2', name: '圆与圆的位置关系', level: 4 },
              { id: 'kp-7-2-2-3', name: '切线问题', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-7-3',
        name: '圆锥曲线',
        level: 2,
        children: [
          {
            id: 'kp-7-3-1',
            name: '椭圆',
            level: 3,
            children: [
              { id: 'kp-7-3-1-1', name: '椭圆的定义与标准方程', level: 4 },
              { id: 'kp-7-3-1-2', name: '椭圆的几何性质', level: 4 },
            ],
          },
          {
            id: 'kp-7-3-2',
            name: '双曲线',
            level: 3,
            children: [
              { id: 'kp-7-3-2-1', name: '双曲线的定义与标准方程', level: 4 },
              { id: 'kp-7-3-2-2', name: '双曲线的几何性质', level: 4 },
              { id: 'kp-7-3-2-3', name: '渐近线', level: 4 },
            ],
          },
          {
            id: 'kp-7-3-3',
            name: '抛物线',
            level: 3,
            children: [
              { id: 'kp-7-3-3-1', name: '抛物线的定义与标准方程', level: 4 },
              { id: 'kp-7-3-3-2', name: '抛物线的几何性质', level: 4 },
            ],
          },
          {
            id: 'kp-7-3-4',
            name: '圆锥曲线综合应用',
            level: 3,
            children: [
              { id: 'kp-7-3-4-1', name: '直线与圆锥曲线', level: 4 },
              { id: 'kp-7-3-4-2', name: '弦长与面积问题', level: 4 },
              { id: 'kp-7-3-4-3', name: '定点定值问题', level: 4 },
              { id: 'kp-7-3-4-4', name: '轨迹方程', level: 4 },
              { id: 'kp-7-3-4-5', name: '最值与范围问题', level: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'kp-8',
    name: '统计与概率',
    level: 1,
    children: [
      {
        id: 'kp-8-1',
        name: '统计',
        level: 2,
        children: [
          {
            id: 'kp-8-1-1',
            name: '随机抽样',
            level: 3,
            children: [
              { id: 'kp-8-1-1-1', name: '简单随机抽样', level: 4 },
              { id: 'kp-8-1-1-2', name: '分层抽样', level: 4 },
              { id: 'kp-8-1-1-3', name: '系统抽样', level: 4 },
            ],
          },
          {
            id: 'kp-8-1-2',
            name: '用样本估计总体',
            level: 3,
            children: [
              { id: 'kp-8-1-2-1', name: '频率分布直方图', level: 4 },
              { id: 'kp-8-1-2-2', name: '茎叶图', level: 4 },
              { id: 'kp-8-1-2-3', name: '样本的数字特征', level: 4 },
            ],
          },
          {
            id: 'kp-8-1-3',
            name: '变量间的相关关系',
            level: 3,
            children: [
              { id: 'kp-8-1-3-1', name: '散点图与相关性', level: 4 },
              { id: 'kp-8-1-3-2', name: '回归分析', level: 4 },
              { id: 'kp-8-1-3-3', name: '独立性检验', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-8-2',
        name: '概率',
        level: 2,
        children: [
          {
            id: 'kp-8-2-1',
            name: '随机事件的概率',
            level: 3,
            children: [
              { id: 'kp-8-2-1-1', name: '随机事件', level: 4 },
              { id: 'kp-8-2-1-2', name: '概率的基本性质', level: 4 },
            ],
          },
          {
            id: 'kp-8-2-2',
            name: '古典概型与几何概型',
            level: 3,
            children: [
              { id: 'kp-8-2-2-1', name: '古典概型', level: 4 },
              { id: 'kp-8-2-2-2', name: '几何概型', level: 4 },
            ],
          },
          {
            id: 'kp-8-2-3',
            name: '条件概率与全概率公式',
            level: 3,
            children: [
              { id: 'kp-8-2-3-1', name: '条件概率', level: 4 },
              { id: 'kp-8-2-3-2', name: '全概率公式', level: 4 },
              { id: 'kp-8-2-3-3', name: '贝叶斯公式', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-8-3',
        name: '随机变量及其分布',
        level: 2,
        children: [
          {
            id: 'kp-8-3-1',
            name: '离散型随机变量',
            level: 3,
            children: [
              { id: 'kp-8-3-1-1', name: '分布列', level: 4 },
              { id: 'kp-8-3-1-2', name: '期望与方差', level: 4 },
              { id: 'kp-8-3-1-3', name: '两点分布', level: 4 },
              { id: 'kp-8-3-1-4', name: '二项分布', level: 4 },
              { id: 'kp-8-3-1-5', name: '超几何分布', level: 4 },
            ],
          },
          {
            id: 'kp-8-3-2',
            name: '连续型随机变量',
            level: 3,
            children: [
              { id: 'kp-8-3-2-1', name: '正态分布', level: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'kp-9',
    name: '平面向量',
    level: 1,
    children: [
      {
        id: 'kp-9-1',
        name: '平面向量的概念与线性运算',
        level: 2,
        children: [
          {
            id: 'kp-9-1-1',
            name: '向量的概念与运算',
            level: 3,
            children: [
              { id: 'kp-9-1-1-1', name: '向量的概念', level: 4 },
              { id: 'kp-9-1-1-2', name: '向量的加减法', level: 4 },
              { id: 'kp-9-1-1-3', name: '向量的数乘', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-9-2',
        name: '平面向量的基本定理及坐标表示',
        level: 2,
        children: [
          {
            id: 'kp-9-2-1',
            name: '平面向量基本定理',
            level: 3,
            children: [
              { id: 'kp-9-2-1-1', name: '平面向量基本定理', level: 4 },
              { id: 'kp-9-2-1-2', name: '向量的坐标表示', level: 4 },
              { id: 'kp-9-2-1-3', name: '向量的坐标运算', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-9-3',
        name: '平面向量的数量积',
        level: 2,
        children: [
          {
            id: 'kp-9-3-1',
            name: '数量积',
            level: 3,
            children: [
              { id: 'kp-9-3-1-1', name: '数量积的定义', level: 4 },
              { id: 'kp-9-3-1-2', name: '数量积的坐标表示', level: 4 },
              { id: 'kp-9-3-1-3', name: '向量的夹角', level: 4 },
              { id: 'kp-9-3-1-4', name: '向量在几何中的应用', level: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'kp-10',
    name: '复数',
    level: 1,
    children: [
      {
        id: 'kp-10-1',
        name: '复数的概念与运算',
        level: 2,
        children: [
          {
            id: 'kp-10-1-1',
            name: '复数',
            level: 3,
            children: [
              { id: 'kp-10-1-1-1', name: '复数的概念', level: 4 },
              { id: 'kp-10-1-1-2', name: '复数的几何意义', level: 4 },
              { id: 'kp-10-1-1-3', name: '复数的四则运算', level: 4 },
              { id: 'kp-10-1-1-4', name: '共轭复数与模', level: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'kp-11',
    name: '计数原理',
    level: 1,
    children: [
      {
        id: 'kp-11-1',
        name: '排列与组合',
        level: 2,
        children: [
          {
            id: 'kp-11-1-1',
            name: '计数原理',
            level: 3,
            children: [
              { id: 'kp-11-1-1-1', name: '分类加法计数原理', level: 4 },
              { id: 'kp-11-1-1-2', name: '分步乘法计数原理', level: 4 },
            ],
          },
          {
            id: 'kp-11-1-2',
            name: '排列与组合',
            level: 3,
            children: [
              { id: 'kp-11-1-2-1', name: '排列', level: 4 },
              { id: 'kp-11-1-2-2', name: '组合', level: 4 },
              { id: 'kp-11-1-2-3', name: '排列组合的综合应用', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-11-2',
        name: '二项式定理',
        level: 2,
        children: [
          {
            id: 'kp-11-2-1',
            name: '二项式定理',
            level: 3,
            children: [
              { id: 'kp-11-2-1-1', name: '二项式定理', level: 4 },
              { id: 'kp-11-2-1-2', name: '二项式系数的性质', level: 4 },
              { id: 'kp-11-2-1-3', name: '赋值法', level: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'kp-12',
    name: '竞赛知识点',
    level: 1,
    children: [
      {
        id: 'kp-12-1',
        name: '平面几何',
        level: 2,
        children: [
          {
            id: 'kp-12-1-1',
            name: '三角形与圆',
            level: 3,
            children: [
              { id: 'kp-12-1-1-1', name: '三角形五心（重心、垂心、内心、外心、旁心）', level: 4 },
              { id: 'kp-12-1-1-2', name: '圆幂定理与切割线定理', level: 4 },
              { id: 'kp-12-1-1-3', name: '四点共圆', level: 4 },
              { id: 'kp-12-1-1-4', name: '托勒密定理', level: 4 },
            ],
          },
          {
            id: 'kp-12-1-2',
            name: '相似与全等',
            level: 3,
            children: [
              { id: 'kp-12-1-2-1', name: '相似三角形', level: 4 },
              { id: 'kp-12-1-2-2', name: '全等三角形', level: 4 },
              { id: 'kp-12-1-2-3', name: '面积法与面积比', level: 4 },
            ],
          },
          {
            id: 'kp-12-1-3',
            name: '几何变换',
            level: 3,
            children: [
              { id: 'kp-12-1-3-1', name: '旋转变换', level: 4 },
              { id: 'kp-12-1-3-2', name: '对称变换', level: 4 },
              { id: 'kp-12-1-3-3', name: '位似变换', level: 4 },
            ],
          },
          {
            id: 'kp-12-1-4',
            name: '三角法与解析法',
            level: 3,
            children: [
              { id: 'kp-12-1-4-1', name: '正余弦定理的应用', level: 4 },
              { id: 'kp-12-1-4-2', name: '解析法证几何题', level: 4 },
              { id: 'kp-12-1-4-3', name: '复数法证几何题', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-12-2',
        name: '数论',
        level: 2,
        children: [
          {
            id: 'kp-12-2-1',
            name: '整除与同余',
            level: 3,
            children: [
              { id: 'kp-12-2-1-1', name: '整除与带余除法', level: 4 },
              { id: 'kp-12-2-1-2', name: '最大公约数与最小公倍数', level: 4 },
              { id: 'kp-12-2-1-3', name: '同余与同余式', level: 4 },
              { id: 'kp-12-2-1-4', name: '剩余系与费马小定理', level: 4 },
            ],
          },
          {
            id: 'kp-12-2-2',
            name: '素数与因数',
            level: 3,
            children: [
              { id: 'kp-12-2-2-1', name: '素数与合数', level: 4 },
              { id: 'kp-12-2-2-2', name: '算术基本定理', level: 4 },
              { id: 'kp-12-2-2-3', name: '约数个数与约数和', level: 4 },
            ],
          },
          {
            id: 'kp-12-2-3',
            name: '不定方程',
            level: 3,
            children: [
              { id: 'kp-12-2-3-1', name: '一次不定方程', level: 4 },
              { id: 'kp-12-2-3-2', name: '勾股方程', level: 4 },
              { id: 'kp-12-2-3-3', name: '佩尔方程', level: 4 },
            ],
          },
          {
            id: 'kp-12-2-4',
            name: '数论函数与进阶',
            level: 3,
            children: [
              { id: 'kp-12-2-4-1', name: '欧拉函数', level: 4 },
              { id: 'kp-12-2-4-2', name: '中国剩余定理', level: 4 },
              { id: 'kp-12-2-4-3', name: '威尔逊定理', level: 4 },
              { id: 'kp-12-2-4-4', name: '高斯函数（取整函数）', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-12-3',
        name: '组合',
        level: 2,
        children: [
          {
            id: 'kp-12-3-1',
            name: '计数与组合恒等式',
            level: 3,
            children: [
              { id: 'kp-12-3-1-1', name: '容斥原理', level: 4 },
              { id: 'kp-12-3-1-2', name: '抽屉原理', level: 4 },
              { id: 'kp-12-3-1-3', name: '组合恒等式', level: 4 },
              { id: 'kp-12-3-1-4', name: '母函数（生成函数）', level: 4 },
            ],
          },
          {
            id: 'kp-12-3-2',
            name: '组合几何',
            level: 3,
            children: [
              { id: 'kp-12-3-2-1', name: '覆盖与分割', level: 4 },
              { id: 'kp-12-3-2-2', name: '凸包', level: 4 },
              { id: 'kp-12-3-2-3', name: '极值问题', level: 4 },
            ],
          },
          {
            id: 'kp-12-3-3',
            name: '博弈与策略',
            level: 3,
            children: [
              { id: 'kp-12-3-3-1', name: ' Nim 博弈', level: 4 },
              { id: 'kp-12-3-3-2', name: '统筹与优化', level: 4 },
              { id: 'kp-12-3-3-3', name: '存在性与构造性', level: 4 },
            ],
          },
        ],
      },
      {
        id: 'kp-12-4',
        name: '图论',
        level: 2,
        children: [
          {
            id: 'kp-12-4-1',
            name: '图的基本概念',
            level: 3,
            children: [
              { id: 'kp-12-4-1-1', name: '顶点、边与度', level: 4 },
              { id: 'kp-12-4-1-2', name: '连通图与连通分量', level: 4 },
              { id: 'kp-12-4-1-3', name: '树与生成树', level: 4 },
            ],
          },
          {
            id: 'kp-12-4-2',
            name: '经典定理与问题',
            level: 3,
            children: [
              { id: 'kp-12-4-2-1', name: '欧拉路与欧拉回路', level: 4 },
              { id: 'kp-12-4-2-2', name: '哈密顿路与哈密顿回路', level: 4 },
              { id: 'kp-12-4-2-3', name: '二部图与匹配', level: 4 },
              { id: 'kp-12-4-2-4', name: '平面图与欧拉公式', level: 4 },
              { id: 'kp-12-4-2-5', name: '图的染色', level: 4 },
            ],
          },
        ],
      },
    ],
  },
]

// 扁平化知识点，便于搜索
export function flattenKnowledgeTree(nodes: KnowledgeNode[]): KnowledgeNode[] {
  const result: KnowledgeNode[] = []
  function traverse(node: KnowledgeNode) {
    result.push(node)
    node.children?.forEach(traverse)
  }
  nodes.forEach(traverse)
  return result
}

// 获取某节点及其所有后代节点的 ID（用于按父节点筛选）
export function getDescendantIds(nodes: KnowledgeNode[], targetId: string): string[] {
  function collect(node: KnowledgeNode): string[] {
    const ids = [node.id]
    if (node.children) {
      for (const child of node.children) {
        ids.push(...collect(child))
      }
    }
    return ids
  }

  function find(node: KnowledgeNode): string[] | null {
    if (node.id === targetId) return collect(node)
    if (node.children) {
      for (const child of node.children) {
        const result = find(child)
        if (result) return result
      }
    }
    return null
  }

  for (const node of nodes) {
    const result = find(node)
    if (result) return result
  }
  return []
}

// 根据 ID 获取知识点路径（从根到该节点）
export function getKnowledgePath(nodes: KnowledgeNode[], targetId: string): KnowledgeNode[] {
  function find(node: KnowledgeNode, path: KnowledgeNode[]): KnowledgeNode[] | null {
    const newPath = [...path, node]
    if (node.id === targetId) return newPath
    if (node.children) {
      for (const child of node.children) {
        const result = find(child, newPath)
        if (result) return result
      }
    }
    return null
  }
  for (const node of nodes) {
    const result = find(node, [])
    if (result) return result
  }
  return []
}
