"""Guilin Road, west pavement. Shop sizes take their cue from rental areas.
The display names and interiors are original props, not a tenants' directory."""
shopZone='25 · 桂林路骑楼与橱窗'
data.update(shopfronts=[],boundaryWalls=[])
# local z axis of the counter faces east onto the sidewalk. Door centres and all
# points used by game interactions are measured from this frame, never the roof.
outlets=[
# title, type, awning colour, item
('南窗书屋','BOOKS','#184c43','银杏书签'),
('铅笔盒','STATIONERY','#35566b','红楼铅笔'),
('桂花面包房','BAKERY','#923d2b','桂花面包'),
('梧桐咖啡','COFFEE','#236354','榛果拿铁'),
('晨光便利店','GROCERY','#1a5c79','橘子汽水'),
('秋实图文','PRINT','#34506a','校园地图'),
('学思面馆','NOODLES','#9b3536','葱油拌面'),
('桥畔照相馆','STUDIO','#473f4d','学思桥相片'),
('月桂花店','FLOWERS','#376450','白玉兰'),
('木棉点心铺','PASTRY','#a44828','海棠糕'),
('桂林小食','KITCHEN','#8e4439','鲜肉生煎'),
('校门邮亭','POST','#135443','纪念邮戳'),
('西岸茶室','TEA','#516336','碧螺春'),
('新村杂货','MARKET','#2f6a64','玻璃糖罐'),
('桂花糖水','DESSERT','#983e4e','桂花酒酿'),
('半日画材','ART','#873a2e','水彩明信片'),
]
def goods(q,j,u,v,extent=1.6):
    # Shelves are inset behind transparent shopfronts. Most goods here are
    # small panels rather than full boxes, visible only on the street-facing side.
    _,kind,color,_=outlets[j]
    q.b('#5d402f',u,.363,v,extent,.583,.55)
    q.b('#c29262',u,.683,v,extent+.05,.064,.592)
    shades=['#efc169','#93553b','#68958b','#df8154','#a02c23','#295357','#f7dfad','#bf9560','#354463']
    rng=random.Random(149+j*19+round(99*u))
    if kind in ('FLOWERS','TEA'):
        for n in range(4):
            x=u+(n-1.5)*extent*.229
            q.tube('#a26952',(x,.706,v),(x,.949,v),.088,.133,9)
            for k in range(7):
                h=1.02+rng.random()*.355
                d=sin(k*.9)*.122
                q.tube('#38521f',(x,.918,v),(x+d,h,v+cos(k)*.097),.011,n=4)
                q.e(['#f7d8b2','#ac303f','#ed9334','#3d662a'][n],x+d,h,v+cos(k)*.096,.073,.08,.066)
        return
    if kind in ('BAKERY','PASTRY','DESSERT'):
        for n in range(3):
            x=u+(n-1)*extent*.31
            q.b('#ecd1a1',x,.729,v,extent*.29,.039,.381)
            for r in range(2):
                for k in range(3):
                    q.e(['#c87c3a','#df9152','#efb465'][n],x+(k-1)*extent*.083,.821+.01*r,v+.184*r-.081,extent*.043,.083,.111)
        for x in [-1,1]:q.b('#bba06d',u+x*(extent/2-.035),.967,v,.034,.531,.472)
        q.b('#edd2a5',u,1.221,v,extent,.041,.494)
        for n in range(6):q.e('#c28241',u+(n-2.5)*extent*.166,1.308,v,.119,.082,.12)
        return
    if kind in ('BOOKS','STATIONERY','ART','MARKET','GROCERY','PRINT','POST'):
        for l in range(3):
            y=.725+l*.334
            if l:q.b('#ab805b',u,y-.034,v,extent,.053,.452)
            n=max(6,int(extent/.116))
            for k in range(n):
                hh=rng.uniform(.163,.277);w=extent/n
                x=u-extent*.5+(k+.5)*w
                c=rng.choice(shades)
                if kind in ('GROCERY','MARKET'):
                    q.tube(c,(x,y,v+.116),(x,y+hh,v+.116),.046,n=5)
                    q.tube('#f4e5c0',(x,y+hh,v+.116),(x,y+hh+.021,v+.116),.032,n=5)
                else:
                    facing(q,x,y+hh*.5,v+.177,w*.94,hh,c)
                    if k%2==0:facing(q,x,y+.077,v+.186,w*.71,.023,'#ddd4b2')
        return
    q.b('#bf8c57',u,.88,v,extent,.38,.53)
    q.b('#f8e7c7',u,1.086,v,extent+.068,.077,.58)
    if kind=='COFFEE':
        q.b('#976b54',u+.21,1.302,v,.62,.332,.411)
        q.b('#3c423d',u+.21,1.368,v+.19,.52,.178,.092)
        q.disc('#e5dfc6',u+.31,1.374,v+.247,.053,.022)
    else:
        q.b('#f9ebd0',u+.21,1.414,v,.622,.57,.186)
        q.b(color,u+.21,1.417,v+.097,.489,.419,.037)
        q.disc('#e6ca92',u+.21,1.431,v+.142,.124,.027)
    for i in range(3):
        x=u-.303-.124*i
        q.tube('#efe3c5',(x,1.124,v),(x,1.282,v),.049,.055,8)
        q.tube(color,(x,1.17,v),(x,1.247,v),.053,.056,8)
