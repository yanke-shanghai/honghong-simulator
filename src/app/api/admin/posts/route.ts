import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { verifyAdminPassword, unauthorizedResponse } from '../auth';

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

/**
 * GET /api/admin/posts
 * 获取所有文章（含草稿）
 */
export async function GET(request: NextRequest) {
  if (!verifyAdminPassword(request)) {
    return unauthorizedResponse();
  }

  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('posts')
      .select('id, slug, title, summary, content, "tags[]", read_time, published, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (error) throw new Error(`查询失败: ${error.message}`);

    // 将 tags[] 转换为 tags
    const posts = (data || []).map((item: Record<string, unknown>) => ({
      id: item.id as number,
      slug: item.slug as string,
      title: item.title as string,
      summary: item.summary as string,
      content: item.content as string,
      tags: item['tags[]'] as string[] | null,
      read_time: item.read_time as number,
      published: item.published as boolean,
      created_at: item.created_at as string,
      updated_at: item.updated_at as string,
    }));

    return NextResponse.json({ success: true, data: posts as Post[] });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/posts
 * 创建新文章
 */
export async function POST(request: NextRequest) {
  if (!verifyAdminPassword(request)) {
    return unauthorizedResponse();
  }

  try {
    const body = await request.json();
    const { slug, title, summary, content, tags, read_time, published } = body;

    // 验证必填字段
    if (!title || !slug || !summary || !content) {
      return NextResponse.json(
        { success: false, error: '标题、网址标识、摘要、内容为必填项' },
        { status: 400 }
      );
    }

    // 验证 slug 格式
    if (!/^[a-z0-9-]{3,50}$/.test(slug)) {
      return NextResponse.json(
        { success: false, error: '网址标识只能包含小写字母、数字、连字符，长度 3-50 字符' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('posts')
      .insert({
        slug,
        title,
        summary,
        content,
        'tags[]': tags || [],
        read_time: read_time || 3,
        published: published !== false,
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { success: false, error: '网址标识已存在，请更换' },
          { status: 400 }
        );
      }
      throw new Error(`创建失败: ${error.message}`);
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
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}
