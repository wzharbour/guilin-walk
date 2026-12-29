"""桂林路街景构件。以车站或车辆占地中心为原点，Y 轴向上，地方单位米。

side=1 在桂林路东侧，车辆朝北；side=-1 在西侧，车辆朝南。
根据公开资料手工生成网格，站牌线路为代表性线路，不含实时时刻。
"""
from math import cos as _co, sin as _si, pi as _pi, tau as _tau
from random import Random as _StreetRng

_tar='#20262b'
_rim='#c2cbd0'
_chrome='#e1e6e2'
_rubber='#21252a'
_frame='#39474f'
_night='#14212c'
_pane='#273944'
_shine='#496677'
_deep='#172f39'
_led='#ffb442'
_red='#cf3326'
_white='#edf1ec'
_silver='#98a5ab'

class _StreetItem:
    """Local placement helpers. Side ±1 rotates the whole assembly and the text."""
    def __init__(self,x,z,s,y):
        self.x,self.z,self.s,self.y=x,z,s,y
    def p(self,x,y,z):return (self.x+self.s*x,self.y+y,self.z+self.s*z)
    def b(self,c,x,y,z,w,h,d,a=0):box(c,*self.p(x,y,z),w,h,d,a)
    def l(self,c,p,q,r,n=6,r2=None):beam(c,self.p(*p),self.p(*q),r,r2,n)
    def poly(self,c,*pts):poly(c,[self.p(*p) for p in pts])
    def sign(self,txt,x,y,z,w,h,c,angle=-_pi/2):
        label(txt,*self.p(x,y,z),w,h,c,angle+(_pi if self.s<0 else 0))
    def hit(self,x,z,w,d,h):hit(self.x+self.s*x,self.z+self.s*z,w,d,h)
    def disk(self,c,x,y,z,r,t=.04,n=16):self.l(c,(x-t*.5,y,z),(x+t*.5,y,z),r,n)
    def band(self,c,ring1,ring2,closed=True):
        for j in range(0 if closed else 1,len(ring1)):
            self.poly(c,ring1[j-1],ring1[j],ring2[j],ring2[j-1])

