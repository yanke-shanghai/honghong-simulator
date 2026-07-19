import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET(req: NextRequest) {
  const token = req.headers.get('x-session');

  if (!token) {
    return NextResponse.json({ error: '请先登录' }, { status: 401 });
  }

  const client = getSupabaseClient(token);
  const { data: { user }, error: authError } = await client.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: '认证失败' }, { status: 401 });
  }

  const { data, error } = await client
    .from('game_records')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, data });
}

export async function POST(req: NextRequest) {
  const token = req.headers.get('x-session');

  if (!token) {
    return NextResponse.json({ error: '请先登录' }, { status: 401 });
  }

  const client = getSupabaseClient(token);
  const { data: { user }, error: authError } = await client.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: '认证失败' }, { status: 401 });
  }

  const body = await req.json();
  const { reason, patience_initial, patience_final, rounds, rank, score, ai_comment, messages } = body;

  if (!reason || !rank || !messages) {
    return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
  }

  const { data, error } = await client
    .from('game_records')
    .insert({
      user_id: user.id,
      reason,
      patience_initial: patience_initial || 0,
      patience_final: patience_final || 0,
      rounds: rounds || 0,
      rank,
      score: score || 0,
      ai_comment: ai_comment || '',
      messages,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // 更新用户资料
  await client
    .from('user_profiles')
    .upsert({
      user_id: user.id,
      total_games: 0, // 会在后面更新
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', user.id);

  // 更新游戏次数
  const { data: profile } = await client
    .from('user_profiles')
    .select('total_games')
    .eq('user_id', user.id)
    .single();

  if (profile) {
    await client
      .from('user_profiles')
      .update({
        total_games: (profile.total_games || 0) + 1,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id);
  }

  return NextResponse.json({ success: true, data });
}
