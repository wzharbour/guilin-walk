"""Prepare a self-contained LOCAL development Worker and static asset tree.
No account or remote database is required. See online/README.md for startup.
"""
from pathlib import Path
import json, subprocess, sys, shutil
here=Path(__file__).resolve().parent
root=here.parent
def prepare():
    subprocess.run([sys.executable,str(root/'model'/'pack_web.py'),'--online'],check=True)
    assets=root/'公共版资源'/'dist'
    result=root/'本机联调'
    public=result/'client'
    public.mkdir(parents=True,exist_ok=True)
    for f in sorted(assets.rglob('*')):
        if not f.is_file() or f.name=='index.html':
            continue
        dest=public/f.relative_to(assets)
        dest.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(f,dest)
    # The hosted build imports raw HTML. Inline the same shell for bare Wrangler.
    raw=(here/'worker.ts').read_text(encoding='utf8')
    tag='import shell from "./home.html?raw";'
    assert raw.count(tag)==1
    shell=(assets/'index.html').read_text(encoding='utf8')
    entry=raw.replace(tag,'const shell='+json.dumps(shell,ensure_ascii=True)+';')
    (result/'worker.ts').write_text(entry,encoding='utf8')
    shutil.copyfile(here/'campus.mjs',result/'campus.mjs')
    (result/'schema.sql').write_text('\n'.join(p.read_text('utf8') for p in sorted((here/'drizzle').glob('*.sql'))),'utf8')
    config={
        'name':'xuhui-local-test',
        'main':'worker.ts',
        'compatibility_date':'2026-05-15',
        'assets':{'directory':'./client','binding':'ASSETS'},
        'd1_databases':[{'binding':'DB','database_name':'xuhui-local','database_id':'00000000-0000-4000-8000-000000000000'}],
        'dev':{'ip':'127.0.0.1','port':8845,'local_protocol':'http'}
    }
    (result/'wrangler.json').write_text(json.dumps(config,indent=2)+'\n',encoding='utf8')
    print('Local Worker prepared in',result.name)
if __name__=='__main__':
    prepare()
