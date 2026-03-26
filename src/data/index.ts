import { Guardian, EmotionType } from '../types';

// 守护灵列表 - 半透明流体风格
export const guardians: Guardian[] = [
  {
    id: 'fox',
    name: '九尾狐仙',
    nameEn: 'Nine-tailed Fox',
    description: '千年修行，灵动智慧，守护内心的澄明',
    color: '#FF9FF3',
    gradient: ['#FF9FF3', '#F368E0'],
    emoji: '🦊',
  },
  {
    id: 'dragon',
    name: '青龙神君',
    nameEn: 'Azure Dragon',
    description: '东方之神，镇守东维，带来生机与祥瑞',
    color: '#00D2D3',
    gradient: ['#00D2D3', '#01A3A4'],
    emoji: '🐉',
  },
  {
    id: 'crane',
    name: '丹顶仙鹤',
    nameEn: 'Red-crowned Crane',
    description: '长寿之鸟，翩翩起舞，带来安宁与祥和',
    color: '#FFFFFF',
    gradient: ['#FF6B6B', '#FFFFFF', '#FF6B6B'],
    emoji: '🦢',
  },
  {
    id: 'bamboo',
    name: '翠竹精灵',
    nameEn: 'Bamboo Spirit',
    description: '虚心有节，四季常青，寓意坚韧与谦逊',
    color: '#4ECDC4',
    gradient: ['#4ECDC4', '#2ECC71'],
    emoji: '🎋',
  },
  {
    id: 'lotus',
    name: '莲花仙子',
    nameEn: 'Lotus Fairy',
    description: '出淤泥而不染，濯清涟而不妖',
    color: '#FF6B9D',
    gradient: ['#FF6B9D', '#C44569'],
    emoji: '🪷',
  },
  {
    id: 'moon',
    name: '月宫嫦娥',
    nameEn: 'Moon Goddess',
    description: '广寒宫中，清冷孤寂，守护夜的美梦',
    color: '#A8E6CF',
    gradient: ['#A8E6CF', '#88D8B0'],
    emoji: '🌙',
  },
];

// 毒鸡汤/佛偈语录
export const poisonChickenSoup: string[] = [
  "莫急，代码总会有Bug，人生也是",
  "施主，放下手机，立地成佛",
  "施主莫慌，万般皆苦，唯有自渡",
  "心若不动，风又何妨",
  "施主所求太多，故而烦恼",
  "人生苦短，及时摸鱼",
  "一切皆为虚幻，唯有摸鱼真实",
  "施主，放下执念，拥抱Bug",
  "莫向外求，但求摸鱼",
  "施主今日功德+1，可喜可贺",
  "施主前世业障，今生还需加班",
  "缘起缘灭，皆是造化",
  "施主慧根浅，胜在运气好",
  "莫愁前路无知己，反正你也找不到",
  "施主若能放下手机，便能放下执念",
  "代码即禅，Bug即道",
  "施主今日气运：摸鱼大吉",
  "一切有为法，如梦幻泡影，如露亦如电",
  "施主莫要焦虑，焦虑也要写代码",
  "修行不在庙堂，在工位",
];

// 情绪配置
export const emotionConfig: Record<EmotionType, { name: string; color: string; emoji: string }> = {
  joy: { name: '喜悦', color: '#FFD93D', emoji: '😊' },
  anger: { name: '愤怒', color: '#FF4757', emoji: '😠' },
  anxiety: { name: '焦虑', color: '#747D8C', emoji: '😰' },
  sadness: { name: '悲伤', color: '#5F9EA0', emoji: '😢' },
  peace: { name: '平静', color: '#A8E6CF', emoji: '😌' },
  love: { name: '爱', color: '#FF9FF3', emoji: '🥰' },
};

// 木鱼敲击文字
export const tapTexts: string[] = [
  '烦恼-1',
  '功德+1',
  '甲方退散',
  '奖金+1',
  'Bug退散',
  '好事发生',
  '心平气和',
  '福运+1',
  '智慧+1',
  '诸事顺遂',
];

// 功德说明
export const meritDescriptions = {
  meditation: {
    name: '止语修行',
    description: '专注冥想，心无杂念',
    unit: '分钟',
    rate: 10, // 每分钟10功德
  },
  walking: {
    name: '行禅',
    description: '步行转化，积累功德',
    unit: '步',
    rate: 0.01, // 每步0.01功德
  },
  speaking: {
    name: '善念',
    description: '说出正向话语，净化心灵',
    unit: '次',
    rate: 5, // 每次5功德
  },
  offering: {
    name: '供奉',
    description: '虔诚供奉，积累福报',
    unit: '次',
    rate: 3, // 每次3功德
  },
  tapping: {
    name: '敲击木鱼',
    description: '敲击木鱼，静心悟道',
    unit: '次',
    rate: 1, // 每次1功德
  },
};

// 虚拟位置数据（用于演示）
export const mockNearbyUsers = [
  { id: '1', latitude: 39.9042, longitude: 116.4074, distance: 500, meritCount: 5200 },
  { id: '2', latitude: 39.9142, longitude: 116.4174, distance: 800, meritCount: 3800 },
  { id: '3', latitude: 39.8942, longitude: 116.3974, distance: 1200, meritCount: 7500 },
  { id: '4', latitude: 39.9242, longitude: 116.4274, distance: 2000, meritCount: 2100 },
  { id: '5', latitude: 39.8842, longitude: 116.3874, distance: 3000, meritCount: 9600 },
];
