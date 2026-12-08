import sys,glob,collections
sys.path.insert(0,'.')
import ch_selfmall_title_check as c
ps=[p for d in ('cases','products/203') for p in glob.glob(d+'/*.html')]
infos={p:c.read(p) for p in ps}
titles=collections.defaultdict(list)
for p,i in infos.items():
    if not i['skip'] and i['title']: titles[i['title']].append(p)
for t in sys.argv[1:]:
    i=infos.get(t) or c.read(t)
    b,w=c.check(t,i,titles); print(t,len(i['title']),i['title'],'BLOCK',b,'WARN',w)
