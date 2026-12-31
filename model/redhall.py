"""徐汇 · 红楼室内。米制。主体各层、附楼和细部均可在 Blender 中独立检查。
教室的布置依据校方公开照片进行场景设计，并非校舍实测平面图。
"""
from random import Random
data.update(hits3d=[],zones=[],artwork=[],fans=[],stairs=[],clocks=[],seats=[],stands=[])
furniture='10 · 教具与家具'
hall='09 · 一教室内'
STEP=4.12
BASE=.082
Q='#ede4cd'; MILK='#ebe4d5'; WAL='#704535'; DARK='#50362c'; GILT='#b9945c'
METAL='#343e3d'; OCHRE='#c6a075'; DESK='#d0aa70'; CHALK='#214c41'; FROST='#bdd6d2'
def barrier(x,z,w,d,b,h):
    data['hits3d'].append([round(a,4) for a in [x,z,w,d,b+h,b]])
def room(key,name,x,z,w,d,f=0,kind='classroom'):
    data['zones'].append(dict(key=key,name=name,x=x,z=z,w=w,d=d,level=f,kind=kind))
def art(kind,x,y,z,w,h,angle=0,title=''):
    data['artwork'].append([kind,x,y,z,w,h,angle,title])
def endcap(col,x,y,z,w,h,d,rad=.04,n=3):
    # Horizontal rounded-edge joinery, e.g. worn corners on a writing surface.
    ring=[]
    for a in range(4):
        for i in range(n+1):
            t=(a+i/n)*pi/2
            ring.append((x+([1,-1,-1,1][a])*(w/2-rad)+rad*cos(t),z+([1,1,-1,-1][a])*(d/2-rad)+rad*sin(t)))
    m=len(ring)
    faces(col,[(u,k,v) for k in [y-h/2,y+h/2] for u,v in ring], [tuple(range(m)),tuple(reversed(range(m,2*m)))]+[(j,j+m,(j+1)%m+m,(j+1)%m) for j in range(m)])
fixtureCache={}
def furnish(key,x,y,z,build,mode='fixture',a=0):
    if key not in fixtureCache:
        group(key,furniture,mode);build();group()
        ob=last_ob;fixtureCache[key]=ob.data
    else:
        ob=bpy.data.objects.new(key,fixtureCache[key]);coll(furniture).objects.link(ob);ob['surface']=mode
    ob['fixture']=key
    ob.location=xyz((x,y,z));ob.rotation_euler=(0,0,a)
def schoolDesk(kind,modern=False):
    # Double desk, under-desk shelf, two birch chairs, book, notebook and writing tool.
    dark=('#53382a','#394241','#303934')[kind%3]
    top=('#b88352','#d7b47f','#c19768')[kind%3]
    if modern:
        dark='#5c646c'
        top='#e5cfa3'
    endcap(top,0,.765,0,1.59,.067,.538,.044)
    box('#9b7346',0,.687,-.239,1.518,.116,.038)
    box('#8f704a',0,.594,0,1.507,.03,.42)
    for u in (-.731,0,.731):
        box(dark,u,.643,0,.038,.177,.459)
        if not u:continue
        for z in [-.19,.19]:
            box(dark,u,.373,z,.041,.739,.038)
            box('#47433a',u,.035,z,.052,.061,.048)
        box(dark,u,.066,0,.045,.034,.452)
    for s in [-1,1]:
        u=s*.395
        endcap(top,u,.451,.58,.421,.046,.383,.05,2)
        for i in (-.168,.168):
            box(dark,u+i,.424,.725,.029,.848,.032)
            box(dark,u+i,.221,.44,.029,.442,.032)
            box(dark,u+i,.083,.58,.03,.03,.321)
            box(dark,u+i,.37,.58,.03,.03,.321)
        endcap(top,u,.777,.739,.425,.256,.058,.021,2)
        for i in [-.168,.168]:
            for h in [.7,.838]:box('#6b614d',u+i,h,.772,.019,.018,.009)
    if kind%3==1:
        for s in (-1,1):
            a=s*.051
            box('#c1ae82',.38+s*.102,.806,.026,.21,.016,.272,a)
            box('#fff0c9',.38+s*.102,.817,.026,.204,.009,.265,a)
            for j in range(7):box('#9da9a2',.38+s*.102,.822,.006+j*.024-.067,.151,.002,.003,a)
        beam('#5b4131',(.077,.811,-.071),(.027,.811,.102),.009,n=5)
    elif kind%3==2:
        for j,c in enumerate(('#2d5156','#9c4639','#ad935a')):
            a=-.09+j*.035
            box(c,-.403,.811+j*.049,0,.204,.047,.286,a)
            box('#e4d5ae',-.402,.811+j*.049,.007,.192,.03,.28,a)
            box(c,-.407,.83+j*.049,0,.205,.012,.29,a)
        upright('#39594f',.55,.801,-.094,.047,.192,10)
        upright('#b9af90',.55,.993,-.094,.048,.026,10)
def rowChair():
    box('#b98855',0,.801,-.311,1.37,.066,.336)
    box('#874b31',0,.559,-.441,1.368,.454,.054)
    for i in [-.623,.623]:box(METAL,i,.403,-.366,.061,.807,.063)
    for i in [-.342,.342]:
        endcap('#a76039',i,.465,.091,.53,.053,.369,.028,2)
        box('#77452f',i,.26,.217,.061,.52,.079)
        for k in [-.201,.201]:box(METAL,i+k,.682,.254,.033,.548,.036)
        for h in [.727,.847,.965]:
            box('#b77846',i,h,.255,.56,.104,.069)
