"""徐汇 · 一教与桂林路校门。门心采用地面投影坐标。
校史参考
https://wmzx.shnu.edu.cn/dd/0b/c29618a777483/page.htm
https://wmzx.shnu.edu.cn/11/9b/c19494a528795/page.htm
https://news.sina.com.cn/c/2021-01-08/doc-iiznctkf0803438.shtml
"""
def frontGate(x,z,side):
    """-1 西部朝东，+1 东部朝西。u 沿门的正面从左到右，v 指向桂林路。"""
    name='桂林路 100 号' if side<0 else '桂林路 81 号'
    zone=west if side<0 else east
    group(name+' · 石材与门柱',zone)
    S='#d6c4ac'; V='#bcac99'; L='#eadac3'; D='#615d58'
    dark='#373a3e'; gold='#f9cb67'; bright='#f9f5ec'
    def pt(u,y,v):return x-side*v,y,z+side*u
    def b(c,u,y,v,w,h,d):box(c,*pt(u,y,v),d,h,w)
    def obstacle(u,v,w,d,h=4.5):hit(x-side*v,z+side*u,d,w,h)
    def sign(text,u,y,v,w,h,col=gold):
        label(text,*pt(u,y,v),w,h,col,-side*pi/2)
    if side<0:
        stoneGateway(Front(x,z,pi/2))
        return
    else:
        # 基建规划处东部校门照片 2017-07-25
        # https://jjghc.shnu.edu.cn/30/51/c17598a471121/page.htm
        steel1='#9aacae'; steel2='#657479'; enamel='#e3e3df'
        group(name+' · 圆徽与弧形门柱',zone)
        for s in (-1,1):
            u=s*6.57
            # Broad inverted-U piers with their white cylindrical returns.
            # Carry both bridge sidewalks through the piers, including the southern deck.
            feet=[(u+a*1.292,.557) for a in (-1,1)]
            for center,width in feet:
                b('#766d63',center,.364,-14.58,width,.673,1.71)
                b('#c3c3bb',center,.76,-14.58,width-.052,.15,1.619)
                obstacle(center,-14.58,width+.02,1.72,6.86)
            for a in [-1,1]:
                b(enamel,u+a*1.292,3.056,-14.58,.41,4.55,1.07)
                b('#bfc3be',u+a*1.292,3.036,-14.015,.29,4.52,.092)
            for j in range(28):
                alpha=pi*j/28;beta=pi*(j+1)/28
                pts=[pt(u+r*cos(a),5.316+r*sin(a),v) for v in (-15.115,-14.045) for r,a in [(1.087,alpha),(1.497,alpha),(1.497,beta),(1.087,beta)]]
                faces(enamel,pts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
            b(steel2,u,6.14,-14.52,.111,.94,.169)
            def badge_disk(r,c,dep):
                beam(c,pt(u,5.071,dep-.102),pt(u,5.071,dep),r,n=40)
            # Scale-adapted blue/white abstract magnolia, simplified for viewing from across the road.
            ink='#304867'
            badge_disk(1.08,steel2,-14.12);badge_disk(1.023,enamel,-14.079)
            badge_disk(.958,ink,-14.065);badge_disk(.911,bright,-14.049)
            badge_disk(.704,ink,-14.032)
            for j in range(42):
                ang=j*tau/42
                if j%7:b(ink,u+.813*cos(ang),5.071+.813*sin(ang),-14.028,.044,.073,.012)
            for f in (-1,1):
                path=[(.442,.443),(.298,.289),(.284,-.116),(.215,-.32),(.082,-.488)]
                for (a1,a2),(b1,b2) in zip(path,path[1:]):
                    beam(bright,pt(u+f*a1,5.071+a2,-13.998),pt(u+f*b1,5.071+b2,-13.998),.063,n=6)
            beam(bright,pt(u,4.675,-14.004),pt(u,5.493,-14.004),.061,.088,n=8)
            for a in [-1,1]:
                # Bottom bollards keep the main route clear.
                uu=u+a*.971
                upright(steel2,x+13.49,.1,z+uu,.078,.804,10)
                upright('#bf4c41',x+13.49,.708,z+uu,.084,.117,10)
                obstacle(uu,-13.49,.17,.17,1)
        b('#254b77',5.287,2.21,-13.92,.78,.625,.094)
        sign('桂林路',5.287,2.359,-13.844,.65,.147,bright)
        sign('81',5.287,2.117,-13.844,.491,.251,bright)
        # The pedestrian deck remains open on the bridge, as seen from the old gate.
        b('#ddd9ce',10.422,1.861,-15.36,4.33,3.721,4.42)
        obstacle(10.422,-15.36,4.331,4.421,4.73)
        b('#817e72',10.422,.302,-15.36,4.43,.604,4.53)
        for k in range(4):
            b('#476374',10.42+(k-1.5)*.946,2.144,-13.143,.893,1.635,.157)
            b('#526f83',8.211,2.144,-15.356+(k-1.5)*.946,.157,1.635,.893)
        b('#eee6d2',10.422,3.705,-15.36,4.833,.194,4.95)
        b('#626968',10.422,3.886,-15.36,4.987,.189,5.107)
        return

def _hallWindow(x,y,z,w,h,side=1,mode=0,offset=0):
    """层叠檐口、窗楣、分格钢窗。mode 2 为中部重点窗。"""
    def sheet(c,u,k,v,W,H):
        poly(c,[(x+u+i*W*.5,y+k+j*H*.5,z+side*v) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)][::side]])
    frame='#78352d' if mode!=2 else '#e6ddca'
    dark='#543e37'
    sheet(dark,0,0,.037,w+.19,h+.17)
    pane=('#40515a','#3f515b','#384c57','#556568','#48555c','#485d67')[offset%6]
    sheet(pane,0,0,.062,w,h)
    sheet(('#71838b','#79888d','#65777b')[offset%3],0,h*.355,.068,w,h*.26)
    if offset%7==1:sheet('#958c7b',-.32*w,-.11*h,.077,.31*w,h*.74)
    if offset%11==3:sheet('#968c79',.32*w,-.09*h,.078,.31*w,h*.74)
    cols=4 if mode==2 else 3
    for i in range(cols+1):
        u=w*(i/cols-.5)
        if mode==2:box(frame,x+u,y,z+side*.105,.055 if 0<i<cols else .094,h+.09,.089)
        else:sheet(frame,u,0,.097,.056 if 0<i<cols else .081,h+.07)
    for v in ([-.5,-.24,.017,.255,.5] if mode==2 else [-.5,-.135,.24,.5]):
        sheet(frame,0,v*h,.157 if mode==2 else .105,w+.072,.054)
    if mode>0:
        box('#cfc3a8',x,y-h/2-.093,z+side*.121,w+.246,.139,.35)
        sheet('#784138',0,h*.5+.17,.12,w+.16,.186)
    else:sheet('#c4ac8a',0,-h*.5-.093,.12,w+.202,.114)
    if mode==2:
        for s in (-1,1):
            box('#b4a68e',x+s*(w/2+.139),y,z+.124,.134,h+.397,.19)
        box('#e8deca',x,y+h*.5+.14,z+.15,w+.51,.176,.33)