def canvasAwning(q,x,w,c,striped=True):
    reach=1.009 if striped else .854
    count=max(5,round(w/.326)) if striped else 1
    for i in range(count):
        a=x+w*(i/count-.5);b=a+w/count
        dye=c if i%2==0 else '#eedfbe'
        q.f(dye,[(a,2.977,.131),(a,2.59,reach),(b,2.59,reach),(b,2.977,.131)])
        q.b(dye,(a+b)/2,2.508,reach,b-a,.172,.037)
    q.b('#d3ac78',x,2.418,reach,w,.026,.039)
    for s in (-1,1):
        u=x+s*(w/2-.067)
        q.tube('#493e31',(u,2.19,.042),(u,2.589,reach-.06),.019)
def interiorShop(q,w,d,j):
    title,kind,tone,prize=outlets[j]
    oak='#825139';cream='#f3e0b7';iron='#293330'
    culinary=kind in ('KITCHEN','NOODLES','PASTRY','BAKERY','TEA','COFFEE','DESSERT')
    # A porcelain threshold and a continuous paving strip from kerb to sill.
    q.b('#b6ac97',0,.045,.521,w+.015,.054,1.263)
    q.b('#dfd3b9',0,.087,.154,1.87,.047,.431)
    q.b('#4e4b40',0,.111,-.134,1.519,.017,.597)
    q.b('#a78d6a',0,.124,-.13,1.329,.005,.391)
    for k in range(1,int(w/.44)+1):
        x=(k*.44-w/2)
        facing(q,x, .507,-d+2.218,.017,.733,'#694534') if abs(x)<w*.349 else None
    q.b('#592f22',0,.177,-d+2.226,w*.716,.13,.052)
    q.b('#c0935b',0,.861,-d+2.229,w*.716,.049,.056)
    facing(q,0,.548,-d+2.244,1.354,.505,tone)
    q.txt('欢 迎 光 临',0,.536,-d+2.254,1.113,.211,cream)
    # A wall rail and three smaller price cards.
    for k in (-1,0,1):
        x=k*.56
        q.b('#d5af7e',x,1.245,-d+2.084,.462,.356,.042)
        facing(q,x,1.248,-d+2.111,.412,.309,iron)
        q.txt([prize,'今日推荐',title][k+1],x,1.287,-d+2.125,.352,.086,'#faf3d7')
        for v in range(2):q.b(cream,x,1.202-.043*v,-d+2.126,.24-v*.042,.009,.011)
    # An apron, rolled sleeves and a visor behind the till.
    x=w*.17-.511
    worker=frame(q,x,-d+1.043)
    skin='#d39a70';hair='#412a22'
    for side in (-1,1):
        worker.b('#3d4543',side*.112,.536,0,.184,.841,.181)
        worker.tube(cream,(side*.231,1.398,0),(side*.26,1.072,.104),.09,.076)
        worker.tube(skin,(side*.26,1.072,.104),(side*.134,1.113,.401),.065,.049)
        worker.e(skin,side*.134,1.111,.401,.061,.052,.076)
    worker.round(cream,0,1.22,0,.494,.656,.275,.086)
    worker.b(tone,0,1.143,.146,.382,.48,.033)
    worker.b(cream,.068,1.261,.165,.138,.065,.022)
    worker.e(skin,0,1.707,.016,.171,.208,.165,1)
    worker.e(hair,0,1.76,-.039,.18,.184,.147,1)
    worker.tube(tone,(0,1.833,.01),(0,1.961,.009),.21,.168,12)
    worker.e(tone,0,1.833,.133,.202,.029,.14,1)
    for side in (-1,1):worker.e(hair,side*.059,1.719,.165,.014,.02,.015)
    worker.line('#863e33',[(-.033,1.65,.165),(0,1.641,.169),(.033,1.65,.165)],.006)
    q.block(x,-d+1.06,.717,.577,1.91)
    # Wall panelling, oak tables and chairs or shelves of books and goods.
    for side in (-1,1):
        q.b('#c0a079',side*(w/2-.191),.48,-d*.5,.072,.847,d-.38)
        q.b('#693e2a',side*(w/2-.178),.932,-d*.5,.107,.052,d-.33)
        q.b('#8d6248',side*(w/2-.174),3.489,-d*.5,.115,.198,d-.378)
        wall=frame(q,side*(w*.5-.226),-d/2,-side*pi/2)
        facing(wall,0,2.112,0,1.58,1.684,'#503729')
        facing(wall,0,2.112,.014,1.49,1.594,'#f6e5c6')
        wall.disc(tone,0,2.351,.03,.412,.019)
        wall.txt(title[0],0,2.37,.046,.463,.481,cream,script=True)
        wall.txt(kind,0,1.674,.041,1.05,.16,tone)
        if w<5.44:continue
        if culinary:
            for b in range(1+(w>12)):
                xx=side*(w*.5-1.172-b*2.161)
                v=-2.856
                q.tube('#be8957',(xx,.821,v),(xx,.907,v),.578,n=16)
                q.tube(iron,(xx,.126,v),(xx,.838,v),.072,n=8)
                q.tube(iron,(xx,.119,v),(xx,.173,v),.366,n=10)
                q.tube('#f0e8d3',(xx,.908,v),(xx,1.061,v),.041,.073,9)
                for k in range(5):
                    rt=k*2.31
                    end=(xx+.111*cos(rt),1.256+.055*sin(rt),v+.111*sin(rt))
                    q.tube('#3e5e31',(xx,1.03,v),end,.009,n=4)
                    q.e(['#bd4538','#d38c39'][k%2],*end,.048,.047,.046)
                for sg in (-1,1):
                    zz=v+.722*sg
                    q.b(oak,xx,.576,zz,.489,.078,.436)
                    q.b(tone,xx,.637,zz,.473,.045,.417)
                    q.b(oak,xx,.962,zz+.193*sg,.488,.281,.06)
                    for k in (-1,1):
                        q.b(iron,xx+.195*k,.558,zz+.189*sg,.036,.914,.041)
                        q.b(iron,xx+.195*k,.342,zz-.168*sg,.036,.481,.041)
                q.block(xx,v,1.12,1.839,1.07)
        else:
            goods(wall,j,0,.399,2.582)
            wall.block(0,.38,2.576,.681,1.71)
    # Deeper shop windows at the rear and small service lamps. Keep the
    # centre aisle clear all the way from the pavement to the counter.
    for side in (-1,1):
        u=side*.331*w
        q.b(oak,u,2.123,-d+.419,w*.138,1.276,.07)
        q.b('#254339',u,2.117,-d+.461,w*.122,1.19,.051)
        for k in range(6):q.b(cream,u-.073,2.535-.14*k,-d+.495,w*.087-(k%2)*.116,.026,.027)
        q.tube(iron,(side*.209*w,3.94,-d+2.258),(side*.209*w,2.737,-d+2.258),.018)
        q.tube('#bd9152',(side*.209*w,2.848,-d+2.258),(side*.209*w,2.663,-d+2.258),.099,.303,12)
    for z in (-1.132,-d+2.77):
        q.b('#674733',0,3.711,z,w-.316,.217,.184)
    group('桂林路 · 柜台吊灯',shopZone,'lighting')
    for side in (-1,1):q.e('#ffdb97',side*.209*w,2.646,-d+2.258,.18,.127,.168)
