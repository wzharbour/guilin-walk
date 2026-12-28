"""徐汇校园 • 建筑体量、门厅与陈设。坐标以主入口中点为建筑基准。"""
west='01 · 徐汇西部';east='02 · 徐汇东部'
brick='#ad5040';red='#963f32';brick2='#b96149';ivory='#ffe8c2';trim='#f3d3a1'
cream='#f5e9cd';slate='#424a57';roof='#4b5761';glass='#35566a'
wood='#99522e';oak='#cf8951';steel='#29454b';gold='#e9ad53';white='#fff5db'
def roofHip(x,z,w,d,y,h,tile=roof):
    # Hipped lower slopes, small gables and upswept ridge ends.
    X=w/2+.98; Z=d/2+1.03
    I=X-Z*.54
    for side in (-1,1):
        a=(x-X,y,z+side*Z);b=(x+X,y,z+side*Z)
        c=(x+I,y+h*.35,z+side*Z*.52);e=(x-I,y+h*.35,z+side*Z*.52)
        f=(x+I,y+h,z);g=(x-I,y+h,z)
        poly(tile,[a,b,c,e][::side])
        poly(tile,[e,c,f,g][::side])
        p=(x+side*X,y,z-Z);q=(x+side*X,y,z+Z)
        r=(x+side*I,y+h*.35,z+Z*.52);s=(x+side*I,y+h*.35,z-Z*.52);top=(x+side*I,y+h,z)
        poly(tile,[p,q,r,s][::-side])
        poly(red,[s,r,top][::-side])
        for l,u in [(p,s),(q,r),(r,top),(s,top)]:beam('#7f827f',l,u,.125,n=6)
        for m in [p,q]:
            beam(tile,m,(m[0]+side*.42,y+.29,m[2]+(.38 if m[2]>z else -.38)),.13,.068)
        beam(tile,top,(x+side*(I+.76),y+h+.25,z),.25,.15)
        for j in (-.20,0,.20):
            box(trim,x+side*(I+.03),y+h*.52,z+j*Z,.13,.29,.24)
        beam('#384554',a,b,.145,n=6)
        for j in range(round(w/.62)):
            f=(j+.5)/round(w/.62)-.5
            px=x+f*I*2
            beam('#556471',(px,y+.03,z+side*Z),(px,y+h*.35,z+side*Z*.52),.039,n=3)
    box('#573d36',x,y-.12,z,2*X,.22,2*Z)
    box(cream,x,y-.38,z,w+.86,.24,d+.9)
    box('#a86746',x,y-.58,z,w+.41,.18,d+.45)
    beam(slate,(x-I,y+h,z),(x+I,y+h,z),.23,n=8)
    for j in range(round(w/1.16)):
        for side in (-1,1):
            box(cream,x-w/2+(j+.5)*w/round(w/1.16),y-.53,z+side*(d/2+.45),.18,.39,.5)