def ceilingFan():
    upright('#564f43',0,.055,0,.024,.478,12)
    beam('#8a826e',(0,.049,0),(0,.172,0),.135,.076,n=12)
    upright(Q,0,-.005,0,.132,.094,16)
    for j in range(3):
        a=tau*j/3;box('#e2dbc5',cos(a)*.428,.022,-sin(a)*.428,.705,.034,.137,a)
        box('#ada283',cos(a)*.124,.042,-sin(a)*.124,.173,.023,.064,a)
def schoolChair(s):
    box('#884429',0,.462,.04,.456,.07,.436)
    for dx in [-.187,.187]:
        box(DARK,dx,.248,-.147,.046,.48,.054);box(DARK,dx,.46,.216,.046,.91,.052)
    for i in range(3):box('#955638',0,.715+.097*i,.218,.463,.076,.056)
def lampBar():
    box('#d8ceba',0,.069,0,1.55,.11,.258)
    for i in (-.51,.51):upright('#645d50',i,.12,0,.012,.417,6)
    for i in (-.06,.06):beam('#fffadd',(-.716,0,i),(.716,0,i),.034,n=8)
def radiator():
    for i in range(13):
        box('#d9d3c0',-.552+i*.092,.396,0,.074,.578,.147)
    for y in (.158,.61):beam('#aba78f',(-.71,y,0),(.71,y,0),.037,n=7)
pending=[]
def item(key,x,y,z,build,mode='fixture',a=0):pending.append((key,x,y,z,build,mode,a))
def assemble():
    group()
    for args in pending:furnish(*args)
    pending.clear()
def board(x,b,z,w=6.2,kind='motto',title=''):
    box(DARK,x,b+2.13,z,w+.26,2.076,.117)
    box('#ad834e',x,b+2.13,z+.068,w+.137,1.99,.054)
    box(CHALK,x,b+2.13,z+.111,w,1.88,.092)
    box('#89583a',x,b+1.126,z+.208,w+.23,.085,.278)
    box('#b78d57',x,b+1.162,z+.35,w+.24,.06,.028)
    for i,col in enumerate(('#eee6cc','#e9bd97','#98c7bf','#eee6cc')):
        box(col,x+.33+.237*i,b+1.182,z+.248,.127,.029,.028,i*.31-.34)
    box('#484739',x-1.48,b+1.216,z+.206,.227,.076,.113)
    box('#915029',x-1.48,b+1.262,z+.206,.23,.027,.12)
    art(kind,x,b+2.128,z+.162,w-.03,1.858,0,title)
    for u in [-.32,.32]:
        xx=x+u*w
        box('#68675b',xx,b+3.425,z+.192,w*.431,.082,.374)
        box('#fff6cf',xx,b+3.371,z+.243,w*.419,.032,.204)
def clockFace(x,y,z):
    data['clocks'].append([round(n,4) for n in (x,y,z+.192)])
    for rad,depth,c in [(.278,0,'#503326'),(.252,.073,'#cead71'),(.233,.082,'#fbf2cd')]:
        beam(c,(x,y,z+depth),(x,y,z+depth+.079),rad,n=32)
    for i in range(12):
        a=tau*i/12
        box('#543d2b',x+sin(a)*.193,y+cos(a)*.193,z+.167,.014,.034,.009)
    for ang,length in [(1.16,.141),(-.79,.19)]:
        beam(DARK,(x,y,z+.175),(x+length*sin(ang),y+length*cos(ang),z+.175),.011,n=5)
def lecturer(x,b,z):
    endcap('#af7951',x,b+.996,z,1.64,.09,.731,.054)
    box('#75412a',x,b+.489,z,1.524,.955,.592)
    box('#905737',x,b+.548,z+.301,1.407,.636,.032)
    for dx in [-.645,.645]:
        box('#c69353',x+dx,b+.553,z+.326,.019,.597,.018)
    for dy in [.256,.85]:
        box('#c69353',x,b+dy,z+.326,1.31,.023,.018)
    box('#bcab84',x,b+1.058,z,.51,.047,.31,-.11)
    box('#eadfbd',x,b+1.085,z,.5,.012,.305,-.11)
    upright('#ece7c9',x-.61,b+1.05,z-.08,.065,.139,12)
    upright('#43685b',x-.61,b+1.182,z-.08,.066,.01,12)
    for i in range(5):beam('#484940',(x-.61,b+1.171,z-.074),(x-.63+i*.021,b+1.31+(i%3)*.044,z-.08+.024*(i%2)),.007,n=5)
    upright('#485555',x+.58,b+1.035,z-.199,.097,.045,10)
    beam(METAL,(x+.58,b+1.066,z-.199),(x+.48,b+1.371,z-.257),.012,n=7)
    beam('#303538',(x+.48,b+1.371,z-.257),(x+.463,b+1.429,z-.334),.027,n=8)
    barrier(x,z,1.69,.778,b,1.15)
def lightSet(x,b,z,large=False):
    for u in (-3.1,0,3.1):
        for v in (-2.86,0,2.86):
            item('日光灯',x+u,b+3.36,z+v,lampBar,'lighting')
    for u in (-1.59,1.59):
        item('三叶吊扇',x+u,b+3.328,z,ceilingFan,'fan')
        data['fans'].append([x+u,b+3.328,z])
