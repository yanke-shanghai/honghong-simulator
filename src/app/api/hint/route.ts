import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, HeaderUtils } from 'coze-coding-dev-sdk';
import { getCozeConfig } from '@/lib/coze-config';

const HINT_PROMPT = `你是一个哄人教练。用户在哄正在生气的女朋友，他需要你的帮助。

根据当前的对话情况，给出一条简短的哄人建议（1-2句话）。
建议要具体、实用，告诉用户应该说什么方向的话。
语气轻松友好，像一个好朋友在旁边支招。

## 示例
- "别找借口啦！直接承认错误，说你在意她的感受"
- "她现在需要的是你的态度和行动，光说对不起没用，说点实际的"
- "她其实在等你哄她呢，撒个娇试试？"`;

export async function POST(request: NextRequest) {
  try {
    const { messages, reason, patience, hintsRemaining } = await request.json();

    if (hintsRemaining <= 0) {
      return NextResponse.json({ error: '没有更多提示了', hintsRemaining: 0 }, { status: 400 });
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = getCozeConfig();
    const client = new LLMClient(config, customHeaders);

    const contextInfo = messages
      .map((m: { role: string; text: string }) => `${m.role === 'user' ? '用户' : '女朋友'}：${m.text}`)
      .join('\n');

    const response = await client.invoke(
      [
        { role: 'system', content: HINT_PROMPT },
        {
          role: 'user',
          content: `她生气原因：${reason}\n当前耐心值：${patience}/100\n对话记录：\n${contextInfo || '（还没有对话）'}\n请给出哄人建议：`,
        },
      ],
      {
        model: 'doubao-seed-2-0-mini-260215',
        temperature: 0.8,
      }
    );

    return NextResponse.json({
      hint: response.content.trim(),
      hintsRemaining: hintsRemaining - 1,
    });
  } catch (error) {
    console.error('Hint API error:', error);
    return NextResponse.json({ error: '获取建议失败' }, { status: 500 });
  }
}
