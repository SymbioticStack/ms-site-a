// Vertex visibility and two receiver lightmaps. Embree 4 single ray API.
#include <cstdint>
#include <cstdio>
#include <cmath>
#include <vector>
#include <algorithm>
extern "C" {
void* rtcNewDevice(const char*); void* rtcNewScene(void*); void* rtcNewGeometry(void*,int);
void* rtcSetNewGeometryBuffer(void*,int,unsigned,int,size_t,size_t);
void rtcCommitGeometry(void*); unsigned rtcAttachGeometry(void*,void*);
void rtcReleaseGeometry(void*); void rtcCommitScene(void*);
void rtcOccluded1(void*,void*,void*); int rtcGetDeviceError(void*);
}
struct v {float x,y,z;
v operator+(v a)const{return {x+a.x,y+a.y,z+a.z};}
v operator-(v a)const{return {x-a.x,y-a.y,z-a.z};}
v operator*(float f)const{return {x*f,y*f,z*f};}
v cross(v b) const {return {y*b.z-b.y*z,z*b.x-b.z*x,x*b.y-y*b.x};}
float dot(v a)const{return x*a.x+y*a.y+z*a.z;}
v unit()const{return *this*(1.f/sqrtf(std::max(.000001f,dot(*this))));}
};
struct alignas(16) Ray{v o;float tmin;v d;float time,tmax;unsigned mask,id,flags;};
struct V{v p,n;uint8_t rgb[3],type,rough,metal,rig,res;};
struct T{uint32_t a,b,c;};
void* scene;
bool shadow(v p,v l,float d){Ray r={p,.00024f,l,0,d,~0u,0,0};rtcOccluded1(scene,&r,nullptr);return r.tmax<0;}
struct S{uint8_t a,b,c;};
v sunlight=v{.48f,1.0f,.88f}.unit();
S visibility(v p,v n,int samples){
 v x=n.cross(fabsf(n.z)<.981f?v{0,0,1}:v{1,0,0}).unit(),y=x.cross(n);
 float ao=0,sky=0,sun=0;
 p=p+n*.00048f;
 for(int k=0;k<samples;k++){
 float t=(k+.5f)/samples,a=k*2.39996323f,r=sqrtf(t),u=r*cosf(a),b=r*sinf(a);
 v d=x*u+y*b+n*sqrtf(1-t);
 if(shadow(p,d,.068f)) ao+=1;else if(shadow(p,d,.43f))ao+=.42f;
 v w=v{.55f+u*1.1f,1.3f,.93f+b*1.25f}.unit();
 if(n.dot(w)>0&&!shadow(p,w,3.8f))sky+=n.dot(w);
 if(n.dot(sunlight)>-.015f&&!shadow(p,sunlight+v{u*.052f,0,b*.058f},4.0f))sun++;
 }
 return {(uint8_t)roundf(255*(1-ao/samples)),(uint8_t)roundf(255*sky/samples),(uint8_t)roundf(255*sun/samples)};
}
int main(int argc,char** argv){
 FILE *f=fopen("lab/vertices","rb");int n,m;fread(&n,4,1,f);fread(&m,4,1,f);
 std::vector<V>a(n);std::vector<T>b(m);fread(a.data(),sizeof(V),n,f);fread(b.data(),sizeof(T),m,f);fclose(f);
 auto dev=rtcNewDevice("threads=5");scene=rtcNewScene(dev);auto g=rtcNewGeometry(dev,0);
 auto p=(v*)rtcSetNewGeometryBuffer(g,1,0,0x9003,12,n);
 auto t=(T*)rtcSetNewGeometryBuffer(g,0,0,0x5003,12,m);
 if(!t||!p||rtcGetDeviceError(dev))return 1;
 for(int i=0;i<n;++i)p[i]=a[i].p;
 std::copy(b.begin(),b.end(),t);rtcCommitGeometry(g);rtcAttachGeometry(scene,g);rtcReleaseGeometry(g);rtcCommitScene(scene);
 if(rtcGetDeviceError(dev))return 2;
 fprintf(stderr,"%d vertices, %d tris\n",n,m);
 f=fopen("lab/light","wb");int samples=argc>1?atoi(argv[1]):40;
 std::vector<S> data(n);
 #pragma omp parallel for schedule(dynamic,128)
 for(int i=0;i<n;i++) data[i]=visibility(a[i].p,a[i].n,samples);
 fwrite(data.data(),3,n,f);
 for(int j=0;j<2;j++){
 int w=j?512:1024,h=512;data.resize(w*h);
 #pragma omp parallel for schedule(dynamic,64)
 for(int k=0;k<w*h;k++){
 float x=(k%w+.5f)/w-.5f,y=(k/w+.5f)/h-.5f;
 v o=j?v{x*5,y*5,0}:v{x*2.10f,y*.86f,.752f};
 data[k]=visibility(o,{0,0,1},samples);
 }
 fwrite(data.data(),3,w*h,f);
 }fclose(f);
}
