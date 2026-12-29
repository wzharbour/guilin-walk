"""Residential thresholds. Leave a generous strip down the middle for arrivals."""
def residenceCourt():
    fronts=[(name,Front(x,z,a)) for name,x,_,z,_,_,_,a in data['signs'] if name.endswith('学生公寓') and name!='西八学生公寓']
    group('学舍路 · 公寓门前花池与长椅',lifeZone,'wall')
    # The sign is carried by the canopy. Its vertical projection is the origin.
    for i,(name,f) in enumerate(fronts):
        def openSpace(u,v,r):
            x,z=pos2(f,u,v)
            if any((x-p['x'])**2+(z-p['z'])**2<(r+1.4)**2 for p in data['pois']):return False
            if any((x-a)**2+(z-b)**2<(r+.58)**2 for a,b,*_ in stagedPlants):return False
            if any(abs(x-a)<w*.5+r and abs(z-b)<d*.5+r for a,b,w,d,h in data['colliders'] if h>.4):return False
            return True
        f.b('#bcb6a8',0,.017,.27,7.36,.06,4.995)
        for s in [-1,1]:
            f.b('#a9907b',s*3.505,.051,.27,.196,.016,4.995)
            for k in range(3):
                f.b('#937d67',s*3.084,.058,.43+k*.22,.57,.012,.131)
        f.b('#c7bdac',0,.026,4.637,3.24,.047,5.023)
        for k in range(10):
            f.b('#988f82',0,.052,2.947+.427*k,3.2,.007,.018)
        for side in [-1,1]:
            u=6.36*side
            if openSpace(u,-.128,1.5):
                f.b('#895542',u,.166,-.128,4.95,.281,1.23)
                f.b('#cebca1',u,.309,-.128,5.02,.088,1.292)
                f.b('#695242',u,.362,-.128,4.906,.037,1.158)
                f.block(u,-.128,4.924,1.23,.658)
                for j in range(8):
                    w=u+.575*(j-3.5)
                    tone=('#536932','#476139','#3d5a37','#5e713a')[(7*i+j)%4]
                    f.e(tone,w,.539,-.128,.55,.323+.076*(j%3),.517)
                    for k in [-1,1]:
                        v=-.128+k*.253
                        f.e('#718548',w+.064,.667,v,.229,.177,.26)
                        f.e(('#e3a339','#f0b686','#b85246','#e8ca98')[(i+j+side*k)%4],
                            w+.106,.864+.056*sin(i+j),v,.086,.081,.079)
            if openSpace(u,1.345,1.21):
                x,z=pos2(f,u,1.345)
                bench(x,z,f.a)
                f.block(u,1.345,1.98,.687,.965)
            if openSpace(side*3.91,1.356,.37):
                w=side*3.91
                f.tube('#3b504b',(w,0,1.356),(w,.835,1.356),.082,n=8)
                f.tube('#fff0ba',(w,.709,1.356),(w,.958,1.356),.098,n=8)
                f.tube('#374942',(w,.958,1.356),(w,1.036,1.356),.106,.066,n=8)
                f.block(w,1.356,.189,.189,1)
            if not name.startswith('东七') and openSpace(side*10.478,1.836,1.45):
                x,z=pos2(f,side*10.478,1.836)
                if not any(abs(x-rx)<rw*.5+.4 and abs(z-rz)<rd*.5+.4 for rx,rz,rw,rd in data['roads']):
                    plant4(x,z,'香樟' if (side+i)%3 else '截干梧桐',.717+.031*(i%4))
                    f.b('#a59a82',side*10.478,.081,1.836,1.742,.147,1.742)
                    f.b('#665348',side*10.478,.155,1.836,1.541,.049,1.541)
    group()
    return fronts
dormFronts=residenceCourt()