def _hallRoof(x,z,w,d,y,h,featured=False):
    """歇山屋顶，两段坡面，翼角与卷脊，中央山花木饰。"""
    W=w*.5+.81; D=d*.5+1.21; I=W-min(D*.48,W*.38)
    tone='#454548'; edge='#6b2d26'; trimc='#e4dfd0'
    box('#683024',x,y-.077,z,W*2,.158,D*2)
    box('#ddd4bc',x,y-.182,z,W*2-.176,.081,D*2-.18)
    box('#b09c7a',x,y-.33,z,w+.91,.24,d+.92)
    box('#e5d6b8',x,y-.508,z,w+.57,.12,d+.59)
    for s in (-1,1):
        outer=[(x-W,y,z+s*D),(x+W,y,z+s*D)]
        inner=[(x-I,y+h*.34,z+s*D*.53),(x+I,y+h*.34,z+s*D*.53)]
        crown=[(x-I,y+h,z),(x+I,y+h,z)]
        for idx,(bottom,top) in enumerate([(outer,inner),(inner,crown)]):
            p,q=bottom;u,v=top
            poly(tone if idx==0 else '#626566',[p,q,v,u][::s])
            for j in range(int(2*I/.294)):
                xv=x-I+.18+.294*j
                poly('#494e51',[(xv+offset,r[1]+.022,r[2]) for r,offset in [(p,0),(p,.057),(u,.057),(u,0)]][::s])
        a=(x+s*W,y,z-D);b=(x+s*W,y,z+D)
        c=(x+s*I,y+h*.34,z+D*.53);e=(x+s*I,y+h*.34,z-D*.53)
        top=(x+s*I,y+h,z)
        poly(tone,[a,b,c,e][::-s]);poly('#79372b',[e,c,top][::-s])
        for p,q in [(a,e),(b,c),(e,top),(c,top)]:
            beam('#646668',p,q,.136,n=7)
        for p in [a,b]:
            beam(edge,p,(p[0]+s*.35,y+.214,p[2]+(.27 if p[2]>z else -.27)),.157,.063,n=5)
        beam('#51575a',top,(x+s*(I+.41),y+h+.16,z),.226,.15)
        for j in (-2,-1,0,1,2):
            rise=h*(.62-.112*abs(j))
            box('#b78a66',x+s*(I+.045),y+h*.34+rise*.5,z+j*D*.164,.121,rise,.086)
        for j in range(round(w/.93)):
            xx=x-w/2+(j+.5)*w/round(w/.93)
            box(trimc,xx,y-.314,z+s*(d/2+.66),.21,.299,.61)
        beam(edge,*outer,.127,n=7)
        if featured:
            box('#855640',x,y-.734,z+s*(d/2+.055),w,.47,.19)
            for j in range(32):
                xx=x+(j-15.5)*.73
                for dx,dy,ww,hh in [(0,.148,.66,.047),(0,-.148,.66,.047),(-.307,0,.046,.305),(.306,0,.046,.305),(.051,.007,.244,.055)]:
                    poly(trimc,[(xx+dx+i*ww,y-.735+dy+k*hh,z+s*(d/2+.176)) for i,k in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)][::s]])
    beam(edge,(x-I,y+h,z),(x+I,y+h,z),.221,n=9)

