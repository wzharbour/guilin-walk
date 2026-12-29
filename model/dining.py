"""Dining halls. Local coordinates use u along the counter and +v towards the street.
Each entrance interrupts the wall, the low collision strip and the glazing."""
mealZone='17 · 食堂、窗口与餐桌'
data.update(halls=[],entrances=[],services=[],dorms=[],bikeRacks=[],signals=[],ponds=[],bridges=[])
def frame(f,u,v,a=0,y=0):
    x,h,z=f.pt(u,y,v)
    return Front(x,z,f.a+a,h)
def pos2(f,u,v):
    x,_,z=f.pt(u,0,v)
    return [round(x,3),round(z,3)]
def regBox(f,w,d,title):
    data['buildings'].append([f.x,f.z,abs(f.c*w)+abs(f.s*d),abs(f.s*w)+abs(f.c*d),title])
    data['footprints'].append([pos2(f,u,v) for u,v in [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]])
def guide(key,title,x,z,u,v,pitch=.08,info='',tab='校园'):
    poi(key,title,x,z,round(atan2(x-u,z-v),5),pitch)
    data['pois'][-1].update(category=tab,description=info or '沿校园小路漫步，按 P 留影')
def facing(f,u,y,v,w,h,c):
    f.f(c,[(u-w/2,y-h/2,v),(u+w/2,y-h/2,v),(u+w/2,y+h/2,v),(u-w/2,y+h/2,v)])
def slimPane(f,u,y,width,height,seed,v=.051,edge='#dbd2bf',color=None):
    col=color or ['#47616b','#466570','#536c77','#314955','#69808a'][seed%5]
    facing(f,u,y,v,width+.173,height+.16,edge)
    facing(f,u,y,v+.026,width,height,col)
    if seed%5<2:facing(f,u-width*.317,y,v+.036,width*.29,height-.03,'#8b8b7f')
    for t in (-.194,.194):facing(f,u+t*width,y,v+.049,.05,height,edge)
    facing(f,u,y+height*.233,v+.052,width,.051,edge)
    f.b(edge,u,y-height*.5-.074,v+.023,width+.29,.115,.33)
def fourFronts(f,w,d):
    return [(frame(f,0,d/2),w),(frame(f,w/2,0,pi/2),d),(frame(f,0,-d/2,pi),w),(frame(f,-w/2,0,-pi/2),d)]
def cover(f,name,color,span=8.7,h=3.43,dist=2.9):
    f.b('#ebdfc5',0,h+.23,dist*.5,span,.255,dist)
    f.b(color,0,h+.34,dist-.025,span+.16,.67,.23)
    f.b('#c89f63',0,h+.018,dist+.112,span+.07,.045,.043)
    f.txt(name,0,h+.37,dist+.134,span*.84,.436,'#ffedc5',depth=.049,script=True)
    for s in [-1,1]:
        u=s*(span*.5-.336)
        f.b('#cec4af',u,(h+.09)/2,dist-.48,.34,h+.09,.34)
        f.b('#867669',u,.28,dist-.48,.46,.53,.46)
        f.block(u,dist-.48,.375,.375,h+.07)
        f.b('#fce7ba',s*1.27,h+.061,dist*.61,.72,.072,.32)
    for j in range(9):f.b('#b3a689',span*(j-4)*.103,h+.38,dist*.47,.056,.058,dist*.87)
def mealTable():
    f=Front(0,0);b=f.b
    b('#704a37',0,.755,0,1.61,.064,.793)
    b('#e1bc86',0,.795,0,1.62,.03,.796)
    for s in (-1,1):
        b('#565650',s*.554,.396,0,.083,.725,.358)
        b('#737b74',s*.554,.128,0,.088,.103,1.458)
        for k in (-1,1):
            b('#85928c',s*.536,.302,k*.646,.051,.341,.051)
            b('#235b5d',s*.501,.462,k*.646,.509,.095,.405)
            b('#56796b',s*.501,.519,k*.646,.488,.023,.399)
    b('#965938',0,.894,0,.195,.162,.126)
    b('#ece0c8',0,.99,0,.134,.029,.058)
    b('#e8dbc5',-.425,.831,-.239,.452,.034,.25)
    f.e('#f4edd6',-.462,.9,-.247,.09,.089,.09,0)
    f.e('#b46131',-.462,.975,-.247,.081,.03,.075,0)
