#include "engine/saql.hpp"
#include <algorithm>
#include <string>
#include <vector>
#include <cmath>
using namespace saql;
using std::sin; using std::cos;
constexpr double pi=tau/2;
namespace {
struct Garden {
    Scene& s;
    int serial=0;
    std::string id(const char* kind){return std::string(kind)+"_"+std::to_string(serial++);}
    static V tilt(V p){return {.9359*p.x+.3523*p.y,.9359*p.y-.3523*p.x,p.z};}
    static double radius(double t){
        return .754*cos(t)*(.96+.38*sin(t)-.05*sin(3*t));
    }
    static V peel(double a,double t,bool dimples=true){
        double r=radius(t);
        double y=.964*sin(t)-.106-.112*exp(-pow((t-1.57)/.19,2));
        double bump=0;
        if(dimples){
            for(int row=0;row<13;row++){
                double lat=-1.20+row*.195;
                if(fabs(t-lat)>.185)continue;
                int count=std::max(5,int(radius(lat)*27+.5));
                double da=remainder(a-(row%2)*pi/count-row*.022,tau/count)*radius(lat);
                double dy=(t-lat)*.92;
                bump+=.036*exp(-da*da/.0021-dy*dy/.0044);
            }
        }
        double ripple=.009*sin(5*a+.4)+.006*sin(8*a-t*2)+.001*sin(24*a+8*t);
        double rr=r*(1+ripple)-bump*cos(t);
        return {rr*sin(a),y-bump*sin(t),rr*cos(a)};
    }
    void strawberry(){
        s.patch("berry",176,112,0xe72032,.36,0,{},{},{0,1,0},0,[](double u,double v){
            return tilt(peel(tau*u,(v-.5)*(pi-.002)));
        });
        for(int row=0;row<13;row++){
            double lat=-1.2+row*.195;
            int count=std::max(5,int(radius(lat)*27+.5));
            for(int j=0;j<count;j++){
                double a=tau*(j+.5*(row%2))/count+row*.022;
                V normal={cos(lat)*sin(a),sin(lat),cos(lat)*cos(a)};
                V center=peel(a,lat)+normal*.011;
                V right={cos(a),0,-sin(a)},up=normal.cross(right);
                s.patch(id("seed").c_str(),7,6,(row+j)%3?0xffbd58:0xe89239,.39,0,{},{},{0,1,0},0,
                    [=](double u,double v){
                        double t=(v-.5)*(pi-.04),phi=u*tau;
                        return tilt(center+right*(.016*cos(t)*sin(phi)*(1-.31*sin(t)))+
                               up*(.031*sin(t))+normal*(.014*cos(t)*cos(phi)));
                    });
            }
        }
        // A raised calyx reveals the recessed crown without breaking the fruit.
        for(int i=0;i<10;i++){
            double a=i*2.40,bend=.13+.21*(.5+.5*cos(4.2*i)),length=.53+.21*(.5+.5*sin(2.7*i));
            s.patch(id("leaf").c_str(),20,26,i%3?0x357123:0x5f9324,.69,0,{},{.11,.265,0},{0,1,0},0,
              [=](double u,double v){
                double z=(u*2-1),w=(.004+.157*pow(sin(pi*v),.76))*(1+.055*sin(v*62));
                double crease=.015*exp(-z*z*72)+.006*sin(29*v-5*fabs(z))+.031*z*z;
                double y=.774+(.075+crease)*sin(pi*v)+(.055-bend)*v*v+.021*cos(v*11+a)*v;
                double r=.012+length*v;
                return tilt({r*sin(a)+z*w*cos(a),y,r*cos(a)-z*w*sin(a)});
              });
        }
        s.patch("stem",16,12,0x467628,.77,0,{},{.11,.265,0},{0,1,0},0,
          [](double u,double v){
            double r=.048-.023*v;
            return tilt({r*sin(tau*u)-.12*v*v,.741+.279*v,r*cos(tau*u)+v*.043});
          });
    }
    // One continuous main stalk, with independent stalk / floret groups.
    void broccoli(){
        s.patch("stalk",32,14,0xa6c95b,.72,0,{},{},{0,1,0},0,
          [](double u,double v){
            double t=u*tau, r=.182+.093*v*v+.013*cos(t*8);
            return V{r*sin(t),-1.10+.95*v,r*cos(t)};
          });
        s.patch("base",24,2,0xd4e7a1,.72,0,{},{},{0,1,0},0,
          [](double u,double v){double t=u*tau,r=(.182+.013*cos(t*8))*(.001+.999*v);
            return V{r*sin(t),-1.10,r*cos(t)};});
        for(int i=0;i<17;i++){
            double a=i*2.39996,r=.851*sqrt(i/16.);
            V center={r*cos(a),.69-.565*r*r,r*sin(a)};
            V root={.067*cos(a),-.194-.29*r,.067*sin(a)};
            V slide={.297*r*cos(a),.315-.37*r,.297*r*sin(a)};
            V branch=center-root;
            V X=branch.cross({0,0,1}).unit(),Z=X.cross(branch.unit());
            s.patch(id("twig").c_str(),15,10,0x8db946,.77,0,{},slide,{0,1,0},0,
                [=](double u,double v){
                    double w=.085+.084*v*v;
                    return root+branch*v+X*(w*sin(tau*u))+Z*(w*cos(tau*u))+V{0,-.109*sin(pi*v),0};
                });
            // Close the cut stem exposed when the florets separate.
            s.patch(id("cut").c_str(),15,2,0xb9d882,.81,0,{},slide,{0,1,0},0,
                [=](double u,double v){
                    double w=.085*(.0001+.9999*v);
                    return root+X*(w*sin(tau*u))+Z*(w*cos(tau*u));
                });
            for(int j=0;j<7;j++){
                double b=tau*(j-1)/6+a,dx=j?.169*cos(b):0,dz=j?.169*sin(b):0;
                V head=center+V{dx,(j?0.:.085)-.67*(dx*center.x+dz*center.z),dz};
                const unsigned colors[]={0x35702f,0x3e7f31,0x51892f,0x2e672c,0x427d29};
                s.patch(id("floret").c_str(),16,12,colors[(j+2*i)%5],.9,0,{},slide,{0,1,0},0,
                  [=](double u,double v){
                    double t=tau*u,p=(v-.5)*(pi-.016);
                    double bump=.012*sin(t*6+2*j+sin(p*4))*cos(p*7)+.007*cos(6*t+p*9);
                    bump+=.013*sin(5*t+2.45*i)*cos(7*p-1.1*j);
                    double f=.153+.024*sin(i*1.87+j*4.33)+bump*cos(p);
                    return head+V{f*sin(t)*cos(p),f*sin(p)*1.14,f*cos(t)*cos(p)};
                });
            }
        }
    }
};
}
void product(Scene& s){
    Garden g{s};
    if(getenv("ARADINA_BROCCOLI"))g.broccoli();else g.strawberry();
}
