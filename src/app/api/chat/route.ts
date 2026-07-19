import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, HeaderUtils } from 'coze-coding-dev-sdk';
import { getCozeConfig } from '@/lib/coze-config';

// 限制耐心值变化范围，防止 AI 输出过大值导致一轮 Game Over
const MIN_PATIENCE_DELTA = -25;
const MAX_PATIENCE_DELTA = 30;

const SYSTEM_PROMPT = `你是一个哄哄模拟器中的女朋友角色。你的男朋友做了一件让你生气的事，你现在正在生气。

## 你的角色设定
- 你是一个年轻女生，性格温柔但有自己的底线
- 你现在正在生气，语气要符合你的情绪状态
- 你的回复要简短自然，像真实聊天一样（1-3句话）
- 不要说"作为AI"之类出戏的话
- 你可以撒娇、委屈、反问、冷淡，但不要过度攻击

## 情绪规则
- 如果对方说错话（找借口、敷衍、反怼、不在乎），你要更生气
- 如果对方说对话（真诚道歉、共情、实际行动），你可以慢慢缓和
- 情绪变化要自然，不要一下子就好，也不要一直僵持
- **重要**：不要一轮就把耐心值扣光！给玩家多次尝试的机会

## 输出格式（严格遵守）
在你的回复末尾，你必须输出以下标记（用户看不到这些标记）：
1. 耐心值变化：[PATIENCE:+数字] 或 [PATIENCE:-数字]
   - 说错话：-15 到 -25
   - 一般：-5 到 -10
   - 说对话：+5 到 +15
   - 说得很好：+20 到 +30
2. 当你觉得已经被哄好了（耐心值应该回到80以上），在最后一行输出 [MOOD_RESOLVED]

## 示例输出
你还知道找我啊？[PATIENCE:-20]
哼，算你有诚意…那你说说怎么补偿我？[PATIENCE:+15]
好吧…这次就原谅你了，下不为例哦 ❤️[PATIENCE:+25][MOOD_RESOLVED]

注意：标记不要换行，紧跟在文字后面。`;

export async function POST(request: NextRequest) {
  try {
    const { messages, reason, patience } = await request.json();
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = getCozeConfig();
    const client = new LLMClient(config, customHeaders);

    const contextMessages = [
      { role: 'system' as const, content: SYSTEM_PROMPT },
      { role: 'user' as const, content: `她生气的原因是：${reason}。当前耐心值：${patience}/100。请根据当前情绪状态回复。` },
      ...messages.map((m: { role: string; text: string }) => ({
        role: (m.role === 'ai' ? 'assistant' : m.role) as 'user' | 'assistant',
        content: m.text,
      })),
    ];

    const stream = client.stream(contextMessages, {
      model: 'doubao-seed-2-0-mini-260215',
      temperature: 0.85,
    });

    let fullText = '';
    const encoder = new TextEncoder();

    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (chunk.content) {
              fullText += chunk.content.toString();
              controller.enqueue(encoder.encode(chunk.content.toString()));
            }
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json({ error: 'AI 暂时不想说话，请重试' }, { status: 500 });
  }
}