def diningHall(key,name,f,w,d,n,col,accent,dishes,doors):
    a=w/2;b=d/2;h=4.22+(n-1)*3.785
    regBox(f,w,d,name)
    bb=data['buildings'][-1];reserve(f.x-bb[2]*.5-2,f.z-bb[3]*.5-2,f.x+bb[2]*.5+2,f.z+bb[3]*.5+2)
    camphor=key=='canteen'
    wallType='main' if camphor else 'wall'
    group(name+' · 檐口与二层以上墙体',mealZone,wallType)
    f.b(col,0,(h+4.22)/2,0,w,h-4.22,d)
    f.b('#d4c9b1',0,h,0,w+.83,.48,d+.75)
    f.b('#898885',0,h+.26,0,w-.12,.139,d-.1)
    for j in (-1,1):
        f.b('#beb5a5',j*w*.294,h+1.08,-b*.42,3.55,1.55,5.48)
        for k in (-1,0,1):f.b('#616965',j*w*.294+k*.97,h+1.19,-b*.42+2.75,.74,.68,.11)
    for i,(q,L) in enumerate(fourFronts(f,w,d)):
        portal=doors.get(i);u0=portal[0] if portal else None
        if camphor:xiangWindow(q,L,i)
        for level in range(1,n if not camphor and not (key=="taoli" and i==0) else 1):
            N=max(2,round((L-1)/4))
            for k in range(N):
                u=L*((k+.5)/N-.5)
                slimPane(q,u,4.22+3.785*(level-.46),L/N*.708,2.14,level+2*k)
            q.b('#dacdb9',0,level*3.785+.524,.09,L+.47,.204,.388)
        group(name+' · 落地窗与门厅 '+str(i),mealZone,wallType)
        spans=[(-L/2,L/2)] if portal is None else [(-L/2,u0-1.868),(u0+1.868,L/2)]
        for l,r in spans:
            if r-l<.04:continue
            m=(l+r)/2;ll=r-l
            x1,z1=pos2(q,l,0);x2,z2=pos2(q,r,0)
            lineHit(x1,z1,x2,z2,.216,4.26)
            q.b(col,m,.353,0,ll,.706,.267)
            bays=max(1,round(ll/3.64))
            for k in range(bays):
                x=l+ll*k/bays
                q.b(col,x,2.043,0,.313,4.09,.405)
                q.b('#ddc9a4',x+.115,2.023,.212,.065,3.97,.081)
                q.b('#494f4a',x+ll*.5/bays,2.509,0,ll/bays,.071,.135)
                q.b('#535752',x+ll*.5/bays,1.997,0,.072,2.79,.135)
        q.b(col,0,3.84,0,L,.91,.313)
        q.b('#e0d6be',0,4.23,.065,L+.33,.173,.311)
        group(name+' · 透光窗',mealZone,'gallery' if camphor else 'glass')
        for l,r in spans:q.b('#97b4b4',(l+r)/2,2.06,0,r-l,2.72,.035)
        if not portal:continue
        group(name+' · 入口 '+portal[1],mealZone,'main')
        e=frame(q,u0,0)
        if camphor:xiangEntry(e,portal)
        elif key=='taoli' and i==0:taoliFront(q,L)
        else:
            for s in (-1,1):
                e.b('#40534e',s*1.882,1.725,0,.17,3.45,.375)
                e.b('#d9c59f',s*1.88,1.731,.195,.056,3.44,.045)
            e.b('#475850',0,3.248,0,3.82,.319,.352)
            e.b('#b9b5a7',0,.016,1.38,6.43,.083,3.48)
            cover(e,name+'  '+portal[1],accent)
        if key=='canteen' and i==0:site('canteen','香樟苑',e.x,e.z,d)
        else:data['entrances'].append(dict(id=key+str(i),hall=key,name=name+' · '+portal[1],x=e.x,z=e.z,angle=e.a))
        if len(portal)>2:
            xx,zz=pos2(e,0,portal[3])
            guide(portal[2],name+' · '+portal[1],xx,zz,e.x,e.z,.073,'靠近玻璃门自动开门，沿中间过道去窗口点餐','生活')
    group(name+' · 防滑地砖与吊顶',mealZone,'terrazzo')
    f.b('#d9d0b6',0,-.039,0,w,.19,d)
    for i in range(int(w/2)):
        f.b('#a49d8e',2*i-a,.057,0,.018,.004,d)
    for i in range(int(d/2)):f.b('#b1ad9d',0,.058,2*i-b,w,.004,.018)
    f.b('#e7e3d7',0,4.13,0,w,.207,d)
    group(name+' · 灯带',mealZone,'lighting')
    for i in range(-int(a/5),int(a/5)+1):
        for j in range(-int(b/4.9),int(b/4.9)+1):
            f.b('#fbebca',i*4.86,3.966,j*4.64,2.05,.081,.287)
    group(name+' · 木饰面与备餐区',mealZone,'study')
    cz=-b+4.48
    f.b('#d6c2a4',0,2.04,cz-1.985,w,4.09,.195)
    f.b('#fbedd0',0,1.64,cz-1.862,w,1.58,.076)
    f.b('#664432',0,.53,cz,16.16,1.039,1.42)
    f.b('#d9d3b9',0,1.053,cz,16.27,.111,1.57)
    lineHit(*pos2(f,-8.0,cz-1.168),*pos2(f,8.0,cz-1.168),.128,1.17)
    for j in range(16):f.block(j-7.5,cz-1.61,1.02,4.773,1.169)
    for side in (-1,1):
        for j in range(0,int(a-8)+1):
            f.block(side*min(a-.32,8.46+j),cz-1.647,.989,4.62,3.94)
        f.b('#c99b6d',side*(a+7.99)/2,2.045,cz,a-8.02,4,.242)
        f.b(accent,side*10.1,2.03,cz+.151,2.68,1.44,.218)
        f.txt('一粥一饭' if side<0 else '光盘行动',side*10.1,2.07,cz+.284,2.29,.381,'#fbe3ad',script=True)
    f.b('#b6905c',0,2.97,cz,16.74,.244,1.84)
    f.b('#423631',0,3.028,cz+.88,16.56,.157,.131)
    for i,txt in enumerate(dishes):
        u=(i-1)*5.39
        f.b(accent,u,2.49,cz+.493,5.25,.856,.186)
        f.txt('0'+str(i+1)+'    '+txt,u,2.499,cz+.601,4.65,.416,'#fff2c8')
        f.b(accent,u,.556,cz+.723,5.19,.813,.121)
        for m in range(9):f.b('#e1bf84',u+(m-4)*.534,.528,cz+.801,.031,.659,.033)
        for s in (-1,1):f.b('#7a817b',u+s*2.628,1.95,cz+.554,.078,1.91,.08)
        for j in range(5):
            t=u+(j-2)*.792
            f.b('#a5afaa',t,1.137,cz+.13,.712,.151,.608)
            f.b(['#dd974d','#78904d','#f7e2bb','#c25131','#b47343'][(i+j)%5],t,1.221,cz+.13,.619,.058,.566)
            for k in range(3):f.e(['#ead19b','#7e8a44','#b47132'][k],t+(k-1)*.137,1.288,cz+.128,.089,.087,.134)
        f.b('#333d37',u-.41,1.319,cz+.714,.42,.38,.159)
        f.b('#c8e4cd',u-.41,1.347,cz+.802,.31,.228,.032)
    # Two independent banks of seats leave the central and cross aisles open.
    seats=[]
    group(name+' · 餐桌与花箱',mealZone,'fixture')
    for side in (-1,1):
        for i in range(0,int((min(a,21)-2.2)/3.33)):
            # Offset the two banks so both entrance axes remain walkable.
            u=2.414 if camphor and side==1 and i==0 else side*(4.22+i*3.33)
            for j in range(20):
                v=cz+6.71+j*3.18
                if v>b-3.1:break
                if abs(v)<2.4 or abs(v+1.8)<2.15 or key=='canteen' and abs(v-3.56)<2.31:continue
                x,z=pos2(f,u,v)
                linkStreet('餐厅 · 四人桌',x,0,z,mealTable,'fixture',f.a)
                f.block(u,v,1.596,1.645,.86)
                seats.append([*pos2(f,u-side*1.36,v),*pos2(f,u-side*.501,v+.646),f.a])
        for i in range(1,int((b-2)/6)+1):
            u=side*(a-2.75);v=5.77*i-b
            if abs(v)<3 or abs(v-3.56)<3.6:continue
            f.b('#ebe3cd',u,2.04,v,.559,4.025,.562)
            f.b('#90664a',u,.586,v,.623,1.155,.629);f.block(u,v,.634,.635,4.03)
    u,v=pos2(f,0,cz+2.34)
    data['halls'].append(dict(id=key,name=name,x=f.x,z=f.z,w=w,d=d,angle=f.a,counter=[u,v],menu=dishes,seats=seats))
    group()