def shelter(x,z,side=1,y=.045):
    """双跨式上海公交候车亭，长 10 米，宽 2.15 米。"""
    a=_StreetItem(x,z,side,y)
    b,l,t=a.b,a.l,a.sign
    teal='#007d70'; navy='#1c4667'; dark='#233744'
    # Brushed steel canopy and ribs with a slim departure-side station label.
    b(_silver,0,2.762,-.05,2.08,.132,9.8)
    b('#596b75',0,2.83,-.05,1.91,.042,9.68)
    b(_rim,-1.022,2.78,-.05,.097,.184,9.89)
    b(_chrome,-1.07,2.832,-.05,.008,.039,9.9)
    b(_shine,.96,2.8,-.05,.1,.081,9.86)
    for j in range(13):
        b(_rim,0,2.874,-4.73+j*.78,1.89,.048,.031)
    for k in [-4.79,-2.41,-.04,2.34,4.72]:
        b(_frame,.74,.14,k,.24,.28,.25)
        b(_silver,.74,1.47,k,.155,2.52,.176)
        b(_rim,.651,1.63,k,.034,1.97,.15)
        b(_rim,-.036,2.628,k,1.92,.137,.11)
        l(_silver,(.74,2.13,k),(-.59,2.62,k),.048)
        a.hit(.74,k,.18,.2,2.7)
    for k in [-3.59,-1.21,1.15,3.53]:
        b('#f8f6d5',-.68,2.675,k,.094,.041,1.94)
        b(_frame,.76,1.42,k,.164,1.88,2.28)
        b(_white,.66,1.42,k,.051,1.775,2.17)
        b('#d0dcd7',.85,1.42,k,.035,1.775,2.17)
        # Reverse side park image, abstract skyline and avenue.
        b('#afc9cc',.875,1.68,k,.021,1.02,2.03)
        for j in range(11):
            h=.35+.44*_co(1.35*j)**2
            b('#5c828d',.89,1.05+h/2,k-.94+j*.18,.02,h,.16)
        b('#376359',.91,.998,k,.026,.24,2.03)
        # Route diagrams with a current-stop disc and coloured route chips.
        if k<.1:
            b(teal,.61,2.062,k,.05,.34,2.13)
            if k< -2:
                t('上海师大',.563,2.077,k,1.67,.244,_white)
                numbers=['43','166','732']
            else:
                t('公交线路',.563,2.077,k,1.66,.207,_white)
                numbers=['830','909','763']
            for j,number in enumerate(numbers):
                yy=1.674-j*.383
                chip=[navy,teal,'#a44632'][j]
                b(chip,.612,yy,k-.812,.047,.264,.412)
                t(number,.568,yy,k-.815,.36,.151,_white)
                b(chip,.607,yy+.027,k+.205,.025,.027,1.455)
                for u in range(12):
                    xx=k-.515+u*.1314
                    if u==5:a.disk(_red,.583,yy+.026,xx,.058,.036,9)
                    else:b(chip,.59,yy+.026,xx,.032,.066,.038)
                    b(_silver,.593,yy-.089,xx,.021,.058,.078)
            b('#e8d4a6',.606,.676,k,.025,.122,2.02)
        else:
            # Self drawn park poster with a sunrise over a river and green banks.
            b('#c6dedc',.612,1.45,k,.046,1.634,2.027)
            a.disk('#efbb66',.57,1.665,k+.55,.225,.04,16)
            for i in range(9):
                h=.272+.387*_si(i*2.12)**2
                b('#62929b',.565,1.006+h/2,k-.85+.21*i,.036,h,.183)
            for j in range(13):
                a.disk(['#508762','#689969','#88ad65'][j%3],.523,1.1+.072*_si(j),k-.874+j*.145,.138,.04,8)
            b('#286676',.497,.875,k,.042,.38,1.99)
            for j in range(5):b('#d3e8d6',.465,.765+.052*j,k+.45*_si(j*1.77),.019,.012,.606)
            t('绿色出行' if k<2 else '低碳生活',.489,2.043,k,1.68,.231,'#184b50')
    a.hit(.73,0,.34,9.52,2.73)
    for k in (1.18,3.54):
        for off in [-.717,.717]:
            b(_frame,.18,.221,k+off,.163,.416,.12)
            b(_silver,.18,.055,k+off,.421,.094,.18)
            l(_frame,(-.044,.44,k+off),(-.044,.617,k+off),.021)
            l(_frame,(-.044,.617,k+off),(.414,.64,k+off),.022)
        for j in range(6):
            b('#baa47f',-.028+j*.083,.457,k,.074,.067,2.1)
        a.hit(.18,k,.53,2.1,.64)
    # Upright e-paper information fin, rounded post and lit elevated side signs.
    b(_frame,-.23,.19,-4.46,.256,.38,.682)
    b('#e3e9e4',-.23,1.383,-4.46,.213,2.274,.665)
    b(navy,-.235,2.363,-4.46,.23,.353,.69)
    t('公交',-.366,2.363,-4.46,.56,.212,_white)
    b(dark,-.353,1.544,-4.46,.053,1.147,.59)
    b('#ced6c8',-.394,1.54,-4.46,.053,1.02,.524)
    for j in range(6):
        b(navy,-.429,1.909-j*.151,-4.55,.016,.06,.235)
        b('#b66733',-.429,1.909-j*.151,-4.31,.015,.064,.095)
    a.hit(-.23,-4.46,.265,.69,2.52)
    for k in [-2.34,2.33]:
        b(dark,-.923,2.433,k,.21,.44,4.57)
        b(teal,-1.034,2.439,k,.021,.401,4.53)
        b('#d6e5dd',-1.049,2.434,k-.493,.017,.307,.019)
        t('上海师大',-1.065,2.439,k-1.378,1.587,.315,_white)
        t('SHANGHAI NORMAL UNIVERSITY',-1.065,2.443,k+.847,2.46,.151,_white)
    # Overhead canopy is structurally clear along the street.
    for k in [-4.956,4.853]:
        b(teal,-.02,2.74,k,2.041,.25,.043)
        t('上海师大',-.02,2.74,k+(.027 if k>0 else -.027),1.73,.198,_white,0 if k>0 else _pi)

