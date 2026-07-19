import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { verifyAdminPassword, unauthorizedResponse } from '../../auth';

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
 * PUT /api/admin/posts/[id]
 * 更新文章
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminPassword(request)) {
    return unauthorizedResponse();
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { slug, title, summary, content, tags, read_time, published } = body;

    // 验证必填字段
    if (!title || !slug || !summary || !content) {
      return NextResponse.json(
        { success: false, error: '标题、网址标识、摘要、内容为必填项' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('posts')
      .update({
        slug,
        title,
        summary,
        content,
        'tags[]': tags || [],
        read_time: read_time || 3,
        published: published !== false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', parseInt(id))
      .select()
      .maybeSingle();

    if (error) throw new Error(`更新失败: ${error.message}`);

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
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/posts/[id]
 * 删除文章
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminPassword(request)) {
    return unauthorizedResponse();
  }

  try {
    const { id } = await params;
    const client = getSupabaseClient();

    const { error } = await client
      .from('posts')
      .delete()
      .eq('id', parseInt(id));

    if (error) throw new Error(`删除失败: ${error.message}`);

    return NextResponse.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}