def shopfront(z,w,d,floors,j,subtitle=''):
    title,kind,tone,prize=outlets[j]
    q=Front(-19.53,z,pi/2)
    h=4.357
    chalk='#f9e8c5';oak='#885436';dark='#313734';sand='#d2ba97'
    brick=['#974936','#aa5e3e','#a4543d','#864533'][j%4]
    height=h+(floors-1)*3.37
    group('桂林路 · '+title+' · 砖墙',shopZone,'brick')
    q.b(brick,0,height/2,-d+.107,w,height,.216)
    for sign in (-1,1):q.b(brick,sign*(w/2-.087),height/2,-d/2,.166,height,d)
    if floors>1:q.b(brick,0,h+1.685,-d*.5,w,3.37,d)
    group('桂林路 · '+title+' · 门面',shopZone)
    q.b('#ac9a88',0,.051,-d/2,w,.103,d)
    q.b('#eddfc6',0,3.97,-d/2,w,.193,d)
    q.b('#cfbca0',0,height-.028,-d/2,w+.014,.143,d+.226)
    q.b('#6c6154',0,height+.045,-d/2,w,.057,d)
    q.b('#ae9b83',0,height+.107,.135,w,.266,.171)
    q.b('#e0c297',0,height+.211,.146,w,.067,.275)
    if floors>1:
        n=max(2,int(w/3.2))
        for i in range(n):
            x=(i-(n-1)/2)*w/n
            slimPane(q,x,5.989,min(2.25,w/n-.56),1.89,i+j,.056,'#e3d1ae')
            q.b(sand,x,7.047,.126,w/n-.21,.118,.326)
            if i%2==0:
                q.b('#ddd6c4',x+.491,4.8,.28,.856,.466,.471)
                q.disc('#6a6960',x+.682,4.82,.531,.182,.047,14)
                for k in range(5):q.b('#c4bfaa',x+.682,4.69+k*.064,.558,.364,.017,.023)
    if -38<z<11:
        # Rear elevations seen from the old residences and the flower bed.
        # These high sills stop short of the counter inside each little shop.
        back=frame(q,0,-d,pi)
        for f,g in [(back,w)]+([(frame(q,-w*.5,-d*.5,-pi/2),d)] if j==7 else []):
            f.b('#887264',0,.374,.061,g,.596,.144)
            f.b('#b4a18b',0,3.925,.06,g,.187,.192)
            f.b('#e5d1b2',0,height+.064,.064,g,.142,.214)
            f.tube('#a09586',(-g*.44,.197,.14),(-g*.44,height,.14),.068,n=7)
            for i in (-1,1):
                slimPane(f,g*.214*i,2.357,1.675,1.238,j+i,.088,'#c7b393')
                if floors>1:slimPane(f,g*.214*i,5.946,1.927,1.86,j+i+1,.067,'#d2bc9b')
            f.b('#c4bfae',1.77,1.097,.298,.95,.566,.494)
            f.disc('#555a57',1.952,1.097,.551,.213,.025,14)
            for i in range(6):f.b('#c1bdac',1.82,.887+.084*i,.574,.717,.021,.021)
    # Leave an actual two-metre opening. The counter and the back shelves
    # use independent, meter-scale collisions so the path is walkable.
    regBox(frame(q,0,-d/2),w,d,'')
    for sign in (-1,1):q.block(sign*(w/2-.082),-d/2,.176,d,height)
    q.block(0,-d+.186,w,.387,height)
    q.b('#ded0b6',0,1.661,-d+.259,w-.33,3.264,.158)
    q.b(tone,0,.604,-d+.383,w-.36,1.131,.126)
    q.b(tone,0,2.407,-d+.407,w*.572,.761,.087)
    q.txt(title,0,2.396,-d+.458,w*.473,.389,chalk,script=True)
    q.b(oak,0,.534,-d+1.849,w*.712,.91,.735)
    q.b('#dfc6a2',0,1.011,-d+1.839,w*.723,.079,.795)
    q.block(0,-d+1.84,w*.73,.821,1.074)
    q.b(dark,w*.18,1.257,-d+1.823,.447,.341,.077)
    q.b('#789097',w*.18,1.264,-d+1.866,.392,.272,.018)
    q.b('#333b35',w*.18,1.085,-d+1.85,.241,.11,.188)
    for si in (-1,1):
        x=si*(w*.25+.471)
        span=w*.5-1.024
        q.block(x,-.481,span+.089,1.065,3.685)
        q.b(tone,x,.228,-.013,span,.268,.114)
        q.b(dark,x,2.336,.021,span,.069,.083)
        q.b(sand,x,.375,.019,span,.062,.171)
        panes=max(1,round(span/1.445))
        for k in range(panes+1):
            u=x-span*.5+span*k/panes
            q.b(dark,u,1.68,.048,.076,2.684,.066)
        # angled reflections on the shop windows and a pair of bronze marks
        q.b('#d4b380',x,1.236,.096,span,.035,.018)
        cnt=max(1,round(span/1.84))
        for i in range(cnt):
            u=x-span/2+span*(i+.5)/cnt
            goods(q,(8 if j==3 and i%2 else j),u,-.644,min(1.83,span/cnt-.145))
        q.b('#c4ac8a',si*(w/2-.145),1.547,.023,.267,2.97,.315)
        q.b('#746150',si*(w/2-.145),.258,.038,.329,.42,.33)
        q.b(oak,si*.949,1.506,.051,.15,2.859,.218)
        # Both leaves of the open storefront doors sit parallel to the passage.
        q.b('#3c4944',si*.902,1.316,-.535,.067,2.344,.065)
        q.b('#3c4944',si*.902,1.316,-.905,.067,2.344,.065)
        for y in [.154,1.087,2.464]:q.b(oak,si*.902,y,-.441,.103,.08,.955)
        q.tube('#b7945d',(si*.845,.96,-.811),(si*.845,1.37,-.811),.026)
        # Symmetrical warm pendant lamps.
        q.tube(dark,(x,3.842,-1.177),(x,2.19,-1.177),.019)
        q.tube(tone,(x,2.448,-1.177),(x,2.194,-1.177),.071,.291,12)
        q.tube('#72432a',(si*(w/2-.418),.101,.442),(si*(w/2-.418),.514,.442),.183,.243,10)
        for k in range(7):
            q.e(['#325437','#567538','#63853d'][k%3],si*(w/2-.418)+.13*cos(k),.65+.095*sin(2*k),.452+.109*sin(k),.151,.182,.142)
        q.block(si*(w/2-.418),.462,.488,.487,.824)
        if span>1.43:canvasAwning(q,x,span-.195,tone,j%3!=1)
    q.b(oak,0,2.655,.016,1.896,.377,.159)
    q.b('#c39759',0,2.947,.125,w-.18,.116,.306)
    q.b(tone,0,3.496,.045,w-.113,1.033,.274)
    q.b('#dbc099',0,4.01,.176,w-.054,.084,.36)
    q.b('#6c5d4d',0,4.133,.098,w-.071,.17,.25)
    q.txt(title,0,3.624,.211,min(w*.75,len(title)*.667),.493,chalk,depth=.039,script=j%3!=1)
    q.txt('  '.join(kind),0,3.145,.215,min(w*.52,len(kind)*.198),.143,chalk,depth=.012)
    if subtitle:q.txt(subtitle,-.03,2.683,.12,1.31,.157,chalk)
    # Freestanding pavement board and projecting round blade sign
    if w>5.5:
        xp=-1.68
        q.b('#724428',xp,.608,.876,.73,1.018,.081)
        q.b('#283e39',xp,.653,.935,.643,.828,.039)
        q.txt(prize,xp,.851,.961,.555,.131,chalk)
        for i in range(4):q.b(chalk,xp-.051,.694-i*.066,.971,.36-(i%2)*.111,.019,.022)
        for si in (-1,1):
            for k in (0,1):q.tube(oak,(xp+si*.304,.094,.888-k*.494),(xp+si*.304,1.13,.872),.042)
        q.block(xp,.674,.77,.568,1.156)
    u=w*.5-.39
    q.tube(dark,(u,3.787,.223),(u,3.787,1.291),.04)
    blade=frame(q,u,.944,pi/2)
    blade.disc('#d6ba8e',0,3.327,0,.383,.134)
    for sign in (-1,1):
        face=frame(blade,0,0,0 if sign==1 else pi)
        face.disc(tone,0,3.327,.072,.338,.024)
        face.txt(title[0],0,3.359,.091,.411,.454,chalk,depth=.015,script=True)
    group('桂林路 · '+title+' · 陈列',shopZone,'close')
    interiorShop(q,w,d,j)
    group('桂林路 · '+title+' · 玻璃',shopZone,'gallery')
    for si in (-1,1):
        facing(q,si*(w*.25+.471),1.647,-.011,w*.5-1.024,2.574,'#91b5b9')
        q.b('#91b5b9',si*.902,1.313,-.431,.012,2.314,.838)
    group('桂林路 · '+title+' · 灯饰',shopZone,'lighting')
    for si in (-1,1):
        q.e('#ffe8ad',si*(w*.25+.471),2.188,-1.177,.166,.119,.154)
        q.b('#ecc990',si*(w*.25+.471),2.875,.169,w*.5-1.062,.047,.07)
    q.b('#ffe1a2',0,3.778,-d+1.918,w*.618,.06,.109)
    # One prompt just outside the door, a second near the register.
    for v in [.271,-d+2.764]:data['services'].append(['shop',*pos2(q,0,v),title,prize,kind])
    data['shopfronts'].append(dict(name=title,item=prize,front=pos2(q,0,0),width=round(w,3),depth=round(d,3),floors=floors,kind=kind))
    group()