def _motorTyre(a,xc,zc,r,wide,coach=False):
    s=1 if xc>0 else -1
    n=18 if coach else 12
    a.disk(_rubber,xc,r,zc,r,wide,n)
    xx=xc+s*wide*.5
    a.disk('#131b21',xx+s*.004,r,zc,r*.8,.019,n)
    a.disk(_rim,xx+s*.015,r,zc,r*.66,.018,n)
    a.disk(_frame,xx+s*.027,r,zc,r*.51,.011,n)
    if coach:
        a.disk(_silver,xx+s*.048,r,zc,r*.352,.077,n)
        a.disk(_chrome,xx+s*.086,r,zc,r*.216,.03,n)
        for i in range(8):
            ang=i*_tau/8
            a.disk('#41484d',xx+s*.095,r+r*.278*_si(ang),zc+r*.278*_co(ang),.019,.025,5)
    else:
        for i in range(5):
            ang=i*_tau/5
            a.l(_chrome,(xx+s*.04,r,zc),(xx+s*.034,r+.56*r*_si(ang),zc+.56*r*_co(ang)),r*.087,4,r*.059)
        a.disk(_silver,xx+s*.053,r,zc,r*.163,.026,8)

def _motorBody(a,layers):
    # Smoothly shaped horizontal octagons with different lengths and corner radii.
    prev=None
    for y,x,f,r,dx,dz,c in layers:
        ring=[(u,y,v) for u,v in ((-x+dx,f),(x-dx,f),(x,f+dz),(x,r-dz),(x-dx,r),(-x+dx,r),(-x,r-dz),(-x,f+dz))]
        if not prev:a.poly(c,*ring)
        else:a.band(c,ring,prev)
        prev=ring
    a.poly(c,*reversed(prev))

