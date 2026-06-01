/**
 * QuizBank - Contains 30+ emoji-idiom pairs with options and explanations
 */

const quizBank = [
  {
    emoji: '🐔✈️🐕🦘',
    answer: '鸡飞狗跳',
    options: ['鸡飞狗跳', '鸡犬升天', '狗急跳墙', '鸡犬不宁'],
    explanation: '形容因惊恐而混乱不堪,像鸡在飞、狗在跳一样慌乱。',
    difficulty: 1
  },
  {
    emoji: '9️⃣🐂1️⃣🦰',
    answer: '九牛一毛',
    options: ['九牛一毛', '牛气冲天', '对牛弹琴', '九死一生'],
    explanation: '比喻极大数量中微不足道的一部分,出自司马迁《报任安书》。',
    difficulty: 1
  },
  {
    emoji: '🦊🐅💪',
    answer: '狐假虎威',
    options: ['狐假虎威', '虎头蛇尾', '狼心狗肺', '龙争虎斗'],
    explanation: '比喻依仗别人的势力来欺压人。狐狸借着老虎的威风吓唬百兽。',
    difficulty: 1
  },
  {
    emoji: '🐑🐑🐑🔒',
    answer: '亡羊补牢',
    options: ['亡羊补牢', '守株待兔', '顺手牵羊', '羊入虎口'],
    explanation: '比喻出了问题后及时想办法弥补,可以防止继续受损失。',
    difficulty: 1
  },
  {
    emoji: '🐴🐴🐴🐴',
    answer: '万马奔腾',
    options: ['万马奔腾', '一马当先', '马到成功', '千军万马'],
    explanation: '形容声势浩大、气势磅礴,像千万匹马在奔跑。',
    difficulty: 1
  },
  {
    emoji: '🌸❄️🌙🍃',
    answer: '花好月圆',
    options: ['花好月圆', '春暖花开', '风花雪月', '花前月下'],
    explanation: '比喻美好圆满,多用于祝福新人幸福美满。',
    difficulty: 2
  },
  {
    emoji: '🐉🐉✈️🐉',
    answer: '龙飞凤舞',
    options: ['龙飞凤舞', '画龙点睛', '龙腾虎跃', '生龙活虎'],
    explanation: '形容书法笔势有力,灵活舒展,也形容气势奔放雄壮。',
    difficulty: 2
  },
  {
    emoji: '👀💰😍',
    answer: '见钱眼开',
    options: ['见钱眼开', '爱财如命', '一见钟情', '大开眼界'],
    explanation: '看到钱眼睛就睁大了,形容人贪财。',
    difficulty: 1
  },
  {
    emoji: '🐟🌊🐦',
    answer: '鱼跃鸟飞',
    options: ['鱼跃鸟飞', '鸟语花香', '如鱼得水', '鱼目混珠'],
    explanation: '形容万物各得其所、自由自在的样子。',
    difficulty: 2
  },
  {
    emoji: '🗡️🗡️🗡️💔',
    answer: '刀山火海',
    options: ['刀山火海', '水深火热', '刀光剑影', '披荆斩棘'],
    explanation: '比喻极其艰险的处境或严峻的考验。',
    difficulty: 2
  },
  {
    emoji: '🌍🐍🐍',
    answer: '虎踞龙盘',
    options: ['虎踞龙盘', '蛇鼠一窝', '杯弓蛇影', '打草惊蛇'],
    explanation: '形容地势雄伟险要,特指南京地形。',
    difficulty: 3
  },
  {
    emoji: '🔥🔥👀👀',
    answer: '火眼金睛',
    options: ['火眼金睛', '怒火中烧', '明察秋毫', '目光如炬'],
    explanation: '形容眼光十分敏锐,能识别真伪。源自《西游记》孙悟空。',
    difficulty: 1
  },
  {
    emoji: '🐕🐕🐕❌🐕',
    answer: '狗急跳墙',
    options: ['狗急跳墙', '狐朋狗友', '鸡飞狗跳', '狗仗人势'],
    explanation: '比喻走投无路时不顾一切地采取极端行动。',
    difficulty: 2
  },
  {
    emoji: '💧💧💧🪨',
    answer: '水滴石穿',
    options: ['水滴石穿', '滴水不漏', '水落石出', '铁杵磨针'],
    explanation: '比喻只要有恒心,不断努力,事情就一定能成功。',
    difficulty: 1
  },
  {
    emoji: '👂🔔🔔🔔',
    answer: '掩耳盗铃',
    options: ['掩耳盗铃', '如雷贯耳', '充耳不闻', '震耳欲聋'],
    explanation: '比喻自己欺骗自己,明明掩盖不住的事情偏要想办法掩盖。',
    difficulty: 1
  },
  {
    emoji: '🐔🐔🐔📢',
    answer: '闻鸡起舞',
    options: ['闻鸡起舞', '鹤立鸡群', '杀鸡儆猴', '呆若木鸡'],
    explanation: '听到鸡叫就起来舞剑。比喻有志之人奋发图强。源自祖逖的故事。',
    difficulty: 2
  },
  {
    emoji: '🌙⭐🌙⭐',
    answer: '星月交辉',
    options: ['星月交辉', '披星戴月', '月明星稀', '众星拱月'],
    explanation: '星星和月亮交相辉映,形容景色美丽灿烂。',
    difficulty: 3
  },
  {
    emoji: '🐯🐯➕✊',
    answer: '如虎添翼',
    options: ['如虎添翼', '虎虎生威', '龙争虎斗', '卧虎藏龙'],
    explanation: '好像老虎长了翅膀,比喻强大的得到援助后更加强大。',
    difficulty: 2
  },
  {
    emoji: '🐝🐝🐝🍯',
    answer: '招蜂引蝶',
    options: ['招蜂引蝶', '蜂拥而至', '蝶恋花香', '蜻蜓点水'],
    explanation: '比喻引来许多人,多指女性魅力吸引追求者。',
    difficulty: 2
  },
  {
    emoji: '🎯🎯🎯💯',
    answer: '百发百中',
    options: ['百发百中', '一箭双雕', '百步穿杨', '弹无虚发'],
    explanation: '形容射箭或打枪每次都命中目标,也比喻做事有充分把握。',
    difficulty: 1
  },
  {
    emoji: '🐸🐸🐸🏠',
    answer: '井底之蛙',
    options: ['井底之蛙', '蛙鸣蝉噪', '坐井观天', '青蛙王子'],
    explanation: '比喻见识狭窄的人。井底下的青蛙只能看到井口那么大的天空。',
    difficulty: 1
  },
  {
    emoji: '🗣️🗣️🗣️🌊',
    answer: '口若悬河',
    options: ['口若悬河', '众口铄金', '口蜜腹剑', '信口开河'],
    explanation: '形容能言善辩,说起话来滔滔不绝,像瀑布一样倾泻而下。',
    difficulty: 2
  },
  {
    emoji: '🐴👀🌸🌸',
    answer: '走马观花',
    options: ['走马观花', '马不停蹄', '天马行空', '马到成功'],
    explanation: '骑在马上看花,比喻粗略地观察事物,不深入了解。',
    difficulty: 2
  },
  {
    emoji: '🐍🐍💡🐍',
    answer: '画蛇添足',
    options: ['画蛇添足', '杯弓蛇影', '蛇蝎心肠', '打草惊蛇'],
    explanation: '比喻做了多余的事,反而把事情弄坏。',
    difficulty: 1
  },
  {
    emoji: '🌈🌧️☀️🌤️',
    answer: '雨过天晴',
    options: ['雨过天晴', '风雨同舟', '暴风骤雨', '风调雨顺'],
    explanation: '比喻困难过去后出现美好的局面。',
    difficulty: 1
  },
  {
    emoji: '🦅🦅🦅🐓',
    answer: '鹤立鸡群',
    options: ['鹤立鸡群', '凤毛麟角', '鸡犬升天', '群龙无首'],
    explanation: '比喻一个人的仪表或才能在一群人中格外突出。',
    difficulty: 2
  },
  {
    emoji: '🏔️🏔️💧💧',
    answer: '山高水长',
    options: ['山高水长', '山清水秀', '高山流水', '翻山越岭'],
    explanation: '比喻人品高洁,影响深远。也形容路途遥远。',
    difficulty: 2
  },
  {
    emoji: '🐯🐯⬇️🏔️',
    answer: '虎落平阳',
    options: ['虎落平阳', '龙潭虎穴', '放虎归山', '骑虎难下'],
    explanation: '比喻有权有势的人落入了困境,失去了原有的威势。',
    difficulty: 3
  },
  {
    emoji: '🐉👁️👁️✨',
    answer: '画龙点睛',
    options: ['画龙点睛', '龙飞凤舞', '望子成龙', '乘龙快婿'],
    explanation: '比喻作文或说话时,在关键处加上精辟的语句,使内容更加生动有力。',
    difficulty: 1
  },
  {
    emoji: '🌲🌲🐦🐦',
    answer: '枯木逢春',
    options: ['枯木逢春', '独木难支', '缘木求鱼', '入木三分'],
    explanation: '比喻遇到了好的时机,又恢复了生机和活力。',
    difficulty: 3
  },
  {
    emoji: '1️⃣🪨2️⃣🐦',
    answer: '一石二鸟',
    options: ['一石二鸟', '一箭双雕', '鸟尽弓藏', '惊弓之鸟'],
    explanation: '扔一块石头打到两只鸟,比喻做一件事达到两个目的。',
    difficulty: 1
  },
  {
    emoji: '🐒🐒🌙💧',
    answer: '猴子捞月',
    options: ['猴子捞月', '杀鸡儆猴', '沐猴而冠', '猴年马月'],
    explanation: '比喻徒劳无功,白费心机。猴子想从水中捞出月亮的倒影。',
    difficulty: 2
  },
  {
    emoji: '💰💰💰🏔️',
    answer: '金山银山',
    options: ['金山银山', '金玉满堂', '堆金积玉', '挥金如土'],
    explanation: '形容极多的财富,像金银堆成的山一样。',
    difficulty: 2
  },
  {
    emoji: '👅💃🌺🌺',
    answer: '巧舌如簧',
    options: ['巧舌如簧', '笨嘴笨舌', '三寸之舌', '舌战群儒'],
    explanation: '形容花言巧语,能说会道,善于狡辩。',
    difficulty: 3
  },
  {
    emoji: '🐂🎵🎵🎵',
    answer: '对牛弹琴',
    options: ['对牛弹琴', '牛头马面', '九牛一毛', '汗牛充栋'],
    explanation: '比喻对不懂道理的人讲道理,白费口舌。',
    difficulty: 1
  },
  {
    emoji: '⬆️⬆️⬇️⬇️',
    answer: '七上八下',
    options: ['七上八下', '上下其手', '颠倒黑白', '忐忑不安'],
    explanation: '形容心神不定,心情不安,忐忑不安。',
    difficulty: 2
  }
];

module.exports = quizBank;