def highStreet():
    # Extend stretches of shops without closing the gate approaches or
    # putting commercial buildings across the canal on the east bank.
    def row(start,items,mark=False):
        z=start
        for i,(j,w,d,n) in enumerate(items):
            shopfront(z+w/2,w-.023,d,n,j,'桂林路 64 号 · '+str(i+1) if mark else '')
            z+=w
        return z
    assert abs(row(-199,[(15,9,7.3,1),(12,10,7,2),(8,8,7.3,1)])+172)<.01
    assert abs(row(-38,[(11,7,7.31,1),(5,7,6.82,2),(0,10,8,2),(2,9,7.76,1),(1,8,7.74,2),(7,8,7,1)])-11)<.01
    # Modelled in 1 / 2 / 2 / 1 storeys. Approx. total areas from the asset
    # office's 50 / 258 / 223 / 30 m² listings. Units aren't survey data.
    row(109,[(9,6.4,7.84,1),(3,16.6,7.78,2),(4,15,7.45,2),(14,4.3,7.02,1)],True)
    row(172,[(6,9,7.68,1),(13,9,7.46,1),(10,9,7.54,2)])
    guide('streetwalk','桂林路 · 街角全景',-11.494,-3.3,-19.7,-13.77,.092,'沿西侧人行道向北，经过面包房和小书屋去校门。','街景')
    guide('shops','桂林路 · 沿街商铺',-16.648,-10.412,-19.56,-9.55,.278,'沿桂林路西侧逛书屋、面包房和图文店。走到店门口按 E 收集纪念物。','街景')
    guide('coffee64','桂林路 64 号 · 咖啡店',-16.64,123.248,-19.54,123.75,.262,'在两层咖啡店前按 E，或进店走到柜台。向南是新村一侧的小吃店。','生活')
    guide('northShop','桂林路 · 花店与画材',-16.663,-176.68,-19.53,-176,.261,'公交站往北，花店、茶室和画材店排在行道树后。','街景')
    guide('laneShop','上师大新村 · 小吃铺',-16.622,194.021,-19.53,194.5,.257,'靠近新村的面馆、杂货和生煎铺，进店按 E 体验。','街景')