def doorsplit(x,z,b,l,r,passages,c,waist,height=3.89):
    # Wall with passable panelled doorway, high transom, ceramic skirting and timber picture rail.
    ends=[l]+[u for pos,d in passages for u in (pos-d/2,pos+d/2)]+[r]
    for a,e in zip(ends[::2],ends[1::2]):
        if e<=a:continue
        xx=x+(a+e)/2;w=e-a
        box(c,xx,b+height*.5,z,w,height,.209)
        box(waist,xx,b+.689,z,w,1.378,.241)
        box('#706252',xx,b+.082,z,w,.164,.305)
        box('#a59578',xx,b+1.378,z,w,.071,.273)
        box('#cbbca4',xx,b+3.785,z,w,.111,.342)
        barrier(xx,z,w,.24,b-.04,height+.11)
    for p,d in passages:
        u=x+p
        box(Q,u,b+3.449,z,d,.89,.205)
        box(WAL,u,b+2.816,z,d,.439,.225)
        box('#879983',u,b+2.795,z,d-.1,.315,.238)
        for j in (-1,0,1):box('#694130',u+j*d*.242,b+2.793,z,.036,.345,.259)
        for i in [-1,1]:
            box(WAL,u+i*(d/2-.039),b+1.335,z,.104,2.67,.31)
            box('#9b774a',u+i*(d/2-.096),b+1.314,z,.019,2.61,.25)
        box('#564632',u,b+2.54,z,d,.121,.29)
        box('#a79578',u,b+.017,z,d,.034,.322)
        barrier(u,z,d,.27,b+2.47,1.46)
def pierArch(x,b,z,R=1.635):
    col='#dfd2b4';sh='#c4ae84'
    for s in [-1,1]:
        xx=z+s*(R+.128)
        box(col,x,b+1.065,xx,.354,2.13,.256)
        box('#989580',x,b+.623,xx,.375,1.23,.273)
        box('#6d6d5d',x,b+.106,xx,.445,.212,.35)
        box(sh,x,b+2.11,xx,.491,.137,.373)
        box(col,x,b+2.226,xx,.461,.101,.312)
        barrier(x,xx,.4,.317,b-.04,2.4)
    for i in range(18):
        a,c=pi*i/18,pi*(i+1)/18
        def pt(u,ang,r):return (x+u,b+2.18+sin(ang)*r*.892,z+cos(ang)*r)
        for side in [-1,1]:
            u=side*.161
            poly(Q,[pt(u,a,R),pt(u,c,R),(x+u,b+3.91,z+R*cos(c)),(x+u,b+3.91,z+R*cos(a))][::side])
            for j in [0,1]:
                rr=R+j*.126
                poly([col,sh][j],[pt(u*1.21,a,rr),pt(u*1.21,c,rr),pt(u*1.21,c,rr+.116),pt(u*1.21,a,rr+.116)][::side])
        poly('#d0c4a9',[pt(-.195,a,R),pt(-.195,c,R),pt(.195,c,R),pt(.195,a,R)])
    box(col,x,b+3.691,z,.417,.334,.224)

