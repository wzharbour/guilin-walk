"""学舍路沿街实景。以两座食堂的原始门洞为基准，保留可进入的地面层。
照片推断立面的分格和颜色。门牌、绿网、车位等为冬季场景的局部近似。
"""
laneZone='30 · 学舍路与西八南院'
def sash(q,u,y,z,w,h,k=0):
    # Deep reveals, a darker transom and pale reflected light on a few lights.
    facing(q,u,y,z,w+.1,h+.11,'#393635')
    facing(q,u,y,z+.017,w-.06,h-.077,['#5e7576','#50666c','#697a7e','#4e6264','#81908d'][k%5])
    if k%3!=2:
        facing(q,u-w*.272,y-.10*h,z+.022,w*.37,h*.62,'#918d7f' if k%3 else '#a49b87')
    for s in (-1,1):facing(q,u+s*w*.214,y,z+.026,.052,h,'#272b2e')
    facing(q,u,y+h*.264,z+.032,w,.056,'#292e31')
    q.b('#77736b',u,y-h*.5-.035,z+.047,w+.156,.076,.154)
def coolingUnit():
    q=Front(0,0)
    q.b('#e1dacc',0,0,0,.838,.581,.357)
    q.disc('#646868',-.106,.004,.18,.219,.041,12)
    q.disc('#c4bdb0',-.106,.004,.204,.07,.016,9)
    for i in range(-3,4):q.b('#c5c2b6',-.106,i*.05,.219,.39-abs(i)*.022,.014,.014)
    for t in [-1,1]:q.b('#545c5d',.302*t,-.321,0,.06,.057,.476)
def condenser(q,u,y,v):
    linkStreet('外墙 · 室外空调机',*q.pt(u,y,v),coolingUnit,'street',q.a)
def westRail():
    f=Front(0,0)
    for i in range(15):f.b('#cccabf',(i-7)*.18,.498,0,.032,.93,.03)
    for y in [.123,.863,1.026]:f.b('#e9e6da',0,y,0,2.808,.048,.053)
    for i in [-1,1]:f.b('#aaa99e',i*1.371,.51,.001,.059,1.02,.061)
def laundry(k):
    q=Front(0,0)
    for i in range(3):
        x=(i-1)*.431;off=(i*7+k)%4
        c=['#b7c8d1','#d1b199','#574f4c','#e8e0cb','#978393','#384853','#a0a178'][(k*3+i)%7]
        q.line('#6b6866',[(x,.027,0),(x,-.085,0),(x-.157,-.143,0),(x+.157,-.143,0),(x,-.085,0)],.009,n=4)
        if off==1:
            for j in [-1,1]:q.b(c,x+j*.096,-.583,0,.165,.908,.076)
        else:
            q.b(c,x,-.47-off*.032,0,.326,.713+off*.084,.091)
            for j in [-1,1]:q.b(c,x+j*.192,-.22-off*.038,0,.071,.171+off*.084,.087)
def westEight(q,L,H):
    """Twelve levels. The loggia slab, architrave and deep return are solid at distance."""
    group('西八 · 红砖凹廊与米色竖肋',laneZone,'wall')
    w=(L-.74)/10;floor=3.16
    q.b('#a6583c',0,H/2,.035,L,H,.086)
    for j in range(11):
        u=w*(j-5)
        q.b('#b45132' if j in [0,7,10] else '#d9c399',u,H*.5,.856,.427 if j in [0,7,10] else .218,H,1.67)
        if j in (1,4,6,9):
            for k in range(1,12):
                y=k*floor
                q.b('#cdc3aa',u,y+1.493,1.64,.557,2.903,.101)
                facing(q,u,y+1.536,1.705,.48,2.712,'#655f53')
                for r in range(13):facing(q,u,y+.305+r*.197,1.718,.489,.057,'#c6b69c')
        q.b('#ccbfa3',u,H+.699,1.496,.242,1.456,.29)
        q.b('#d4cab0',u,H+1.413,.468,.242,.21,2.461)
    q.b('#ddd1b6',0,H+1.432,1.496,L,.256,.316)
    for k in range(12):
        y=k*floor
        q.b('#9e4c30' if k>0 else '#7e6f5f',0,y+.077,.865,L,.31,1.657)
        q.b('#dbb17d' if k>0 else '#938270',0,y+.224,1.608,L,.063,.218)
        for j in range(10):
            u=w*(j-4.5)
            q.b('#8c6652' if j<7 else '#955537',u,y+1.6,.086,w-.22,2.961,.109)
            sash(q,u,y+1.432,.163,2.379,2.317,j+13*k)
            if not k: continue
            linkStreet('西八 · 白漆晾台栏杆',*q.pt(u,y+.257,1.565),westRail,'street',q.a)
            q.b('#827666',u,y+2.655,.986,2.72,.032,.031)
            if (j*89+k*61+j*k)%13 in [1,4,7,10,11]:
                num=(j*3+k)%5
                linkStreet('西八 · 晾衣 '+str(num),*q.pt(u+(j%3-1)*.312,y+2.657,.99),lambda a=num:laundry(a),'street',q.a)
            if (j+2*k)%5==0:condenser(q,u-.813,y+2.513,.47)
    q.b('#c7bca2',0,H-.093,.832,L+.198,.257,2.014)
    q.b('#b55332',0,H+.144,1.702,L+.247,.384,.274)
    for s in [-1,1]:
        q.b('#be5c3d',s*(L*.5-.149),H/2,.835,.417,H,1.74)
        q.b('#9f472d',s*(L*.5-.117),H/2,1.754,.483,H,.106)
