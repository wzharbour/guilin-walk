"""Generate the flight envelope from actual Blender geometry, including irregular roof lines."""
import base64
def create_envelope():
    origin=(-1010.,-702.5);step=2.5;cols,rows=656,444
    heights=np.zeros((rows,cols),dtype='uint8')
    # Omit interior decoration, road markings and the far-city backdrop. Tall structures
    # are rasterized using conservative triangle bounds to cover overhangs as well.
    for ob in bpy.context.scene.objects:
        if ob.type!='MESH' or ob.hide_render:continue
        surface=ob.get('surface','main')
        if surface=='botany':
            x,y,z=ob.location;z=-y
            r,h={'截干梧桐':(3.55,10.85),'水杉':(2.18,18.4),'香樟':(5.8,13.75),'梧桐':(4.2,13.1),'常绿':(3,9.35),'雪松':(2.23,9.91),'垂柳':(3.76,7.1),'樱花':(2.3,5.89)}.get(ob.get('botanical'),(3,9.7))
            r*=ob.scale.x;h*=ob.scale.z
            a,b=int((x-origin[0])/step),int((z-origin[1])/step)
            for i in range(max(0,a-3),min(cols,a+4)):
                for j in range(max(0,b-3),min(rows,b+4)):
                    d=hypot(origin[0]+(i+.5)*step-x,origin[1]+(j+.5)*step-z)
                    if d>r+.55:continue
                    heights[j,i]=max(heights[j,i],math.ceil(2*(h-min(3.1,d*d*.119))))
            continue
        if surface in ('motor','cityBus','coach','rental','city','type','glass','terrazzo','litter','fan','fixture','lighting','shade','grass','road','paving','water','inside','study'):continue
        me=ob.data
        vertices=np.empty(len(me.vertices)*3,dtype=np.float32);me.vertices.foreach_get('co',vertices)
        M=np.asarray(ob.matrix_world,dtype=np.float32)
        pts=vertices.reshape((-1,3))@M[:3,:3].T+M[:3,3]
        if not len(pts) or pts[:,2].max()<1.62:continue
        pts[:,0]=(pts[:,0]-origin[0])/step
        pts[:,1]=(-pts[:,1]-origin[1])/step
        me.calc_loop_triangles()
        idx=np.empty(len(me.loop_triangles)*3,dtype=np.int32);me.loop_triangles.foreach_get('vertices',idx)
        tri=pts[idx.reshape((-1,3))]
        hi=tri.max(axis=1);lo=tri.min(axis=1)
        keys=(hi[:,2]>=1.62)&(hi[:,0]>=0)&(hi[:,1]>=0)&(lo[:,0]<cols)&(lo[:,1]<rows)
        if not keys.any():continue
        low=np.floor(lo[keys,:2]-.184).astype('i')
        high=np.floor(hi[keys,:2]+.184).astype('i')
        alt=np.ceil(hi[keys,2]*2).clip(0,255).astype('i')
        box=np.column_stack([low,high,alt])
        box[:,(0,2)]=box[:,(0,2)].clip(0,cols-1)
        box[:,(1,3)]=box[:,(1,3)].clip(0,rows-1)
        single=(box[:,0]==box[:,2])&(box[:,1]==box[:,3])
        one=box[single,:]
        np.maximum.at(heights,(one[:,1],one[:,0]),one[:,4].astype('uint8'))
        for i,j,k,l,h in np.unique(box[~single,:],axis=0).tolist():
            rect=heights[j:l+1,i:k+1];np.maximum(rect,h,out=rect)
    data['overhead']=dict(origin=origin,step=step,cols=cols,rows=rows,halfMetres=base64.b64encode(heights.tobytes()).decode('ascii'))
    print('Flight cells',np.count_nonzero(heights),'peak',float(heights.max())*.5)
create_envelope()