def fenestration(x,b,z,width,count,face,ft,col,mode='normal',door=False):
    # Windows are openings, with deep reveals, a glazing plane and cast-iron sash.
    for i in range(count):
        pitch=width/count;xx=x-width/2+pitch*(i+.5)
        middle=mode=='central' and abs(xx-x)<8
        tower=face==1 and mode=='central'
        small=tower and not middle
        through=door and i==count//2
        h=(2.257 if middle else 1.717) if tower else (2.974 if middle and ft<4 else 2.462)
        lo=0 if through else (2.25-h*.5)
        hi=2.25+h*.5
        w=(3.84 if middle else 1.567) if tower else (2.28 if middle else pitch*(.729 if face==1 else .64))
        c=('#ece2bd' if tower else '#bb9367') if middle else col
        outline=('#5c3128' if face==1 else '#d3c9af')
        front=z+face*(.249 if not middle else .421)
        back=z-face*.267
        depth=abs(front-back)
        for part,H in [((4.12+hi)/2,4.12-hi),(lo/2,lo)]:
            if H>0:box(c,xx,b+part,(front+back)*.5,pitch+.001,H,depth)
        for s in (-1,1):
            u=xx+s*(pitch+w)*.25
            box(c,u,b+(hi+lo)/2,(front+back)*.5,(pitch-w)*.5,hi-lo,depth)
            box(Q,u,b+1.97,back-face*.041,(pitch-w)*.5,3.94,.094)
            box('#a1ab90',u,b+.68,back-face*.091,(pitch-w)*.5,1.36,.041)
            box('#745840',u,b+.08,back-face*.122,(pitch-w)*.5,.16,.08)
        box(Q,xx,b+(3.94+hi)/2,back-face*.048,w,3.94-hi,.108)
        if not through:
            box('#a1ab90',xx,b+lo/2,back-face*.084,w,lo,.1)
            box('#786451',xx,b+.082,back-face*.15,w,.16,.059)
            box(outline,xx,b+lo-.055,z,w+.26,.134,depth+.53)
            for side in [-.5,.5]:
                box(outline,xx+side*w,b+(lo+hi)/2,z+face*.074,.095,hi-lo+.049,.299)
        if face==1:
            if not tower and ft>0:
                box('#cb944a',xx,b-.027,z+.30,w+.055,1.542,.113)
                for dy in (-.729,.695):
                    box('#be823e',xx,b+dy,z+.362,w+.141,.071,.065)
            if small:
                for dy in (-.705,-.34,.09,.385):
                    box('#303533',xx,b+2.25+dy,z+.344,w+.09,.037,.04)
            if middle and not through:
                box('#ebe4c9',xx,b-.004,z+.459,w+.017,1.78,.095)
                for yy in (-.878,.862):box('#c9bda3',xx,b+yy,z+.515,w+.227,.084,.106)
        zf=z+face*.14
        if not through:
            item('中央窗玻璃' if middle and ft<4 else '普通窗玻璃',xx,b+(hi+lo)*.5,zf,lambda:box('#91b5b9',0,0,0,1,.999,.013),'glass')
            # Per-instance width and height are applied when the panes are distributed.
            glassSizes.append((len(pending)-1,w,hi-lo))
        if not through:
            bars=4 if middle else 3
            for j in range(bars+1):
                u=xx+(j/bars-.5)*w
                box('#725245',u,b+(hi+lo)/2,zf,.065,hi-lo,.106)
                box(outline,u,b+(hi+lo)/2,zf+face*.064,.052,hi-lo,.036)
            for y in ([lo,lo+h*.26,lo+h*.51,lo+h*.77,hi] if middle else [lo,lo+h*.376,lo+h*.737,hi]):
                box('#765242',xx,b+y,zf,w,.065,.104)
                box(outline,xx,b+y,zf+face*.067,w,.058,.037)
            box(('#744035' if face>0 else '#e3d5b4'),xx,b+hi+.111,front+face*.052,w+.242,.149,.093)
            for s in [-1,1]:box('#73372c' if face>0 else '#c9b496',xx+s*(w*.5+.056),b+2.25,front+face*.028,.082,h,.082)
            if ft==0:
                box('#887c6c',xx,b+.336,front+face*.045,pitch,.673,.076)
                box('#b8aa8f',xx,b+.711,front+face*.087,pitch,.074,.15)
        if face<0 and not through:
            if (ft+i)%3==0:item('旧式暖气片',xx,b,back+.26,radiator)
            if i%2==0 or mode=='central':
                box('#574234',xx,b+3.616,back+.2,w+.66,.048,.053)
                for sign in [-1,1]:
                    k=xx+sign*(w*.5+.036)
                    for j in range(6):
                        t=(j-2.5)/5
                        c=(['#49305e','#634875','#513769'] if ft==1 else ['#465064','#565f75','#6d7685'])[j%3]
                        top=k+.46*t
                        bot=k+sign*.063+.32*t
                        zz=back+.198+.052*(j%2)
                        poly(c,[(top-.052,b+3.573,zz),(top+.052,b+3.573,zz),(bot+.042,b+.581+.013*(j%2),zz-.01),(bot-.042,b+.56,zz-.01)])
                    box('#ab9561',k+sign*.06,b+1.68,back+.24,.344,.061,.09)
    if not door:barrier(x,z,width,.64,b-.092,4.11)
    else:
        for s in [-1,1]:barrier(x+s*(width/4+.566),z,width/2-1.132,.64,b-.092,4.11)
glassSizes=[]
def glassFix():
    # Reuse the same pane mesh without duplicating geometry.
    scaleTable={n:(w,h) for n,w,h in glassSizes}
    group()
    for i,args in enumerate(pending):
        furnish(*args)
        if i in scaleTable:
            w,h=scaleTable[i]
            ob=coll(furniture).objects[-1];ob.scale=(w,1,h)
    pending.clear();glassSizes.clear()
def curvedStair(X,Z):
    # Dog-leg stair with twelve treads to each intermediate landing.
    x=X+8.57
    data['stairs'].append([x,Z-8.27,4.26,12,4.12,2.27,4])
    for f in range(5):
        b=BASE+f*STEP
        group('一教 · '+str(f+1)+'层东梯',hall,'study')
        for s in (-1,1):
            u=x+s*2.403
            box('#ded5be',u,b+1.939,Z-11.96,.16,3.91,7.55)
            box('#9fa18b',u-s*.09,b+.645,Z-11.96,.066,1.29,7.55)
            barrier(u,Z-11.96,.241,7.55,b-.085,4.136)
        box('#dad1b9',x,b+1.972,Z-15.25,4.78,3.95,.172)
        barrier(x,Z-15.25,4.78,.18,b-.08,4.138)
        label(str(f+1)+'F',x,b+2.751,Z-15.15,.93,.434,'#723b2f')
        if f in [0,4]:
            u=x+(1 if f==0 else -1)*1.165
            box('#898e77',u,b+.555,Z-8.24,2.293,1.11,.112)
            box(WAL,u,b+1.139,Z-8.24,2.333,.076,.142)
            barrier(u,Z-8.24,2.331,.18,b-.1,1.252)
        if f==4:break
        box('#acaa9d',x,b+1.97,Z-13.88,4.674,.18,2.73)
        box('#cfbf9d',x,b+2.035,Z-13.88,4.66,.061,2.73)
        # The handrail is continuous across the half-turn.
        for side in [-1,1]:
            u=x+side*1.184
            for k in range(12):
                z=Z-8.27-(k+.5)*.355
                h=(k+1)*STEP/24 if side==-1 else (24-k)*STEP/24
                box('#b3a892',u,b+h-.144,z,2.267,.27,.354)
                box('#d0c9b9',u,b+h-.024,z,2.311,.051,.369)
                box('#8e7758',u,b+h+.003,z+(.147 if side<0 else -.147),2.315,.013,.036)
                if k%2==0:
                    for j in [-1,1]:
                        upright('#444d47',u+j*1.087,b+h,z,.027,.94,6)
            y1=0 if side==-1 else 4.12
            for j in [-1,1]:
                a=(u+j*1.087,b+y1+.974,Z-8.27)
                e=(u+j*1.087,b+3.034,Z-12.53)
                beam(WAL,a,e,.057,n=9)
                upright('#584939',a[0],b+y1,a[2],.079,1.01,8)
                ball('#947349',a[0],a[1]+.042,a[2],.106,.105,.106)
                for o in [.36,.61]:beam('#444d47',(a[0],a[1]-o,a[2]),(e[0],e[1]-o,e[2]),.019,n=6)
    barrier(x,Z-10.38,.159,4.38,.005,21)
