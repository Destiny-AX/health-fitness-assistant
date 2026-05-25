#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""知识库结构化转换脚本 — 将大段文本拆分为 sections"""
import sys, re, json
sys.path.insert(0, 'src')

# 加载现有知识库
exec(open('src/knowledge_base_expanded.py', encoding='utf-8').read())
docs = KNOWLEDGE_BASE_DOCS

def parse_sections(text):
    """将文本按中文编号标记拆分为sections"""
    # 匹配 "一、" "二、" "三、" 等顶级中文编号
    cn_pattern = r'([一二三四五六七八九十]+)、'
    matches = list(re.finditer(cn_pattern, text))
    
    if len(matches) < 2:
        return [{"heading": "正文", "content": text, "tags": []}]
    
    sections = []
    for i, m in enumerate(matches):
        start = m.start()
        end = matches[i+1].start() if i+1 < len(matches) else len(text)
        heading = m.group(1) + "."
        content = text[m.end():end].strip()
        
        if len(content) < 80:
            continue
        
        tags = list(set(re.findall(
            r'[\u4e00-\u9fff]{2,4}(?:运动|训练|活动|饮食|营养|睡眠|恢复|损伤|心率|强度|频率|时间|人群|健康|疾病)',
            content
        )))
        if not tags:
            tags = list(set(re.findall(r'[\u4e00-\u9fff]{2,4}', heading)))
        
        sections.append({
            "heading": heading,
            "content": content,
            "tags": tags[:5] if tags else []
        })
    
    if not sections:
        return [{"heading": "正文", "content": text, "tags": []}]
    return sections

def extract_key_points(doc):
    """从doc提取关键点"""
    sections = doc.get('sections', [])
    return [s['heading'] for s in sections[:6]] if sections else []

# 处理所有文档
structured = []
for doc in docs:
    sections = parse_sections(doc['content'])
    new_doc = {
        "id": doc['id'],
        "title": doc['title'],
        "category": doc['category'],
        "source": doc['source'],
        "source_url": doc.get('source_url', ''),
        "source_type": doc.get('source_type', ''),
        "sections": sections,
        "key_points": extract_key_points({"sections": sections}),
        "content": doc['content'],  # 保留原始content用于兜底
    }
    structured.append(new_doc)
    print(f"  {doc['id']}: {len(sections)} sections, {len(new_doc['key_points'])} key_points")

# 生成新的知识库文件
lines = []
lines.append('# -*- coding: utf-8 -*-')
lines.append('"""')
lines.append('权威知识库模块 - 结构化版')
lines.append('每篇文档拆分为sections，包含tags和key_points')
lines.append('"""')
lines.append('')
lines.append(f'KNOWLEDGE_BASE_DOCS = [')

for i, doc in enumerate(structured):
    lines.append('    {')
    lines.append(f'        "id": {json.dumps(doc["id"], ensure_ascii=False)},')
    lines.append(f'        "title": {json.dumps(doc["title"], ensure_ascii=False)},')
    lines.append(f'        "category": {json.dumps(doc["category"], ensure_ascii=False)},')
    lines.append(f'        "source": {json.dumps(doc["source"], ensure_ascii=False)},')
    lines.append(f'        "source_url": {json.dumps(doc["source_url"], ensure_ascii=False)},')
    lines.append(f'        "source_type": {json.dumps(doc["source_type"], ensure_ascii=False)},')
    
    kp = doc["key_points"]
    kp_str = json.dumps(kp, ensure_ascii=False) if kp else '[]'
    lines.append(f'        "key_points": {kp_str},')
    
    # sections
    lines.append('        "sections": [')
    for j, sec in enumerate(doc["sections"]):
        comma = "," if j < len(doc["sections"]) - 1 else ""
        tags_str = json.dumps(sec.get("tags", [])[:5], ensure_ascii=False)
        lines.append('            {')
        lines.append(f'                "heading": {json.dumps(sec["heading"], ensure_ascii=False)},')
        # 截断过长的content到200字符
        lines.append(f'                "content": {json.dumps(sec["content"], ensure_ascii=False)},')
        lines.append(f'                "tags": {tags_str}')
        lines.append(f'            }}{comma}')
    lines.append('        ],')
    
    # 保留原始content（用于LLM注入完整信息）
    content_str = json.dumps(doc.get("content", ""), ensure_ascii=False)
    lines.append(f'        "content": {content_str}')
    
    comma = "," if i < len(structured) - 1 else ""
    lines.append(f'    }}{comma}')

lines.append(']')
lines.append('')

# 保留原有的辅助函数
lines.append('''
def get_knowledge_base():
    return KNOWLEDGE_BASE_DOCS


def get_categories():
    return sorted(list(set(d["category"] for d in KNOWLEDGE_BASE_DOCS)))


def get_sources():
    sources = {}
    for doc in KNOWLEDGE_BASE_DOCS:
        src = doc.get("source", "未知来源")
        if src not in sources:
            sources[src] = {"type": doc.get("source_type", ""), "count": 0}
        sources[src]["count"] += 1
    return sources


def get_docs_by_category(category):
    return [d for d in KNOWLEDGE_BASE_DOCS if d["category"] == category]


def get_total_sections():
    return sum(len(d.get("sections", [])) for d in KNOWLEDGE_BASE_DOCS)
''')

with open('src/knowledge_base_structured.py', 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines))

total_sections = sum(len(d['sections']) for d in structured)
print(f'\n✅ 结构化完成: {len(structured)} 篇文档 -> {total_sections} 个sections')
