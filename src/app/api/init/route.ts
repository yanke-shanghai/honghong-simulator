import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, HeaderUtils } from 'coze-coding-dev-sdk';
import { getCozeConfig } from '@/lib/coze-config';

const INIT_PROMPT = `你是一个哄哄模拟器的情绪分析师。用户会告诉你他女朋友生气的原因，你需要评估这件事的严重程度，给出一个初始耐心值。

## 评估标准
- 小事（回消息慢、忘记小事）：耐心值 65-75
- 中等（忘记纪念日、放鸽子）：耐心值 45-60
- 大事（和其他异性暧昧、说谎）：耐心值 25-40
- 极严重（出轨、背叛）：耐心值 10-20

## 输出格式
只输出一个数字，不要输出其他内容。
例如：55`;

export async function POST(request: NextRequest) {
  try {
    const { reason } = await request.json();

    if (!reason || typeof reason !== 'string' || reason.trim().length === 0) {
      return NextResponse.json({ error: '请输入生气原因' }, { status: 400 });
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = getCozeConfig();
    const client = new LLMClient(config, customHeaders);

    const response = await client.invoke(
      [
        { role: 'system', content: INIT_PROMPT },
        { role: 'user', content: `她生气的原因：${reason}` },
      ],
      {
        model: 'doubao-seed-2-0-mini-260215',
        temperature: 0.3,
      }
    );

    const patience = Math.max(10, Math.min(100, parseInt(response.content.trim(), 10) || 50));

    return NextResponse.json({ patience });
  } catch (error) {
    console.error('Init API error:', error);
    return NextResponse.json({ patience: 50 });
  }
}
