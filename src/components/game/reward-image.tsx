"use client";

import { useEffect, useState } from "react";

interface RewardImageProps {
  show: boolean;
  onClose: () => void;
}

const REWARD_IMAGES = [
  "/reward-1.jpeg",
  "/reward-2.jpeg",
  "/reward-3.jpeg",
  "/reward-4.jpeg",
];

const REWARD_MESSAGES = [
  "哼，算你会说话~ 💕",
  "这还差不多，给你个奖励 📸",
  "看在你这么会哄的份上... 🥰",
  "勉强原谅你啦，看照片！✨",
];

export function RewardImage({ show, onClose }: RewardImageProps) {
  const [imageIndex, setImageIndex] = useState(0);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (show) {
      // 随机选择一张图片和消息
      const idx = Math.floor(Math.random() * REWARD_IMAGES.length);
      setImageIndex(idx);
      setMessage(REWARD_MESSAGES[Math.floor(Math.random() * REWARD_MESSAGES.length)]);

      // 3 秒后自动关闭
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative mx-4 max-w-sm animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 奖励标签 */}
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
          <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg whitespace-nowrap">
            🎁 哄人奖励
          </div>
        </div>

        {/* 图片容器 */}
        <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-white">
          <img
            src={REWARD_IMAGES[imageIndex]}
            alt="奖励自拍"
            className="w-full h-auto object-cover"
            style={{ maxHeight: "70vh" }}
          />

          {/* 消息气泡 */}
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-lg">
              <p className="text-sm text-gray-700 text-center font-medium">
                {message}
              </p>
            </div>
          </div>
        </div>

        {/* 关闭提示 */}
        <p className="text-center text-white/80 text-xs mt-3">
          点击任意处关闭
        </p>
      </div>
    </div>
  );
}