def lecternRoom(X,B,Z,number,topic,boardType,level,central=False):
    width=10.43 if central else 11.29
    room('r'+number,number+' 教室',X,Z-11.27,width,9.43,level)
    group('一教 · '+number+' '+topic,hall,'study')
    # Board on the north side. Side windows sit above chalk trays.
    z=Z-15.203
    box('#d9ceaf',X,B+2.001,z-.061,7.767,3.861,.146)
    barrier(X,z,7.81,.32,B-.06,3.96)
    board(X,B,z+.07,6.67,boardType,topic)
    clockFace(X,B+3.474,z+.06)
    box('#af8159',X,B+.058,z+1.306,7.987,.117,2.246)
    box('#6d4032',X,B+.074,z+2.435,8.017,.103,.032)
    lecturer(X,B+.113,z+1.259)
    for s in [-1,1]:
        box('#825737',X+s*3.612,B+3.026,z+.121,.22,.461,.244)
        box('#323931',X+s*3.612,B+3.018,z+.248,.176,.385,.044)
    for row in range(5):
        vz=Z-8.294-row*1.095
        for sign in [-1,1]:
            for t in [0,1]:
                u=X+sign*(1.713+t*1.796)
                kind=(row*2+t+sign+level*2+(row*t)%3)%3
                modern=number=='216'
                item(('216 · ' if modern else '')+['桦木双人课桌','笔记本双人课桌','书摞双人课桌'][kind],u,B,vz,lambda k=kind,m=modern:schoolDesk(k,m))
                barrier(u,vz+.249,1.57,.967,B-.03,1.06)
                for offset in (-.395,.395):
                    data['seats'].append(['r'+number,round(u+offset,4),round(B,4),round(vz+.548,4),5-row])
    lightSet(X,B,Z-11.3)
    if number=='216':
        # Tied plum curtains around the blackboard, light steel and timber school furniture.
        for s in [-1,1]:
            for j in range(11):
                c=['#53345f','#71467c','#85588d','#6b4176'][j%4]
                u=X+s*(4.05+j*.12)
                v=X+s*(4.51+j*.051)
                zz=z+.345+.045*(j%2)
                poly(c,[(u-.067,B+3.59,zz),(u+.067,B+3.59,zz),(v+.031,B+1.417,zz-.09),(v-.031,B+1.417,zz-.09)])
                poly(c,[(v-.031,B+1.417,zz-.09),(v+.031,B+1.417,zz-.09),(u+.067,B+.372,zz),(u-.067,B+.372,zz)])
            box('#cfad78',X+s*4.763,B+1.42,z+.33,.631,.056,.076)
            box('#785133',X+s*4.65,B+3.606,z+.345,1.49,.051,.063)
    if central and level==0:
        label('厚 德　博 学　求 是　笃 行',X,B+2.51,z+.255,5.46,.43,'#fff5c7')
    # A desk sign, brush pot and framed display on the side wall.
    side=1 if level%2 else -1
    xx=X+(width*.5-.172)*side
    box('#69452e',xx,B+2.134,Z-11.25,.073,1.239,2.102)
    box('#e3d4b3',xx-.044*side,B+2.134,Z-11.25,.041,1.119,1.984)
    art('study',xx-.07*side,B+2.134,Z-11.25,1.976,1.108,-side*pi/2,topic)
    # Chalk duster cupboard and two enamel-pull drawers.
    xx=X-4.454
    box('#7b5935',xx,B+.556,Z-14.656,.76,1.103,.638)
    for i in range(3):
        box('#ae8458',xx,B+.193+i*.35,Z-14.323,.695,.316,.047)
        box('#dad0a3',xx,B+.193+i*.35,Z-14.286,.18,.041,.043)
    barrier(xx,Z-14.656,.79,.69,B-.026,1.21)
    if not central or level==0:
        for s in [-1,1]:
            box('#956e45',X+s*3.74,B+.61,Z-7.082,.5,1.22,.23)
            box('#637067',X+s*3.74,B+1.46,Z-7.082,.137,.69,.08)
