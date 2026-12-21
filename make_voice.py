# pip install edge-tts   ثم   python make_voice.py
import asyncio, hashlib, json, os, re, edge_tts
src = open('server.js', encoding='utf8').read()
clues = re.findall(r'"(الدليل [^:"]*:[^"]*)"', src.split('const HARD=')[1].split(';\n')[0])
async def main():
    os.makedirs('public/voice', exist_ok=True)
    index = {}
    for c in clues:
        text = re.sub(r'^الدليل [^:]*:\s*', '', c)
        name = hashlib.md5(text.encode()).hexdigest() + '.mp3'
        await edge_tts.Communicate(text, 'ar-EG-SalmaNeural', rate='-18%', pitch='-3Hz', volume='-5%').save('public/voice/' + name)
        index[text] = name
    json.dump(index, open('public/voice/index.json', 'w', encoding='utf8'), ensure_ascii=False)
    print('تم', len(index))
asyncio.run(main())