def bus(x,z,side=1,y=.045,mobile=False):
    """12 m class city bus. Doors and kerb-side display face the local +X curb."""
    a=_StreetItem(x,z,side,y)
    b,l,t=a.b,a.l,a.sign
    if mobile:
        # Signs and sliding leaves are instanced separately in the browser.
        t=lambda *args:None
    metal='#cbd4d6'; stripe='#649099'
    _motorBody(a,[
        (.276,1.129,-5.69,5.704,.198,.19,_tar),
        (.388,1.23,-5.933,5.899,.2,.1,_silver),
        (.716,1.24,-5.947,5.92,.145,.15,metal),
        (.777,1.24,-5.927,5.89,.18,.15,_tar),
        (1.058,1.243,-5.91,5.886,.211,.192,metal),
        (2.593,1.243,-5.875,5.889,.231,.25,_night),
        (2.861,1.193,-5.733,5.831,.222,.245,_night),
        (2.971,1.078,-5.618,5.758,.263,.29,metal)])
    b(_frame,0,.332,.038,1.825,.298,9.64)
    # Full-length rooftop electric packs, HVAC vents, and raised edge trim.
    b('#8999a2',0,3.005,.768,2.025,.195,9.624)
    b('#d6dbdc',0,3.126,.764,1.974,.144,9.51)
    for i in (-1,1):
        b(metal,1.098*i,3.013,.171,.097,.311,10.729)
        for j in range(24):b(_frame,i*.69,3.205,.41+j*.105,.359,.018,.061)
        for zz in (-2.67,3.7):
            l(_frame,(i*.49,3.202,zz),(i*.49,3.237,zz),.415,16)
            l('#757e86',(i*.49,3.237,zz),(i*.49,3.252,zz),.349,16)
            for j in range(5):b(_frame,i*.49,3.256,zz,.77,.022,.026,j*_pi/5)
    for i in (-1,1):
        # wheel bays, metal ribs through the glass, side destination panels
        for j in range(3):
            b([metal,'#a3b4b7',stripe][j],i*1.25,.95+j*.05,.031,.016,.043,11.33)
        for j in range(10):
            zz=-5.07+j*1.117
            b(_pane,i*1.246,1.833,zz,.022,1.292,1.041)
            b(_shine,i*1.261,2.236,zz,.022,.383,1.009)
            b(_tar,i*1.274,2.081,zz,.014,.045,1.036)
            b('#668592',i*1.273,2.393,zz,.021,.031,1.002)
            if i<0 or j not in (0,4,5):
                b('#73848e',i*1.254,.537,zz+.51,.02,.339,.013)
                b(_frame,i*1.254,.718,zz+.362,.032,.042,.192)
        for zz in (-3.54,2.736):
            a.disk(_rubber,i*1.248,.459,zz,.538,.048,22)
            _motorTyre(a,1.162*i,zz,.464,.244,True)
        b(_silver,1.257*i,.607,4.728,.046,.606,1.73)
        for j in range(7):b(_frame,1.298*i,.397+j*.066,4.728,.026,.023,1.48)
        for zz in (-5.51,-1.61,1.818,5.49):
            b(_led,1.278*i,.611,zz,.049,.06,.141)
        # Front marker lights, headlights and mirrors.
        b(_night,.81*i,.64,-5.958,.555,.237,.033)
        b(_chrome,.81*i,.696,-5.982,.472,.048,.018)
        for j in (.704,.894):
            l('#fff3c7',(j*i,.6,-5.96),(j*i,.6,-5.99),.061,10)
        b(_led,1.058*i,.659,-5.991,.037,.165,.026)
        l(_tar,(1.049*i,2.594,-5.712),(1.423*i,2.521,-5.999),.037)
        l(_tar,(1.423*i,2.521,-5.999),(1.462*i,2.234,-6.055),.038)
        b(_night,1.445*i,2.17,-6.037,.153,.423,.244)
        b(_rim,1.445*i,2.172,-5.91,.128,.371,.021)
        b('#2b343b',1.044*i,1.263,5.923,.182,1.591,.053)
        for j in range(4):b([_red,_red,_white,_led][j],1.044*i,.61+.293*j,5.971,.116,.155,.051)
    # Front windscreen with articulated wipers, flip-dot headsign and bumper.
    b(_pane,0,1.667,-5.933,1.985,1.363,.036)
    b(_shine,0,2.173,-5.956,1.98,.306,.016)
    b(_night,0,2.539,-5.908,2.019,.339,.103)
    route='南浦大桥' if side>0 else '虹漕南路江安路'
    t('43  '+route,0,2.539,-5.986,1.903,.255,_led,_pi)
    for j in (-.406,.394):
        l(_tar,(j-.17,1.004,-5.988),(j+.162,1.29,-5.988),.016,5)
        l('#0c1116',(j+.063,1.03,-5.987),(j+.241,1.774,-5.987),.019,5)
    b(_silver,0,.808,-5.956,.746,.067,.032)
    for zz in (-5.976,5.979):
        b('#7fc797',0,.47,zz,.46,.162,.043)
        for j in range(7):b(_deep,-.163+j*.058,.47,zz+.029*(1 if zz>0 else -1),.024,.083,.019)
    b(_pane,0,1.919,5.91,1.74,.858,.067)
    b(_night,0,2.573,5.918,1.156,.29,.093)
    t('43',0,2.573,5.985,1.027,.22,_led,0)
    for j in range(5):b(_night,0,1.01+j*.066,5.936,1.597,.032,.036)
    for zz in (-4.953,.322):
        b(_tar,1.288,1.411,zz,.05,2.224,1.316)
        if mobile:
            for h in (.355,.52,.68):
                b('#7b8280',1.316,h,zz,.044,.113,1.19)
                b('#ffca57',1.34,h+.065,zz,.013,.029,1.19)
            for s in (-1,1):b('#edae43',1.32,1.47,zz+s*.545,.039,1.417,.04)
            continue
        for j in (-1,1):
            k=zz+.307*j
            b('#345160',1.317,1.459,k,.027,1.934,.549)
            b('#4b6f7a',1.334,2.253,k,.016,.347,.544)
            for h in (.864,1.208):b('#f3c25b',1.342,h,k,.016,.043,.544)
        b(_led,1.327,.352,zz,.08,.041,1.262)
    b(_night,1.286,2.271,-1.916,.051,.357,2.138)
    t('43  '+route,1.329,2.267,-1.915,2.04,.231,_led,_pi/2)
    if not mobile:a.hit(0,0,2.595,11.953,3.25)

