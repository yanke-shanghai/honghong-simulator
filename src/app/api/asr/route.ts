import { NextRequest, NextResponse } from 'next/server';
import { ASRClient, HeaderUtils } from 'coze-coding-dev-sdk';
import { getCozeConfig } from '@/lib/coze-config';

export async function POST(request: NextRequest) {
  try {
    // Accept both JSON (base64) and FormData (file upload)
    const contentType = request.headers.get('content-type') || '';
    let audioBase64: string;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const audioFile = formData.get('audio') as File;
      if (!audioFile) {
        return NextResponse.json({ error: '未找到音频文件' }, { status: 400 });
      }
      const buffer = Buffer.from(await audioFile.arrayBuffer());
      audioBase64 = buffer.toString('base64');
    } else {
      const body = await request.json();
      audioBase64 = body.audioBase64;
      if (!audioBase64) {
        return NextResponse.json({ error: '未提供音频数据' }, { status: 400 });
      }
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = getCozeConfig();
    const client = new ASRClient(config, customHeaders);

    const result = await client.recognize({
      uid: 'honghong-user',
      base64Data: audioBase64,
    });

    return NextResponse.json({ text: result.text || '' });
  } catch (error) {
    console.error('ASR API error:', error);
    return NextResponse.json({ error: '语音识别失败' }, { status: 500 });
  }
}
