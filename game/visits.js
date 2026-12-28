export const visits={
 first:{task:'进教室，补全黑板上的校训',title:'一教的第一课',stamp:'红楼',text:'讲台后的黑板上写着上海师范大学的校训。接在「厚德、博学、求是」后面的是哪两个字？',options:['知新','笃行','致远'],answer:1,win:'厚德、博学、求是、笃行。把今天的第一课记在红楼的窗边。'},
 archives:{task:'走近展柜，找出老照片的年份',title:'给照片写上年份',stamp:'拾光',text:'这栋红黄相间的小楼曾经是图书馆。桌上的老照片拍于一教建成那年，比 1956 年增建阶梯教室早一年。请为它补上年份。',options:['1954 年','1955 年','1956 年'],answer:1,win:'1955 年，一教建成。后来增建的阶梯教室分列在东西两端。'},
 canteen:{task:'走到餐台，挑一份点心',title:'香樟树下的午饭',stamp:'烟火',text:'窗口刚刚出锅，选一份喜欢的上海味道。吃完后有 90 秒跑步加速，按住 Shift 试一试。',options:['生煎　·　焦脆底，热汤心','葱油拌面　·　拌匀再开动','桂花糕　·　甜香软糯'],win:'趁热吃完，出发去下一站。'},
 wenyuan:{task:'进阅览区，整理校园手稿',title:'文苑书签',stamp:'书香',text:'特藏阅览桌上有一页散落的校园笔记。上面写着「一条马路，把徐汇校区分成东西两部」。该把它归入哪一卷？',options:['《学思湖畔》','《海湾见闻》','《桂林路记》'],answer:2,win:'书页回到了《桂林路记》。透过窗户，能看见两边连成片的树梢。'},
 theatre:{task:'走向舞台，操作灯光',title:'舞台亮起之前',stamp:'光影',text:'剧院里的同伴也能看到灯光变化。开启舞台灯，站到聚光灯下挥挥手吧。',win:'灯光从幕布上扫过，今天的舞台属于你。'},
 track:{task:'到西操场起跑线，挑战一圈',title:'环跑西操场',stamp:'追风',text:'跟着金色路标顺时针跑一圈，依次经过 12 个检查点。按住 Shift 跑步，用鼠标或左右方向键转向。完成一圈即可盖章，传送会中止本次计时。',win:'绕过绿茵场，跑回最初的白线。'},
 lake:{task:'走过学思桥，到湖心岛赏景',title:'湖心的风',stamp:'荷风',text:'沿拱桥走到假山旁，回头就是一条铺在湖上的光路。选一个时刻，留在这里看一阵水波。',options:['晴日　·　树影落在湖面','日暮　·　等路灯亮起'],win:'桥边掠过一阵风，七月的莲叶和春日的樱花在这里相遇。'}
};
export const course=[[-212.8,-51.45],[-202,-29],[-202,13],[-202,55],[-212.8,81.2],[-239,92],[-265.2,81.2],[-276,55],[-276,13],[-276,-29],[-265.2,-51.45],[-239,-60.76]].map(([x,z])=>({x,z,y:.21}));
export function postcard(data,stamps,name){
 const c=document.createElement('canvas');c.width=1400;c.height=860;c.className='postcard';
 const g=c.getContext('2d');
 function box(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function text(s,x,y,size,c,bold=600,font='"Microsoft YaHei"'){g.fillStyle=c;g.font=bold+' '+size+'px '+font;g.fillText(s,x,y)}
 function dot(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 function path(co,color){g.fillStyle=color;g.beginPath();co.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fill()}
 const ink='#163f3b',red='#b24c36',ivory='#fff8e4';
 box(ivory,0,0,1400,860);box('#acd8db',36,36,1328,482);
 dot(1140,169,80,'#ffdc92');
 for(const i of [0,1,2,3,4]){dot(410+i*36,231-13*Math.sin(i*2),54,'#fff2d2')}
 box('#c6c974',36,472,1328,73);
 for(const [x,w,y] of [[231,939,340],[535,330,275]]){
   box('#b95c43',x,y,w,493-y);
   path([[x-29,y],[x+35,y-51],[x+w-35,y-51],[x+w+29,y]],'#314d51');
   box('#eed7a1',x-13,y-3,w+26,12);
   for(let j=x+19;j<x+w-23;j+=43)for(let k=y+28;k<465;k+=47){box('#f6ddac',j-4,k-3,31,41);box('#2f5459',j,k,23,33)}
 }
 box('#833629',656,436,88,59);
 for(let i=-3;i<=3;i++)box('#ffe2af',692+43*i,280,16,152);
 box('#ffebbd',548,417,305,18);
 for(let j=0;j<18;j++){
   const x=147+j*65,h=Math.sin(j*3.81)*21;
   if(x>529&&x<870)continue;
   box('#845138',x-7,408,14,115);
   dot(x,405+h,60,['#4e8973','#f6aca0','#487664'][j%3]);
   dot(x+22,380+h,41,['#88b764','#fdc1b0','#67a278'][j%3]);
 }
 path([[652,495],[748,495],[827,545],[568,545]],'#f2dbb1');
 text('桂林路漫游',86,157,78,ink,900,'SimSun');
 text('上海师范大学   /   徐汇校区',91,207,26,ink);
 g.textAlign='center';
 data.sites.forEach((s,i)=>{
   const done=stamps.has(s.id),col=done?red:'#c6bc9f';
   g.save();g.translate(146+i*184,652);g.rotate((i%3-1)*.125);
   for(const r of [63,55]){g.lineWidth=r===63?4:1.8;g.strokeStyle=col;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()}
   text(done?visits[s.id].stamp:'待访',0,10,32,col,800,'SimSun');text('0'+(i+1),0,-26,16,col);text('XUHUI',0,34,12,col);
   g.restore();text(s.name,146+i*184,750,21,ink);
 });
 g.textAlign='left';text(name+'   /   校园纪念册',86,811,25,ink);
 g.textAlign='right';text('XUHUI CAMPUS WALK     •     '+stamps.size+' / 7',1312,811,23,ink);
 return c;
}