def touringCoach():
    # High deck, generous front rake, continuous smoked glazing and luggage
    # skirt distinguish the college coach even in a silhouette from above.
    a=_StreetItem(0,0,1,0)
    b,l=a.b,a.l
    white='#f3efdf'; cream='#dfdacb'; blue='#214e6a'; gold='#d59243'
    _motorBody(a,[
        (.225,1.092,-5.67,5.497,.21,.21,_tar),
        (.347,1.21,-5.892,5.694,.23,.22,blue),
        (.623,1.249,-5.964,5.863,.23,.24,white),
        (1.548,1.249,-5.964,5.884,.23,.24,white),
        (1.814,1.25,-5.955,5.886,.226,.256,blue),
        (2.303,1.25,-5.876,5.865,.238,.275,_night),
        (3.153,1.244,-5.521,5.846,.277,.282,_night),
        (3.336,1.196,-5.26,5.797,.278,.324,white),
        (3.444,1.041,-5.04,5.534,.31,.361,cream)])
    b(_frame,0,.354,.08,1.864,.27,9.24)
    for i in (-1,1):
        u=1.25*i
        for zz in (-3.41,2.965):
            a.disk(_rubber,u,.469,zz,.547,.04,22)
            _motorTyre(a,i*1.162,zz,.464,.244,True)
        for j in range(9):
            zz=-4.658+j*1.187
            b('#283f4a',i*1.253,2.432,zz,.023,1.335,1.141)
            b('#57727a',i*1.272,2.875,zz,.019,.397,1.129)
            b('#afafa2',i*1.282,2.407,zz-.51,.009,1.23,.064)
            b('#7e9ba1',i*1.282,2.78,zz-.46,.008,.536,.035)
        for j in range(3):
            zz=-2.115+j*1.717
            b('#adaba2',i*1.26,.962,zz,.016,.968,1.705)
            b(white,i*1.281,.964,zz,.038,.927,1.663)
            b(_tar,i*1.313,1.351,zz,.037,.071,.243)
            b(_chrome,i*1.335,1.354,zz,.012,.03,.163)
        # Sweep along the rear quarter and carry the livery under the windows.
        for h,c in ((0,blue),(-.161,gold)):
            for (z0,y0),(z1,y1) in zip([(-5.59,1.531),(1.5,1.531),(3.215,1.31)],[(1.5,1.531),(3.215,1.31),(5.6,.85)]):
                l(c,(i*1.286,y0+h,z0),(i*1.286,y1+h,z1),.082 if h==0 else .048,6)
        for j in range(6):b(_frame,i*1.285,1.124+j*.067,4.911,.045,.036,1.26)
        for zz in (-5.492,-2.441,1.934,5.48):b(_led,i*1.281,.475,zz,.041,.055,.188)
        b(_night,.842*i,.646,-5.968,.444,.247,.029)
        b('#fef6c9',.828*i,.627,-5.993,.39,.076,.021)
        b(_led,1.034*i,.735,-5.978,.082,.037,.027)
        l(_tar,(i*1.04,3.08,-5.314),(i*1.489,2.99,-5.85),.042)
        l(_tar,(i*1.489,2.99,-5.85),(i*1.482,2.61,-6.043),.045)
        b(blue,1.466*i,2.39,-6.025,.182,.477,.236)
        b(_rim,1.469*i,2.386,-5.891,.142,.383,.015)
        b(_night,i*1.016,1.133,5.886,.154,1.267,.052)
        b(_red,i*1.016,1.176,5.924,.105,.928,.035)
        for h in (.813,1.624):b(_led,1.016*i,h,5.949,.113,.071,.018)
        for zz in (-3.69,3.62):b(white,i*.916,3.465,zz,.043,.074,2.145)
        l(_tar,(i*.57,.984,-6.015),(i*.24,1.214,-6.015),.023)
        l(_tar,(i*.78,1.128,-6.026),(i*.17,1.229,-6.026),.017)
    # Front glazing follows the nose profile.
    for y,v,yy,vv,c in [(.91,-5.996,1.73,-5.985,_pane),(1.73,-5.985,2.301,-5.913,_pane),
                         (2.301,-5.913,2.787,-5.712,'#3c5862'),(2.787,-5.712,3.139,-5.561,_shine)]:
        a.poly(c,(-1,y,v),(-.978,yy,vv),(.978,yy,vv),(1,y,v))
    for h in (.465,.547,.629):b(_frame,0,h,-5.98,1.117,.043,.041)
    b(blue,0,.822,-5.987,1.877,.078,.041)
    b('#dfa936',0,.434,-6.015,.482,.178,.046)
    b(_pane,0,2.673,5.884,1.788,.858,.064)
    for h in (.68,.76,.84,.92,.996,1.076):b('#4e5c61',0,h,5.902,1.556,.038,.044)
    b('#dfa936',0,.48,5.85,.483,.15,.122)
    b(_night,1.302,1.422,-4.863,.083,2.22,1.045)
    b(_pane,1.352,1.645,-4.863,.041,1.711,.883)
    b(_chrome,1.384,1.37,-4.577,.035,.35,.035)
    for z in (-3.212,3.916):
        b(_frame,0,3.461,z,1.198,.066,1.143)
        b('#658994',0,3.493,z,1.087,.049,1.042)
    b(_silver,0,3.514,.112,1.932,.197,4.405)
    b(white,0,3.612,.112,1.874,.11,4.276)
    for z in (-.796,.744):
        for j in (-1,1):
            l(_tar,(.451*j,3.654,z),(.451*j,3.671,z),.395,18)
            for k in range(5):b(_silver,.451*j,3.677,z,.76,.023,.033,k*_pi/5)


