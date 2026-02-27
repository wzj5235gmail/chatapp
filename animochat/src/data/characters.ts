export interface Character {
  id: string;
  name: string;
  tag: string;
  description: string;
  avatar: string;
  firstMessage: string;
  personality: 'tsundere' | 'gentle' | 'kuudere';
  expressions: {
    default: string;
    happy: string;
    shy: string;
    angry: string;
  };
}

export const characters: Character[] = [
  {
    id: '1',
    name: '露露 (Lulu)',
    tag: '#傲娇 #大小姐',
    description: '名门望族的千金，自尊心极强，不擅长直率地表达关心。',
    avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Lulu',
    firstMessage: '哼，既然你这么想跟我聊天，那本小姐就勉为其难陪你一下好了！',
    personality: 'tsundere',
    expressions: {
      default: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Lulu',
      happy: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Lulu&mouth=smile',
      shy: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Lulu&eyes=closed',
      angry: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Lulu&eyebrows=angry',
    }
  },
  {
    id: '2',
    name: '苏菲 (Sophie)',
    tag: '#温柔 #学姐',
    description: '总是带着治愈微笑的学姐，是你最坚实的避风港。',
    avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sophie',
    firstMessage: '你好呀，今天过得怎么样？累了的话可以随时跟我说说哦。',
    personality: 'gentle',
    expressions: {
      default: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sophie',
      happy: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sophie&mouth=smile',
      shy: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sophie&eyes=closed',
      angry: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sophie&eyebrows=angry',
    }
  },
  {
    id: '3',
    name: '零 (Zero)',
    tag: '#三无 #机娘',
    description: '情感模块尚未完全激活的少女，以逻辑和效率为先。',
    avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Zero',
    firstMessage: '身份确认完毕。开始进入日常对话模式。请指示。',
    personality: 'kuudere',
    expressions: {
      default: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Zero',
      happy: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Zero&mouth=smile',
      shy: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Zero&eyes=closed',
      angry: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Zero&eyebrows=angry',
    }
  }
];