def studyNook(X,b,Z,f):
    u=X-8.615
    room('study'+str(f),['校史角','旧书室','藏书间','研习室','文献室'][f],u,Z-11.21,6.263,9.41,f,'nook')
    box('#84633f',u,b+1.312,Z-15.3,5.534,2.627,.59)
    r=Random(303+f)
    for i in range(5):
        for j in range(27):
            h=r.uniform(.274,.439)
            box(r.choice(('#814238','#9d633f','#374e56','#778072','#b49a5d','#c2b9a0')),u-2.52+j*.193,b+.126+i*.499+h/2,Z-14.948,.173,h,.24)
            box('#dfca95',u-2.52+j*.193,b+.17+i*.499,Z-14.824,.149,.019,.009)
        box('#643f29',u,b+.103+i*.499,Z-14.867,5.47,.046,.18)
    barrier(u,Z-15.17,5.5,.855,b,2.7)
    for dx in [-1.69,1.69]:
        box('#906e49',u+dx,b+.754,Z-11.37,1.29,.088,3.46)
        for s in [-1,1]:
            for k in [-1,1]:
                box(DARK,u+dx+s*.519,b+.354,Z-11.37+k*1.61,.062,.712,.07)
            item('红木座椅',u+dx,b,Z-11.37+s*1.031,lambda:schoolChair(1),a=0 if s==1 else pi)
            box('#dfd0a9',u+dx,b+.827,Z-11.37+s*.406,.519,.071,.372,.27*s)
        upright('#947641',u+dx,b+.788,Z-11.37,.031,.503)
        beam('#275446',(u+dx,b+1.216,Z-11.37),(u+dx,b+1.384,Z-11.37),.27,.156,n=14)
        barrier(u+dx,Z-11.37,1.327,3.556,b,1.39)
    item('日光灯',u,b+3.36,Z-11.37,lampBar,'lighting')

