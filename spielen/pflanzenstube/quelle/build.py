import json,base64,re,glob,os
d=open('/home/claude/pflanzenstube/game/en_dict.js').read()
EN,_=json.JSONDecoder().raw_decode(d[d.index('{'):])
meta=json.load(open('meta.json'))
for m in meta:
    m['ne']=EN.get(m['n'],m['n']); m['facte']=EN.get(m['fact'],m['fact'])
RAR=[{'n':'Gewöhnlich','c':'#5f8a63'},{'n':'Beliebt','c':'#23857a'},{'n':'Selten','c':'#3a68bd'},{'n':'Rarität','c':'#a83f94'},{'n':'Legendär','c':'#bb7a12'}]
for r in RAR: r['ne']=EN[r['n']]
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
imgs={os.path.basename(f)[:-5]:'data:image/webp;base64,'+b64(f) for f in glob.glob('img/*_?.webp')}
h=open('template.html').read()
h=h.replace('__FONT_YS__',b64('young-serif-latin-400-normal.woff2')).replace('__FONT_F5__',b64('figtree-latin-500-normal.woff2')).replace('__FONT_F7__',b64('figtree-latin-700-normal.woff2'))
h=h.replace('__IMG_icon__','data:image/webp;base64,'+b64('img/icon.webp'))
h=h.replace('__IMGS__',json.dumps(imgs)).replace('__SPECIES__',json.dumps(meta,ensure_ascii=False)).replace('__RAR__',json.dumps(RAR,ensure_ascii=False)).replace('__STAGE__','[]')
os.makedirs('out',exist_ok=True);open('out/index.html','w').write(h)
print(len(h)//1024,'KB')