def car(x,z,side=1,seed=0,y=.045,collide=True):
    """Modern sedan with sloping glass, door gaps, recessed wheels and mirrors."""
    a=_StreetItem(x,z,side,y)
    b,l,t=a.b,a.l,a.sign
    c=_StreetRng(seed).choice(('#dfe2db','#728590','#7d3235','#d0d4d7','#354752','#adb6bc','#f5f1e7'))
    _motorBody(a,[(.153,.788,-2.153,2.224,.119,.094,_rubber),
                  (.279,.886,-2.305,2.301,.161,.19,_tar),
                  (.544,.917,-2.315,2.294,.172,.206,c),
                  (.716,.906,-2.164,2.241,.207,.235,c),
                  (.83,.891,-1.217,1.914,.159,.219,c),
                  (.917,.856,-1.044,1.749,.126,.179,c),
                  (.954,.851,-1.039,1.731,.115,.175,_frame),
                  (1.371,.722,-.319,1.048,.107,.134,_pane),
                  (1.413,.687,-.277,.978,.119,.122,c),
                  (1.449,.587,-.164,.868,.105,.112,c)])
    b(_night,0,.407,-2.33,.837,.23,.021)
    for h in (.352,.404,.456):b(_silver,0,h,-2.347,.746,.015,.015)
    for i in [-1,1]:
        b(_tar,i*.555,.606,-2.278,.369,.119,.047)
        b(_white,i*.569,.61,-2.304,.319,.066,.012)
        b(_led,i*.718,.61,-2.312,.035,.07,.017)
        b(_red,i*.495,.681,2.258,.418,.084,.079)
        b('#f69b42',i*.711,.681,2.255,.082,.078,.051)
        b(_rim,i*.676,.307,-2.314,.079,.06,.026)
        b(_frame,i*.915,.412,0,.044,.022,2.3)
        for v in [-1.447,1.413]:
            a.disk(_tar,i*.917,.314,v,.381,.026,12)
            _motorTyre(a,.839*i,v,.327,.211)
        for u,v in ((-.902,-.221),(.186,.186),(1.562,.901)):
            l(_tar,(i*.858,.948,u),(i*.714,1.416,v),.029,5)
        b(_frame,i*.917,.589,.186,.019,.488,.012)
        for v in (-.043,1.02):b(_rim,i*.912,.762,v,.053,.043,.19)
        l(_frame,(i*.79,.977,-.723),(i*1.012,1.046,-.695),.035,5)
        b(c,i*1.016,1.05,-.69,.16,.107,.181)
        b(_silver,i*1.016,1.05,-.595,.14,.087,.019)
    b(_pane,0,1.451,.282,1.05,.009,.741)
    for zz in (-2.361,2.32):
        b('#559e98' if seed%3 else '#1c5b96',0,.422,zz,.38,.116,.022)
    if collide:a.hit(0,0,1.904,4.707,1.56)

