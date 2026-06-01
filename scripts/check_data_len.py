import json
d = json.load(open('data/finetune_train_v2.json', encoding='utf-8'))
full_lens = []
for x in d:
    text = f'<|im_start|>system\n{x.get("instruction","")}<|im_end|>\n<|im_start|>user\n{x.get("input","")}<|im_end|>\n<|im_start|>assistant\n{x.get("output","")}<|im_end|>'
    full_lens.append(len(text))
print(f'ChatML全文长度: min={min(full_lens)}, max={max(full_lens)}, avg={sum(full_lens)//len(full_lens)}')
over = [l for l in full_lens if l > 2400]
print(f'超2400字: {len(over)}条')
under = [l for l in full_lens if l < 50]
print(f'低于50字: {len(under)}条')
