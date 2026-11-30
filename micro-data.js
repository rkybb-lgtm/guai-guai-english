// Original short exercises: one sentence at a time, never labelled as exam questions.
const microThemes=[
['规律运动','大学生应安排适量运动。','运动能帮助学生缓解压力。','例如，课后散步能让人放松。','College students should make time for regular exercise.','Exercise can help students reduce stress.','For example, a short walk after class can help them relax.','exercise:运动;regular:规律的;reduce:减少;stress:压力;relax:放松'],
['图书馆','图书馆为学生提供安静的学习空间。','安静的环境能帮助我们集中注意力。','例如，我们可以在那里准备考试。','Libraries provide students with a quiet place to study.','A quiet environment can help us concentrate.','For example, we can prepare for exams there.','library:图书馆;provide:提供;quiet:安静的;concentrate:集中注意力;prepare:准备'],
['时间安排','合理的计划能帮助我们利用碎片时间。','小目标更容易坚持。','例如，我们可以每天复习几个单词。','A reasonable plan can help us make use of short breaks.','Small goals are easier to stick to.','For example, we can review a few words every day.','reasonable:合理的;goal:目标;review:复习;manage:管理;efficient:高效的'],
['志愿活动','参加志愿活动是了解社会的好方法。','我们能够在帮助他人时学习新技能。','例如，学生可以帮助老人使用手机。','Taking part in volunteer work is a good way to learn about society.','We can learn new skills while helping others.','For example, students can help older people use smartphones.','volunteer:志愿者;society:社会;skill:技能;community:社区;support:支持'],
['阅读习惯','阅读可以拓宽我们的视野。','它让我们接触不同的观点。','例如，一篇短文也能带来新的想法。','Reading can broaden our horizons.','It allows us to learn about different opinions.','For example, even a short article can give us new ideas.','broaden:拓宽;horizon:视野;opinion:观点;article:文章;knowledge:知识'],
['校园环境','每个学生都可以参与保护校园环境。','小行动也能减少浪费。','例如，我们可以重复使用购物袋。','Every student can help protect the campus environment.','Small actions can also reduce waste.','For example, we can reuse shopping bags.','protect:保护;campus:校园;environment:环境;waste:浪费;reuse:重复使用'],
['手机使用','我们应该合理使用手机。','太多通知可能打断学习。','例如，学习时可以关闭不必要的提醒。','We should use smartphones wisely.','Too many notifications may interrupt our studies.','For example, we can turn off unnecessary notifications while studying.','wisely:明智地;notification:通知;interrupt:打断;unnecessary:不必要的;attention:注意力'],
['传统文化','年轻人可以通过节日了解传统文化。','这些活动把不同年龄的人联系起来。','例如，家人可以一起做传统食物。','Young people can learn about traditional culture through festivals.','These activities bring people of different ages together.','For example, family members can make traditional food together.','traditional:传统的;culture:文化;festival:节日;activity:活动;generation:一代人'],
['团队合作','合作能帮助我们解决困难。','每个人都可以贡献自己的长处。','例如，小组成员可以分担不同任务。','Cooperation can help us overcome difficulties.','Everyone can contribute their strengths.','For example, group members can share different tasks.','cooperation:合作;overcome:克服;difficulty:困难;contribute:贡献;strength:长处'],
['健康饮食','均衡饮食有助于保持健康。','我们需要多种营养。','例如，饮食中应包含水果和蔬菜。','A balanced diet helps us stay healthy.','We need a variety of nutrients.','For example, our diet should include fruit and vegetables.','balanced:均衡的;diet:饮食;healthy:健康的;variety:多样;nutrient:营养物质'],
['公共交通','公共交通可以使出行更加方便。','它也有助于减少交通拥堵。','例如，更多人可以选择乘坐公交车。','Public transport can make travel more convenient.','It also helps reduce traffic congestion.','For example, more people can choose to take the bus.','public:公共的;transport:交通;convenient:方便的;traffic:交通;congestion:拥堵'],
['持续学习','学习一项新技能需要耐心。','每天的小练习能够积少成多。','例如，我们可以在短暂休息时练习一句英语。','Learning a new skill requires patience.','A little practice every day can gradually make a difference.','For example, we can practise an English sentence during a short break.','require:需要;patience:耐心;gradually:逐渐地;practice:练习;improve:提高']
];
const sprintFocus=['先熟悉短题与词性','原因与结果','转折与同义替换','长句找主干','段落定位','观点与原因句','错题回访与词汇','比较选项范围','作文衔接与举例','翻译信息完整','混合题型巩固','轻量回顾与考前整理'];
const microWritingParts=[
 {name:'观点句',prompt:'只写一句清楚的观点，约 8～30 词。先写主语和动词，不必追求复杂。',hint:'可用 We should… / … is important because…',pattern:'观点：对象 + 明确看法'},
 {name:'原因句',prompt:'针对原题补一句原因，约 8～30 词。说明为什么，不必写整篇。',hint:'可用 One reason is that… / This is because…',pattern:'原因：because / since / one reason'},
 {name:'举例句',prompt:'针对原题写一个具体例子，约 8～30 词。让例子支持观点。',hint:'可用 For example,… / For instance,…',pattern:'举例：for example / for instance'}
];