def _bicycle(x,z,s,y,rng):
    a=_StreetItem(x,z,s,y)
    b,l,p=a.b,a.l,a.poly
    tone,metal=rng.choice([('#1bb7e3','#046bb4'),('#ffb404','#ea8326'),('#1a9be6','#236ac4'),('#f5bd13','#e89211'),('#eff1eb','#109cda')])
    saddle=.861+rng.random()*.078
    for i in (-1,1):
        u=i*.546
        # Open tyres and wheel rims, with crossed spokes set behind the lip.
        def ring(r,k):return [(u+_co(j*_tau/20)*r,.322+_si(j*_tau/20)*r,k) for j in range(20)]
        r1=ring(.32,-.018);r2=ring(.32,.018);r3=ring(.282,.024);r4=ring(.282,-.024)
        a.band(_rubber,r1,r2);a.band(_tar,r2,r3);a.band(_tar,r4,r1);a.band(tone,r3,r4)
        for k in (-1,1):
            a.band(tone,ring(.288,k*.025),ring(.274,k*.025))
        l(_silver,(u,.322,-.065),(u,.322,.065),.033,7)
        for j in range(16):
            phase=j*_tau/16
            rim=(u+_co(phase)*.282,.322+_si(phase)*.282)
            p('#8e9da3',(u-.004,.322,-.014),(u+.004,.322,.014),(rim[0]+.0025,rim[1],.004),(rim[0]-.0025,rim[1],-.004))
        # Matching pressed fender above wheel and side struts.
        def fender(k):
            return [(u+i*_co(t*.194+.18)*.342,.322+_si(t*.194+.18)*.342,k) for t in range(13)]
        a.band(tone,fender(-.044),fender(.044),False)
        for k in (-1,1):
            l(metal,(u,.322,.048*k),(u+i*.334,.418,.042*k),.006,3)
            l(tone,(u,.322,.047*k),(-.396,.777,.033*k) if i==-1 else (.212,.752,.024*k),.016,4)
    # Step-through frame, seatpost, bent fork, chain guard and pedals.
    l(tone,(-.405,.748,0),(-.148,.358,0),.044,6)
    l(tone,(-.148,.358,0),(.111,.314,0),.047,6)
    l(tone,(.108,.308,0),(.216,.769,0),.039,6,.026)
    l(_rim,(.211,.728,0),(.239,saddle,0),.017,6)
    b(_tar,.217,saddle,.0,.213,.061,.146)
    b(_tar,.297,saddle+.013,0,.087,.064,.196)
    b(_red,.35,saddle-.009,0,.016,.033,.08)
    l(_rim,(-.42,.715,0),(-.329,1.05,0),.025,5)
    l(tone,(-.426,.711,0),(-.374,.941,0),.039,5)
    l(_tar,(.099,.32,-.12),(.099,.32,.12),.072,10)
    for i in (-1,1):
        b(metal,.332,.328,i*.062,.464,.083,.037)
        l(_silver,(.099,.32,.127*i),(.185 if i==1 else .013,.32-i*.13,.134*i),.015,5)
        b(_tar,.185 if i==1 else .013,.32-i*.13,.166*i,.11,.033,.092)
        l(_silver,(-.329,1.05,0),(-.272,1.09,i*.214),.016,4)
        l(_tar,(-.272,1.09,i*.214),(-.25,1.09,.321*i),.023,6)
        l(_frame,(-.352,1.035,0),(-.448,.944,.135*i),.005,3)
        l(_frame,(-.448,.944,.135*i),(-.459,.683,.023*i),.005,3)
        l(_frame,(.374,.292,.093*i),(.419,0,.124*i),.011,4)
        l(_frame,(-.55,.335,.042*i),(-.591,.72,.11*i),.01,4)
    # Drive lock, directional reflector and a shallow utility basket.
    b(_frame,.418,.627,0,.133,.125,.133)
    b(_red,.869,.446,0,.042,.072,.076)
    b(_frame,-.627,.714,0,.302,.033,.284)
    for i in (-1,1):
        l(_frame,(-.808,.952,.173*i),(-.446,.952,.173*i),.013,4)
        l(_frame,(-.627+.18*i,.952,.173),(-.627+.18*i,.952,-.173),.012,4)
        for j in range(5):
            l(_frame,(-.776+.074*j,.72,.142*i),(-.807+.09*j,.954,.173*i),.005,3)
            l(_frame,(-.627+.149*i,.72,-.14+.07*j),(-.627+.18*i,.954,-.173+.086*j),.005,3)
    b(metal,-.818,.841,0,.021,.105,.163)
    b(_white,-.836,.838,0,.014,.03,.109)

