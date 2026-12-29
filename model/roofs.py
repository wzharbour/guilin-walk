"""Roof furniture in local metres. No detail is a substitute for the structural cap.
These assemblies are approximate. They do not model real plant or access routes.
"""
def ventBank(q,u,y,v,number=2):
    dark='#5b6666'; metal='#bdbeb3'; rim='#c7c6b8'
    q.b('#8c8b80',u,y+.072,v,number*1.39+.61,.145,1.996)
    for i in range(number):
        t=u+1.39*(i-(number-1)*.5)
        q.b('#aea99e',t,y+.611,v,1.16,.92,1.549)
        q.b('#dad8c9',t,y+1.081,v,1.22,.089,1.625)
        for s in (-1,1):
            q.b(dark,t,y+.636,v+s*.783,1.016,.642,.026)
            for h in (.463,.65,.836):
                q.b(metal,t,y+h,v+s*.807,.963,.038,.049)
        q.tube(dark,(t,y+1.117,v),(t,y+1.173,v),.452,n=12)
        q.tube('#858f89',(t,y+1.174,v),(t,y+1.186,v),.384,n=12)
        for j in range(4):q.b(dark,t,y+1.209,v,.811,.043,.076,j*pi/4)
        q.b(rim,t,y+1.236,v,.206,.047,.206)

def stairCabin(q,u,y,v,edge):
    # Closed stair casing with an inset steel door, overhang and side louvres.
    q.b('#ada899',u,y+1.27,v,4.63,2.54,3.662)
    q.b('#747873',u,y+2.527,v,4.827,.19,3.81)
    q.b(edge,u,y+2.698,v,5.058,.192,4.055)
    q.b('#4c5352',u+.98,y+1.109,v+1.86,1.23,2.211,.094)
    q.b('#7c8586',u+.98,y+1.047,v+1.916,1.019,2.039,.032)
    q.b('#c7b99f',u+1.33,y+1.018,v+1.958,.187,.042,.061)
    q.b(edge,u+.97,y+.094,v+2.1,1.621,.175,.54)
    q.b('#545b57',u-1.11,y+1.718,v+1.855,1.276,.814,.045)
    for j in range(4):q.b(edge,u-1.11,y+1.43+j*.185,v+1.914,1.28,.048,.087)

def parapet(q,w,d,y,c):
    for s in (-1,1):
        q.b(c,s*(w*.5-.045),y+.257,0,.214,.54,d+.21)
        q.b(c,0,y+.257,s*(d*.5-.045),w-.16,.54,.218)
        q.b('#d8d5c6',s*(w*.5-.045),y+.54,0,.284,.107,d+.244)
        q.b('#d8d5c6',0,y+.54,s*(d*.5-.045),w-.172,.107,.284)

def teachRoof(q,w,d,y,edge,cabin=True):
    if min(w,d)<6:return
    parapet(q,w,d,y-.08,edge)
    if min(w,d)<8.1 or max(w,d)<16:return
    # A mix of membrane strips, clerestories, ducts and maintenance landings.
    for i in range(1,int(w//5)):
        q.b('#87857d',-w/2+i*w/int(w//5),y+.023,0,.067,.036,d-.52)
    if w>=17 and d>=10:
        s=-1 if int(q.x+q.z)%2 else 1
        u=w*.294*s
        if cabin:stairCabin(q,u,y,-.149*d,edge)
        ventBank(q,-u,y,.13*d,min(3,int(w/10)))
        if w>=24:
            q.b('#c2c1b8',-u*.499,y+.309,.13*d,abs(u)-1.441,.361,.585)
            q.b('#939d9a',-u*.497,y+.509,.13*d,abs(u)-1.442,.053,.612)
            q.b('#b4b4ae',0,y+.276,.13*d,1.084,.597,.919)
            q.b('#747b78',0,y+.579,.13*d,1.161,.106,1.044)
        if d>13.5:
            for j in range(3):
                v=(j-1)*1.742
                q.b('#cec8b7',v,y+.203,-d*.309,1.565,.433,2.33)
                q.b('#61777a',v,y+.434,-d*.309,1.381,.068,2.137)
                q.b('#adb4ae',v,y+.479,-d*.309,.066,.057,2.184)
    elif w>=14:ventBank(q,w*.201,y,0,2)

def surveyParapet(ring,y,stations,key):
    # Follow the survey polyline, even on the reentrant corners of an L.
    c=('#c6bba8','#cabaa1','#c9c1ae','#b6b5ad')[key%4]
    for a,b in zip(ring,ring[1:]+ring[:1]):
        L=math.dist(a,b)
        if L<.09:continue
        x=(a[0]+b[0])*.5;z=(a[1]+b[1])*.5
        angle=atan2(a[1]-b[1],b[0]-a[0])
        box(c,x,y+.174,z,L+.138,.56,.192,angle)
        box('#ddd6c9',x,y+.478,z,L+.11,.084,.274,angle)
    for k,(x,z) in enumerate(stations):
        # The original simple boxes form the casing. Add switchroom louvres,
        # short roof ducts and occasional fan banks only within the footprint.
        box('#595e5c',x,y+1.02,z+1.667,1.8,.776,.049)
        for j in range(4):box('#cec8b8',x,y+.752+j*.173,z+1.692,1.73,.051,.081)
        if k!=0:continue
        for s in (-1,1):
            t=z+3.773*s
            if not all(within(x+i,t+j,ring) for i in (-2.1,2.1) for j in (-1.37,1.37)):continue
            if any(abs(x-u)<3.65 and abs(t-v)<2.95 for u,v in stations):continue
            ventBank(Front(x,t),0,y,0,2)
            box('#989d98',x,y+.361,z+2.22*s,.617,.39,1.3)
            break

def pitchTrim(corners,ends):
    # Four hip caps and metal gutters. Long strips survive the aerial LOD.
    for j,(p,q) in enumerate(zip(corners,corners[1:]+corners[:1])):
        beam('#695c52',p,ends[j//2],.107,n=5)
        beam('#625954',p,q,.099,n=5)