def arch(x,y,z,r,t,depth,c):
    for j in range(18):
        a,b=j*pi/18,(j+1)*pi/18
        pts=[(x+rr*cos(f),y+rr*sin(f),z+k) for k in (-depth/2,depth/2) for rr,f in [(r,a),(r+t,a),(r+t,b),(r,b)]]
        faces(c,pts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def window(x,y,z,w,h,side=1,fine=False):
    c=rng.choice(['#325167','#456577','#37586c','#486879','#537488','#294558'])
    s=side
    box('#653c34',x,y,z+s*.041,w+.24,h+.23,.125)
    flatpane=[(x-w/2,y-h/2,z+s*.11),(x+w/2,y-h/2,z+s*.11),(x+w/2,y+h/2,z+s*.11),(x-w/2,y+h/2,z+s*.11)]
    poly(c,flatpane[::s])
    poly('#759297',[(x-w/2,y+h*.24,z+s*.12),(x+w/2,y+h*.03,z+s*.12),(x+w/2,y+h*.5,z+s*.12),(x-w/2,y+h*.5,z+s*.12)][::s])
    box(trim,x,y-h/2-.09,z+s*.14,w+.36,.15,.32)
    if fine:
        for off in [-.5,0,.5]:box(cream,x+w*off,y,z+s*.151,.08,h+.04,.095)
        box(cream,x,y+h*.18,z+s*.155,w,.075,.105)
        box(cream,x,y+h/2+.07,z+s*.15,w+.24,.14,.23)
    else:box('#ddd2ba',x,y,z+s*.136,.068,h,.052)
def wings(x,z,w,d,floors,c=brick,hip=True,detail=False,style='normal',skip=False):
    height=floors*4.12
    if not skip:
        box(c,x,height/2,z-d/2,w,height,d)
        box('#89796a',x,.4,z-d/2,w+.32,.8,d+.34)
        hit(x,z-d/2,w+.25,d+.25,height)
    count=max(2,int(w/3.56))
    for j in range(floors):
        y=j*4.12+2.15
        for side in [1,-1]:
            zz=z if side==1 else z-d
            for i in range(count):
                X=x-w/2+(i+.5)*w/count
                if side==1 and skip and abs(X-x)<(w*.37 if style=='hall' else 2.85) and (j==0 or style=='hall'):continue
                if side==1 and not skip and j==0 and abs(X-x)<2.55: continue
                window(X,y,zz,w/count*.53,2.35,side,detail and side==1)
            if style in ('tower','dorm','modern') or j==floors-1:
                box(cream if style!='dorm' else trim,x,y+1.71,zz+side*.13,w+.3,.32,.4)
        if style!='hall':
            for k in (-1,1):
                for i in range(1,int(d/3.3)):
                    zz=z-i*d/int(d/3.3)
                    box(glass,x+k*(w/2+.03),y,zz,.12,2.24,1.72)
                    box(trim,x+k*(w/2+.1),y-1.17,zz,.26,.13,1.94)
    for k in (-1,1):
        box(trim,x+k*(w/2-.41),height*.5,z+.125,.6,height-.52,.34)
        if detail:
            for j in range(1,round(height/.6)):
                box(cream,x+k*(w/2-.39),j*.59,z+.1,.88,.22,.36)
    if hip:roofHip(x,z-d/2,w,d,height+.31,min(4.8,d*.26))
    else:
        box('#7c7368',x,height+.12,z-d/2,w+.6,.42,d+.6)
        box('#efe0bf',x,height+.52,z-d/2,w+.42,.63,d+.46)
        box('#918e83',x,height+.86,z-d/2,w-.65,.12,d-.64)
        box(cream,x+w*.18,height+1.8,z-d*.58,w*.29,2.1,d*.34)
        for i in range(3):
            box('#b2b3a9',x-w*.35+i*1.7,height+1.39,z-d*.5,1.45,1.19,2.72)
    if not skip:
        box(steel,x,1.64,z+.16,4.13,3.27,.32)
        for j in (-1,1):
            box('#6f9295',x+j,1.66,z+.33,1.83,2.91,.048)
            box(cream,x+j*.24,1.31,z+.46,.075,1,.09)
        box(cream,x,3.52,z+.84,6.19,.34,2.2)
def table(x,z,w,d,h=.82,chair=False):
    box(oak,x,h,z,w,.115,d)
    box(wood,x,h-.12,z,w-.16,.22,d-.13)
    for i in (-1,1):
        for j in (-1,1):
            box(steel,x+i*(w/2-.13),h/2,z+j*(d/2-.11),.085,h,.085)
    if chair:box(wood,x,.82,z+d/2,.65,.51,.08)
    else:hit(x,z,w,d,h+.05)
def shelving(x,z):
    box(wood,x,1.32,z,2.8,2.64,.56)
    for i in range(5):
        box(oak,x,.17+i*.49,z+.1,2.82,.07,.67)
        for j in range(14):
            h=rng.uniform(.21,.42)
            box(rng.choice(['#a54431','#2e6267','#e6a853','#50768d','#ebd3a9','#859843']),x-1.18+j*.18,.21+i*.49+h/2,z+.31,.153,h,.19)
    hit(x,z,2.8,.79,2.75)
def fern(x,z):
    beam('#bd6441',(x,0,z),(x,.66,z),.23,.4,9)
    upright('#e4a47a',x,.54,z,.44,.15)
    upright('#513a29',x,.685,z,.4,.04)
    for i in range(10):
        a=i*2.4
        p=(x+.49*cos(a),rng.uniform(1.16,1.96),z+.49*sin(a))
        beam('#377055',(x,.67,z),p,.038,.025)
        ball(rng.choice(['#5a9353','#447958','#80a14c']),*p,.25,.52,.25)
    hit(x,z,.75,.75,1.15)
def lobby(key,title,x,z,w,d):
    # Continuous ground-floor interior, portal opening 3.6 x 3.15 m.
    for s in (-1,1):
        box(brick,x+s*(w/4+.9),2.06,z,w/2-1.8,4.12,.42)
        hit(x+s*(w/4+.9),z,w/2-1.8,.46)
        box(cream,x+s*(w/4+.9),2,z-.24,w/2-1.8,4,.12)
        box('#dcc69d',x+s*(w/2-.22),2.04,z-d/2,.44,4.1,d)
        hit(x+s*(w/2-.22),z-d/2,.5,d)
        box(wood,x+s*(w/2-.46),.65,z-d/2,.05,1.3,d)
        box(wood,x+s*(w/2-.5),1.33,z-d/2,.12,.08,d)
        for i in range(3):
            zz=z-3-i*(d-5)/3
            box('#ffebbf',x+s*(w/2-.49),2.52,zz,.14,1.8,2.17)
            box('#93bdc2',x+s*(w/2-.58),2.52,zz,.068,1.55,1.95)
            box(white,x+s*(w/2-.63),2.52,zz,.04,1.6,.08)
            box(white,x+s*(w/2-.64),2.92,zz,.06,.075,2.02)
        box('#793c27',x+s*1.9,1.58,z,.2,3.16,.55)
        fern(x+s*(w/2-1.32),z-1.75)
    box(cream,x,3.64,z,3.61,1,.42)
    box('#d4a354',x,3.11,z,3.78,.13,.59)
    box(cream,x,2.06,z-d,w,4.12,.51)
    hit(x,z-d,w,.55)
    box('#f8ead4',x,4,z-d/2,w,.19,d)
    box('#d3bfa1',x,.01,z-d/2,w,.09,d)
    for j in range(round(d/1.1)):
        for i in range(round(w/1.1)):
            a=w/round(w/1.1); b=d/round(d/1.1)
            flat(['#f1dec4','#ead6ba'][(i+j)%2],x-w/2+a*(i+.5),z-b*(j+.5),a-.025,b-.025,.06)
    for i in [-1,0,1]:
        for j in [2.6,7.5,12.5]:
            box(steel,x+i*w*.29,3.89,z-j,2.62,.105,.43)
            box('#fff8d3',x+i*w*.29,3.81,z-j,2.47,.07,.36)
    zz=z-d+.34
    if key=='first':
        box(wood,x,2.26,zz,8.64,2.59,.13);box('#205553',x,2.26,zz+.1,8.37,2.39,.14)
        label('厚 德　博 学　求 是　笃 行',x,2.42,zz+.19,6.92,.54,'#fff2ca')
        for i in (-1,1):
            for j in range(3):
                xx=x+i*4.65;tz=z-4.8-j*2.7
                table(xx,tz,4.62,.88)
                for r in (-1,0,1):
                    table(xx+r*1.35,tz+.87,.69,.57,.52,True)
                    box('#f0e3bf',xx+r*1.35,.908,tz,.55,.045,.38,.11)
                hit(xx,tz+.65,4.23,.96,.96)
            for k in [0,1,2]:
                xx=x+i*(2.45+3.26*k)
                box('#b78d5c',xx,1.92,z-2.49,.37,3.82,.4)
                hit(xx,z-2.49,.37,.4)
                if k<2:arch(xx+i*1.63,2.07,z-2.49,1.46,.21,.37,ivory)
            fern(x+i*8,z-13)
        table(x,z-12.2,3.52,1.15,1.03)
    elif key in ('archives','wenyuan'):
        for i in range(-2,3):shelving(x+3.12*i,z-d+.71)
        for s in (-1,1):
            for r in range(2):
                for i in range(2):shelving(x+s*(3.81+i*2.86),z-5.7-r*4.67)
            fern(x+s*(w*.5-1.064 if key=='archives' else 8),z-12.45)
        table(x,z-10.06,3.83,1.55)
        for k in [-1,1]:
            box('#fcf1d5',x+.34*k,.9,z-10.1,.67,.06,.91)
            upright(steel,x+1.44*k,.86,z-10.54,.038,.54)
            beam('#347558',(x+1.44*k,1.34,z-10.54),(x+1.44*k,1.58,z-10.54),.32,.14,12)
    elif key=='canteen':
        for s in (-1,1):
            for i in range(3):
                xx=x+s*5.6;tz=z-3.33-i*2.72
                table(xx,tz,4.27,1.35)
                for k in (-1,1):
                    table(xx,tz+k*.97,4.1,.39,.47)
                    upright('#fff0cf',xx+k*1.05,.88,tz,.36,.066)
                    ball('#e7a23f',xx+k*1.05,.97,tz,.28,.12,.25)
        table(x,z-11.94,16,1.45,1.24)
        for i,key2 in enumerate(['生煎','葱油拌面','小馄饨','桂花糕']):
            xx=x+(i-1.5)*3.77
            box(red,xx,2.94,z-12.73,3.45,.94,.22)
            label(key2,xx,2.94,z-12.59,2.79,.52)
            for j in (-1,0,1):
                upright('#e7b25d',xx+j*.94,1.3,z-11.94,.38,.28,12)
                upright('#ffedb5',xx+j*.94,1.58,z-11.94,.33,.04,12)
    else:
        box('#713839',x,1.86,z-d+.45,w-.76,3.77,.44)
        for i in range(-21,22):
            box('#a73334' if i%2 else '#ca4936',x+i*.47,2.07,z-d+.79,.47,3.77,.22 if i%2 else .43)
        box(wood,x,.27,z-d+2.05,w-.8,.52,3.32);hit(x,z-d+2.05,w-.8,3.32,.54)
        upright(steel,x,.52,z-d+3,.045,1.62)
        ball(steel,x,2.19,z-d+3,.11,.13,.11)
        for i in range(4):
            for s in (-1,1):
                for j in range(5):
                    xx=x+s*(2.38+1.23*j);zz=z-3.8-2.12*i
                    box('#85383a',xx,.34,zz,.95,.63,.76)
                    box('#c4493d',xx,.91,zz+.37,.95,.72,.21)
                    box(oak,xx+.48,.64,zz,.11,.16,.88)
                hit(x+s*4.88,z-3.8-2.12*i,6,.91,1.29)
def public(key,title,x,z,w,d,stories,style,hip,wall):
    group(title+' · 主楼',west if x<0 else east,'wall')
    site(key,title,x,z,d)
    data['buildings'].append([x,z-d/2,w,d,title])
    box(wall,x,4.12+(stories-1)*2.06,z-d/2,w,(stories-1)*4.12,d)
    wings(x,z,w,d,stories,wall,hip,True,style,True)
    group(title+' · 门廊',west if x<0 else east)
    if key=='first':
        for j in range(-2,3):
            xx=x+j*3.16
            box(trim,xx,11.71,z+.33,3.09,15.36,.62)
            for i in range(4):
                window(xx,6.18+i*4.09,z+.65,1.95,2.78,1,True)
        for j in range(-3,3):
            xx=x+(j+.5)*3.16
            box(white,xx,11.69,z+.82,.57,15.34,.75)
            for h in (4.42,8.12,18.93):box(ivory,xx,h,z+.83,.81,.34,.92)
        box(cream,x,19.41,z+.66,17.52,.62,1.31)
        box(cream,x,3.82,z+1.39,17.58,.52,3.94)
        box('#b49771',x,4.07,z+1.33,17.91,.16,4.13)
        for i in range(-2,3):
            if i:
                xx=x+i*3.19
                box(wood,xx,1.71,z+.29,2.24,3.42,.29)
                for s in (-1,1):box(glass,xx+s*.51,2.02,z+.47,.87,2,.08)
        for i in (-2,-1,1,2):
            xx=x+(abs(i)*3.14-.75)*(1 if i>0 else -1)
            box(white,xx,1.8,z+2.87,.59,3.62,.6)
            hit(xx,z+2.87,.61,.62)
            for y in (.31,3.43):box(trim,xx,y,z+2.87,.83,.46,.83)
        for i in range(-16,17):box(cream,x+i*.51,4.61,z+3.19,.16,.96,.18)
        box(cream,x,5.06,z+3.19,17.09,.17,.34)
        box('#693426',x,4.46,z+3.41,7.39,1.29,.29)
        label(title,x,4.47,z+3.58,6.79,.89,'#ffdc87')
        box(cream,x,20.19,z+1.19,17.5,.68,.82)
        for s in (-1,1):
            for i in range(4):
                xx=x+s*(15.18+i*8.1)
                for j in range(3):box('#c5b69e',xx,.09-j*.04,z+3.1+j*.6,7.92,.13,.6)
    else:
        canopy=('#174e51' if key in ('wenyuan','archives') else '#82372b')
        box(cream,x,3.97,z+1.08,11.6,.52,3.1)
        for s in (-1,1):
            for i in (3.14,5.25):
                xx=x+s*i
                box(cream,xx,1.96,z+2.04,.52,3.84,.61)
                hit(xx,z+2.04,.56,.64)
                box(trim,xx,.21,z+2.04,.73,.44,.85)
        box(canopy,x,4.04,z+2.65,7.2,1.25,.18)
        label(title,x,4.04,z+2.76,6.22,.83)
        if style=='tower':
            for i in range(-4,5):
                for side in (-1,1):
                    xx=x+i*3.73
                    box(cream,xx,stories*2.06+1.56,z+.44 if side==1 else z-d-.28,.54,stories*4.12-4.26,.49)
            arch(x,4.37,z+1,4.05,.69,.89,trim)
        if key=='theatre':
            for s in (-1,1):
                for i in range(9):
                    box('#c6774b',x+s*(6.78+i*.63),stories*2.06,z+.76,.24,stories*4.12-.31,1.1)
            box('#8a3831',x,stories*4.12+2,z-d*.7,19.9,4.39,d*.71)
    group(title+' · 室内',west if x<0 else east,'inside')
    lobby(key,title,x,z,w,d)
