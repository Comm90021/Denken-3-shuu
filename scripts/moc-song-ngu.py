"""Regenerate book anchors without storing PDF contents. Requires pypdfium2."""
from pathlib import Path
import re, json, sys, unicodedata, difflib
import pypdfium2 as pdf
ROOT = Path(__file__).resolve().parents[1]
src = json.loads((ROOT/'src/data/hoc/hoc.json').read_text(encoding='utf-8-sig'))['sach']
folder = Path(sys.argv[1]) if len(sys.argv)>1 else Path(src['thuMuc'])
out = ROOT/'src/components/sotay/anchors.json'
outdata = {}
pat = re.compile(r'(図|Hình|表|Bảng|例題|Ví dụ|\(|（)[ \u3000]*(\d{1,3})(?:[・·.](\d{1,3}))?([)）]?)')
def collect(sub,lang):
    file=folder/(sub+'_'+lang+'.pdf')
    doc=pdf.PdfDocument(file)
    result={}
    for b in doc.get_toc():
        title=unicodedata.normalize('NFKC',b.get_title().strip())
        m=re.match(r'^(\d{1,2})[-‑–ー](\d{1,2})(?=\D|$)',title)
        dest=b.get_dest()
        if m and dest and dest.get_index() is not None:
            result['§'+'-'.join(m.groups())]=(dest.get_index()+1,.04)
    for i in range(len(doc)):
        page=doc[i]
        w,h=page.get_size()
        tp=page.get_textpage()
        s=tp.get_text_range(0,tp.count_chars())
        for m in pat.finditer(s):
            name,a,b,br=m.groups()
            kind={'図':'H','Hình':'H','表':'B','Bảng':'B','例題':'V','Ví dụ':'V','(':'F','（':'F'}[name]
            if (kind=='V')!=(b is None) or (kind=='F' and not br):continue
            ix=len(s[:m.start()].encode('utf-16-le'))//2
            try: x,y,_,t=tp.get_charbox(ix)
            except Exception: continue
            x=x/w
            if kind=='F' and x<.78: continue
            if kind=='V' and x>.18: continue
            if kind in 'HB' and not (.24<x<.6 and (m.start()==0 or s[m.start()-1] in '\n\r')):continue
            k=kind+a+('·'+b if b else '')
            result.setdefault(k,(i+1,round(1-(y+t)*.5/h,4)))
        tp.close();page.close()
    n=len(doc);doc.close()
    return result,n,file.stat().st_size
# Hand-checked exceptions / exact references in the two KIKAI editions.
verified=[
 ('§1-1',29,.5,29,.5),('F1·5',32,.39,32,.39),('V1',35,.442,35,.442),('V2',36,.727,36,.740),('L2',37,.058,37,.059),('V3',37,.294,37,.276),('L3',37,.732,37,.717),('§1-2',37,.871,37,.836),
 ('§6-4',255,.464,252,.060),('H6·22',256,.237,252,.669),('F6·5',256,.371,252,.809),('F6·6',256,.424,252,.864),('H6·23',256,.579,253,.185),('F6·7',256,.712,253,.323),('H6·24',256,.875,253,.491),('F6·8',256,.932,253,.552),('F6·9',257,.139,253,.681),('H6·25',257,.358,253,.901)]
for sub in ['KIKAI','RIRON','DENRYOKU','HOUKI']:
    jp,jn,js=collect(sub,'JP');vi,vn,vs=collect(sub,'VI')
    manual=verified[1:] if sub=='KIKAI' else []
    exact={m[0] for m in manual}
    pairs=[[*m,True] for m in manual]
    for key,(p,y) in jp.items():
        if key in exact or key not in vi:continue
        q,z=vi[key]
        if abs(p-q)>35 or not (0<=y<=1 and 0<=z<=1):continue
        if sub=='KIKAI' and (29<=p<=37 or 255<=p<=257) and key.startswith('§'):continue
        if sub=='HOUKI' and key.startswith('§') and p>490:continue
        pairs.append([key,p,y,q,z,False])
    pairs.sort(key=lambda m:m[1]+m[2])
    # Maximal monotone sequences between reviewed landmarks; avoid mistaking a cross-reference for a caption.
    kept=[]
    for part in [m for m in pairs if m[5]]+[None]:
        prev=kept[-1] if kept else ['',0,0,0,0]
        stop=part or ['',jn+1,0,vn+1,0]
        seq=[m for m in pairs if not m[5] and prev[1]+prev[2]+.02<m[1]+m[2]<stop[1]+stop[2]-.02 and prev[3]+prev[4]+.02<m[3]+m[4]<stop[3]+stop[4]-.02]
        paths=[]
        for ix,m in enumerate(seq):
            a=max((paths[j] for j in range(ix) if seq[j][3]+seq[j][4]+.02<m[3]+m[4] and seq[j][1]+seq[j][2]+.02<m[1]+m[2]),key=len,default=[])
            paths.append(a+[m])
        kept.extend(max(paths,key=len,default=[]))
        if part:kept.append(part)
    print(sub,jn,vn,len(kept),flush=True)
    outdata[sub]={'size':[js,vs],'count':[jn,vn],'pairs':kept}
    out.write_text(json.dumps(outdata,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
