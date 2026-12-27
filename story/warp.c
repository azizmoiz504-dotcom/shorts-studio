#include <math.h>
#include <string.h>
#include <stdint.h>
#include <stdlib.h>
#define G 8
void warp(const uint8_t*s,uint8_t*d,int w,int h,const float*hs,int n){
 int gw=w/G+2,gh=h/G+2;static __thread float*D=0;static __thread int cap=0;if(gw*gh>cap){free(D);cap=gw*gh;D=malloc(cap*8);}
 memset(D,0,gw*gh*8);
 for(int k=0;k<n;k++){const float*p=hs+k*10;float cx=p[1],cy=p[2],rx=p[3],ry=p[4];int x0=fmaxf(0,(cx-rx)/G),x1=fminf(gw-1,(cx+rx)/G+1),y0=fmaxf(0,(cy-ry)/G),y1=fminf(gh-1,(cy+ry)/G+1);
  float ca=cosf(-p[7]),sa=sinf(-p[7]);
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float X=x*G-cx,Y=y*G-cy,q=1-X*X/(rx*rx)-Y*Y/(ry*ry);if(q<=0)continue;float m=q*q*(3-2*q),dx=0,dy=0;
   if(p[0]==0){float a=X-p[5],b=Y-p[6];float u=(a*ca-b*sa)/p[8],v=(a*sa+b*ca)/p[9];dx=(u-X)*m;dy=(v-Y)*m;}
   else if(p[0]==1){float z=sinf(p[8]*X+p[9]*Y+p[7])*m;dx=-p[5]*z;dy=-p[6]*z;}
   else{float a=-p[7]*m,c=cosf(a),t=sinf(a);dx=X*c-Y*t-X;dy=X*t+Y*c-Y;}
   D[(y*gw+x)*2]+=dx;D[(y*gw+x)*2+1]+=dy;}}
 for(int gy=0;gy*G<h;gy++)for(int gx=0;gx*G<w;gx++){float*a=D+(gy*gw+gx)*2,*b=a+gw*2;int ye=(gy+1)*G<h?(gy+1)*G:h,xe=(gx+1)*G<w?(gx+1)*G:w;
  int z=1;for(int i=0;i<4;i++)if(fabsf(a[i])>.02f||fabsf(b[i])>.02f)z=0;
  if(z){for(int y=gy*G;y<ye;y++)memcpy(d+(y*w+gx*G)*4,s+(y*w+gx*G)*4,(xe-gx*G)*4);continue;}
  for(int y=gy*G;y<ye;y++){float v=(y-gy*G)/(float)G,lx=a[0]+(b[0]-a[0])*v,rx=a[2]+(b[2]-a[2])*v,ly=a[1]+(b[1]-a[1])*v,ry=a[3]+(b[3]-a[3])*v;
   for(int x=gx*G;x<xe;x++){float u=(x-gx*G)/(float)G,sx=x+lx+(rx-lx)*u,sy=y+ly+(ry-ly)*u;sx=sx<0?0:sx>w-1.01f?w-1.01f:sx;sy=sy<0?0:sy>h-1.01f?h-1.01f:sy;int X=sx,Y=sy,fx=(sx-X)*256,fy=(sy-Y)*256;const uint8_t*p=s+(Y*w+X)*4,*q=p+w*4;uint8_t*o=d+(y*w+x)*4;
    int A=(256-fx)*(256-fy),B=fx*(256-fy),C=(256-fx)*fy,E=fx*fy;for(int c=0;c<4;c++)o[c]=(p[c]*A+p[c+4]*B+q[c]*C+q[c+4]*E+32768)>>16;}}}
}
