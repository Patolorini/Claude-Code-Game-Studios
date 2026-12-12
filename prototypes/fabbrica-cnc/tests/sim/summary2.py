# PROTOTYPE - NOT FOR PRODUCTION
import json, glob, collections, statistics as st
runs=[json.load(open(f)) for f in sorted(glob.glob(__import__('sys').argv[1] + '/run*.json'))]
print('runs', len(runs), 'completed', sum(r['done'] for r in runs))
print('final level: median', st.median(r['level'] for r in runs), 'min', min(r['level'] for r in runs), 'max', max(r['level'] for r in runs))
print('days played: median', st.median(r['day'] for r in runs))
print('sites: ', collections.Counter(r['sites'] for r in runs))
for L in [5,10,15,20,25,30,40,50]:
  v=[r['tl'].get('lvl%d'%L) for r in runs if r['tl'].get('lvl%d'%L) is not None]
  if v: print(f'  level {L}: reached by {len(v)}/{len(runs)}, median day {st.median(v)}')
for s in range(1,5):
  v=[r['tl'].get('site%d'%s) for r in runs if r['tl'].get('site%d'%s) is not None]
  if v: print(f'  site {s+1}: {len(v)} runs, median day {st.median(v)}')
print('recipes found median', st.median(r['found'] for r in runs), 'perks median', st.median(r['perks'] for r in runs), '/', runs[0]['perksAll'])
print('jobs done median', st.median(r['jobsDone'] for r in runs), 'breaks median', st.median(r['breaks'] for r in runs), 'net faults median', st.median(r['netFaults'] for r in runs))
iss=collections.Counter(); ex={}
for r in runs:
  for i in r['issues']: k=(i['kind'], i['msg']); iss[k]+=1; ex.setdefault(k, (r['opts']['seed'], i['day']))
print('ISSUES (runs affected):')
for k,n in iss.most_common(): print(f'  {n:2d} {k[0]}: {k[1]}  e.g. seed {ex[k][0]} day {ex[k][1]}')
er=collections.Counter()
for r in runs:
  for e in r['errors']: er[e['msg'][:200]]+=1
  for e in r['pageErr']: er['PAGE '+e[:200]]+=1
print('ERRORS:'); [print(f'  {n:2d} {m}') for m,n in er.most_common()]
