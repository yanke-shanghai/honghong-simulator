import { NextRequest, NextResponse } from 'next/server';
import { TTSClient, HeaderUtils } from 'coze-coding-dev-sdk';
import { getCozeConfig } from '@/lib/coze-config';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text } = body;
    
    console.log('TTS request received:', { 
      text: text?.substring(0, 50), 
      textLength: text?.length,
      bodyKeys: Object.keys(body)
    });

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return NextResponse.json({ error: '请提供要合成的文本' }, { status: 400 });
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = getCozeConfig();
    const client = new TTSClient(config, customHeaders);

    const response = await client.synthesize({
      uid: 'honghong-user',
      text: text.trim(),
      speaker: 'zh_female_xiaohe_uranus_bigtts',
      audioFormat: 'mp3',
      sampleRate: 24000,
    });

    console.log('TTS response:', { audioUri: response.audioUri, audioSize: response.audioSize });
    return NextResponse.json({ audioUri: response.audioUri });
  } catch (error: any) {
    console.error('TTS API error:', { 
      message: error.message, 
      code: error.statusCode,
      stack: error.stack 
    });
    return NextResponse.json({ error: '语音合成失败: ' + (error.message || '未知错误') }, { status: 500 });
  }
}
