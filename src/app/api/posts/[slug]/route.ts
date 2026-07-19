import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

interface Post {
  id: number;
  slug: string;
  title: string;
  summary: string;
  content: string;
  tags: string[] | null;
  read_time: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

// 默认示例文章详情
const defaultPostContent: Record<string, Post> = {
  'how-to-apologize-correctly': {
    id: 1,
    slug: 'how-to-apologize-correctly',
    title: '道歉的黄金法则：30秒打动TA的心',
    summary: '道歉不是简单说一句"对不起"就完事了。本文教你如何用正确的方式道歉，让对方感受到你的诚意，修复关系裂痕。',
    content: `## 为什么道歉这么难？

很多人认为道歉就是简单说一句"对不起"，但真正有效的道歉需要包含以下几个要素：

### 1. 承认错误，不要找借口

**错误的方式：**
> "对不起，我迟到了，但是路上堵车啊！"

**正确的方式：**
> "对不起，我迟到了，这是我的错。"

找借口会让对方觉得你在推卸责任，而不是真心道歉。

### 2. 表达你的感受

让对方知道你理解TA的感受：

> "我知道你等了很久，一定很生气，换做是我也会不舒服。"

### 3. 说明原因，但不是借口

解释情况但不辩解：

> "今天公司临时开会，我没能及时离开。"

### 4. 承诺改变

让对方看到你的诚意：

> "以后我会提前安排好时间，确保不再迟到。"

### 5. 请求原谅

给对方选择的空间：

> "希望你能原谅我。"

## 道歉的时机

不要等到事情过去很久才道歉，最好在冷静下来后尽快道歉。拖延只会让误会加深。

## 总结

一个完整的道歉公式：

**承认错误 + 表达感受 + 说明原因 + 承诺改变 + 请求原谅**

记住，真诚比完美的话术更重要！`,
    tags: ['道歉', '沟通技巧'],
    read_time: 3,
    published: true,
    created_at: '2026-07-10T10:00:00Z',
    updated_at: '2026-07-10T10:00:00Z',
  },
  'worst-things-to-say-when-arguing': {
    id: 2,
    slug: 'worst-things-to-say-when-arguing',
    title: '吵架时绝对不能说的10句话',
    summary: '有些话在争吵中一说出口，就会造成无法挽回的伤害。本文列出吵架时最伤人的10句话。',
    content: `## 争吵中的语言陷阱

争吵时情绪激动很容易说出伤人的话，但有些话一旦说出口，就像泼出去的水，难以收回。

### ❌ 1. "你总是这样！"

这句话会让对方感到被全盘否定，仿佛过去所有的努力都被一笔勾销。

### ❌ 2. "你从不关心我！"

绝对化的表达会引发对方的逆反心理，让沟通陷入僵局。

### ❌ 3. "我早就说过了！"

带有"我早就知道"的优越感，会让对方感到被羞辱。

### ❌ 4. "随便你！" / "你爱怎么想就怎么想！"

这是一种消极攻击，会让对方感到被忽视和不被重视。

### ❌ 5. "跟你说不通！"

意味着你已经放弃了沟通，让对方感到无助和失望。

### ❌ 6. "你怎么这么笨！" / "你脑子有问题吗？"

人身攻击会彻底伤害对方的自尊心，是最具破坏性的争吵方式。

### ❌ 7. "我当初真是瞎了眼！"

否定过去的选择，等于否定了你们之间的感情基础。

### ❌ 8. "分手算了！" / "离婚算了！"

把分手/离婚当口头禅，会让对方感到不安全感，破坏关系稳定。

### ❌ 9. "你跟你妈/爸一样！"

把对方和家人联系起来，会引发更大的矛盾。

### ❌ 10. "你看看别人！"

拿对方和别人比较，会让对方感到被贬低和不被认可。

## ✅ 正确的表达方式

用"我"语句代替指责：

> "我感到很受伤，因为..."
> "我希望我们能..."
> "我觉得我们可以试试..."

记住，争吵的目的是解决问题，而不是赢！`,
    tags: ['争吵', '禁忌'],
    read_time: 2,
    published: true,
    created_at: '2026-07-12T14:30:00Z',
    updated_at: '2026-07-12T14:30:00Z',
  },
  'empathy-in-relationships': {
    id: 3,
    slug: 'empathy-in-relationships',
    title: '学会共情：让TA感受到被理解',
    summary: '共情能力是维持健康关系的关键。本文教你如何培养共情能力，学会换位思考。',
    content: `## 什么是共情？

共情（Empathy）是指能够站在对方的角度理解其感受和需求的能力。它不仅仅是同情，更是真正"感受"对方的感受。

### 共情 vs 同情

**同情：** "我为你感到难过。"

**共情：** "我理解你的感受，这一定很难受。"

## 为什么共情如此重要？

在亲密关系中，当一个人感到被理解时，防御心理会降低，更容易坦诚沟通。反之，如果感到不被理解，就会产生孤独感和隔阂。

## 如何培养共情能力？

### 1. 倾听，而不是急于回应

很多人在听对方说话时，脑子里想的是自己该如何回应，而不是真正在听。

**练习：** 在对方说话时，先专注倾听，不要打断，等对方说完后再回应。

### 2. 复述对方的感受

确认你理解了对方的意思：

> "我听到你说...，你感到...，对吗？"

### 3. 放下自己的评判

不要急着判断对方的感受是否"合理"，先接纳它。

> "你的感受是真实的，我理解。"

### 4. 分享类似的经历

但要注意不要把话题转到自己身上：

> "我理解你的感受，我之前也有过类似的经历..."

### 5. 关注身体语言

对方的表情、语气、肢体动作都在传达情绪。

## 共情的常见误区

### ❌ 急于提供解决方案

有时候对方只是需要倾诉，而不是解决方案。

**正确做法：** 先理解，再问对方是否需要建议。

### ❌ 否定对方的感受

> "这没什么大不了的！" / "你想太多了！"

这种回应会让对方感到不被理解。

### ❌ 把同情当共情

同情是"可怜"对方，共情是"理解"对方。

## 共情练习

每天花5分钟，专注倾听对方说话，尝试复述对方的感受。坚持一周，你会发现关系有明显改善。

记住，共情是一种可以培养的技能，需要练习和耐心！`,
    tags: ['共情', '沟通技巧'],
    read_time: 4,
    published: true,
    created_at: '2026-07-14T09:15:00Z',
    updated_at: '2026-07-14T09:15:00Z',
  },
  'romantic-gestures-that-matter': {
    id: 4,
    slug: 'romantic-gestures-that-matter',
    title: '不需要花钱的浪漫：这些小事更动人',
    summary: '浪漫不一定需要昂贵的礼物。本文分享10个简单却温暖的浪漫小事。',
    content: `## 浪漫不一定要花钱

很多人认为浪漫需要昂贵的礼物和华丽的场面，但真正动人的浪漫往往藏在日常细节中。

### 💕 1. 早起准备早餐

不需要复杂的料理，一杯热咖啡、一份简单的早餐，就能让对方感受到你的用心。

### 💕 2. 回家时给TA一个拥抱

每天回家给对方一个温暖的拥抱，让TA知道你想念TA。

### 💕 3. 记住TA的喜好

记住TA喜欢的食物、颜色、歌曲，在不经意间提及，会让对方感到被重视。

### 💕 4. 一起看日落/日出

找一个安静的地方，一起欣赏大自然的美景，创造属于你们的回忆。

### 💕 5. 帮TA按摩

在TA累的时候，主动帮TA按摩肩膀或足底，缓解疲劳。

### 💕 6. 写一张小纸条

在TA的包里、电脑旁留下一张温馨的便签："我爱你"、"加油"、"晚上见"。

### 💕 7. 一起散步

晚饭后一起散步，聊聊当天的趣事，增进感情。

### 💕 8. 帮TA做一件TA讨厌的事

比如洗碗、倒垃圾、整理房间，主动承担对方不喜欢的家务。

### 💕 9. 准备TA爱吃的零食

在TA工作或学习时，悄悄准备好TA爱吃的零食和饮料。

### 💕 10. 认真听TA说话

放下手机，专注倾听对方分享的事情，让TA感到被重视。

## 浪漫的本质

浪漫不是形式，而是心意的表达。一个真诚的行动，远比昂贵的礼物更能打动人心。

## 行动指南

本周选择2-3件小事去做，观察对方的反应，你会发现幸福其实很简单！`,
    tags: ['浪漫', '日常'],
    read_time: 3,
    published: true,
    created_at: '2026-07-15T16:45:00Z',
    updated_at: '2026-07-15T16:45:00Z',
  },
};

/**
 * GET /api/posts/[slug]
 * 根据 slug 获取文章详情
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const client = getSupabaseClient();

    const { data, error } = await client
      .from('posts')
      .select('id, slug, title, summary, content, "tags[]", read_time, published, created_at, updated_at')
      .eq('slug', slug)
      .eq('published', true)
      .maybeSingle();

    if (error) throw new Error(`查询失败: ${error.message}`);

    if (!data) {
      return NextResponse.json(
        { success: false, error: '文章不存在' },
        { status: 404 }
      );
    }

    // 将 tags[] 转换为 tags
    const post = {
      id: data.id as number,
      slug: data.slug as string,
      title: data.title as string,
      summary: data.summary as string,
      content: data.content as string,
      tags: data['tags[]'] as string[] | null,
      read_time: data.read_time as number,
      published: data.published as boolean,
      created_at: data.created_at as string,
      updated_at: data.updated_at as string,
    };

    return NextResponse.json({ success: true, data: post as Post });
  } catch (error) {
    // 如果是 Supabase 未配置导致的错误，检查是否有默认文章
    if (
      String(error).includes('COZE_SUPABASE_URL') ||
      String(error).includes('COZE_SUPABASE_ANON_KEY') ||
      String(error).includes('Invalid supabaseUrl') ||
      String(error).includes('not set')
    ) {
      const { slug } = await params;
      const defaultPost = defaultPostContent[slug];
      if (defaultPost) {
        console.warn('Supabase not configured, returning default post:', slug);
        return NextResponse.json({ success: true, data: defaultPost });
      }
      return NextResponse.json(
        { success: false, error: '文章不存在' },
        { status: 404 }
      );
    }
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}