def taoliFront(q,L):
    # The side doors and the ground-floor service window stay in the original hall.
    group('桃李居 · 通长上窗和两端扶壁',mealZone,'wall')
    c='#a64d36';frameCol='#392f2c'
    q.b(c,0,7.758,.268,L+.254,1.378,.593)
    q.b(c,0,4.123,.248,L+.184,1.61,.584)
    q.b('#cf9575',0,8.461,.136,L+.349,.083,.898)
    for s in [-1,1]:
        q.b(c,s*(L*.5-.19),4.141,.139,.56,8.348,.789)
    # The principal band is centred on the doors instead of the entire building.
    center=-3.57
    for j in range(10):
        x=center+(j-4.5)*1.93
        facing(q,x,5.993,.286,1.935,2.233,['#5e6463','#6d7573','#767575','#75716c'][j%4])
        facing(q,x,6.777,.318,1.859,.467,'#709194')
        facing(q,x,5.83,.319,1.691,1.079,['#a69c84','#a39b84','#938b77'][j%3])
        facing(q,x,5.565,.337,.649,.821,'#566b71')
        facing(q,x,5.737,.346,.654,.034,frameCol)
        for s in [-1,1]:q.b(frameCol,x+s*.94,6,.339,.06,2.393,.177)
        q.b(frameCol,x,6.491,.387,1.916,.078,.103)
        for t in [-.67,.348]:q.b('#fff1c5',x+t,6.358,.373,.089,.042,.065)
    for x in [-15.02,7.27,9.906,12.542,15.178]:
        sash(q,x,6.016,.243,1.968,2.244,int(x))
        for y in [3.243,7.212]:
            q.b('#453533',x,y,.517,2.307,.143,1.021)
            q.b('#292726',x,y+.043,1.011,2.369,.113,.105)
        q.b(c,x-1.202,3.887,.253,.363,7.662,.708)
        q.b('#f6e5c8',x-1.202,6.365,.62,.122,.671,.059)
    for x in [-13.375,6.19]:q.b('#b6593d',x,4.225,.511,.44,8.472,.643)
    for y in [3.329,4.852,7.177]:q.b('#723c33',center,y,.461,19.287,.09,.287)
    e=frame(q,center,0)
    e.b('#342a26',0,4.261,.648,7.933,1.185,.244)
    e.b('#4d342b',0,4.322,.777,7.801,1.033,.061)
    for j,ch in enumerate('桃李居'):
        u=(j-1)*1.659-.512
        e.txt(ch,u,4.309,.831,1.113,.87,'#ffd97a',script=True,depth=.045)
        for i,t in enumerate(['TAO','LI','JU'][j]):e.txt(t,u+.746,4.566-.215*i,.838,.127,.148,'#eacc90')
    for s in [-1,1]:e.b('#f6c976',3.371*s,4.303,.84,.056,.787,.052)
    for i,t in enumerate('桃李芬芳'):e.txt(t,2.966,4.639-.218*i,.831,.233,.177,'#f7d477')
    for s in [-1,1]:
        for i in range(7):
            x=s*(2.072+1.198*i)
            e.b('#302d2b',x,1.717,.209,.1,3.326,.164)
            e.b('#302d2b',x,2.795,.187,1.257,.067,.218)
        e.b('#362e2a',s*1.917,1.673,.14,.164,3.36,.335)
        e.b('#c9ac78',s*1.914,1.341,.324,.036,.648,.053)
        if s>0:
            e.b('#4d372e',2.988,1.013,1.627,1.048,1.941,.145)
            e.b('#ece2c6',2.988,1.037,1.708,.931,1.819,.025)
            e.txt('今日供应',2.988,1.695,1.733,.718,.137,'#9f4130')
            for j,t in enumerate(['雪菜黄鱼面','上海大排饭','小笼馒头']):
                e.txt(t,2.988,1.326-j*.322,1.732,.784,.119,'#303b39')
    e.b('#342d2b',0,3.244,.089,4.193,.235,.348)
    # Continuous, low stone thresholds, separate clear approach to the active doors.
    for i in range(3):
        e.b(['#bcb5aa','#d0c7b8','#a59e93'][i],0,.073+i*.039,1.573-i*.39,18.829,.069,3.003-i*.783)
    f=frame(e,12.886,1.374)
    f.b('#b4b1aa',0,.071,0,6.6,.168,1.791)
    for sign in [-1,1]:
        for j in range(6):
            x=-3.09+j*1.22
            f.b('#bfbfba',x,.584,sign*.758,.058,.937,.061)
        for y in [.409,.929,1.036]:f.tube('#d2d4cc',(-3.1,y,sign*.758),(3.1,y,sign*.758),.038,n=6)
        f.block(0,sign*.758,6.116,.058,.942)
