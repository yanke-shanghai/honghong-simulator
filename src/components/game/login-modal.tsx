'use client';

import { useState, useEffect } from 'react';
import { getSupabaseBrowserClientWithRetry } from '@/lib/supabase-browser';
import { X, Phone, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onSkip?: () => void;
}

type LoginMode = 'phone' | 'email';
type EmailMode = 'login' | 'register';

export function LoginModal({ isOpen, onClose, onSuccess, onSkip }: LoginModalProps) {
  const [mode, setMode] = useState<LoginMode>('phone');
  const [emailMode, setEmailMode] = useState<EmailMode>('login');

  // 手机号登录状态
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [sendingCode, setSendingCode] = useState(false);

  // 邮箱登录状态
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // 通用状态
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [supabaseAvailable, setSupabaseAvailable] = useState(true);

  // 检查 Supabase 是否可用
  useEffect(() => {
    getSupabaseBrowserClientWithRetry()
      .then(() => setSupabaseAvailable(true))
      .catch(() => setSupabaseAvailable(false));
  }, []);

  if (!isOpen) return null;

  // 发送验证码
  const handleSendCode = async () => {
    if (!phone || phone.length < 11) {
      setError('请输入正确的手机号');
      return;
    }

    setError('');
    setSendingCode(true);

    try {
      const supabase = await getSupabaseBrowserClientWithRetry();
      const { error } = await supabase.auth.signInWithOtp({
        phone: '+86' + phone,
      });

      if (error) {
        setError(error.message);
        return;
      }

      // 开始倒计时
      setCountdown(60);
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      setError('发送验证码失败，请重试');
    } finally {
      setSendingCode(false);
    }
  };

  // 手机号登录/注册
  const handlePhoneLogin = async () => {
    if (!phone || phone.length < 11) {
      setError('请输入正确的手机号');
      return;
    }

    if (!code || code.length < 4) {
      setError('请输入验证码');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const supabase = await getSupabaseBrowserClientWithRetry();
      const { error } = await supabase.auth.verifyOtp({
        phone: '+86' + phone,
        token: code,
        type: 'sms',
      });

      if (error) {
        setError('验证码错误或已过期，请重试或重新获取');
        return;
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError('登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 邮箱登录
  const handleEmailLogin = async () => {
    if (!email || !email.includes('@')) {
      setError('请输入正确的邮箱');
      return;
    }

    if (!password || password.length < 6) {
      setError('密码至少 6 位');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const supabase = await getSupabaseBrowserClientWithRetry();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError('邮箱或密码错误');
        return;
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError('登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 邮箱注册
  const handleEmailRegister = async () => {
    if (!email || !email.includes('@')) {
      setError('请输入正确的邮箱');
      return;
    }

    if (!password || password.length < 6) {
      setError('密码至少 6 位');
      return;
    }

    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const supabase = await getSupabaseBrowserClientWithRetry();
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        setError(error.message);
        return;
      }

      // 注册成功后自动登录
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (loginError) {
        setError('注册成功，但登录失败，请手动登录');
        setEmailMode('login');
        return;
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError('注册失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* 背景遮罩 */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* 弹窗内容 */}
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-pink-50 transition-colors z-10"
        >
          <X className="w-5 h-5 text-gray-400" />
        </button>

        {/* 应用图标和名称 */}
        <div className="pt-8 pb-4 text-center">
          <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-pink-300 to-violet-300 rounded-2xl flex items-center justify-center shadow-lg">
            <span className="text-3xl">💕</span>
          </div>
          <h2 className="text-2xl font-bold text-[#4A334D]">哄哄模拟器</h2>
          <p className="text-sm text-gray-500 mt-1">登录后继续游戏</p>
        </div>

        {/* 登录方式切换 */}
        <div className="px-6 pb-4">
          <div className="flex gap-2 p-1 bg-pink-50 rounded-xl">
            <button
              onClick={() => { setMode('phone'); setError(''); }}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                mode === 'phone'
                  ? 'bg-white text-pink-600 shadow-sm'
                  : 'text-gray-600 hover:text-pink-600'
              }`}
            >
              <Phone className="w-4 h-4 inline mr-1" />
              手机号
            </button>
            <button
              onClick={() => { setMode('email'); setError(''); }}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                mode === 'email'
                  ? 'bg-white text-pink-600 shadow-sm'
                  : 'text-gray-600 hover:text-pink-600'
              }`}
            >
              <Mail className="w-4 h-4 inline mr-1" />
              邮箱
            </button>
          </div>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="px-6 pb-4">
            <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600">
              {error}
            </div>
          </div>
        )}

        {/* 手机号登录表单 */}
        {mode === 'phone' && (
          <div className="px-6 pb-6 space-y-4">
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="tel"
                placeholder="请输入手机号"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
                className="w-full pl-11 pr-4 py-3 bg-pink-50 border border-pink-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent transition-all"
              />
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="请输入验证码"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full pl-11 pr-4 py-3 bg-pink-50 border border-pink-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent transition-all"
                />
              </div>
              <button
                onClick={handleSendCode}
                disabled={countdown > 0 || sendingCode}
                className={`px-4 py-3 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  countdown > 0 || sendingCode
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-pink-300 text-white hover:bg-pink-400 active:scale-95'
                }`}
              >
                {sendingCode ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : countdown > 0 ? (
                  `${countdown}s`
                ) : (
                  '获取验证码'
                )}
              </button>
            </div>

            <button
              onClick={handlePhoneLogin}
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-pink-300 to-violet-300 text-white font-medium rounded-xl hover:from-pink-400 hover:to-violet-400 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-pink-200"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin mx-auto" />
              ) : (
                '登录/注册'
              )}
            </button>

            <p className="text-xs text-gray-400 text-center">
              未注册的手机号将自动创建账号
            </p>

            {!supabaseAvailable && (
              <button
                onClick={() => {
                  onSkip?.();
                  onClose();
                }}
                className="w-full py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                跳过登录，直接开始游戏
              </button>
            )}
          </div>
        )}

        {/* 邮箱登录/注册表单 */}
        {mode === 'email' && (
          <div className="px-6 pb-6 space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                placeholder="请输入邮箱"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-pink-50 border border-pink-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent transition-all"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="请输入密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-11 py-3 bg-pink-50 border border-pink-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent transition-all"
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-pink-100 rounded-full transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4 text-gray-400" />
                ) : (
                  <Eye className="w-4 h-4 text-gray-400" />
                )}
              </button>
            </div>

            {emailMode === 'register' && (
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="请确认密码"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-pink-50 border border-pink-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent transition-all"
                />
              </div>
            )}

            <button
              onClick={emailMode === 'login' ? handleEmailLogin : handleEmailRegister}
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-pink-300 to-violet-300 text-white font-medium rounded-xl hover:from-pink-400 hover:to-violet-400 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-pink-200"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin mx-auto" />
              ) : emailMode === 'login' ? (
                '登录'
              ) : (
                '注册'
              )}
            </button>

            <div className="text-center">
              <button
                onClick={() => {
                  setEmailMode(emailMode === 'login' ? 'register' : 'login');
                  setError('');
                }}
                className="text-sm text-pink-500 hover:text-pink-600 transition-colors"
              >
                {emailMode === 'login' ? '还没有账号？去注册' : '已有账号？去登录'}
              </button>
            </div>

            {!supabaseAvailable && (
              <button
                onClick={() => {
                  onSkip?.();
                  onClose();
                }}
                className="w-full py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                跳过登录，直接开始游戏
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
