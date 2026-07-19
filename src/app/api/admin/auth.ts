import { NextRequest, NextResponse } from 'next/server';

/**
 * 验证管理员密码
 * 简单实现：使用环境变量或硬编码密码
 * 生产环境应该使用更安全的认证方式
 */
export function verifyAdminPassword(request: NextRequest): boolean {
  const authHeader = request.headers.get('authorization');
  
  // 从环境变量读取管理员密码，默认是 'admin123'
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  
  // 支持 Bearer token 或 Basic auth
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    return token === adminPassword;
  }
  
  if (authHeader?.startsWith('Basic ')) {
    const base64 = authHeader.slice(6);
    const decoded = Buffer.from(base64, 'base64').toString();
    const [, password] = decoded.split(':');
    return password === adminPassword;
  }
  
  // 也支持 query parameter（方便测试）
  const url = new URL(request.url);
  const token = url.searchParams.get('token');
  if (token === adminPassword) {
    return true;
  }
  
  return false;
}

export function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, error: '未授权访问' },
    { status: 401 }
  );
}
