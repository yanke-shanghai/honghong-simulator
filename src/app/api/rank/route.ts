import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, HeaderUtils } from 'coze-coding-dev-sdk';
import { getCozeConfig } from '@/lib/coze-config';

const RANK_PROMPT = `你是一个哄哄模拟器的裁判。请根据用户的表现给出段位评定和逐句点评。

## 评判维度
- 话术质量：是否真诚、有共情
- 情绪管理：是否激怒过对方
- 提示使用：用越少越好
- 对话轮数：辅助参考

## 段位标准
- 青铜：全程踩雷，多次激怒对方，或大量依赖提示
- 白银：有进步但反复，时好时坏
- 黄金：整体表现不错，有效安抚了对方
- 王者：话术高超，快速哄好，几乎无失误

## 输出格式（JSON）
{
  "rank": "黄金",
  "comment": "一句有趣的总评",
  "comments": [
    {"round": 1, "userText": "用户说的话", "isGood": false, "comment": "简短点评"},
    {"round": 2, "userText": "用户说的话", "isGood": true, "comment": "简短点评"}
  ]
}

只输出JSON，不要输出其他内容。`;

export async function POST(request: NextRequest) {
  try {
    const { messages, isVictory, roundCount, hintsUsed } = await request.json();
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = getCozeConfig();
    const client = new LLMClient(config, customHeaders);

    const dialogueSummary = messages
      .filter((m: { role: string }) => m.role === 'user')
      .map((m: { role: string; text: string }, i: number) => `第${i + 1}轮用户说："${m.text}"`)
      .join('\n');

    const response = await client.invoke(
      [
        { role: 'system', content: RANK_PROMPT },
        {
          role: 'user',
          content: `结果：${isVictory ? '胜利' : '失败'}\n对话轮数：${roundCount}\n使用提示次数：${hintsUsed}/3\n对话摘要：\n${dialogueSummary}\n请评定段位：`,
        },
      ],
      {
        model: 'doubao-seed-2-0-mini-260215',
        temperature: 0.7,
      }
    );

    let parsed;
    try {
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch ? jsonMatch[0] : response.content);
    } catch {
      parsed = {
        rank: isVictory ? '黄金' : '青铜',
        comment: isVictory ? '表现不错，继续加油！' : '还需努力，多学学哄人技巧~',
        comments: [],
      };
    }

    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Rank API error:', error);
    return NextResponse.json({
      rank: '青铜',
      comment: '评定失败',
      comments: [],
    });
  }
}