def redInterior(X,Z):
    # Local corridor runs east-west and remains in the same place at every level.
    data['redhall']={'x':X,'z':Z,'levels':5,'w':70,'d':16.5,'floor':STEP,'h':BASE}
    for f in range(5):
        b=BASE+f*STEP
        layer=str(f+1)+'F'
        width=70 if f<4 else 24
        group('一教 · '+layer+' 墙体与开窗',hall,'wall')
        fenestration(X,b,Z-16,24,7,-1,f,'#9b4635','central')
        if f==0:
            for s in [-1,1]:
                box('#80412f',X+s*6.956,b+2.043,Z-.046,10.09,4.107,.445)
                box(Q,X+s*6.956,b+1.934,Z-.301,10.037,3.859,.076)
                box('#99a78f',X+s*6.956,b+.676,Z-.357,10.037,1.349,.042)
                box(WAL,X+s*1.874,b+1.593,Z-.176,.158,3.161,.472)
                barrier(X+s*6.92,Z,10.19,.676,0,4.128)
            box('#d1bc9c',X,b+3.559,Z+.063,3.753,1.102,.607)
            barrier(X,Z,3.841,.63,3.1,1.032)
        else:
            fenestration(X,b,Z,24,5,1,f,'#b55940','central',f==1)
            if f==1:
                barrier(X,Z+3.568,17.41,.32,b-.228,1.749)
                for s in [-1,1]:barrier(X+s*8.503,Z+1.889,.37,3.581,b-.228,1.749)
                room('terrace','二楼观景阳台',X,Z+1.763,16.98,3.52,1,'terrace')
        if f<4:
            for s in [-1,1]:
                fenestration(X+s*23.5,b,Z-1.12,23,7,1,f,'#ae5036')
                fenestration(X+s*23.5,b,Z-16.5,23,8,-1,f,'#9d4b3c')
                box('#964234',X+s*12,b+2,Z-.58,.433,4.18,1.299)
                barrier(X+s*12,Z-.58,.4,1.399,b-.05,4.28)
                box('#884030',X+s*12,b+2,Z-16.25,.407,4.18,.828)
        else:
            for s in [-1,1]:
                box('#984231',X+s*11.93,b+2.13,Z-8,.212,4.643,16)
                box(Q,X+s*11.756,b+2.02,Z-8,.228,3.888,16)
                barrier(X+s*11.93,Z-8,.35,16,b-.1,4.58)
        # Floor and ceiling slabs, open over the return stair.
        group('一教 · '+layer+' 水磨石与楼板',hall,'terrazzo')
        for left,right,near,far in [(-12,12,0,8.235),(-12,6.164,8.235,16),(10.978,12,8.235,16),(6.164,10.978,15.27,16)]:
            box('#c3b293',X+(left+right)*.5,b-.089,Z-(near+far)*.5,right-left,.178,far-near)
        if f==0:box('#bdaa90',X+8.57,b-.087,Z-11.76,4.812,.174,7.047)
        if f==4:box(Q,X,b+4.043,Z-8,24,.313,16.03)
        if f<4:
            for s in [-1,1]:
                box('#c9b797',X+s*23.5,b-.089,Z-8.81,23,.178,15.38)
                if f==3:box(Q,X+s*23.5,b+4.046,Z-8.81,23,.303,15.38)
        for v in [3.052,6.21]:
            for edge,col in [(0,'#775747'),(.093,'#ebe2ca'),(.148,'#775747')]:
                flat(col,X,Z-v+edge,width,.08 if not edge else .038,b+.008)
        for u in range(-int(width*.5)+1,int(width*.5),2):
            flat('#ae9072',X+u,Z-4.605,1.98,.014,b+.006)
        group('一教 · '+layer+' 拱廊与门窗',hall,'study')
        waist=['#91a089','#8fa098','#9da091','#aaa086','#9da797'][f]
        # Ceramic panels and door heads with cross-barred upper lights.
        cuts=[(-8.6,1.868),(0,2.833),(8.57,4.55)]
        if f<4:cuts=[(-29.25,1.944),(-17.75,1.944)]+cuts+[(17.75,1.944),(29.25,1.944)]
        doorsplit(X,Z-6.643,b,-width*.5,width*.5,cuts,Q,waist)
        walls=[-5.36,5.36] if f==4 else [-35,-23.5,-12,-5.36,5.36,12,23.5,35]
        for dx in walls:
            u=X+dx
            box(Q,u,b+1.947,Z-11.42,.179,3.919,9.46)
            box(waist,u,b+.681,Z-11.42,.207,1.36,9.468)
            box('#765649',u,b+.088,Z-11.42,.221,.177,9.474)
            box('#b1a17b',u,b+1.384,Z-11.42,.214,.058,9.47)
            barrier(u,Z-11.42,.21,9.526,b-.079,4.18)
        if f<4:
            for s in [-1,1]:
                box(Q,X+s*34.846,b+1.91,Z-3.861,.285,3.829,5.731)
                barrier(X+s*34.846,Z-3.861,.335,5.733,b-.09,4.167)
                art('history',X+s*34.688,b+1.879,Z-4.423,2.963,1.531,-s*pi/2,'红楼年记')
        # The arcade alternates sunlight and shade along a 70 m spine.
        for du in ([-33.8,-25.96,-20.721,-14.992,-11.864,-5.399,5.399,11.864,14.992,20.721,25.96,33.8] if f<4 else [-5.399,5.399]):
            pierArch(X+du,b,Z-4.728,1.695)
        for pos in ([-30,-23,-17,-8.5,0,8.5,17,23,30] if f<4 else [-8.5,0,8.5]):
            upright('#756246',X+pos,b+3.495,Z-4.708,.023,.399,7)
            upright('#695542',X+pos,b+3.429,Z-4.708,.117,.093,9)
            ball('#fff1c4',X+pos,b+3.32,Z-4.708,.174,.169,.174,1)
        for side in [-1,1]:
            # Enamel-framed corridor display case and illustrated archival cards.
            xx=X+3.411*side
            box('#69482f',xx,b+2.384,Z-6.418,2.944,1.213,.169)
            box('#d5c59e',xx,b+2.384,Z-6.322,2.841,1.116,.063)
            art('history' if side<0 else 'directory',xx,b+2.384,Z-6.283,2.792,1.07,0,['红楼记事','一教导览'][side>0])
            if f<4:
                for dx in [12,23.5,34]:
                    box('#775d41',X+side*dx,b+.931,Z-6.445,.184,1.83,.209)
                    box('#e2d1a5',X+side*dx,b+2.005,Z-6.389,.26,.272,.121)
            if f==0:
                box('#885338',X+side*5.23,b+1.977,Z-.509,4.646,1.47,.13)
                art('history',X+side*5.23,b+1.985,Z-.582,4.519,1.361,pi,'桂林路 · 1955')
        names=[str(f+1)+s for s in ['02','04','06','16','18']]
        for i,u in enumerate([-29.25,-17.75,0,17.75,29.25]):
            if f==4 and u:continue
            if not u and not f:names[i]='101'
            a=names[i]
            xx=X+u
            box('#27564f',xx,b+3.257,Z-6.442,1.255,.421,.079)
            label(a,xx,b+3.263,Z-6.389,.757,.289,'#ffe6ae')
            box('#bfa167',xx,b+3.052,Z-6.43,1.294,.025,.103)
        label('楼　梯',X+8.57,b+3.378,Z-6.502,1.212,.241,'#704332')
        label(['校史角','旧书室','藏书间','研习室','文献室'][f],X-8.6,b+3.331,Z-6.5,1.565,.225,'#714533')
        label(layer,X-2.146,b+1.54,Z-6.442,.512,.255,'#54362c')
        if f and f<4:label('观景阳台' if f==1 else '第一教学大楼',X,b+3.823,Z-.719,2.77,.17,'#744836',pi)
        studyNook(X,b,Z,f)
        topics=[('geometry','平面几何'),('language','现代汉语'),('planet','地球与太阳'),('waves','声学实验'),('historyLesson','徐汇校史')]
        for i,u in enumerate([-29.25,-17.75,0,17.75,29.25]):
            if f==4 and u:continue
            kind,title=topics[(i+f)%len(topics)]
            if f==0 and not u:kind,title='motto','红楼的第一课'
            if f==1 and u==17.75:kind,title='waves','声学实验'
            lecternRoom(X+u,b,Z,names[i],title,kind,f,not u)
    glassFix()
    curvedStair(X,Z)
    group()
