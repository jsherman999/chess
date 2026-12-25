# Regenerates js/knight-mesh.js from KNIGHT_PATH in js/pieces2d.js.
# Run inside tools/. Needs: numpy scipy scikit-image opencv-python fast-simplification
import re,numpy as np,base64,json,cv2
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
from skimage.measure import marching_cubes
import fast_simplification as fs
src=open('../js/pieces2d.js').read(); d=re.search(r"KNIGHT_PATH = '([^']+)'",src).group(1)
tok=re.findall(r'[MCLZ]|-?\d+\.?\d*',d); i=0;P=[];cur=None
while i<len(tok):
    c=tok[i];i+=1
    if c=='Z':break
    if c in'ML': cur=np.array([float(tok[i]),float(tok[i+1])]);i+=2;P.append(cur)
    if c=='C':
        while i<len(tok) and tok[i] not in 'MCLZ':
            a=[np.array([float(tok[i+2*k]),float(tok[i+2*k+1])]) for k in range(3)];i+=6
            for t in np.linspace(0,1,25)[1:]: P.append((1-t)**3*cur+3*(1-t)**2*t*a[0]+3*(1-t)*t*t*a[1]+t**3*a[2])
            cur=a[2]
P=np.array(P); SX,SY=.0112,.0142
CX=52; W=(P[:,0]-CX)*SX; H=(75-P[:,1])*SY
h=.0085; xs=np.arange(-.48,.36,h); ys=np.arange(-.03,.95,h); zs=np.arange(-.25,.25+h/2,h)
K=8; m=np.zeros((len(ys)*K,len(xs)*K),np.uint8)
poly=np.stack([(W-xs[0])/h*K,(H-ys[0])/h*K],1); poly=np.vstack([poly,[[poly[-1,0],0],[poly[0,0],0]]])  # extend down
cv2.fillPoly(m,[np.round(poly*16).astype(np.int32)],1,shift=4)
sd=(edt(m)-edt(1-m))*h/K; sd=sd[K//2::K,K//2::K]
X,Y=np.meshgrid(xs,ys); px=X/SX+CX; py=75-Y/SY
sm=lambda a,b,v:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
wid=np.interp(py,[10,26,40,55,75],[.10,.125,.145,.175,.225])
sn=1-sm(22,42,px)*1.0; sn=sn*(1-sm(56,66,py)); wid=wid*(1-sn)+.092*sn
R=.15; q=np.clip(sd/R,0,1); T=wid*np.sqrt(np.clip(1-(1-q)**2.2,0,1)); T=np.where(sd>0,T,sd*1.5)
g=lambda x,y,r:np.exp(-(((px-x)**2+(py-y)**2)/r**2))
ins=sm(0,.02,sd)
T+=ins*(.022*g(44.5,40,7.5)-.030*g(38.2,31.6,3.4)+.030*g(38.0,31.6,1.75)-.022*g(21.6,46.8,1.9)+.010*g(24,44,5)+.012*g(36.5,27.6,3.6))
def seg(x0,y0,x1,y1,w):
    t=np.clip(((px-x0)*(x1-x0)+(py-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2),0,1); return np.exp(-(((px-x0-t*(x1-x0))**2+(py-y0-t*(y1-y0))**2)/w**2))
T-=ins*.016*np.maximum(seg(19.5,52,27.5,51.3,1.0),seg(27.5,51.3,32.5,47.6,1.0))
T-=ins*.012*np.maximum(seg(50.5,46.5,52,38,1.5),seg(44.5,49,50.5,46.5,1.5))  # jaw line
# mane: strip between the back of the neck and an inner curve, with combed grooves
c=[np.array(v) for v in[(47.5,22.5),(60,28),(66,40),(66.8,70)]]; tt=np.linspace(0,1,160)[:,None]; mc=(1-tt)**3*c[0]+3*(1-tt)**2*tt*c[1]+3*(1-tt)*tt*tt*c[2]+tt**3*c[3]
D=((px[...,None]-mc[:,0])**2+(py[...,None]-mc[:,1])**2); k=D.argmin(-1); dist=np.sqrt(D.min(-1)); nx=np.gradient(mc[:,0]);ny=np.gradient(mc[:,1])
side=(px-mc[k,0])*(-ny[k])+(py-mc[k,1])*nx[k]; s=np.where(side<0,dist,-dist)
arc=np.concatenate([[0],np.cumsum(np.hypot(np.diff(mc[:,0]),np.diff(mc[:,1])))])[k]
mane=sm(-.4,1.6,s)*sm(3,8,arc+4)
T+=ins*mane*(.016+.0085*np.sin((arc+s*.9)*2*np.pi/5.6))
Z=np.abs(zs)[None,None,:]; F=Z-T[...,None]
ear=np.clip((22.5-py)/9,0,1)[...,None]; F=np.maximum(F,(ear*.05-.004)-Z)*1.0
F=gf(F,.75)
v,f,_,_=marching_cubes(F,0,spacing=(h,h,h)); v=v[:,[1,0,2]]+np.array([xs[0],ys[0],zs[0]])
keep=v[f].min(1)[:,1]>-.028; f=f[keep]
v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=8200)
a=v2[f2]; vol=np.einsum('ij,ij->i',a[:,0],np.cross(a[:,1],a[:,2])).sum(); 
if vol<0: f2=f2[:,::-1]
print(len(v),len(f),'->',len(v2),len(f2),v2.min(0),v2.max(0))
S=32000; q=np.round(v2*S).astype(np.int16)
open('../js/knight-mesh.js','w').write("// Sculpted from KNIGHT_PATH in pieces2d.js: positions (int16, scaled) and triangle indices (uint16), base64.\n"+f"export const KNIGHT = {{ scale: {1/S:.8g}, pos: '{base64.b64encode(q.astype('<i2').tobytes()).decode()}', idx: '{base64.b64encode(f2.astype('<u2').tobytes()).decode()}' }};\n")
