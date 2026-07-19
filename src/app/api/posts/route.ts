import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

interface Post {
  id: number;
  slug: string;
  title: string;
  summary: string;
  tags: string[] | null;
  read_time: number;
  created_at: string;
}

// 默认示例文章（当数据库未配置时使用）
const defaultPosts: Post[] = [
  {
    id: 1,
    slug: 'how-to-apologize-correctly',
    title: '道歉的黄金法则：30秒打动TA的心',
    summary: '道歉不是简单说一句"对不起"就完事了。本文教你如何用正确的方式道歉，让对方感受到你的诚意，修复关系裂痕。核心要点：承认错误、表达感受、承诺改变、请求原谅。',
    tags: ['道歉', '沟通技巧'],
    read_time: 3,
    created_at: '2026-07-10T10:00:00Z',
  },
  {
    id: 2,
    slug: 'worst-things-to-say-when-arguing',
    title: '吵架时绝对不能说的10句话',
    summary: '有些话在争吵中一说出口，就会造成无法挽回的伤害。本文列出吵架时最伤人的10句话，帮助你避免踩雷，保持理智，用建设性的方式解决问题。',
    tags: ['争吵', '禁忌'],
    read_time: 2,
    created_at: '2026-07-12T14:30:00Z',
  },
  {
    id: 3,
    slug: 'empathy-in-relationships',
    title: '学会共情：让TA感受到被理解',
    summary: '共情能力是维持健康关系的关键。本文教你如何培养共情能力，学会换位思考，真正理解对方的感受和需求，从而建立更深层次的情感连接。',
    tags: ['共情', '沟通技巧'],
    read_time: 4,
    created_at: '2026-07-14T09:15:00Z',
  },
  {
    id: 4,
    slug: 'romantic-gestures-that-matter',
    title: '不需要花钱的浪漫：这些小事更动人',
    summary: '浪漫不一定需要昂贵的礼物。本文分享10个简单却温暖的浪漫小事，让你的心意通过日常细节表达出来，让TA感受到持续的爱意。',
    tags: ['浪漫', '日常'],
    read_time: 3,
    created_at: '2026-07-15T16:45:00Z',
  },
];

/**
 * GET /api/posts
 * 获取所有已发布的文章列表
 */
export async function GET() {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('posts')
      .select('id, slug, title, summary, "tags[]", read_time, created_at')
      .eq('published', true)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`查询失败: ${error.message}`);

    // 将 tags[] 转换为 tags
    const posts = (data || []).map((item: Record<string, unknown>) => ({
      id: item.id as number,
      slug: item.slug as string,
      title: item.title as string,
      summary: item.summary as string,
      tags: item['tags[]'] as string[] | null,
      read_time: item.read_time as number,
      created_at: item.created_at as string,
    }));

    return NextResponse.json({ success: true, data: posts as Post[] });
  } catch (error) {
    // 如果是 Supabase 未配置导致的错误，返回默认文章
    if (
      String(error).includes('COZE_SUPABASE_URL') ||
      String(error).includes('COZE_SUPABASE_ANON_KEY') ||
      String(error).includes('Invalid supabaseUrl') ||
      String(error).includes('not set')
    ) {
      console.warn('Supabase not configured, returning default posts');
      return NextResponse.json({ success: true, data: defaultPosts });
    }
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}