def lectureHall(x,z,w,d):
    b=BASE
    room('auditorium','109 阶梯教室',x,z-d/2,w,d,0,'lecture')
    data['lecture']=[x,z,w,d]
    group('一教 · 东阶梯教室外墙',hall,'wall')
    for s in [-1,1]:
        box('#9f4e35',x+s*(w/4+1.02),b+4.1,z,w/2-2.04,8.28,.34)
        box(Q,x+s*(w/4+1.02),b+3.9,z-.195,w/2-2.04,7.79,.054)
        barrier(x+s*(w/4+1.02),z,w/2-2.04,.386,b-.1,8.38)
        box('#9e4832',x+s*(w/2-.16),4.138,z-d*.5,.31,8.326,d)
        box(Q,x+s*(w/2-.379),3.96,z-d*.5,.163,7.893,d)
        box('#849985',x+s*(w/2-.48),1.324,z-d*.5,.084,2.642,d)
        barrier(x+s*(w/2-.198),z-d*.5,.59,d,0,8.33)
        for k in range(4):
            uz=z-1.88-k*3.214
            box('#a6bfbb',x+s*(w/2-.511),5.436,uz,.12,3.76,2.13)
            for h in [3.61,4.78,5.953,7.25]:box(WAL,x+s*(w/2-.614),h,uz,.13,.069,2.16)
            for t in [-1,0,1]:box(WAL,x+s*(w/2-.615),5.44,uz+t*1.063,.131,3.754,.064)
            # Exterior counterparts of the four existing tall windows. These
            # share the auditorium's own bay spacing and transom levels.
            q=Front(x+s*(w/2+.008),uz,s*pi/2)
            q.b('#65503e',0,5.436,.042,2.318,3.913,.104)
            q.b('#30383b',0,5.436,.106,2.198,3.776,.059)
            for v in (-1,1):
                for j in range(3):
                    facing(q,v*.539,4.176+1.217*j,.139,1.011,1.131,('#68736f','#4d5858','#626f72')[(k+j)%3])
            for h in [3.594,4.78,5.953,7.236]:q.b('#4a3633',0,h,.161,2.19,.067,.066)
            for t in (-1,0,1):q.b('#51423a',t*1.065,5.425,.179,.061,3.733,.063)
            q.b('#aa8f70',0,3.482,.126,2.393,.132,.284)
            q.b('#8f4936',1.481,4.136,.071,.201,8.238,.152)
            if k in (0,2):condenser(q,.375,2.926,.3)
        q=Front(x+s*(w/2+.007),z-d*.5,s*pi/2)
        q.b('#757267',0,.459,.046,d,.926,.124)
        q.b('#bbb1a1',0,.957,.097,d,.091,.198)
        drainpipe(q,s*6.539,8.145,'#d1cbc0',.141)
        for i in range(3):
            for j in range(2):_hallWindow(x+s*(4.191+3.13*i),2.3+4.12*j,z+.18,1.973,2.371,1,1,i+j)
        box('#63432d',x+s*2.029,1.72,z,.167,3.44,.504)
    box('#ac5c40',x,5.855,z,4.1,4.931,.43)
    box('#e9ddbd',x,3.598,z+.67,6.34,.393,1.944)
    box('#2c5248',x,3.81,z+1.606,3.81,.602,.142)
    label('109  阶梯教室',x,3.835,z+1.685,3.55,.328,'#fff1cc')
    box('#ad5536',x,4.145,z-d,w,8.29,.362)
    barrier(x,z-d,w,.355,.002,8.5)
    box('#e0d2ac',x,8.022,z-d*.5,w,.423,d)
    for i in range(7):
        for j in range(2):_hallWindow(x+(i-3)*3.19,2.3+4.12*j,z-d-.198,1.96,2.45,-1,1,i+j)
    group('一教 · 109 剧场式排椅与看台',hall,'study')
    box('#b99c75',x,.019,z-d*.5,w,.128,d)
    # The clear central aisle leads from the entrance through both banks to the lectern.
    for j in range(8):
        v=1.72+j*1.041
        y=b+(7-j)*.186
        for s in (-1,1):
            box('#a68057',x+s*5.941,y*.5,z-v,9.708,y,1.041)
            box('#d3b786',x+s*5.941,y-.012,z-v,9.709,.03,1.042)
            for k in range(6):
                a=x+s*(1.981+k*1.466)
                item('阶梯教室双人排座',a,y,z-v+.093,rowChair)
                for offset in (-.342,.342):
                    data['seats'].append(['auditorium',round(a+offset,4),round(y,4),round(z-v+.147,4),8-j])
            barrier(x+s*5.888,z-v,9.531,.982,b-.06,2.71)
        for s in [-1,1]:box('#d8b56c',x+s*1.065,y,z-v,.064,.031,1.038)
    box('#e4dbbc',x,3.938,z-d+.238,w-.71,7.815,.139)
    box('#b78756',x,.16,z-d+1.729,w-.853,.236,2.58)
    board(x,.558,z-d+.385,7.83,'historyLesson','红楼年记')
    lecturer(x,.248,z-d+1.954)
    box('#78503a',x,5.504,z-d+.344,6.95,3.196,.133)
    box('#e5d7b0',x,5.504,z-d+.425,6.763,3.059,.054)
    art('history',x,5.504,z-d+.472,6.728,3,0,'红楼年记')
    for s in [-1,1]:
        for j in range(6):
            xx=x+s*(4.65+j*1.09)
            box('#944832',xx,3.524,z-d+.397,.89,6.58,.169)
            for t in [-1,1]:box('#6b352a',xx+t*.371,3.524,z-d+.484,.112,6.58,.13)
    for j in range(5):
        box('#d8c5a3',x,7.626,z-1.12-j*2.74,w,.395,.445)
        for k in [-8,-4,0,4,8]:item('日光灯',x+k,7.02,z-1.12-j*2.74,lampBar,'lighting')
    for s in [-1,1]:
        for k in range(4):
            xx=x+s*(1.77+k*2.437)
            item('三叶吊扇',xx,6.95,z-5.16,ceilingFan,'fan')
    assemble()