def diningWest():
    # The original southern entrance is retained beside the piano.
    diningHall('canteen','香樟苑',Front(-420.25,-16.113,.01055),50.31,43.96,4,'#e5e6df','#176057',
               ['鲜肉生煎','葱油拌面','桂花糕'],{0:(5.02,'南门'),3:(3.56,'西门','xiangWest',11.65)})
    eastWingCourt()
    diningHall('taoli','桃李居',Front(-478.661,-15.92,pi/2+.012),33.79,28.05,2,'#ad563e','#9a432b',
               ['雪菜黄鱼面','上海大排饭','小笼馒头'],{0:(-3.57,'东门','taoli',9.53),3:(0,'南门')})
    diningHall('ziwei','紫薇苑',Front(363.93,2.62,-pi/2-.1316),71.51,39.39,2,'#c58c66','#5f425e',
               ['小馄饨','砂锅米线','红烧肉饭'],{0:(-7.58,'西门','ziwei',8.795),1:(2.43,'南门')})
    # Short north return of the L-shaped block.
    group('紫薇苑 · 北翼',mealZone,'wall')
    f=Front(375,-38.99,-.1316);f.b('#c58c66',0,4.04,0,28,8.08,13.27);f.b('#d5c9ae',0,8.16,0,28.49,.27,13.72)
    f.block(0,0,28,13.27,8.19);regBox(f,28,13.27,'')
    for q,w in fourFronts(f,28,13.27)[1:]:
        for k in range(int(w/3.2)):
            for i in range(2):slimPane(q,-w/2+2.04+k*3.32,2+4*i,2.38,2.29,k)
    group()
