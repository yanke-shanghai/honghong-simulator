#!/usr/bin/env python3
"""
测试用例：验证用户认证和游戏记录保存功能
使用 Supabase SDK 直接测试
"""

import requests
import json
import time

BASE_URL = "http://localhost:5000"

def test_supabase_config():
    """测试 1: 获取 Supabase 配置"""
    print("=" * 60)
    print("测试 1: 获取 Supabase 配置")
    print("=" * 60)
    
    response = requests.get(f"{BASE_URL}/api/supabase-config")
    print(f"状态码：{response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        print(f"URL: {data.get('url', 'N/A')}")
        print(f"AnonKey: {data.get('anonKey', 'N/A')[:20]}...")
        print("✅ 通过")
        return data
    else:
        print(f"❌ 失败：{response.text}")
        return None

def test_save_game_record_direct(token, user_id):
    """测试 2: 直接保存游戏记录到数据库"""
    print("\n" + "=" * 60)
    print("测试 2: 直接保存游戏记录到数据库")
    print("=" * 60)
    
    if not token:
        print("⚠️  跳过（无 token）")
        return False
    
    # 测试数据
    game_record = {
        "user_id": user_id,
        "reason": "忘了纪念日（测试）",
        "patience_initial": 60,
        "patience_final": 85,
        "rounds": 5,
        "rank": "黄金",
        "score": 82,
        "ai_comment": "表现不错，但还有进步空间。（测试数据）",
        "messages": [
            {"role": "ai", "content": "哼，你居然忘了纪念日！"},
            {"role": "user", "content": "对不起，我错了，我保证以后不会忘了。"},
            {"role": "ai", "content": "这还差不多，原谅你了。"},
            {"role": "user", "content": "太好了，我带你去吃好吃的！"},
            {"role": "ai", "content": "[MOOD_RESOLVED] 好吧，这次就放过你啦~"}
        ]
    }
    
    response = requests.post(
        f"{BASE_URL}/api/game-records",
        headers={
            "Content-Type": "application/json",
            "x-session": token
        },
        json=game_record
    )
    print(f"状态码：{response.status_code}")
    print(f"响应：{response.text[:300]}")
    
    if response.status_code == 200:
        print("✅ 通过")
        return True
    else:
        print("❌ 失败")
        return False

def test_get_game_records(token):
    """测试 3: 获取游戏记录列表"""
    print("\n" + "=" * 60)
    print("测试 3: 获取游戏记录列表")
    print("=" * 60)
    
    if not token:
        print("⚠️  跳过（无 token）")
        return False
    
    response = requests.get(
        f"{BASE_URL}/api/game-records",
        headers={"x-session": token}
    )
    print(f"状态码：{response.status_code}")
    print(f"响应：{response.text[:300]}")
    
    if response.status_code == 200:
        data = response.json()
        records = data.get('data', [])
        print(f"记录数：{len(records)}")
        if len(records) > 0:
            print("✅ 通过")
            return True
        else:
            print("⚠️  记录为空")
            return False
    else:
        print("❌ 失败")
        return False

def test_database_records():
    """测试 4: 直接查询数据库"""
    print("\n" + "=" * 60)
    print("测试 4: 直接查询数据库")
    print("=" * 60)
    print("请在数据库中执行以下 SQL 查询：")
    print("SELECT * FROM game_records ORDER BY created_at DESC LIMIT 5;")
    print("SELECT * FROM user_profiles ORDER BY created_at DESC LIMIT 5;")

def main():
    print("\n" + "🚀" * 30)
    print("哄哄模拟器 - 用户认证系统测试")
    print("🚀" * 30)
    
    # 测试 1: 获取配置
    config = test_supabase_config()
    if not config:
        print("\n❌ 无法获取 Supabase 配置，测试终止")
        return
    
    # 注意：由于 Supabase Auth 的注册/登录需要在前端完成
    # 这里我们使用已有的用户 token 来测试游戏记录保存
    
    # 提示用户手动获取 token
    print("\n" + "=" * 60)
    print("重要提示")
    print("=" * 60)
    print("由于 Supabase Auth 的注册/登录需要在前端完成，")
    print("请按照以下步骤操作：")
    print("1. 在浏览器中打开预览页面")
    print("2. 点击'登录/注册'按钮")
    print("3. 使用手机号注册并登录")
    print("4. 玩一局游戏")
    print("5. 查看数据库中的 game_records 表")
    print("\n或者，你可以使用以下测试数据直接调用 API：")
    print("- 需要有效的 x-session token")
    print("- 需要有效的 user_id")
    
    # 测试 2: 保存游戏记录（需要 token）
    # test_save_game_record_direct(token, user_id)
    
    # 测试 3: 获取游戏记录
    # test_get_game_records(token)
    
    # 测试 4: 数据库查询
    test_database_records()
    
    print("\n" + "=" * 60)
    print("测试总结")
    print("=" * 60)
    print("1. Supabase 配置：✅")
    print("2. 注册/登录：需要在前端完成")
    print("3. 游戏记录保存：需要有效的 token")
    print("4. 数据库记录：请手动查询")
    
    print("\n" + "📝" * 30)
    print("请在浏览器中完成以下操作来验证：")
    print("1. 打开预览页面")
    print("2. 注册并登录")
    print("3. 玩一局游戏")
    print("4. 查看数据库中的 game_records 表")
    print("" * 30)

if __name__ == "__main__":
    main()
