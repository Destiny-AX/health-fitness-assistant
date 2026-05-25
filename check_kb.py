# -*- coding: utf-8 -*-
"""检查知识库统计信息"""
from src.knowledge_base_authoritative import get_knowledge_base, get_sources
import os

# 获取知识库统计
docs = get_knowledge_base()
sources = get_sources()

print('=== 知识库统计 ===')
print(f'文档总数: {len(docs)} 篇')
print(f'\n分类统计:')
categories = {}
for doc in docs:
    cat = doc['category']
    categories[cat] = categories.get(cat, 0) + 1
for cat, count in sorted(categories.items()):
    print(f'  - {cat}: {count}篇')

print(f'\n权威来源统计:')
for source, info in sources.items():
    print(f'  - {source}')
    print(f'    类型: {info["type"]}')
    print(f'    文档数: {info["count"]}篇')
    print(f'    链接: {info["url"]}')

# 计算总字数
total_chars = sum(len(doc['content']) for doc in docs)
print(f'\n总字数: {total_chars} 字符')
print(f'平均每篇: {total_chars // len(docs)} 字符')

# 检查文件是否存在
print(f'\n=== 文件检查 ===')
kb_file = 'src/knowledge_base_authoritative.py'
if os.path.exists(kb_file):
    size = os.path.getsize(kb_file)
    print(f'知识库文件存在: {kb_file}')
    print(f'   文件大小: {size:,} 字节')
else:
    print(f'知识库文件不存在: {kb_file}')