def taoliPlanter():
    q=Front(0,0)
    q.b('#1e706b',0,.29,0,1.758,.49,.667)
    q.b('#389187',0,.55,0,1.842,.112,.714)
    q.b('#524437',0,.601,0,1.727,.061,.59)
    for s in [-1,1]:
        q.b('#1d5750',s*.662,.096,0,.225,.174,.496)
        q.tube('#6d563d',(s*.485,.618,0),(s*.474,.982,0),.042,n=5)
        q.e('#435b29',s*.493,1.053,0,.477,.434,.471,1)
        q.e('#67803c',s*.411,1.233,.038,.41,.291,.365,1)
        for j in range(4):
            a=2*j+s
            q.e('#61783c',s*.457+.313*sin(a),1.174+.158*sin(3*a),.295*cos(a),.153,.153,.127)
    for i in range(3):q.b('#d8e5ce',0,.416-.071*i,.341,.618-.124*i,.027,.012)
def laneCycles(x,z,n,step,angle=.098):
    for i in range(n):
        k=(i*7+int(z))%6
        linkStreet('停放 · '+('电动自行车 ' if k in (0,3,4) else '城市单车 ')+str(k),x+.093*sin(i*4),.079,z+i*step,lambda a=k:utilityCycle(a),'parked',angle+.165*cos(i*3.37),.97)
    hit(x,z+(n-1)*step*.5,1.59,abs(step)*(n-.36),1.147)
def hydrantModel():
    q=Front(0,0);c='#ba2922'
    for y,w,h in [(.06,.136,.105),(.432,.096,.761),(.827,.139,.059),(.891,.116,.089),(.971,.042,.053)]:
        q.tube(c,(0,y-.5*h,0),(0,y+.5*h,0),w,n=10)
    for j in [-1,1]:
        q.tube(c,(0,.664,0),(j*.202,.664,0),.069,n=8)
        q.tube('#901e1a',(j*.157,.664,0),(j*.212,.664,0),.087,n=8)
        q.tube('#cf3425',(j*.204,.664,0),(j*.234,.664,0),.035,n=6)
    q.disc('#9b2222',0,.663,.107,.071,.082,10)
    q.e('#d33d28',0,.923,0,.128,.063,.128,1)
def lawnHydrant(x,z,y=.08):
    linkStreet('街旁 · 红色消火栓',x,y,z,hydrantModel,'street',.42)
    hit(x,z,.258,.253,.965)
def accessCover(x,z,y=.08):
    upright('#4e4b46',x,y-.013,z,.327,.021,20)
    upright('#68635c',x,y+.003,z,.28,.013,18)
    for i in range(-2,3):box('#585551',x,y+.017,z+.072*i,.342,.007,.015)