def firstHall(x,z):
    """180 米东西向展开。24 米主楼，四层红砖翼楼，两端外接阶梯教室。"""
    name='第一教学大楼'
    site('first',name,x,z,16)
    c='#9d4e3d';lime='#ded6bc';clay='#994735';stone='#8f8475';light='#eee8d7';basec='#ad9f8d'
    group(name+' · 窗间柱与主墙',west,'wall')
    data['buildings'].append([x,z-8,24,16,name])
    # The five levels are built as open shells with real window openings.
    for s in (-1,1):
        box(c,x+s*6.954,2.088,z+.224,10.07,4.081,.061)
        box(stone,x+s*7.451,.324,z+.276,9.18,.65,.12)
    porch1955(x,z)
    # 校史 180 m 总长。按 OSM 863132721…725 区分中央约 102 m 的楼体与四座附楼。
    # OSM contributors, ODbL 1.0, https://www.openstreetmap.org/copyright
    for s in (-1,1):
        suffix='东' if s>0 else '西'
        xs=1 if s>0 else 0
        # 两段低连廊把较后面的阶梯教室与端楼、前面阶梯教室相接。
        for dx,dz,w,d in [(52.5,-10.6,3,4.79),(69.74,-2.95-xs*1.558,5.63,4.69)]:
            xx=x+s*dx;zz=z+dz
            group('一教 · '+suffix+'连廊',west,'wall')
            box('#ba8f69',xx,2.147,zz,w,4.294,d)
            data['buildings'].append([xx,zz,w,d,''])
            hit(xx,zz,w,d,4.65)
            box('#e1cfab',xx,4.162,zz,w+.446,.254,d+.446)
            box('#606365',xx,4.394,zz,w+.679,.239,d+.678)
            for f in (-1,1):
                _hallWindow(xx,2.052,zz+f*d/2,w-.843,2.18,f,1,1)
        for cx,w,front,d,n,title,bays,colour in [
            (23.5,23,-1.12,15.38,4,'翼',8,c),
            (43,16,-.32,16.47,4,'端楼',5,clay),
            (41,14,-16.79,14.58,4,'北翼',4,c),
            (63.25,18.5,-4.35-2*xs,10.71,2,'二阶梯教室',6,c),
            (78.25,23.5,12.18-1.59*xs,13.595,2,'一阶梯教室',7,c)]:
            group('一教 · '+suffix+title,west,'wall')
            xx=x+s*cx;zz=z+front;H=n*4.12
            data['buildings'].append([xx,zz-d/2,w,d,''])
            if cx==23.5:
                _hallRoof(xx,zz-d/2,w,d,H+.35,min(w*.213,d*.27,4.35))
                continue
            if cx==63.25 and s<0:
                westernRoom(xx,zz,w,d)
                continue
            if cx==78.25 and s>0:
                lectureHall(xx,zz,w,d)
                group('一教 · 东阶屋面',west,'wall')
                _hallRoof(xx,zz-d/2,w,d,H+.35,min(w*.213,d*.27,4.35))
                continue
            box(colour,xx,H/2,zz-d/2,w,H,d)
            hit(xx,zz-d/2,w+.08,d+.31,H)
            box(stone,xx,.372,zz-d/2,w+.074,.733,d+.229)
            box(basec,xx,.759,zz-d/2,w+.141,.083,d+.304)
            for i in range(bays):
                ux=xx-w/2+(i+.5)*w/bays
                for j in range(n):
                    yy=2.26+j*4.12
                    if cx==41:pass
                    elif not (j==0 and i==bays//2 and cx in (43,78.25,63.25)):
                        _hallWindow(ux,yy,zz,w/bays*.635,2.43,1,1,2*i+3*j+int(cx))
                    else:
                        box('#684235',ux,1.684,zz+.118,2.356,3.341,.266)
                        box(lime,ux,3.483,zz+.404,3.924,.215,1.337)
                        for t in (-1,1):box('#41545b',ux+t*.54,1.969,zz+.27,.911,1.897,.065)
                        label(suffix+(title if cx>60 else '楼'),ux,3.48,zz+1.096,3,.181,'#573322')
                    if cx!=43:_hallWindow(ux,yy,zz-d,w/bays*.632,2.4,-1,0,3*i+j+int(cx))
            for end in (-1,1):
                ux=xx+end*(w/2-.55)
                beam('#7b6554',(ux,.29,zz+.259),(ux,H-.241,zz+.259),.081,n=6)
                for lv in range(n):
                    box('#967d69',ux,lv*4.12+1.26,zz+.217,.19,.075,.28)
            if cx in (41,43,78.25,63.25):
                sideBays=round(d/3.54)
                for i in range(sideBays):
                    uz=zz-d*(i+.5)/sideBays
                    for j in range(n):
                        xx2=xx+s*(w/2+.051);yy=2.21+j*4.12
                        box('#394f57',xx2,yy,uz,.102,2.47,1.96)
                        for di in (-1,0,1):box(lime,xx2+s*.064,yy,uz+di*.96,.077,2.5,.074)
                        for dy in (-1.242,.514,1.241):box(lime,xx2+s*.083,yy+dy,uz,.112,.11,2.14)
            _hallRoof(xx,zz-d/2,w,d,H+.35,min(w*.213,d*.27,4.35))
    redInterior(x,z)