def bikes(x,z,count,side=1,y=.045):
    """Parked shared cycles with their front baskets toward the road."""
    if count<1:return
    rng=_StreetRng(int(83*x+43*z+count))
    for j in range(count):
        _bicycle(x+rng.uniform(-.044,.044),z+(j-(count-1)/2)*.75+rng.uniform(-.024,.024),side,y,rng)
    hit(x,z,1.818,.75*count,1.12)

def signal(x,z,side=1,y=.045):
    """Mast arm, three lens signals and a separate pedestrian indication."""
    a=_StreetItem(x,z,side,y)
    b,l,t=a.b,a.l,a.sign
    l('#727e83',(0,0,0),(0,.251,0),.217,10)
    l(_silver,(0,.222,0),(0,5.729,0),.126,10,.081)
    l(_silver,(0,5.68,0),(-6.8,5.68,0),.085,9,.06)
    l(_silver,(0,4.879,0),(-2.65,5.68,0),.043,6)
    for k in [-2.929,-6.265]:
        b(_night,k,5.263,.087,.465,1.187,.214)
        for yy,c in [(5.633,'#562a2c'),(5.27,'#4d4531'),(4.901,'#274035')]:
            l(_tar,(k,yy,.19),(k,yy,.255),.169,12)
            l(c,(k,yy,.256),(k,yy,.266),.146,14)
            for j in range(8):
                def visor(q,zz):return k+.172*_co(q*_pi/8),yy+.172*_si(q*_pi/8),zz
                a.poly('#101e26',visor(j,.229),visor(j,.435),visor(j+1,.435),visor(j+1,.229))
    b(_night,-.149,2.571,.03,.283,.78,.373)
    a.disk('#532b2e',-.31,2.737,.027,.144,.045,14)
    a.disk('#254a45',-.31,2.389,.027,.144,.045,14)
    b('#1f6085',-.39,3.953,.14,1.47,.537,.101)
    b(_chrome,-.39,3.704,.14,1.486,.04,.11)
    b(_chrome,-.39,4.211,.14,1.486,.039,.111)
    t('桂林路',-.39,4.035,.202,1.265,.243,_white,0)
    t('GUILIN RD',-.39,3.807,.202,1.278,.095,_white,0)
    a.hit(0,0,.471,.47,5.71)
