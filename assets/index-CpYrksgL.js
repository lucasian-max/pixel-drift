(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=1e3,t=1001,n=1002,r=1003,i=1004,a=1005,o=1006,s=1007,c=1008,l=1009,u=1010,d=1011,f=1012,p=1013,m=1014,h=1015,g=1016,_=1017,v=1018,y=1020,b=35902,x=35899,S=1021,C=1022,w=1023,T=1026,E=1027,D=1028,O=1029,k=1030,A=1031,ee=1033,j=33776,te=33777,M=33778,ne=33779,N=35840,re=35841,ie=35842,ae=35843,oe=36196,se=37492,ce=37496,le=37488,P=37489,ue=37490,de=37491,fe=37808,pe=37809,me=37810,he=37811,F=37812,ge=37813,_e=37814,ve=37815,ye=37816,be=37817,xe=37818,Se=37819,Ce=37820,we=37821,Te=36492,Ee=36494,De=36495,Oe=36283,ke=36284,Ae=36285,je=36286,Me=2300,Ne=2301,I=2302,Pe=2303,Fe=2400,Ie=2401,L=2402,Le=3200,Re=`srgb`,R=`srgb-linear`,z=`linear`,ze=`srgb`,Be=7680,Ve=35044,He=2e3;function Ue(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function We(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Ge(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Ke(){let e=Ge(`canvas`);return e.style.display=`block`,e}var qe={};function Je(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Ye(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function B(...e){e=Ye(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function V(...e){e=Ye(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function Xe(...e){let t=e.join(` `);t in qe||(qe[t]=!0,B(...e))}function Ze(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var Qe={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},$e=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},et=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),tt=1234567,nt=Math.PI/180,rt=180/Math.PI;function it(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(et[e&255]+et[e>>8&255]+et[e>>16&255]+et[e>>24&255]+`-`+et[t&255]+et[t>>8&255]+`-`+et[t>>16&15|64]+et[t>>24&255]+`-`+et[n&63|128]+et[n>>8&255]+`-`+et[n>>16&255]+et[n>>24&255]+et[r&255]+et[r>>8&255]+et[r>>16&255]+et[r>>24&255]).toLowerCase()}function at(e,t,n){return Math.max(t,Math.min(n,e))}function ot(e,t){return(e%t+t)%t}function st(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function ct(e,t,n){return e===t?0:(n-e)/(t-e)}function lt(e,t,n){return(1-n)*e+n*t}function ut(e,t,n,r){return lt(e,t,1-Math.exp(-n*r))}function dt(e,t=1){return t-Math.abs(ot(e,t*2)-t)}function ft(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function pt(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function mt(e,t){return e+Math.floor(Math.random()*(t-e+1))}function ht(e,t){return e+Math.random()*(t-e)}function gt(e){return e*(.5-Math.random())}function _t(e){e!==void 0&&(tt=e);let t=tt+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function H(e){return e*nt}function vt(e){return e*rt}function yt(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function bt(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function xt(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function St(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:B(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function Ct(e){switch(e.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function wt(e,t){if(t.constructor===Float32Array)return e;let n=Ct(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function Tt(e,t){if(t.constructor===Float32Array)return e;let n=Ct(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var Et={DEG2RAD:nt,RAD2DEG:rt,generateUUID:it,clamp:at,euclideanModulo:ot,mapLinear:st,inverseLerp:ct,lerp:lt,damp:ut,pingpong:dt,smoothstep:ft,smootherstep:pt,randInt:mt,randFloat:ht,randFloatSpread:gt,seededRandom:_t,degToRad:H,radToDeg:vt,isPowerOfTwo:yt,ceilPowerOfTwo:bt,floorPowerOfTwo:xt,setQuaternionFromProperEuler:St,normalize:Tt,denormalize:wt},U=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=at(this.x,e.x,t.x),this.y=at(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=at(this.x,e,t),this.y=at(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(at(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(at(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Dt=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:B(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(at(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},W=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(kt.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(kt.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=at(this.x,e.x,t.x),this.y=at(this.y,e.y,t.y),this.z=at(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=at(this.x,e,t),this.y=at(this.y,e,t),this.z=at(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(at(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Ot.copy(this).projectOnVector(e),this.sub(Ot)}reflect(e){return this.sub(Ot.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(at(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ot=new W,kt=new Dt,G=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return Xe(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(At.makeScale(e,t)),this}rotate(e){return Xe(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(At.makeRotation(-e)),this}translate(e,t){return Xe(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(At.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},At=new G,jt=new G().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Mt=new G().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Nt(){let e={enabled:!0,workingColorSpace:R,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=Ft(e.r),e.g=Ft(e.g),e.b=Ft(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=It(e.r),e.g=It(e.g),e.b=It(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?z:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[R]:{primaries:t,whitePoint:r,transfer:z,toXYZ:jt,fromXYZ:Mt,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Re},outputColorSpaceConfig:{drawingBufferColorSpace:Re}},[Re]:{primaries:t,whitePoint:r,transfer:ze,toXYZ:jt,fromXYZ:Mt,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Re}}}),e}var Pt=Nt();function Ft(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function It(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Lt,Rt=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Lt===void 0&&(Lt=Ge(`canvas`)),Lt.width=e.width,Lt.height=e.height;let t=Lt.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Lt}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Ge(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Ft(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Ft(t[e]/255)*255):t[e]=Ft(t[e]);return{data:t,width:e.width,height:e.height}}return B(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},zt=0,Bt=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:zt++}),this.uuid=it(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Vt(r[t].image)):e.push(Vt(r[t]))}else e=Vt(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Vt(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Rt.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(B(`Texture: Unable to serialize Texture.`),{})}var Ht=0,Ut=new W,Wt=class r extends $e{constructor(e=r.DEFAULT_IMAGE,n=r.DEFAULT_MAPPING,i=t,a=t,s=o,u=c,d=w,f=l,p=r.DEFAULT_ANISOTROPY,m=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ht++}),this.uuid=it(),this.name=``,this.source=new Bt(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=s,this.minFilter=u,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=f,this.offset=new U(0,0),this.repeat=new U(1,1),this.center=new U(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new G,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=m,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ut).x}get height(){return this.source.getSize(Ut).y}get depth(){return this.source.getSize(Ut).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){B(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(r){if(this.mapping!==300)return r;if(r.applyMatrix3(this.matrix),r.x<0||r.x>1)switch(this.wrapS){case e:r.x-=Math.floor(r.x);break;case t:r.x=r.x<0?0:1;break;case n:Math.abs(Math.floor(r.x)%2)===1?r.x=Math.ceil(r.x)-r.x:r.x-=Math.floor(r.x)}if(r.y<0||r.y>1)switch(this.wrapT){case e:r.y-=Math.floor(r.y);break;case t:r.y=r.y<0?0:1;break;case n:Math.abs(Math.floor(r.y)%2)===1?r.y=Math.ceil(r.y)-r.y:r.y-=Math.floor(r.y)}return this.flipY&&(r.y=1-r.y),r}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Wt.DEFAULT_IMAGE=null,Wt.DEFAULT_MAPPING=300,Wt.DEFAULT_ANISOTROPY=1;var Gt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=at(this.x,e.x,t.x),this.y=at(this.y,e.y,t.y),this.z=at(this.z,e.z,t.z),this.w=at(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=at(this.x,e,t),this.y=at(this.y,e,t),this.z=at(this.z,e,t),this.w=at(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(at(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Kt=class extends $e{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:o,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Gt(0,0,e,t),this.scissorTest=!1,this.viewport=new Gt(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new Wt({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:o,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Bt(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},qt=class extends Kt{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Jt=class extends Wt{constructor(e=null,n=1,i=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Yt=class extends Wt{constructor(e=null,n=1,i=1,a=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Xt=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/Zt.setFromMatrixColumn(e,0).length(),i=1/Zt.setFromMatrixColumn(e,1).length(),a=1/Zt.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose($t,e,en)}lookAt(e,t,n){let r=this.elements;return rn.subVectors(e,t),rn.lengthSq()===0&&(rn.z=1),rn.normalize(),tn.crossVectors(n,rn),tn.lengthSq()===0&&(Math.abs(n.z)===1?rn.x+=1e-4:rn.z+=1e-4,rn.normalize(),tn.crossVectors(n,rn)),tn.normalize(),nn.crossVectors(rn,tn),r[0]=tn.x,r[4]=nn.x,r[8]=rn.x,r[1]=tn.y,r[5]=nn.y,r[9]=rn.y,r[2]=tn.z,r[6]=nn.z,r[10]=rn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],ee=r[10],j=r[14],te=r[3],M=r[7],ne=r[11],N=r[15];return i[0]=a*x+o*T+s*k+c*te,i[4]=a*S+o*E+s*A+c*M,i[8]=a*C+o*D+s*ee+c*ne,i[12]=a*w+o*O+s*j+c*N,i[1]=l*x+u*T+d*k+f*te,i[5]=l*S+u*E+d*A+f*M,i[9]=l*C+u*D+d*ee+f*ne,i[13]=l*w+u*O+d*j+f*N,i[2]=p*x+m*T+h*k+g*te,i[6]=p*S+m*E+h*A+g*M,i[10]=p*C+m*D+h*ee+g*ne,i[14]=p*w+m*O+h*j+g*N,i[3]=_*x+v*T+y*k+b*te,i[7]=_*S+v*E+y*A+b*M,i[11]=_*C+v*D+y*ee+b*ne,i[15]=_*w+v*O+y*j+b*N,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=Zt.set(r[0],r[1],r[2]).length(),o=Zt.set(r[4],r[5],r[6]).length(),s=Zt.set(r[8],r[9],r[10]).length();i<0&&(a=-a),Qt.copy(this);let c=1/a,l=1/o,u=1/s;return Qt.elements[0]*=c,Qt.elements[1]*=c,Qt.elements[2]*=c,Qt.elements[4]*=l,Qt.elements[5]*=l,Qt.elements[6]*=l,Qt.elements[8]*=u,Qt.elements[9]*=u,Qt.elements[10]*=u,t.setFromRotationMatrix(Qt),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=He,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=He,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Zt=new W,Qt=new Xt,$t=new W(0,0,0),en=new W(1,1,1),tn=new W,nn=new W,rn=new W,an=new Xt,on=new Dt,sn=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(at(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-at(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(at(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-at(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(at(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-at(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:B(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return an.makeRotationFromQuaternion(e),this.setFromRotationMatrix(an,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return on.setFromEuler(this),this.setFromQuaternion(on,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};sn.DEFAULT_ORDER=`XYZ`;var cn=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},ln=0,un=new W,dn=new Dt,fn=new Xt,pn=new W,mn=new W,hn=new W,gn=new Dt,_n=new W(1,0,0),vn=new W(0,1,0),yn=new W(0,0,1),bn={type:`added`},xn={type:`removed`},Sn={type:`childadded`,child:null},Cn={type:`childremoved`,child:null},wn=class e extends $e{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ln++}),this.uuid=it(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new W,n=new sn,r=new Dt,i=new W(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Xt},normalMatrix:{value:new G}}),this.matrix=new Xt,this.matrixWorld=new Xt,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new cn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return dn.setFromAxisAngle(e,t),this.quaternion.multiply(dn),this}rotateOnWorldAxis(e,t){return dn.setFromAxisAngle(e,t),this.quaternion.premultiply(dn),this}rotateX(e){return this.rotateOnAxis(_n,e)}rotateY(e){return this.rotateOnAxis(vn,e)}rotateZ(e){return this.rotateOnAxis(yn,e)}translateOnAxis(e,t){return un.copy(e).applyQuaternion(this.quaternion),this.position.add(un.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(_n,e)}translateY(e){return this.translateOnAxis(vn,e)}translateZ(e){return this.translateOnAxis(yn,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(fn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?pn.copy(e):pn.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),mn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?fn.lookAt(mn,pn,this.up):fn.lookAt(pn,mn,this.up),this.quaternion.setFromRotationMatrix(fn),r&&(fn.extractRotation(r.matrixWorld),dn.setFromRotationMatrix(fn),this.quaternion.premultiply(dn.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(V(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(bn),Sn.child=e,this.dispatchEvent(Sn),Sn.child=null):V(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(xn),Cn.child=e,this.dispatchEvent(Cn),Cn.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),fn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),fn.multiply(e.parent.matrixWorld)),e.applyMatrix4(fn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(bn),Sn.child=e,this.dispatchEvent(Sn),Sn.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(mn,e,hn),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(mn,gn,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};wn.DEFAULT_UP=new W(0,1,0),wn.DEFAULT_MATRIX_AUTO_UPDATE=!0,wn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Tn=class extends wn{constructor(){super(),this.isGroup=!0,this.type=`Group`}},En={type:`move`},Dn=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Tn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Tn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new W,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new W),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Tn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new W,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new W,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(En)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Tn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},On={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},kn={h:0,s:0,l:0},An={h:0,s:0,l:0};function jn(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var Mn=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Re){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Pt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Pt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Pt.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Pt.workingColorSpace){if(e=ot(e,1),t=at(t,0,1),n=at(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=jn(i,r,e+1/3),this.g=jn(i,r,e),this.b=jn(i,r,e-1/3)}return Pt.colorSpaceToWorking(this,r),this}setStyle(e,t=Re){function n(t){t!==void 0&&parseFloat(t)<1&&B(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:B(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);B(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Re){let n=On[e.toLowerCase()];return n===void 0?B(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ft(e.r),this.g=Ft(e.g),this.b=Ft(e.b),this}copyLinearToSRGB(e){return this.r=It(e.r),this.g=It(e.g),this.b=It(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Re){return Pt.workingToColorSpace(Nn.copy(this),e),Math.round(at(Nn.r*255,0,255))*65536+Math.round(at(Nn.g*255,0,255))*256+Math.round(at(Nn.b*255,0,255))}getHexString(e=Re){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Pt.workingColorSpace){Pt.workingToColorSpace(Nn.copy(this),t);let n=Nn.r,r=Nn.g,i=Nn.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Pt.workingColorSpace){return Pt.workingToColorSpace(Nn.copy(this),t),e.r=Nn.r,e.g=Nn.g,e.b=Nn.b,e}getStyle(e=Re){Pt.workingToColorSpace(Nn.copy(this),e);let t=Nn.r,n=Nn.g,r=Nn.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(kn),this.setHSL(kn.h+e,kn.s+t,kn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(kn),e.getHSL(An);let n=lt(kn.h,An.h,t),r=lt(kn.s,An.s,t),i=lt(kn.l,An.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Nn=new Mn;Mn.NAMES=On;var Pn=class extends wn{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new sn,this.environmentIntensity=1,this.environmentRotation=new sn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Fn=new W,In=new W,Ln=new W,Rn=new W,zn=new W,Bn=new W,Vn=new W,Hn=new W,Un=new W,Wn=new W,Gn=new Gt,Kn=new Gt,qn=new Gt,Jn=class e{constructor(e=new W,t=new W,n=new W){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Fn.subVectors(e,t),r.cross(Fn);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Fn.subVectors(r,t),In.subVectors(n,t),Ln.subVectors(e,t);let a=Fn.dot(Fn),o=Fn.dot(In),s=Fn.dot(Ln),c=In.dot(In),l=In.dot(Ln),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Rn)!==null&&Rn.x>=0&&Rn.y>=0&&Rn.x+Rn.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Rn)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Rn.x),s.addScaledVector(a,Rn.y),s.addScaledVector(o,Rn.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Gn.setScalar(0),Kn.setScalar(0),qn.setScalar(0),Gn.fromBufferAttribute(e,t),Kn.fromBufferAttribute(e,n),qn.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Gn,i.x),a.addScaledVector(Kn,i.y),a.addScaledVector(qn,i.z),a}static isFrontFacing(e,t,n,r){return Fn.subVectors(n,t),In.subVectors(e,t),Fn.cross(In).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Fn.subVectors(this.c,this.b),In.subVectors(this.a,this.b),Fn.cross(In).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;zn.subVectors(r,n),Bn.subVectors(i,n),Hn.subVectors(e,n);let s=zn.dot(Hn),c=Bn.dot(Hn);if(s<=0&&c<=0)return t.copy(n);Un.subVectors(e,r);let l=zn.dot(Un),u=Bn.dot(Un);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(zn,a);Wn.subVectors(e,i);let f=zn.dot(Wn),p=Bn.dot(Wn);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Bn,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Vn.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Vn,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(zn,a).addScaledVector(Bn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Yn=class{constructor(e=new W(1/0,1/0,1/0),t=new W(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Zn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Zn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Zn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Zn):Zn.fromBufferAttribute(r,t),Zn.applyMatrix4(e.matrixWorld),this.expandByPoint(Zn);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),Qn.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),Qn.copy(e.boundingBox)),Qn.applyMatrix4(e.matrixWorld),this.union(Qn)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Zn),Zn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ar),or.subVectors(this.max,ar),$n.subVectors(e.a,ar),er.subVectors(e.b,ar),tr.subVectors(e.c,ar),nr.subVectors(er,$n),rr.subVectors(tr,er),ir.subVectors($n,tr);let t=[0,-nr.z,nr.y,0,-rr.z,rr.y,0,-ir.z,ir.y,nr.z,0,-nr.x,rr.z,0,-rr.x,ir.z,0,-ir.x,-nr.y,nr.x,0,-rr.y,rr.x,0,-ir.y,ir.x,0];return!lr(t,$n,er,tr,or)||(t=[1,0,0,0,1,0,0,0,1],!lr(t,$n,er,tr,or))?!1:(sr.crossVectors(nr,rr),t=[sr.x,sr.y,sr.z],lr(t,$n,er,tr,or))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Zn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Zn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Xn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Xn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Xn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Xn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Xn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Xn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Xn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Xn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Xn)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Xn=[new W,new W,new W,new W,new W,new W,new W,new W],Zn=new W,Qn=new Yn,$n=new W,er=new W,tr=new W,nr=new W,rr=new W,ir=new W,ar=new W,or=new W,sr=new W,cr=new W;function lr(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){cr.fromArray(e,a);let o=i.x*Math.abs(cr.x)+i.y*Math.abs(cr.y)+i.z*Math.abs(cr.z),s=t.dot(cr),c=n.dot(cr),l=r.dot(cr);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var ur=new W,dr=new U,fr=0,pr=class extends $e{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:fr++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Ve,this.updateRanges=[],this.gpuType=h,this.version=0,this._normalizationScale=e===void 0?void 0:Ct(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)dr.fromBufferAttribute(this,t),dr.applyMatrix3(e),this.setXY(t,dr.x,dr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ur.fromBufferAttribute(this,t),ur.applyMatrix3(e),this.setXYZ(t,ur.x,ur.y,ur.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ur.fromBufferAttribute(this,t),ur.applyMatrix4(e),this.setXYZ(t,ur.x,ur.y,ur.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ur.fromBufferAttribute(this,t),ur.applyNormalMatrix(e),this.setXYZ(t,ur.x,ur.y,ur.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ur.fromBufferAttribute(this,t),ur.transformDirection(e),this.setXYZ(t,ur.x,ur.y,ur.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?wt(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Tt(e,this.array):Math.round(e*t)}},mr=class extends pr{constructor(e,t,n){super(new Uint16Array(e),t,n)}},hr=class extends pr{constructor(e,t,n){super(new Uint32Array(e),t,n)}},gr=class extends pr{constructor(e,t,n){super(new Float32Array(e),t,n)}},_r=new Yn,vr=new W,yr=new W,br=class{constructor(e=new W,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?_r.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;vr.subVectors(e,this.center);let t=vr.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(vr,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(yr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(vr.copy(e.center).add(yr)),this.expandByPoint(vr.copy(e.center).sub(yr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},xr=0,Sr=new Xt,Cr=new wn,wr=new W,Tr=new Yn,Er=new Yn,Dr=new W,Or=class e extends $e{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:xr++}),this.uuid=it(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(Ue(e)?hr:mr)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new G().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Sr.makeRotationFromQuaternion(e),this.applyMatrix4(Sr),this}rotateX(e){return Sr.makeRotationX(e),this.applyMatrix4(Sr),this}rotateY(e){return Sr.makeRotationY(e),this.applyMatrix4(Sr),this}rotateZ(e){return Sr.makeRotationZ(e),this.applyMatrix4(Sr),this}translate(e,t,n){return Sr.makeTranslation(e,t,n),this.applyMatrix4(Sr),this}scale(e,t,n){return Sr.makeScale(e,t,n),this.applyMatrix4(Sr),this}lookAt(e){return Cr.lookAt(e),Cr.updateMatrix(),this.applyMatrix4(Cr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(wr).negate(),this.translate(wr.x,wr.y,wr.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new gr(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&B(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Yn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new W(-1/0,-1/0,-1/0),new W(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Tr.setFromBufferAttribute(n),this.morphTargetsRelative?(Dr.addVectors(this.boundingBox.min,Tr.min),this.boundingBox.expandByPoint(Dr),Dr.addVectors(this.boundingBox.max,Tr.max),this.boundingBox.expandByPoint(Dr)):(this.boundingBox.expandByPoint(Tr.min),this.boundingBox.expandByPoint(Tr.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&V(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new br);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new W,1/0);else if(e){let n=this.boundingSphere.center;if(Tr.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Er.setFromBufferAttribute(n),this.morphTargetsRelative?(Dr.addVectors(Tr.min,Er.min),Tr.expandByPoint(Dr),Dr.addVectors(Tr.max,Er.max),Tr.expandByPoint(Dr)):(Tr.expandByPoint(Er.min),Tr.expandByPoint(Er.max))}Tr.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Dr.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Dr));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Dr.fromBufferAttribute(a,t),o&&(wr.fromBufferAttribute(e,t),Dr.add(wr)),r=Math.max(r,n.distanceToSquared(Dr))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&V(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){V(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new pr(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new W,s[e]=new W;let l=new W,u=new W,d=new W,f=new U,p=new U,m=new U,h=new W,g=new W;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new W,b=new W,x=new W,S=new W;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new pr(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new W,i=new W,a=new W,o=new W,s=new W,c=new W,l=new W,u=new W;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Dr.fromBufferAttribute(e,t),Dr.normalize(),e.setXYZ(t,Dr.x,Dr.y,Dr.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new pr(a,r,i)}if(this.index===null)return B(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},kr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=Ve,this.updateRanges=[],this.version=0,this.uuid=it()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Ar(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Ar(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Ar(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=it()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var jr=new W,Mr=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:Ct(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)jr.fromBufferAttribute(this,t),jr.applyMatrix4(e),this.setXYZ(t,jr.x,jr.y,jr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)jr.fromBufferAttribute(this,t),jr.applyNormalMatrix(e),this.setXYZ(t,jr.x,jr.y,jr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)jr.fromBufferAttribute(this,t),jr.transformDirection(e),this.setXYZ(t,jr.x,jr.y,jr.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){Je(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new pr(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Je(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?wt(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Tt(e,this.data.array):Math.round(e*t)}},Nr=new W,Pr=new W,Fr=new G,Ir=class{constructor(e=new W(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Nr.subVectors(n,t).cross(Pr.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Nr),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Fr.getNormalMatrix(e),r=this.coplanarPoint(Nr).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Lr=0,Rr=class extends $e{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Lr++}),this.uuid=it(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Mn(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Be,this.stencilZFail=Be,this.stencilZPass=Be,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){B(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Mn().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Ir().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new U().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new U().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},zr=class extends Rr{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new Mn(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Br,Vr=new W,Hr=new W,Ur=new W,Wr=new U,Gr=new U,Kr=new Xt,qr=new W,Jr=new W,Yr=new W,Xr=new U,Zr=new U,Qr=new U,$r=class extends wn{constructor(e=new zr){if(super(),this.isSprite=!0,this.type=`Sprite`,Br===void 0){Br=new Or;let e=new kr(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);Br.setIndex([0,1,2,0,2,3]),Br.setAttribute(`position`,new Mr(e,3,0,!1)),Br.setAttribute(`uv`,new Mr(e,2,3,!1))}this.geometry=Br,this.material=e,this.center=new U(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&V(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),Hr.setFromMatrixScale(this.matrixWorld),Kr.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Ur.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Hr.multiplyScalar(-Ur.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;ei(qr.set(-.5,-.5,0),Ur,a,Hr,r,i),ei(Jr.set(.5,-.5,0),Ur,a,Hr,r,i),ei(Yr.set(.5,.5,0),Ur,a,Hr,r,i),Xr.set(0,0),Zr.set(1,0),Qr.set(1,1);let o=e.ray.intersectTriangle(qr,Jr,Yr,!1,Vr);if(o===null&&(ei(Jr.set(-.5,.5,0),Ur,a,Hr,r,i),Zr.set(0,1),o=e.ray.intersectTriangle(qr,Yr,Jr,!1,Vr),o===null))return;let s=e.ray.origin.distanceTo(Vr);s<e.near||s>e.far||t.push({distance:s,point:Vr.clone(),uv:Jn.getInterpolation(Vr,qr,Jr,Yr,Xr,Zr,Qr,new U),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function ei(e,t,n,r,i,a){Wr.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?Gr.copy(Wr):(Gr.x=a*Wr.x-i*Wr.y,Gr.y=i*Wr.x+a*Wr.y),e.copy(t),e.x+=Gr.x,e.y+=Gr.y,e.applyMatrix4(Kr)}var ti=new W,ni=new W,ri=new W,ii=new W,ai=class{constructor(e=new W,t=new W(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ti)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ti.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ti.copy(this.origin).addScaledVector(this.direction,t),ti.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){ni.copy(e).add(t).multiplyScalar(.5),ri.copy(t).sub(e).normalize(),ii.copy(this.origin).sub(ni);let i=e.distanceTo(t)*.5,a=-this.direction.dot(ri),o=ii.dot(this.direction),s=-ii.dot(ri),c=ii.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ni).addScaledVector(ri,d),f}intersectSphere(e,t){if(e.radius<0)return null;ti.subVectors(e.center,this.origin);let n=ti.dot(this.direction),r=ti.dot(ti)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,ti)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,ee,j,te;if(y>=b&&y>=x?(w=s,D=u,A=p,te=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,ee=_,j=v):(S=l,C=c,T=f,E=d,O=h,k=m,ee=v,j=_)):b>=x?(w=c,D=d,A=m,te=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,ee=v,j=g):(S=s,C=l,T=u,E=f,O=p,k=h,ee=g,j=v)):(w=l,D=f,A=h,te=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,ee=g,j=_):(S=c,C=s,T=d,E=u,O=m,k=p,ee=_,j=g)),w===0)return null;let M=S/w,ne=C/w,N=1/w,re=T-M*D,ie=E-ne*D,ae=O-M*A,oe=k-ne*A,se=ee-M*te,ce=j-ne*te,le=se*oe-ce*ae,P=re*ce-ie*se,ue=ae*ie-oe*re;if(r){if(le<0||P<0||ue<0)return null}else if((le<0||P<0||ue<0)&&(le>0||P>0||ue>0))return null;let de=le+P+ue;if(de===0)return null;let fe=N*(le*D+P*A+ue*te);return(de>0?fe<0:fe>0)?null:this.at(fe/de,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},oi=class extends Rr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new Mn(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new sn,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},si=new Xt,ci=new ai,li=new br,ui=new W,di=new W,fi=new W,pi=new W,mi=new W,hi=new W,gi=new W,_i=new W,K=class extends wn{constructor(e=new Or,t=new oi){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){hi.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(mi.fromBufferAttribute(s,e),a?hi.addScaledVector(mi,r):hi.addScaledVector(mi.sub(t),r))}t.add(hi)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),li.copy(n.boundingSphere),li.applyMatrix4(i),ci.copy(e.ray).recast(e.near),li.containsPoint(ci.origin)===!1&&(ci.intersectSphere(li,ui)===null||ci.origin.distanceToSquared(ui)>(e.far-e.near)**2)||(si.copy(i).invert(),ci.copy(e.ray).applyMatrix4(si),(n.boundingBox===null||ci.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,ci)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=yi(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=yi(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=yi(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=yi(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function vi(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;_i.copy(s),_i.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(_i);return l<n.near||l>n.far?null:{distance:l,point:_i.clone(),object:e}}function yi(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,di),e.getVertexPosition(c,fi),e.getVertexPosition(l,pi);let u=vi(e,t,n,r,di,fi,pi,gi);if(u){let e=new W;Jn.getBarycoord(gi,di,fi,pi,e),i&&(u.uv=Jn.getInterpolatedAttribute(i,s,c,l,e,new U)),a&&(u.uv1=Jn.getInterpolatedAttribute(a,s,c,l,e,new U)),o&&(u.normal=Jn.getInterpolatedAttribute(o,s,c,l,e,new W),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new W,materialIndex:0};Jn.getNormal(di,fi,pi,t.normal),u.face=t,u.barycoord=e}return u}var bi=class extends Wt{constructor(e=null,t=1,n=1,i,a,o,s,c,l=r,u=r,d,f){super(null,o,s,c,l,u,i,a,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},xi=class extends pr{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Si=new Xt,Ci=new Xt,wi=[],Ti=new Yn,Ei=new Xt,Di=new K,Oi=new br,ki=class extends K{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new xi(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Ei)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Yn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Si),Ti.copy(e.boundingBox).applyMatrix4(Si),this.boundingBox.union(Ti)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new br),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Si),Oi.copy(e.boundingSphere).applyMatrix4(Si),this.boundingSphere.union(Oi)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(Di.geometry=this.geometry,Di.material=this.material,Di.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Oi.copy(this.boundingSphere),Oi.applyMatrix4(n),e.ray.intersectsSphere(Oi)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,Si),Ci.multiplyMatrices(n,Si),Di.matrixWorld=Ci,Di.raycast(e,wi);for(let e=0,n=wi.length;e<n;e++){let n=wi[e];n.instanceId=i,n.object=this,t.push(n)}wi.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new xi(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new bi(new Float32Array(r*this.count),r,this.count,D,h));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Ai=new br,ji=new U(.5,.5),Mi=new W,Ni=class{constructor(e=new Ir,t=new Ir,n=new Ir,r=new Ir,i=new Ir,a=new Ir){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=He,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ai.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ai.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ai)}intersectsSprite(e){return Ai.center.set(0,0,0),Ai.radius=.7071067811865476+ji.distanceTo(e.center),Ai.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ai)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Mi.x=r.normal.x>0?e.max.x:e.min.x,Mi.y=r.normal.y>0?e.max.y:e.min.y,Mi.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Mi)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Pi=new Xt,Fi=class e{constructor(){this.coordinateSystem=He,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];Pi.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new Ni),n[e].setFromProjectionMatrix(Pi,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Ni),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},Ii=class extends Rr{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new Mn(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Li=new Xt,Ri=new ai,zi=new br,Bi=new W,Vi=class extends wn{constructor(e=new Or,t=new Ii){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),zi.copy(n.boundingSphere),zi.applyMatrix4(r),zi.radius+=i,e.ray.intersectsSphere(zi)===!1)return;Li.copy(r).invert(),Ri.copy(e.ray).applyMatrix4(Li);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);Bi.fromBufferAttribute(l,n),Hi(Bi,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)Bi.fromBufferAttribute(l,a),Hi(Bi,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Hi(e,t,n,r,i,a,o){let s=Ri.distanceSqToPoint(e);if(s<n){let n=new W;Ri.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Ui=class extends Wt{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Wi=class extends Wt{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Gi=class extends Wt{constructor(e,t,n=m,i,a,o,s=r,c=r,l,u=T,d=1){if(u!==1026&&u!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:d},i,a,o,s,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Bt(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Ki=class extends Gi{constructor(e,t=m,n=301,i,a,o=r,s=r,c,l=T){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,i,a,o,s,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},qi=class extends Wt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ji=class e extends Or{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new gr(c,3)),this.setAttribute(`normal`,new gr(l,3)),this.setAttribute(`uv`,new gr(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new W;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Yi=class e extends Or{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new W,l=new U;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new gr(a,3)),this.setAttribute(`normal`,new gr(o,3)),this.setAttribute(`uv`,new gr(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Xi=class e extends Or{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new gr(u,3)),this.setAttribute(`normal`,new gr(d,3)),this.setAttribute(`uv`,new gr(f,2));function _(){let a=new W,_=new W,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new U,m=new W,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Zi=class e extends Xi{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Qi=class e extends Or{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new gr(i,3)),this.setAttribute(`normal`,new gr(i.slice(),3)),this.setAttribute(`uv`,new gr(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new W,r=new W,i=new W;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new W;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new W;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new W,t=new W,n=new W,r=new W,o=new U,s=new U,c=new U;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},$i=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){B(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new U:new W);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new W,r=[],i=[],a=[],o=new W,s=new Xt;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new W)}i[0]=new W,a[0]=new W;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(at(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(at(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},ea=class extends $i{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new U){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},ta=class extends ea{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function na(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var ra=new W,ia=new W,aa=new na,oa=new na,sa=new na,ca=class extends $i{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new W){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(ia.subVectors(r[0],r[1]).add(r[0]),c=ia);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(ra.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=ra),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),aa.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),oa.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),sa.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(aa.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),oa.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),sa.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(aa.calc(s),oa.calc(s),sa.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new W().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function la(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function ua(e,t){let n=1-e;return n*n*t}function da(e,t){return 2*(1-e)*e*t}function fa(e,t){return e*e*t}function pa(e,t,n,r){return ua(e,t)+da(e,n)+fa(e,r)}function ma(e,t){let n=1-e;return n*n*n*t}function ha(e,t){let n=1-e;return 3*n*n*e*t}function ga(e,t){return 3*(1-e)*e*e*t}function _a(e,t){return e*e*e*t}function va(e,t,n,r,i){return ma(e,t)+ha(e,n)+ga(e,r)+_a(e,i)}var ya=class extends $i{constructor(e=new U,t=new U,n=new U,r=new U){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new U){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(va(e,r.x,i.x,a.x,o.x),va(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ba=class extends $i{constructor(e=new W,t=new W,n=new W,r=new W){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new W){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(va(e,r.x,i.x,a.x,o.x),va(e,r.y,i.y,a.y,o.y),va(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},xa=class extends $i{constructor(e=new U,t=new U){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new U){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new U){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Sa=class extends $i{constructor(e=new W,t=new W){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new W){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new W){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ca=class extends $i{constructor(e=new U,t=new U,n=new U){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new U){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(pa(e,r.x,i.x,a.x),pa(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},wa=class extends $i{constructor(e=new W,t=new W,n=new W){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new W){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(pa(e,r.x,i.x,a.x),pa(e,r.y,i.y,a.y),pa(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ta=class extends $i{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new U){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(la(o,s.x,c.x,l.x,u.x),la(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new U().fromArray(n))}return this}},Ea=Object.freeze({__proto__:null,ArcCurve:ta,CatmullRomCurve3:ca,CubicBezierCurve:ya,CubicBezierCurve3:ba,EllipseCurve:ea,LineCurve:xa,LineCurve3:Sa,QuadraticBezierCurve:Ca,QuadraticBezierCurve3:wa,SplineCurve:Ta}),Da=class extends $i{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new Ea[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new Ea[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},Oa=class extends Da{constructor(e){super(),this.type=`Path`,this.currentPoint=new U,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new xa(this.currentPoint.clone(),new U(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new Ca(this.currentPoint.clone(),new U(e,t),new U(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new ya(this.currentPoint.clone(),new U(e,t),new U(n,r),new U(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new Ta([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new ea(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},ka=class extends Oa{constructor(e){super(e),this.uuid=it(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new Oa().fromJSON(n))}return this}};function Aa(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=ja(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l;if(r&&(a=Ra(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return Na(a,o,n,s,c,l,0),o}function ja(e,t,n,r,i){let a;if(i===co(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=ao(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=ao(i/r|0,e[i],e[i+1],a);return a&&Za(a,a.next)&&(oo(a),a=a.next),a}function Ma(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(Za(n,n.next)||Xa(n.prev,n,n.next)===0)){if(oo(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function Na(e,t,n,r,i,a,o){if(!e)return;!o&&a&&Ua(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?Fa(e,r,i,a):Pa(e))t.push(c.i,e.i,l.i),oo(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=Ia(Ma(e),t),Na(e,t,n,r,i,a,2)):o===2&&La(e,t,n,r,i,a):Na(Ma(e),t,n,r,i,a,1);break}}}function Pa(e){let t=e.prev,n=e,r=e.next;if(Xa(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&Ja(i,s,a,c,o,l,m.x,m.y)&&Xa(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Fa(e,t,n,r){let i=e.prev,a=e,o=e.next;if(Xa(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=Ga(p,m,t,n,r),v=Ga(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Ja(s,u,c,d,l,f,y.x,y.y)&&Xa(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Ja(s,u,c,d,l,f,b.x,b.y)&&Xa(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Ja(s,u,c,d,l,f,y.x,y.y)&&Xa(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Ja(s,u,c,d,l,f,b.x,b.y)&&Xa(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function Ia(e,t){let n=e;do{let r=n.prev,i=n.next.next;!Za(r,i)&&Qa(r,n,n.next,i)&&no(r,i)&&no(i,r)&&(t.push(r.i,n.i,i.i),oo(n),oo(n.next),n=e=i),n=n.next}while(n!==e);return Ma(n)}function La(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&Ya(o,e)){let s=io(o,e);o=Ma(o,o.next),s=Ma(s,s.next),Na(o,t,n,r,i,a,0),Na(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function Ra(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=ja(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(Ka(o))}i.sort(za);for(let e=0;e<i.length;e++)n=Ba(i[e],n);return n}function za(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y,n===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x))),n}function Ba(e,t){let n=Va(e,t);if(!n)return t;let r=io(n,e);return Ma(r,r.next),Ma(n,n.next)}function Va(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(Za(e,n))return n;do{if(Za(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&qa(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);no(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&Ha(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function Ha(e,t){return Xa(e.prev,e,t.prev)<0&&Xa(t.next,e,e.next)<0}function Ua(e,t,n,r){let i=e;do i.z===0&&(i.z=Ga(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,Wa(i)}function Wa(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ,o);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function Ga(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,e|t<<1}function Ka(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function qa(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function Ja(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&qa(e,t,n,r,i,a,o,s)}function Ya(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!to(e,t)&&(no(e,t)&&no(t,e)&&ro(e,t)&&(Xa(e.prev,e,t.prev)||Xa(e,t.prev,t))||Za(e,t)&&Xa(e.prev,e,e.next)>0&&Xa(t.prev,t,t.next)>0)}function Xa(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function Za(e,t){return e.x===t.x&&e.y===t.y}function Qa(e,t,n,r){let i=eo(Xa(e,t,n)),a=eo(Xa(e,t,r)),o=eo(Xa(n,r,e)),s=eo(Xa(n,r,t));return!!(i!==a&&o!==s||i===0&&$a(e,n,t)||a===0&&$a(e,r,t)||o===0&&$a(n,e,r)||s===0&&$a(n,t,r))}function $a(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function eo(e){return e>0?1:e<0?-1:0}function to(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&Qa(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function no(e,t){return Xa(e.prev,e,e.next)<0?Xa(e,t,e.next)>=0&&Xa(e,e.prev,t)>=0:Xa(e,t,e.prev)<0||Xa(e,e.next,t)<0}function ro(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function io(e,t){let n=so(e.i,e.x,e.y),r=so(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function ao(e,t,n,r){let i=so(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function oo(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function so(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function co(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var lo=class{static triangulate(e,t,n=2){return Aa(e,t,n)}},uo=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];fo(e),po(n,e);let a=e.length;t.forEach(fo);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,po(n,t[e]);let o=lo.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function fo(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function po(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var mo=class e extends Or{constructor(e=new ka([new U(.5,.5),new U(-.5,.5),new U(-.5,-.5),new U(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++){let n=e[t];a(n)}this.setAttribute(`position`,new gr(r,3)),this.setAttribute(`uv`,new gr(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?ho:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new W,b=new W,x=new W}l||(p=0,u=0,d=0,f=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!uo.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];uo.isClockWise(t)&&(w[e]=t.reverse())}}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||V(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new U(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new U(r/a,i/a)}let ee=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),ee[e]=A(D[e],D[n],D[r]);let j=[],te,M=ee.concat();for(let e=0,t=E;e<t;e++){let t=w[e];te=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),te[e]=A(t[e],t[r],t[i]);j.push(te),M=M.concat(te)}let ne;if(p===0)ne=uo.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],ee[t],a);se(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];te=j[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],te[e],a);se(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}ne=uo.triangulateShape(e,t)}let N=ne.length,re=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],M[e],re):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),se(x.x,x.y,x.z)):se(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],M[t],re):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),se(x.x,x.y,x.z)):se(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],ee[e],r);se(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];te=j[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],te[e],r);_?se(i.x,i.y+g[s-1].y,g[s-1].x+n):se(i.x,i.y,c+n)}}}ie(),ae();function ie(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<N;e++){let n=ne[e];ce(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<N;e++){let n=ne[e];ce(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<N;e++){let t=ne[e];ce(t[2],t[1],t[0])}for(let e=0;e<N;e++){let t=ne[e];ce(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)}function ae(){let e=r.length/3,t=0;oe(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];oe(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}function oe(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);le(t+r+n,t+i+n,t+i+a,t+r+a)}}}function se(e,t,n){a.push(e),a.push(t),a.push(n)}function ce(e,t,i){P(e),P(t),P(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);ue(o[0]),ue(o[1]),ue(o[2])}function le(e,t,i,a){P(e),P(t),P(a),P(t),P(i),P(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);ue(s[0]),ue(s[1]),ue(s[3]),ue(s[1]),ue(s[2]),ue(s[3])}function P(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function ue(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return go(t,n,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Ea[i.type]().fromJSON(i)),new e(r,t.options)}},ho={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new U(a,o),new U(s,c),new U(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new U(o,1-c),new U(l,1-d),new U(f,1-m),new U(h,1-_)]:[new U(s,1-c),new U(u,1-d),new U(p,1-m),new U(g,1-_)]}};function go(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var _o=class e extends Qi{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},vo=class e extends Or{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new gr(p,3)),this.setAttribute(`normal`,new gr(m,3)),this.setAttribute(`uv`,new gr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},yo=class e extends Or{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new W,p=new U;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new gr(s,3)),this.setAttribute(`normal`,new gr(c,3)),this.setAttribute(`uv`,new gr(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},bo=class e extends Or{constructor(e=new ka([new U(0,.5),new U(-.5,-.5),new U(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new gr(r,3)),this.setAttribute(`normal`,new gr(i,3)),this.setAttribute(`uv`,new gr(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;uo.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];uo.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=uo.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return xo(t,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}};function xo(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}var So=class e extends Or{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new W,f=new W,p=new W;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new gr(c,3)),this.setAttribute(`normal`,new gr(l,3)),this.setAttribute(`uv`,new gr(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function Co(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(To(i))i.isRenderTargetTexture?(B(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(To(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function wo(e){let t={};for(let n=0;n<e.length;n++){let r=Co(e[n]);for(let e in r)t[e]=r[e]}return t}function To(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Eo(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Do(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Pt.workingColorSpace}var Oo={clone:Co,merge:wo},ko=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ao=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,jo=class extends Rr{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ko,this.fragmentShader=Ao,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Co(e.uniforms),this.uniformsGroups=Eo(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new Mn().setHex(r.value);break;case`v2`:this.uniforms[n].value=new U().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new W().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Gt().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new G().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Xt().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Mo=class extends jo{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},No=class extends Rr{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new Mn(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Mn(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new U(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new sn,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Po=class extends Rr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=Le,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Fo=class extends Rr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Io(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Lo(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var Ro=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},zo=class extends Ro{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Fe,endingEnd:Fe}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ie:i=e,o=2*t-n;break;case L:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case Ie:a=e,s=2*n-t;break;case L:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Bo=class extends Ro{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Vo=class extends Ro{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Ho=class extends Ro{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Go(n,t,g,y,r);i[p]=Uo(x,o,_,b,m)}return i}};function Uo(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Wo(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Go(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Uo(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Wo(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Ko=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Io(t,this.TimeBufferType),this.values=Io(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Io(e.times,Array),values:Io(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Lo(e.settings)&&(n.settings={inTangents:Io(e.settings.inTangents,Array),outTangents:Io(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Vo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Bo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new zo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Ho(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Me:t=this.InterpolantFactoryMethodDiscrete;break;case Ne:t=this.InterpolantFactoryMethodLinear;break;case I:t=this.InterpolantFactoryMethodSmooth;break;case Pe:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return B(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Me;case this.InterpolantFactoryMethodLinear:return Ne;case this.InterpolantFactoryMethodSmooth:return I;case this.InterpolantFactoryMethodBezier:return Pe}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;Lo(this.settings)&&(qo(this.settings.inTangents,e),qo(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Lo(this.settings)&&(Jo(this.settings.inTangents,e),Jo(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(V(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(V(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){V(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){V(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&We(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){V(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===I,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,Lo(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function qo(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function Jo(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Ko.prototype.ValueTypeName=``,Ko.prototype.TimeBufferType=Float32Array,Ko.prototype.ValueBufferType=Float32Array,Ko.prototype.DefaultInterpolation=Ne;var Yo=class extends Ko{constructor(e,t,n){super(e,t,n)}};Yo.prototype.ValueTypeName=`bool`,Yo.prototype.ValueBufferType=Array,Yo.prototype.DefaultInterpolation=Me,Yo.prototype.InterpolantFactoryMethodLinear=void 0,Yo.prototype.InterpolantFactoryMethodSmooth=void 0;var Xo=class extends Ko{constructor(e,t,n,r){super(e,t,n,r)}};Xo.prototype.ValueTypeName=`color`;var Zo=class extends Ko{constructor(e,t,n,r){super(e,t,n,r)}};Zo.prototype.ValueTypeName=`number`;var Qo=class extends Ro{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Dt.slerpFlat(i,0,a,c-o,a,c,s);return i}},$o=class extends Ko{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Qo(this.times,this.values,this.getValueSize(),e)}};$o.prototype.ValueTypeName=`quaternion`,$o.prototype.InterpolantFactoryMethodSmooth=void 0;var es=class extends Ko{constructor(e,t,n){super(e,t,n)}};es.prototype.ValueTypeName=`string`,es.prototype.ValueBufferType=Array,es.prototype.DefaultInterpolation=Me,es.prototype.InterpolantFactoryMethodLinear=void 0,es.prototype.InterpolantFactoryMethodSmooth=void 0;var ts=class extends Ko{constructor(e,t,n,r){super(e,t,n,r)}};ts.prototype.ValueTypeName=`vector`;var ns={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(rs(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!rs(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function rs(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var is=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},as=class{constructor(e){this.manager=e===void 0?is:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};as.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var os=new WeakMap,ss=class extends as{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=ns.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=os.get(a);e===void 0&&(e=[],os.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=Ge(`img`);function s(){l(),t&&t(this);let n=os.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}os.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),ns.remove(`image:${e}`);let n=os.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}os.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),ns.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},cs=class extends as{constructor(e){super(e)}load(e,t,n,r){let i=new Wt,a=new ss(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},ls=class extends wn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new Mn(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},us=new Xt,ds=new W,fs=new W,ps=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new U(512,512),this.mapType=l,this.map=null,this.mapPass=null,this.matrix=new Xt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ni,this._frameExtents=new U(1,1),this._viewportCount=1,this._viewports=[new Gt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;ds.setFromMatrixPosition(e.matrixWorld),t.position.copy(ds),fs.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(fs),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){us.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(us,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(us)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ms=new W,hs=new Dt,gs=new W,_s=class extends wn{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Xt,this.projectionMatrix=new Xt,this.projectionMatrixInverse=new Xt,this.coordinateSystem=He,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ms,hs,gs),gs.x===1&&gs.y===1&&gs.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ms,hs,gs.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(ms,hs,gs),gs.x===1&&gs.y===1&&gs.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ms,hs,gs.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},vs=new W,ys=new U,bs=new U,xs=class extends _s{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=rt*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(nt*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return rt*2*Math.atan(Math.tan(nt*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){vs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(vs.x,vs.y).multiplyScalar(-e/vs.z),vs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(vs.x,vs.y).multiplyScalar(-e/vs.z)}getViewSize(e,t){return this.getViewBounds(e,ys,bs),t.subVectors(bs,ys)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(nt*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Ss=class extends ps{constructor(){super(new xs(90,1,.5,500)),this.isPointLightShadow=!0}},Cs=class extends ls{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new Ss}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},ws=class extends _s{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ts=class extends ps{constructor(){super(new ws(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Es=class extends ls{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(wn.DEFAULT_UP),this.updateMatrix(),this.target=new wn,this.shadow=new Ts}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Ds=class extends ls{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type=`AmbientLight`}},Os=-90,ks=1,As=class extends wn{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new xs(Os,ks,e,t);r.layers=this.layers,this.add(r);let i=new xs(Os,ks,e,t);i.layers=this.layers,this.add(i);let a=new xs(Os,ks,e,t);a.layers=this.layers,this.add(a);let o=new xs(Os,ks,e,t);o.layers=this.layers,this.add(o);let s=new xs(Os,ks,e,t);s.layers=this.layers,this.add(s);let c=new xs(Os,ks,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},js=class extends xs{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Ms=`\\[\\]\\.:\\/`,Ns=RegExp(`[\\[\\]\\.:\\/]`,`g`),Ps=`[^\\[\\]\\.:\\/]`,Fs=`[^`+Ms.replace(`\\.`,``)+`]`,Is=`((?:WC+[\\/:])*)`.replace(`WC`,Ps),Ls=`(WCOD+)?`.replace(`WCOD`,Fs),Rs=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Ps),zs=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Ps),Bs=RegExp(`^`+Is+Ls+Rs+zs+`$`),Vs=[`material`,`materials`,`bones`,`map`],Hs=class{constructor(e,t,n){let r=n||Us.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Us=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Ns,``)}static parseTrackName(e){let t=Bs.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Vs.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){B(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){V(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){V(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){V(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){V(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){V(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;V(`PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Us.Composite=Hs,Us.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Us.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Us.prototype.GetterByBindingType=[Us.prototype._getValue_direct,Us.prototype._getValue_array,Us.prototype._getValue_arrayElement,Us.prototype._getValue_toArray],Us.prototype.SetterByBindingTypeAndVersioning=[[Us.prototype._setValue_direct,Us.prototype._setValue_direct_setNeedsUpdate,Us.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Us.prototype._setValue_array,Us.prototype._setValue_array_setNeedsUpdate,Us.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Us.prototype._setValue_arrayElement,Us.prototype._setValue_arrayElement_setNeedsUpdate,Us.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Us.prototype._setValue_fromArray,Us.prototype._setValue_fromArray_setNeedsUpdate,Us.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ws=new Xt,Gs=class{constructor(e,t,n=0,r=1/0){this.ray=new ai(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new cn,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):V(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return Ws.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Ws),this}intersectObject(e,t=!0,n=[]){return qs(e,this,n,t),n.sort(Ks),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)qs(e[r],this,n,t);return n.sort(Ks),n}};function Ks(e,t){return e.distance-t.distance}function qs(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)qs(r[e],t,n,!0)}}(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});function Js(e,t,n,r){let i=Ys(r);switch(n){case S:return e*t;case D:return e*t/i.components*i.byteLength;case O:return e*t/i.components*i.byteLength;case k:return e*t*2/i.components*i.byteLength;case A:return e*t*2/i.components*i.byteLength;case C:return e*t*3/i.components*i.byteLength;case w:return e*t*4/i.components*i.byteLength;case ee:return e*t*4/i.components*i.byteLength;case j:case te:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case M:case ne:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case re:case ae:return Math.max(e,16)*Math.max(t,8)/4;case N:case ie:return Math.max(e,8)*Math.max(t,8)/2;case oe:case se:case le:case P:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ce:case ue:case de:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case fe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case pe:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case me:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case he:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case F:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case ge:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case _e:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case ve:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case ye:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case be:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case xe:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Se:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Ce:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case we:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Te:case Ee:case De:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Oe:case ke:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Ae:case je:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Ys(e){switch(e){case l:case u:return{byteLength:1,components:1};case f:case d:case g:return{byteLength:2,components:1};case _:case v:return{byteLength:2,components:4};case m:case p:case h:return{byteLength:4,components:1};case b:case x:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?B(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function Xs(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Zs(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var Qs={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},q={common:{diffuse:{value:new Mn(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new G},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new G}},envmap:{envMap:{value:null},envMapRotation:{value:new G},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new G}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new G}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new G},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new G},normalScale:{value:new U(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new G},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new G}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new G}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new G}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Mn(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Mn(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0},uvTransform:{value:new G}},sprite:{diffuse:{value:new Mn(16777215)},opacity:{value:1},center:{value:new U(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new G},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0}}},$s={basic:{uniforms:wo([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.fog]),vertexShader:Qs.meshbasic_vert,fragmentShader:Qs.meshbasic_frag},lambert:{uniforms:wo([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.fog,q.lights,{emissive:{value:new Mn(0)},envMapIntensity:{value:1}}]),vertexShader:Qs.meshlambert_vert,fragmentShader:Qs.meshlambert_frag},phong:{uniforms:wo([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.fog,q.lights,{emissive:{value:new Mn(0)},specular:{value:new Mn(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Qs.meshphong_vert,fragmentShader:Qs.meshphong_frag},standard:{uniforms:wo([q.common,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.roughnessmap,q.metalnessmap,q.fog,q.lights,{emissive:{value:new Mn(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qs.meshphysical_vert,fragmentShader:Qs.meshphysical_frag},toon:{uniforms:wo([q.common,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.gradientmap,q.fog,q.lights,{emissive:{value:new Mn(0)}}]),vertexShader:Qs.meshtoon_vert,fragmentShader:Qs.meshtoon_frag},matcap:{uniforms:wo([q.common,q.bumpmap,q.normalmap,q.displacementmap,q.fog,{matcap:{value:null}}]),vertexShader:Qs.meshmatcap_vert,fragmentShader:Qs.meshmatcap_frag},points:{uniforms:wo([q.points,q.fog]),vertexShader:Qs.points_vert,fragmentShader:Qs.points_frag},dashed:{uniforms:wo([q.common,q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qs.linedashed_vert,fragmentShader:Qs.linedashed_frag},depth:{uniforms:wo([q.common,q.displacementmap]),vertexShader:Qs.depth_vert,fragmentShader:Qs.depth_frag},normal:{uniforms:wo([q.common,q.bumpmap,q.normalmap,q.displacementmap,{opacity:{value:1}}]),vertexShader:Qs.meshnormal_vert,fragmentShader:Qs.meshnormal_frag},sprite:{uniforms:wo([q.sprite,q.fog]),vertexShader:Qs.sprite_vert,fragmentShader:Qs.sprite_frag},background:{uniforms:{uvTransform:{value:new G},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qs.background_vert,fragmentShader:Qs.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new G}},vertexShader:Qs.backgroundCube_vert,fragmentShader:Qs.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qs.cube_vert,fragmentShader:Qs.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qs.equirect_vert,fragmentShader:Qs.equirect_frag},distance:{uniforms:wo([q.common,q.displacementmap,{referencePosition:{value:new W},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qs.distance_vert,fragmentShader:Qs.distance_frag},shadow:{uniforms:wo([q.lights,q.fog,{color:{value:new Mn(0)},opacity:{value:1}}]),vertexShader:Qs.shadow_vert,fragmentShader:Qs.shadow_frag}};$s.physical={uniforms:wo([$s.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new G},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new G},clearcoatNormalScale:{value:new U(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new G},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new G},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new G},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new G},sheen:{value:0},sheenColor:{value:new Mn(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new G},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new G},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new G},transmissionSamplerSize:{value:new U},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new G},attenuationDistance:{value:0},attenuationColor:{value:new Mn(0)},specularColor:{value:new Mn(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new G},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new G},anisotropyVector:{value:new U},anisotropyMap:{value:null},anisotropyMapTransform:{value:new G}}]),vertexShader:Qs.meshphysical_vert,fragmentShader:Qs.meshphysical_frag};var ec={r:0,b:0,g:0},tc=new Xt,nc=new G;nc.set(-1,0,0,0,1,0,0,0,1);function rc(e,t,n,r,i,a){let o=new Mn(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new K(new Ji(1,1,1),new jo({name:`BackgroundCubeMaterial`,uniforms:Co($s.backgroundCube.uniforms),vertexShader:$s.backgroundCube.vertexShader,fragmentShader:$s.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(tc.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(nc),l.material.toneMapped=Pt.getTransfer(i.colorSpace)!==ze,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new K(new vo(2,2),new jo({name:`BackgroundMaterial`,uniforms:Co($s.background.uniforms),vertexShader:$s.background.vertexShader,fragmentShader:$s.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Pt.getTransfer(i.colorSpace)!==ze,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(ec,Do(e)),n.buffers.color.setClear(ec.r,ec.g,ec.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function ic(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function ac(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function oc(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(B(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&B(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&B(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function sc(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Ir,s=new G,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var cc=class extends qt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Ui(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Ji(5,5,5),i=new jo({name:`CubemapFromEquirect`,uniforms:Co(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new K(r,i),s=t.minFilter;return t.minFilter===1008&&(t.minFilter=o),new As(1,10,this).update(e,a),t.minFilter=s,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},lc=256,uc=3,dc=20,fc=256,pc=16,mc=3,hc=new W,gc=new Mn,_c=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new As(1,10,null),this._boxMesh=new K(new Ji(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=hc}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(gc));let h=new As(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=wc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Cc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(lc,xt(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?lc:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=vc(e,!1,!1),n=Math.log2(e)-uc;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=vc(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=wc()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Cc()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=bc(),this._integrationMaterial=xc());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/pc);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-mc)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(fc*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Sc());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function vc(e,t,n){return new cc(e,{minFilter:c,generateMipmaps:t,type:g,colorSpace:R,depthBuffer:n})}function yc(e,t,n){return new jo({name:e,uniforms:t,vertexShader:Qs.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function bc(){return yc(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${fc}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function xc(){return yc(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:pc}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Sc(){return yc(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${dc}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Cc(){return yc(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function wc(){return yc(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Tc(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new cc(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new _c(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new _c(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Ec(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Xe(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Dc(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?hr:mr)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function Oc(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function kc(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:V(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Ac(e,t,n){let r=new WeakMap,i=new Gt;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let g=new Float32Array(p*m*4*u),_=new Jt(g,p,m,u);_.type=h,_.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),g[d+s+0]=i.x,g[d+s+1]=i.y,g[d+s+2]=i.z,g[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),g[d+s+4]=i.x,g[d+s+5]=i.y,g[d+s+6]=i.z,g[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),g[d+s+8]=i.x,g[d+s+9]=i.y,g[d+s+10]=i.z,g[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:_,size:new U(p,m)},r.set(o,d);function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function jc(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var Mc={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Nc(e,t,n,r,i,a){let o=new qt(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new Or;u.setAttribute(`position`,new gr([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new gr([0,2,0,0,2,0],2));let d=new Mo({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new K(u,d),p=new ws(-1,1,1,-1,0,1),m=null,h=null,_=!1,v,b=null,x=[],S=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<x.length;n++){let r=x[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){x=e,S=x.length>0&&x[0].isRenderPass===!0;let t=o.width,n=o.height;x.length>0&&s===null&&(s=new qt(t,n,{type:g,depthBuffer:!1,stencilBuffer:!1}),c=new qt(t,n,{type:g,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&x.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Gi(t,n),a===!0&&(l.format=E,l.type=y)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<x.length;e++){let i=x[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(_||e.toneMapping===0&&x.length===0)return!1;if(b=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return S===!1&&e.setRenderTarget(o),v=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return S},this.end=function(e,t){e.toneMapping=v,_=!0;let n=o,r=s;for(let i=0;i<x.length;i++){let a=x[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Pt.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=Mc[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(b),e.render(f,p),b=null,_=!1},this.isCompositing=function(){return _},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var Pc=new Wt,Fc=new Gi(1,1),Ic=new Ki(1),Lc=new Jt,Rc=new Yt,zc=new Ui,Bc=[],Vc=[],Hc=new Float32Array(16),Uc=new Float32Array(9),Wc=new Float32Array(4);function Gc(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Bc[i];if(a===void 0&&(a=new Float32Array(i),Bc[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Kc(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function qc(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Jc(e,t){let n=Vc[t];n===void 0&&(n=new Int32Array(t),Vc[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Yc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Xc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Kc(n,t))return;e.uniform2fv(this.addr,t),qc(n,t)}}function Zc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Kc(n,t))return;e.uniform3fv(this.addr,t),qc(n,t)}}function Qc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Kc(n,t))return;e.uniform4fv(this.addr,t),qc(n,t)}}function $c(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Kc(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),qc(n,t)}else{if(Kc(n,r))return;Wc.set(r),e.uniformMatrix2fv(this.addr,!1,Wc),qc(n,r)}}function el(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Kc(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),qc(n,t)}else{if(Kc(n,r))return;Uc.set(r),e.uniformMatrix3fv(this.addr,!1,Uc),qc(n,r)}}function tl(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Kc(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),qc(n,t)}else{if(Kc(n,r))return;Hc.set(r),e.uniformMatrix4fv(this.addr,!1,Hc),qc(n,r)}}function nl(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function rl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Kc(n,t))return;e.uniform2iv(this.addr,t),qc(n,t)}}function il(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Kc(n,t))return;e.uniform3iv(this.addr,t),qc(n,t)}}function al(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Kc(n,t))return;e.uniform4iv(this.addr,t),qc(n,t)}}function ol(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function sl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Kc(n,t))return;e.uniform2uiv(this.addr,t),qc(n,t)}}function cl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Kc(n,t))return;e.uniform3uiv(this.addr,t),qc(n,t)}}function ll(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Kc(n,t))return;e.uniform4uiv(this.addr,t),qc(n,t)}}function ul(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function dl(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?ul(Fc):Pc,n.setTexture2D(t||a,i)}function fl(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Rc,i)}function pl(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?ul(Ic):zc,n.setTextureCube(t||a,i)}function ml(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Lc,i)}function hl(e){switch(e){case 5126:return Yc;case 35664:return Xc;case 35665:return Zc;case 35666:return Qc;case 35674:return $c;case 35675:return el;case 35676:return tl;case 5124:case 35670:return nl;case 35667:case 35671:return rl;case 35668:case 35672:return il;case 35669:case 35673:return al;case 5125:return ol;case 36294:return sl;case 36295:return cl;case 36296:return ll;case 35678:case 36198:case 36298:case 36306:case 35682:return dl;case 35679:case 36299:case 36307:return fl;case 35680:case 36300:case 36308:case 36293:return pl;case 36289:case 36303:case 36311:case 36292:return ml}}function gl(e,t){e.uniform1fv(this.addr,t)}function _l(e,t){let n=Gc(t,this.size,2);e.uniform2fv(this.addr,n)}function vl(e,t){let n=Gc(t,this.size,3);e.uniform3fv(this.addr,n)}function yl(e,t){let n=Gc(t,this.size,4);e.uniform4fv(this.addr,n)}function bl(e,t){let n=Gc(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function xl(e,t){let n=Gc(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Sl(e,t){let n=Gc(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Cl(e,t){e.uniform1iv(this.addr,t)}function wl(e,t){e.uniform2iv(this.addr,t)}function Tl(e,t){e.uniform3iv(this.addr,t)}function El(e,t){e.uniform4iv(this.addr,t)}function Dl(e,t){e.uniform1uiv(this.addr,t)}function Ol(e,t){e.uniform2uiv(this.addr,t)}function kl(e,t){e.uniform3uiv(this.addr,t)}function Al(e,t){e.uniform4uiv(this.addr,t)}function jl(e,t,n){let r=this.cache,i=t.length,a=Jc(n,i);Kc(r,a)||(e.uniform1iv(this.addr,a),qc(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?ul(Fc):Pc;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Ml(e,t,n){let r=this.cache,i=t.length,a=Jc(n,i);Kc(r,a)||(e.uniform1iv(this.addr,a),qc(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Rc,a[e])}function Nl(e,t,n){let r=this.cache,i=t.length,a=Jc(n,i);Kc(r,a)||(e.uniform1iv(this.addr,a),qc(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?ul(Ic):zc;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Pl(e,t,n){let r=this.cache,i=t.length,a=Jc(n,i);Kc(r,a)||(e.uniform1iv(this.addr,a),qc(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Lc,a[e])}function Fl(e){switch(e){case 5126:return gl;case 35664:return _l;case 35665:return vl;case 35666:return yl;case 35674:return bl;case 35675:return xl;case 35676:return Sl;case 5124:case 35670:return Cl;case 35667:case 35671:return wl;case 35668:case 35672:return Tl;case 35669:case 35673:return El;case 5125:return Dl;case 36294:return Ol;case 36295:return kl;case 36296:return Al;case 35678:case 36198:case 36298:case 36306:case 35682:return jl;case 35679:case 36299:case 36307:return Ml;case 35680:case 36300:case 36308:case 36293:return Nl;case 36289:case 36303:case 36311:case 36292:return Pl}}var Il=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=hl(t.type)}},Ll=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Fl(t.type)}},Rl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},zl=/(\w+)(\])?(\[|\.)?/g;function Bl(e,t){e.seq.push(t),e.map[t.id]=t}function Vl(e,t,n){let r=e.name,i=r.length;for(zl.lastIndex=0;;){let a=zl.exec(r),o=zl.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Bl(n,l===void 0?new Il(s,e,t):new Ll(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Rl(s),Bl(n,e)),n=e}}}var Hl=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Vl(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Ul(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Wl=37297,Gl=0;function Kl(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var ql=new G;function Jl(e){Pt._getMatrix(ql,Pt.workingColorSpace,e);let t=`mat3( ${ql.elements.map(e=>e.toFixed(4))} )`;switch(Pt.getTransfer(e)){case z:return[t,`LinearTransferOETF`];case ze:return[t,`sRGBTransferOETF`];default:return B(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Yl(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Kl(e.getShaderSource(t),r)}return i}function Xl(e,t){let n=Jl(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var Zl={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Ql(e,t){let n=Zl[t];return n===void 0?(B(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var $l=new W;function eu(){return Pt.getLuminanceCoefficients($l),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${$l.x.toFixed(4)}, ${$l.y.toFixed(4)}, ${$l.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function tu(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(iu).join(`
`)}function nu(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function ru(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function iu(e){return e!==``}function au(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function ou(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var su=/^[ \t]*#include +<([\w\d./]+)>/gm;function cu(e){return e.replace(su,lu)}function lu(e,t){let n=Qs[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return cu(n)}var uu=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function du(e){return e.replace(uu,fu)}function fu(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function pu(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var mu={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function hu(e){return mu[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var gu={302:`ENVMAP_MODE_REFRACTION`};function _u(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:gu[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var vu={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function yu(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:vu[e.combine]||`ENVMAP_BLENDING_NONE`}function bu(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=hu(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=_u(n),d=yu(n),f=tu(n),p=nu(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(iu).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(iu).join(`
`),g.length>0&&(g+=`
`)):(h=[pu(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(iu).join(`
`),g=[pu(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Qs.tonemapping_pars_fragment,n.toneMapping===0?``:Ql(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Qs.colorspace_pars_fragment,Xl(`linearToOutputTexel`,n.outputColorSpace),eu(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(iu).join(`
`)),o=cu(o),o=au(o,n),o=ou(o,n),s=cu(s),s=au(s,n),s=ou(s,n),o=du(o),s=du(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=Ul(i,i.VERTEX_SHADER,v),x=Ul(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=Yl(i,b,`vertex`),n=Yl(i,x,`fragment`);V(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):B(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new Hl(i,m),w=ru(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,Wl)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Gl++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var xu=0,Su=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Cu(e),t.set(e,n)),n}},Cu=class{constructor(e){this.id=xu++,this.code=e,this.usedTimes=0}};function wu(e){return e===1030||e===37490||e===36285}function Tu(e,t,n,r,i,a){let o=new cn,s=new Su,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&B(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=$s[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),j=m.isInstancedMesh===!0,te=m.isBatchedMesh===!0,M=!!i.map,ne=!!i.matcap,N=!!b,re=N&&b.isPMREMTexture===!0,ie=!!i.aoMap,ae=!!i.lightMap,oe=!!i.bumpMap&&i.wireframe===!1,se=!!i.normalMap,ce=!!i.displacementMap,le=!!i.emissiveMap,P=!!i.metalnessMap,ue=!!i.roughnessMap,de=i.anisotropy>0,fe=i.clearcoat>0,pe=i.diffuseRoughness>0,me=i.dispersion>0,he=i.retroreflectivity>0,F=i.iridescence>0,ge=i.sheen>0,_e=i.transmission>0,ve=de&&!!i.anisotropyMap,ye=fe&&!!i.clearcoatMap,be=fe&&!!i.clearcoatNormalMap,xe=fe&&!!i.clearcoatRoughnessMap,Se=pe&&!!i.diffuseRoughnessMap,Ce=F&&!!i.iridescenceMap,we=F&&!!i.iridescenceThicknessMap,Te=ge&&!!i.sheenColorMap,Ee=ge&&!!i.sheenRoughnessMap,De=!!i.specularMap,Oe=!!i.specularColorMap,ke=!!i.specularIntensityMap,Ae=_e&&!!i.transmissionMap,je=_e&&!!i.thicknessMap,Me=!!i.gradientMap,Ne=!!i.alphaMap,I=i.alphaTest>0,Pe=!!i.alphaHash,Fe=!!i.extensions,Ie=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Ie=e.toneMapping);let L=re?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Le={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:te,batchingColor:te&&m._colorsTexture!==null,instancing:j,instancingColor:j&&m.instanceColor!==null,instancingMorph:j&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Pt.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:M,matcap:ne,envMap:N,envMapMode:N&&b.mapping,envMapPMREM:re,envMapMaxLod:re?L.length-1:null,envMapSize:re?L[0].width:null,aoMap:ie,lightMap:ae,bumpMap:oe,normalMap:se,displacementMap:ce,emissiveMap:le,normalMapObjectSpace:se&&i.normalMapType===1,normalMapTangentSpace:se&&i.normalMapType===0,packedNormalMap:se&&i.normalMapType===0&&wu(i.normalMap.format),metalnessMap:P,roughnessMap:ue,anisotropy:de,anisotropyMap:ve,clearcoat:fe,clearcoatMap:ye,clearcoatNormalMap:be,clearcoatRoughnessMap:xe,diffuseRoughness:pe,diffuseRoughnessMap:Se,dispersion:me,retroreflection:he,iridescence:F,iridescenceMap:Ce,iridescenceThicknessMap:we,sheen:ge,sheenColorMap:Te,sheenRoughnessMap:Ee,specularMap:De,specularColorMap:Oe,specularIntensityMap:ke,transmission:_e,transmissionMap:Ae,thicknessMap:je,gradientMap:Me,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Ne,alphaTest:I,alphaHash:Pe,combine:i.combine,mapUv:M&&p(i.map.channel),aoMapUv:ie&&p(i.aoMap.channel),lightMapUv:ae&&p(i.lightMap.channel),bumpMapUv:oe&&p(i.bumpMap.channel),normalMapUv:se&&p(i.normalMap.channel),displacementMapUv:ce&&p(i.displacementMap.channel),emissiveMapUv:le&&p(i.emissiveMap.channel),metalnessMapUv:P&&p(i.metalnessMap.channel),roughnessMapUv:ue&&p(i.roughnessMap.channel),anisotropyMapUv:ve&&p(i.anisotropyMap.channel),clearcoatMapUv:ye&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:be&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:xe&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Se&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Ce&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:we&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Te&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Ee&&p(i.sheenRoughnessMap.channel),specularMapUv:De&&p(i.specularMap.channel),specularColorMapUv:Oe&&p(i.specularColorMap.channel),specularIntensityMapUv:ke&&p(i.specularIntensityMap.channel),transmissionMapUv:Ae&&p(i.transmissionMap.channel),thicknessMapUv:je&&p(i.thicknessMap.channel),alphaMapUv:Ne&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(se||de),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(M||Ne),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&se===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ee,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Ie,decodeVideoTexture:M&&i.map.isVideoTexture===!0&&Pt.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:le&&i.emissiveMap.isVideoTexture===!0&&Pt.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Fe&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Fe&&i.extensions.multiDraw===!0||te)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Le.vertexUv1s=c.has(1),Le.vertexUv2s=c.has(2),Le.vertexUv3s=c.has(3),c.clear(),Le}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=$s[t];n=Oo.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new bu(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function Eu(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Du(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Ou(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function ku(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Du),r.length>1&&r.sort(t||Ou),i.length>1&&i.sort(t||Ou)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Au(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new ku,e.set(t,[i])):n>=r.length?(i=new ku,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function ju(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new W,color:new Mn};break;case`SpotLight`:n={position:new W,direction:new W,color:new Mn,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new W,color:new Mn,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new W,skyColor:new Mn,groundColor:new Mn};break;case`RectAreaLight`:n={color:new Mn,position:new W,halfWidth:new W,halfHeight:new W}}return e[t.id]=n,n}}}function Mu(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Nu=0;function Pu(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Fu(e){let t=new ju,n=Mu(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new W);let i=new W,a=new Xt,o=new Xt;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Pu);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=q.LTC_FLOAT_1,r.rectAreaLTC2=q.LTC_FLOAT_2):(r.rectAreaLTC1=q.LTC_HALF_1,r.rectAreaLTC2=q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Nu++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Iu(e){let t=new Fu(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function Lu(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Iu(e),t.set(n,[a])):r>=i.length?(a=new Iu(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var Ru=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,zu=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Bu=[new W(1,0,0),new W(-1,0,0),new W(0,1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1)],Vu=[new W(0,-1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1),new W(0,-1,0),new W(0,-1,0)],Hu=new Xt,Uu=new W,Wu=new W;function Gu(e,t,n){let i=new Ni,a=new U,s=new U,c=new Gt,l=new Po,u=new Fo,d={},f=n.maxTextureSize,p={0:1,1:0,2:2},_=new jo({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new U},radius:{value:4}},vertexShader:Ru,fragmentShader:zu}),v=_.clone();v.defines.HORIZONTAL_PASS=1;let y=new Or;y.setAttribute(`position`,new pr(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new K(y,_),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let S=this.type;this.render=function(t,n,l){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||t.length===0)return;this.type===2&&(B(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),_=e.state;_.setBlending(0),_.buffers.depth.getReversed()===!0?_.buffers.color.setClear(0,0,0,0):_.buffers.color.setClear(1,1,1,1),_.buffers.depth.setTest(!0),_.setScissorTest(!1);let v=S!==this.type;v&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let u=0,d=t.length;u<d;u++){let d=t[u],p=d.shadow;if(p===void 0){B(`WebGLShadowMap:`,d,`has no shadow.`);continue}if(p.autoUpdate===!1&&p.needsUpdate===!1)continue;a.copy(p.mapSize);let y=p.getFrameExtents();a.multiply(y),s.copy(p.mapSize),(a.x>f||a.y>f)&&(a.x>f&&(s.x=Math.floor(f/y.x),a.x=s.x*y.x,p.mapSize.x=s.x),a.y>f&&(s.y=Math.floor(f/y.y),a.y=s.y*y.y,p.mapSize.y=s.y));let b=e.state.buffers.depth.getReversed();if(p.camera._reversedDepth=b,p.map===null||v===!0){if(p.map!==null&&(p.map.depthTexture!==null&&(p.map.depthTexture.dispose(),p.map.depthTexture=null),p.map.dispose()),this.type===3){if(d.isPointLight){B(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}p.map=new qt(a.x,a.y,{format:k,type:g,minFilter:o,magFilter:o,generateMipmaps:!1}),p.map.texture.name=d.name+`.shadowMap`,p.map.depthTexture=new Gi(a.x,a.y,h),p.map.depthTexture.name=d.name+`.shadowMapDepth`,p.map.depthTexture.format=T,p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=r,p.map.depthTexture.magFilter=r}else d.isPointLight?(p.map=new cc(a.x),p.map.depthTexture=new Ki(a.x,m)):(p.map=new qt(a.x,a.y),p.map.depthTexture=new Gi(a.x,a.y,m)),p.map.depthTexture.name=d.name+`.shadowMap`,p.map.depthTexture.format=T,this.type===1?(p.map.depthTexture.compareFunction=b?518:515,p.map.depthTexture.minFilter=o,p.map.depthTexture.magFilter=o):(p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=r,p.map.depthTexture.magFilter=r);p.camera.updateProjectionMatrix()}p.map.isWebGLCubeRenderTarget!==!0&&(p.map.width!==a.x||p.map.height!==a.y)&&p.map.setSize(a.x,a.y);let x=p.map.isWebGLCubeRenderTarget?6:p.getViewportCount();d.isPointLight!==!0&&p.updateMatrices(d,l);let S=p.camera.layers.mask&4294967294?p.camera.layers:l.layers;for(let t=0;t<x;t++){let r=p.getCamera(t);if(d.isPointLight){let e=p.camera,n=p.matrix,r=d.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),Uu.setFromMatrixPosition(d.matrixWorld),e.position.copy(Uu),Wu.copy(e.position),Wu.add(Bu[t]),e.up.copy(Vu[t]),e.lookAt(Wu),e.updateMatrixWorld(),n.makeTranslation(-Uu.x,-Uu.y,-Uu.z),Hu.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p._frustum.setFromProjectionMatrix(Hu,e.coordinateSystem,e.reversedDepth)}if(p.map.isWebGLCubeRenderTarget)e.setRenderTarget(p.map,t),e.clear();else{t===0&&(e.setRenderTarget(p.map),e.clear());let n=p.getViewport(t);c.set(s.x*n.x,s.y*n.y,s.x*n.z,s.y*n.w),_.viewport(c)}i=p.getFrustum(t),E(n,l,r,d,S,this.type)}p.isPointLightShadow!==!0&&this.type===3&&C(p,l),p.needsUpdate=!1}S=this.type,x.needsUpdate=!1,e.setRenderTarget(u,d,p)};function C(n,r){let i=t.update(b);_.defines.VSM_SAMPLES!==n.blurSamples&&(_.defines.VSM_SAMPLES=n.blurSamples,v.defines.VSM_SAMPLES=n.blurSamples,_.needsUpdate=!0,v.needsUpdate=!0),n.mapPass===null?n.mapPass=new qt(a.x,a.y,{format:k,type:g}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),_.uniforms.shadow_pass.value=n.map.depthTexture,_.uniforms.resolution.value.set(n.map.width,n.map.height),_.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,i,_,b,null),v.uniforms.shadow_pass.value=n.mapPass.texture,v.uniforms.resolution.value.set(n.map.width,n.map.height),v.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,i,v,b,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?u:l,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,D)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function E(n,r,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(i))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let i=t.update(n),s=n.material;if(Array.isArray(s)){let t=i.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=w(n,d,o,c);n.onBeforeShadow(e,n,r,a,i,t,u),e.renderBufferDirect(a,null,i,t,n,u),n.onAfterShadow(e,n,r,a,i,t,u)}}}else if(s.visible){let t=w(n,s,o,c);n.onBeforeShadow(e,n,r,a,i,t,null),e.renderBufferDirect(a,null,i,t,n,null),n.onAfterShadow(e,n,r,a,i,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)E(l[e],r,a,o,s,c)}function D(e){e.target.removeEventListener(`dispose`,D);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Ku(e,t){function n(){let t=!1,n=new Gt,r=null,i=new Gt(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?P(e.DEPTH_TEST):ue(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=Qe[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?P(e.STENCIL_TEST):ue(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new Mn(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,ee=null,j=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),te=!1,M=0,ne=e.getParameter(e.VERSION);ne.indexOf(`WebGL`)===-1?ne.indexOf(`OpenGL ES`)!==-1&&(M=parseFloat(/^OpenGL ES (\d)/.exec(ne)[1]),te=M>=2):(M=parseFloat(/^WebGL (\d)/.exec(ne)[1]),te=M>=1);let N=null,re={},ie=e.getParameter(e.SCISSOR_BOX),ae=e.getParameter(e.VIEWPORT),oe=new Gt().fromArray(ie),se=new Gt().fromArray(ae);function ce(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let le={};le[e.TEXTURE_2D]=ce(e.TEXTURE_2D,e.TEXTURE_2D,1),le[e.TEXTURE_CUBE_MAP]=ce(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),le[e.TEXTURE_2D_ARRAY]=ce(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),le[e.TEXTURE_3D]=ce(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),P(e.DEPTH_TEST),o.setFunc(3),_e(!1),ve(1),P(e.CULL_FACE),F(0);function P(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function ue(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function de(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function fe(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function pe(t){return h!==t&&(e.useProgram(t),h=t,!0)}let me={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};me[103]=e.MIN,me[104]=e.MAX;let he={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function F(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(ue(e.BLEND),g=!1);else if(g===!1&&(P(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:V(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:V(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:V(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:V(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(me[n],me[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(he[r],he[i],he[o],he[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function ge(t,n){t.side===2?ue(e.CULL_FACE):P(e.CULL_FACE);let r=t.side===1;n&&(r=!r),_e(r),t.blending===1&&t.transparent===!1?F(0):F(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),be(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?P(e.SAMPLE_ALPHA_TO_COVERAGE):ue(e.SAMPLE_ALPHA_TO_COVERAGE)}function _e(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function ve(t){t===0?ue(e.CULL_FACE):(P(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function ye(t){t!==k&&(te&&e.lineWidth(t),k=t)}function be(t,n,r){t?(P(e.POLYGON_OFFSET_FILL),(A!==n||ee!==r)&&(A=n,ee=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):ue(e.POLYGON_OFFSET_FILL)}function xe(t){t?P(e.SCISSOR_TEST):ue(e.SCISSOR_TEST)}function Se(t){t===void 0&&(t=e.TEXTURE0+j-1),N!==t&&(e.activeTexture(t),N=t)}function Ce(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+j-1:N);let i=re[r];i===void 0&&(i={type:void 0,texture:void 0},re[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||le[t]),i.type=t,i.texture=n)}function we(){let t=re[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Te(){try{e.compressedTexImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Ee(){try{e.compressedTexImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function De(){try{e.texSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Oe(){try{e.texSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function ke(){try{e.compressedTexSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Ae(){try{e.compressedTexSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function je(){try{e.texStorage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Me(){try{e.texStorage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Ne(){try{e.texImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function I(){try{e.texImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Pe(t){return d[t]===void 0?e.getParameter(t):d[t]}function Fe(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Ie(t){oe.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),oe.copy(t))}function L(t){se.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),se.copy(t))}function Le(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Re(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function R(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},N=null,re={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new Mn(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,ee=null,oe.set(0,0,e.canvas.width,e.canvas.height),se.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:P,disable:ue,bindFramebuffer:de,drawBuffers:fe,useProgram:pe,setBlending:F,setMaterial:ge,setFlipSided:_e,setCullFace:ve,setLineWidth:ye,setPolygonOffset:be,setScissorTest:xe,activeTexture:Se,bindTexture:Ce,unbindTexture:we,compressedTexImage2D:Te,compressedTexImage3D:Ee,texImage2D:Ne,texImage3D:I,pixelStorei:Fe,getParameter:Pe,updateUBOMapping:Le,uniformBlockBinding:Re,texStorage2D:je,texStorage3D:Me,texSubImage2D:De,texSubImage3D:Oe,compressedTexSubImage2D:ke,compressedTexSubImage3D:Ae,scissor:Ie,viewport:L,reset:R}}function qu(l,u,d,f,p,m,h){let g=u.has(`WEBGL_multisampled_render_to_texture`)?u.get(`WEBGL_multisampled_render_to_texture`):null,_=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),v=new U,y=new WeakMap,b=new Set,x,S=new WeakMap,C=new Set,w=new FinalizationRegistry(e=>C.delete(e)),T=!1;try{T=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function D(e,t){return T?new OffscreenCanvas(e,t):Ge(`canvas`)}function O(e,t,n){let r=1,i=R(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);x===void 0&&(x=D(n,a));let o=t?D(n,a):x;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),B(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&B(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function k(e){return e.generateMipmaps}function A(e){l.generateMipmap(e)}function ee(e){return e.isWebGLCubeRenderTarget?l.TEXTURE_CUBE_MAP:e.isWebGL3DRenderTarget?l.TEXTURE_3D:e.isWebGLArrayRenderTarget||e.isCompressedArrayTexture?l.TEXTURE_2D_ARRAY:l.TEXTURE_2D}function j(e,t,n,r,i,a=!1){if(e!==null){if(l[e]!==void 0)return l[e];B(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+e+`'`)}let o;r&&(o=u.get(`EXT_texture_norm16`),o||B(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let s=t;if(t===l.RED&&(n===l.FLOAT&&(s=l.R32F),n===l.HALF_FLOAT&&(s=l.R16F),n===l.UNSIGNED_BYTE&&(s=l.R8),n===l.UNSIGNED_SHORT&&o&&(s=o.R16_EXT),n===l.SHORT&&o&&(s=o.R16_SNORM_EXT)),t===l.RED_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.R8UI),n===l.UNSIGNED_SHORT&&(s=l.R16UI),n===l.UNSIGNED_INT&&(s=l.R32UI),n===l.BYTE&&(s=l.R8I),n===l.SHORT&&(s=l.R16I),n===l.INT&&(s=l.R32I)),t===l.RG&&(n===l.FLOAT&&(s=l.RG32F),n===l.HALF_FLOAT&&(s=l.RG16F),n===l.UNSIGNED_BYTE&&(s=l.RG8),n===l.UNSIGNED_SHORT&&o&&(s=o.RG16_EXT),n===l.SHORT&&o&&(s=o.RG16_SNORM_EXT)),t===l.RG_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.RG8UI),n===l.UNSIGNED_SHORT&&(s=l.RG16UI),n===l.UNSIGNED_INT&&(s=l.RG32UI),n===l.BYTE&&(s=l.RG8I),n===l.SHORT&&(s=l.RG16I),n===l.INT&&(s=l.RG32I)),t===l.RGB_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.RGB8UI),n===l.UNSIGNED_SHORT&&(s=l.RGB16UI),n===l.UNSIGNED_INT&&(s=l.RGB32UI),n===l.BYTE&&(s=l.RGB8I),n===l.SHORT&&(s=l.RGB16I),n===l.INT&&(s=l.RGB32I)),t===l.RGBA_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.RGBA8UI),n===l.UNSIGNED_SHORT&&(s=l.RGBA16UI),n===l.UNSIGNED_INT&&(s=l.RGBA32UI),n===l.BYTE&&(s=l.RGBA8I),n===l.SHORT&&(s=l.RGBA16I),n===l.INT&&(s=l.RGBA32I)),t===l.RGB&&(n===l.UNSIGNED_SHORT&&o&&(s=o.RGB16_EXT),n===l.SHORT&&o&&(s=o.RGB16_SNORM_EXT),n===l.UNSIGNED_INT_5_9_9_9_REV&&(s=l.RGB9_E5),n===l.UNSIGNED_INT_10F_11F_11F_REV&&(s=l.R11F_G11F_B10F)),t===l.RGBA){let e=a?z:Pt.getTransfer(i);n===l.FLOAT&&(s=l.RGBA32F),n===l.HALF_FLOAT&&(s=l.RGBA16F),n===l.UNSIGNED_BYTE&&(s=e===`srgb`?l.SRGB8_ALPHA8:l.RGBA8),n===l.UNSIGNED_SHORT&&o&&(s=o.RGBA16_EXT),n===l.SHORT&&o&&(s=o.RGBA16_SNORM_EXT),n===l.UNSIGNED_SHORT_4_4_4_4&&(s=l.RGBA4),n===l.UNSIGNED_SHORT_5_5_5_1&&(s=l.RGB5_A1)}return(s===l.R16F||s===l.R32F||s===l.RG16F||s===l.RG32F||s===l.RGBA16F||s===l.RGBA32F)&&u.get(`EXT_color_buffer_float`),s}function te(e,t){let n;return e?t===null||t===1014||t===1020?n=l.DEPTH24_STENCIL8:t===1015?n=l.DEPTH32F_STENCIL8:t===1012&&(n=l.DEPTH24_STENCIL8,B(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):t===null||t===1014||t===1020?n=l.DEPTH_COMPONENT24:t===1015?n=l.DEPTH_COMPONENT32F:t===1012&&(n=l.DEPTH_COMPONENT16),n}function M(e,t){return k(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function ne(e){let t=new WeakRef(e);f.get(e).__ref=t,C.add(t),w.register(e,t,t)}function N(e){let t=f.get(e).__ref;t!==void 0&&(C.delete(t),w.unregister(t))}function re(e){ae(e.target)}function ie(e){oe(e.target)}function ae(e){e.removeEventListener(`dispose`,re),N(e),ce(e),e.isVideoTexture&&y.delete(e),e.isHTMLTexture&&b.delete(e)}function oe(e){e.removeEventListener(`dispose`,ie),N(e),P(e)}function se(){for(let e of C){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?oe(t):ae(t))}C.clear(),b.clear()}function ce(e){let t=f.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=S.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&le(e),Object.keys(r).length===0&&S.delete(n)}f.remove(e)}function le(e){let t=f.get(e);l.deleteTexture(t.__webglTexture);let n=e.source,r=S.get(n);delete r[t.__cacheKey],h.memory.textures--}function P(e){let t=f.get(e);t.__depthDisposeCallback&&t.__depthDisposeCallback();let n=e.depthTexture;if(n&&n.renderTarget===e&&ae(n),e.isWebGLCubeRenderTarget)for(let e=0;e<6;e++){if(Array.isArray(t.__webglFramebuffer[e]))for(let n=0;n<t.__webglFramebuffer[e].length;n++)l.deleteFramebuffer(t.__webglFramebuffer[e][n]);else l.deleteFramebuffer(t.__webglFramebuffer[e]);t.__webglDepthbuffer&&l.deleteRenderbuffer(t.__webglDepthbuffer[e])}else{if(Array.isArray(t.__webglFramebuffer))for(let e=0;e<t.__webglFramebuffer.length;e++)l.deleteFramebuffer(t.__webglFramebuffer[e]);else l.deleteFramebuffer(t.__webglFramebuffer);if(t.__webglDepthbuffer&&l.deleteRenderbuffer(t.__webglDepthbuffer),t.__webglMultisampledFramebuffer&&l.deleteFramebuffer(t.__webglMultisampledFramebuffer),t.__webglColorRenderbuffer)for(let e=0;e<t.__webglColorRenderbuffer.length;e++)t.__webglColorRenderbuffer[e]&&l.deleteRenderbuffer(t.__webglColorRenderbuffer[e]);t.__webglDepthRenderbuffer&&l.deleteRenderbuffer(t.__webglDepthRenderbuffer)}let r=e.textures;for(let e=0,t=r.length;e<t;e++){let t=f.get(r[e]);t.__webglTexture&&(l.deleteTexture(t.__webglTexture),h.memory.textures--),f.remove(r[e])}f.remove(e)}let ue=0;function de(){ue=0}function fe(){return ue}function pe(e){ue=e}function me(){let e=ue;return e>=p.maxTextures&&B(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+p.maxTextures),ue+=1,e}function he(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function F(e,t){let n=f.get(e);if(e.isVideoTexture&&Le(e),e.isRenderTargetTexture===!1&&e.isExternalTexture!==!0&&e.version>0&&n.__version!==e.version){let r=e.image;if(r===null)B(`WebGLRenderer: Texture marked for update but no image data found.`);else if(r.complete===!1)B(`WebGLRenderer: Texture marked for update but image is incomplete`);else{Ee(n,e,t);return}}else e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null);d.bindTexture(l.TEXTURE_2D,n.__webglTexture,l.TEXTURE0+t)}function ge(e,t){let n=f.get(e);e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version?Ee(n,e,t):(e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null),d.bindTexture(l.TEXTURE_2D_ARRAY,n.__webglTexture,l.TEXTURE0+t))}function _e(e,t){let n=f.get(e);e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version?Ee(n,e,t):d.bindTexture(l.TEXTURE_3D,n.__webglTexture,l.TEXTURE0+t)}function ve(e,t){let n=f.get(e);e.version>0&&n.__version!==e.version?De(n,e,t):d.bindTexture(l.TEXTURE_CUBE_MAP,n.__webglTexture,l.TEXTURE0+t)}let ye={[e]:l.REPEAT,[t]:l.CLAMP_TO_EDGE,[n]:l.MIRRORED_REPEAT},be={[r]:l.NEAREST,[i]:l.NEAREST_MIPMAP_NEAREST,[a]:l.NEAREST_MIPMAP_LINEAR,[o]:l.LINEAR,[s]:l.LINEAR_MIPMAP_NEAREST,[c]:l.LINEAR_MIPMAP_LINEAR},xe={512:l.NEVER,519:l.ALWAYS,513:l.LESS,515:l.LEQUAL,514:l.EQUAL,518:l.GEQUAL,516:l.GREATER,517:l.NOTEQUAL};function Se(e,t){if(t.type===1015&&u.has(`OES_texture_float_linear`)===!1&&(t.magFilter===1006||t.magFilter===1007||t.magFilter===1005||t.magFilter===1008||t.minFilter===1006||t.minFilter===1007||t.minFilter===1005||t.minFilter===1008)&&B(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),l.texParameteri(e,l.TEXTURE_WRAP_S,ye[t.wrapS]),l.texParameteri(e,l.TEXTURE_WRAP_T,ye[t.wrapT]),(e===l.TEXTURE_3D||e===l.TEXTURE_2D_ARRAY)&&l.texParameteri(e,l.TEXTURE_WRAP_R,ye[t.wrapR]),l.texParameteri(e,l.TEXTURE_MAG_FILTER,be[t.magFilter]),l.texParameteri(e,l.TEXTURE_MIN_FILTER,be[t.minFilter]),t.compareFunction&&(l.texParameteri(e,l.TEXTURE_COMPARE_MODE,l.COMPARE_REF_TO_TEXTURE),l.texParameteri(e,l.TEXTURE_COMPARE_FUNC,xe[t.compareFunction])),u.has(`EXT_texture_filter_anisotropic`)===!0){if(t.magFilter===1003||t.minFilter!==1005&&t.minFilter!==1008||t.type===1015&&u.has(`OES_texture_float_linear`)===!1)return;if(t.anisotropy>1||f.get(t).__currentAnisotropy){let n=u.get(`EXT_texture_filter_anisotropic`);l.texParameterf(e,n.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(t.anisotropy,p.getMaxAnisotropy())),f.get(t).__currentAnisotropy=t.anisotropy}}}function Ce(e,t){let n=!1;e.__webglInit===void 0&&(e.__webglInit=!0,t.addEventListener(`dispose`,re),ne(t));let r=t.source,i=S.get(r);i===void 0&&(i={},S.set(r,i));let a=he(t);if(a!==e.__cacheKey){i[a]===void 0&&(i[a]={texture:l.createTexture(),usedTimes:0},h.memory.textures++,n=!0),i[a].usedTimes++;let r=i[e.__cacheKey];r!==void 0&&(i[e.__cacheKey].usedTimes--,r.usedTimes===0&&le(t)),e.__cacheKey=a,e.__webglTexture=i[a].texture}return n}function we(e,t,n){return Math.floor(Math.floor(e/n)/t)}function Te(e,t,n,r){let i=e.updateRanges;if(i.length===0)d.texSubImage2D(l.TEXTURE_2D,0,0,0,t.width,t.height,n,r,t.data);else{i.sort((e,t)=>e.start-t.start);let a=0;for(let e=1;e<i.length;e++){let n=i[a],r=i[e],o=n.start+n.count,s=we(r.start,t.width,4),c=we(n.start,t.width,4);r.start<=o+1&&s===c&&we(r.start+r.count-1,t.width,4)===s?n.count=Math.max(n.count,r.start+r.count-n.start):(++a,i[a]=r)}i.length=a+1;let o=d.getParameter(l.UNPACK_ROW_LENGTH),s=d.getParameter(l.UNPACK_SKIP_PIXELS),c=d.getParameter(l.UNPACK_SKIP_ROWS);d.pixelStorei(l.UNPACK_ROW_LENGTH,t.width);for(let e=0,a=i.length;e<a;e++){let a=i[e],o=Math.floor(a.start/4),s=Math.ceil(a.count/4),c=o%t.width,u=Math.floor(o/t.width),f=s;d.pixelStorei(l.UNPACK_SKIP_PIXELS,c),d.pixelStorei(l.UNPACK_SKIP_ROWS,u),d.texSubImage2D(l.TEXTURE_2D,0,c,u,f,1,n,r,t.data)}e.clearUpdateRanges(),d.pixelStorei(l.UNPACK_ROW_LENGTH,o),d.pixelStorei(l.UNPACK_SKIP_PIXELS,s),d.pixelStorei(l.UNPACK_SKIP_ROWS,c)}}function Ee(e,t,n){let r=l.TEXTURE_2D;(t.isDataArrayTexture||t.isCompressedArrayTexture)&&(r=l.TEXTURE_2D_ARRAY),t.isData3DTexture&&(r=l.TEXTURE_3D);let i=Ce(e,t),a=t.source;d.bindTexture(r,e.__webglTexture,l.TEXTURE0+n);let o=f.get(a);if(a.version!==o.__version||i===!0){if(d.activeTexture(l.TEXTURE0+n),!(typeof ImageBitmap<`u`&&t.image instanceof ImageBitmap)){let e=Pt.getPrimaries(Pt.workingColorSpace),n=t.colorSpace===``?null:Pt.getPrimaries(t.colorSpace),r=t.colorSpace===``||e===n?l.NONE:l.BROWSER_DEFAULT_WEBGL;d.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,t.flipY),d.pixelStorei(l.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),d.pixelStorei(l.UNPACK_COLORSPACE_CONVERSION_WEBGL,r)}d.pixelStorei(l.UNPACK_ALIGNMENT,t.unpackAlignment);let e=O(t.image,!1,p.maxTextureSize);e=Re(t,e);let s=m.convert(t.format,t.colorSpace),c=m.convert(t.type),u=j(t.internalFormat,s,c,t.normalized,t.colorSpace,t.isVideoTexture);Se(r,t);let f,h=t.mipmaps,g=t.isVideoTexture!==!0,_=o.__version===void 0||i===!0,v=a.dataReady,y=M(t,e);if(t.isDepthTexture)u=te(t.format===E,t.type),_&&(g?d.texStorage2D(l.TEXTURE_2D,1,u,e.width,e.height):d.texImage2D(l.TEXTURE_2D,0,u,e.width,e.height,0,s,c,null));else if(t.isDataTexture){if(h.length>0){g&&_&&d.texStorage2D(l.TEXTURE_2D,y,u,h[0].width,h[0].height);for(let e=0,t=h.length;e<t;e++)f=h[e],g?v&&d.texSubImage2D(l.TEXTURE_2D,e,0,0,f.width,f.height,s,c,f.data):d.texImage2D(l.TEXTURE_2D,e,u,f.width,f.height,0,s,c,f.data);t.generateMipmaps=!1}else g?(_&&d.texStorage2D(l.TEXTURE_2D,y,u,e.width,e.height),v&&Te(t,e,s,c)):d.texImage2D(l.TEXTURE_2D,0,u,e.width,e.height,0,s,c,e.data)}else if(t.isCompressedTexture){if(t.isCompressedArrayTexture){g&&_&&d.texStorage3D(l.TEXTURE_2D_ARRAY,y,u,h[0].width,h[0].height,e.depth);for(let n=0,r=h.length;n<r;n++)if(f=h[n],t.format!==1023){if(s!==null){if(g){if(v){if(t.layerUpdates.size>0){let e=Js(f.width,f.height,t.format,t.type);for(let r of t.layerUpdates){let t=f.data.subarray(r*e/f.data.BYTES_PER_ELEMENT,(r+1)*e/f.data.BYTES_PER_ELEMENT);d.compressedTexSubImage3D(l.TEXTURE_2D_ARRAY,n,0,0,r,f.width,f.height,1,s,t)}}else d.compressedTexSubImage3D(l.TEXTURE_2D_ARRAY,n,0,0,0,f.width,f.height,e.depth,s,f.data)}}else d.compressedTexImage3D(l.TEXTURE_2D_ARRAY,n,u,f.width,f.height,e.depth,0,f.data,0,0)}else B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else g?v&&d.texSubImage3D(l.TEXTURE_2D_ARRAY,n,0,0,0,f.width,f.height,e.depth,s,c,f.data):d.texImage3D(l.TEXTURE_2D_ARRAY,n,u,f.width,f.height,e.depth,0,s,c,f.data);t.layerUpdates.size>0&&t.clearLayerUpdates()}else{g&&_&&d.texStorage2D(l.TEXTURE_2D,y,u,h[0].width,h[0].height);for(let e=0,n=h.length;e<n;e++)f=h[e],t.format===1023?g?v&&d.texSubImage2D(l.TEXTURE_2D,e,0,0,f.width,f.height,s,c,f.data):d.texImage2D(l.TEXTURE_2D,e,u,f.width,f.height,0,s,c,f.data):s===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):g?v&&d.compressedTexSubImage2D(l.TEXTURE_2D,e,0,0,f.width,f.height,s,f.data):d.compressedTexImage2D(l.TEXTURE_2D,e,u,f.width,f.height,0,f.data)}}else if(t.isDataArrayTexture){if(g){if(_&&d.texStorage3D(l.TEXTURE_2D_ARRAY,y,u,e.width,e.height,e.depth),v){if(t.layerUpdates.size>0){let n=Js(e.width,e.height,t.format,t.type);for(let r of t.layerUpdates){let t=e.data.subarray(r*n/e.data.BYTES_PER_ELEMENT,(r+1)*n/e.data.BYTES_PER_ELEMENT);d.texSubImage3D(l.TEXTURE_2D_ARRAY,0,0,0,r,e.width,e.height,1,s,c,t)}t.clearLayerUpdates()}else d.texSubImage3D(l.TEXTURE_2D_ARRAY,0,0,0,0,e.width,e.height,e.depth,s,c,e.data)}}else d.texImage3D(l.TEXTURE_2D_ARRAY,0,u,e.width,e.height,e.depth,0,s,c,e.data)}else if(t.isData3DTexture)g?(_&&d.texStorage3D(l.TEXTURE_3D,y,u,e.width,e.height,e.depth),v&&d.texSubImage3D(l.TEXTURE_3D,0,0,0,0,e.width,e.height,e.depth,s,c,e.data)):d.texImage3D(l.TEXTURE_3D,0,u,e.width,e.height,e.depth,0,s,c,e.data);else if(t.isFramebufferTexture){if(_){if(g)d.texStorage2D(l.TEXTURE_2D,y,u,e.width,e.height);else{let t=e.width,n=e.height;for(let e=0;e<y;e++)d.texImage2D(l.TEXTURE_2D,e,u,t,n,0,s,c,null),t>>=1,n>>=1}}}else if(t.isHTMLTexture){if(`texElementImage2D`in l){let n=l.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),e.parentNode!==n){n.appendChild(e),b.add(t),n.onpaint=e=>{let t=e.changedElements;for(let e of b)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(l.texElementImage2D.length===3)l.texElementImage2D(l.TEXTURE_2D,l.RGBA8,e);else{let t=l.RGBA,n=l.RGBA,r=l.UNSIGNED_BYTE;l.texElementImage2D(l.TEXTURE_2D,0,t,n,r,e)}l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE)}}else if(h.length>0){if(g&&_){let e=R(h[0]);d.texStorage2D(l.TEXTURE_2D,y,u,e.width,e.height)}for(let e=0,t=h.length;e<t;e++)f=h[e],g?v&&d.texSubImage2D(l.TEXTURE_2D,e,0,0,s,c,f):d.texImage2D(l.TEXTURE_2D,e,u,s,c,f);t.generateMipmaps=!1}else if(g){if(_){let t=R(e);d.texStorage2D(l.TEXTURE_2D,y,u,t.width,t.height)}v&&d.texSubImage2D(l.TEXTURE_2D,0,0,0,s,c,e)}else d.texImage2D(l.TEXTURE_2D,0,u,s,c,e);k(t)&&t.mipmapsAutoUpdate===!0&&A(r),o.__version=a.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function De(e,t,n){if(t.image.length!==6)return;let r=Ce(e,t),i=t.source;d.bindTexture(l.TEXTURE_CUBE_MAP,e.__webglTexture,l.TEXTURE0+n);let a=f.get(i);if(i.version!==a.__version||r===!0){d.activeTexture(l.TEXTURE0+n);let e=Pt.getPrimaries(Pt.workingColorSpace),o=t.colorSpace===``?null:Pt.getPrimaries(t.colorSpace),s=t.colorSpace===``||e===o?l.NONE:l.BROWSER_DEFAULT_WEBGL;d.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,t.flipY),d.pixelStorei(l.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),d.pixelStorei(l.UNPACK_ALIGNMENT,t.unpackAlignment),d.pixelStorei(l.UNPACK_COLORSPACE_CONVERSION_WEBGL,s);let c=t.isCompressedTexture||t.image[0].isCompressedTexture,u=t.image[0]&&t.image[0].isDataTexture,f=[];for(let e=0;e<6;e++)!c&&!u?f[e]=O(t.image[e],!0,p.maxCubemapSize):f[e]=u?t.image[e].image:t.image[e],f[e]=Re(t,f[e]);let h=f[0],g=m.convert(t.format,t.colorSpace),_=m.convert(t.type),v=j(t.internalFormat,g,_,t.normalized,t.colorSpace),y=t.isVideoTexture!==!0,b=a.__version===void 0||r===!0,x=i.dataReady,S=M(t,h);Se(l.TEXTURE_CUBE_MAP,t);let C;if(t.isDepthTexture){if(v=te(t.format===E,t.type),b){if(y)d.texStorage2D(l.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let e=0;e<6;e++)d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,v,h.width,h.height,0,g,_,null)}}else if(c){y&&b&&d.texStorage2D(l.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let e=0;e<6;e++){C=f[e].mipmaps;for(let n=0;n<C.length;n++){let r=C[n];t.format===1023?y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,g,_,r.data):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,v,r.width,r.height,0,g,_,r.data):g===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&d.compressedTexSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,g,r.data):d.compressedTexImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,v,r.width,r.height,0,r.data)}}}else{if(C=t.mipmaps,y&&b){C.length>0&&S++;let e=R(f[0]);d.texStorage2D(l.TEXTURE_CUBE_MAP,S,v,e.width,e.height)}for(let e=0;e<6;e++)if(u){y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,f[e].width,f[e].height,g,_,f[e].data):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,v,f[e].width,f[e].height,0,g,_,f[e].data);for(let t=0;t<C.length;t++){let n=C[t].image[e].image;y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,n.width,n.height,g,_,n.data):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,v,n.width,n.height,0,g,_,n.data)}}else{y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,g,_,f[e]):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,v,g,_,f[e]);for(let t=0;t<C.length;t++){let n=C[t];y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,g,_,n.image[e]):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,v,g,_,n.image[e])}}}k(t)&&t.mipmapsAutoUpdate===!0&&A(l.TEXTURE_CUBE_MAP),a.__version=i.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function Oe(e,t,n,r,i,a){let o=m.convert(n.format,n.colorSpace),s=m.convert(n.type),c=j(n.internalFormat,o,s,n.normalized,n.colorSpace),u=f.get(t),p=f.get(n);if(p.__renderTarget=t,!u.__hasExternalTextures){let e=Math.max(1,t.width>>a),n=Math.max(1,t.height>>a);i===l.TEXTURE_3D||i===l.TEXTURE_2D_ARRAY?d.texImage3D(i,a,c,e,n,t.depth,0,o,s,null):d.texImage2D(i,a,c,e,n,0,o,s,null)}d.bindFramebuffer(l.FRAMEBUFFER,e),L(t)?g.framebufferTexture2DMultisampleEXT(l.FRAMEBUFFER,r,i,p.__webglTexture,0,Ie(t)):(i===l.TEXTURE_2D||i>=l.TEXTURE_CUBE_MAP_POSITIVE_X&&i<=l.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&l.framebufferTexture2D(l.FRAMEBUFFER,r,i,p.__webglTexture,a),d.bindFramebuffer(l.FRAMEBUFFER,null)}function ke(e,t,n){if(l.bindRenderbuffer(l.RENDERBUFFER,e),t.depthBuffer){let r=t.depthTexture,i=r&&r.isDepthTexture?r.type:null,a=te(t.stencilBuffer,i),o=t.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT;L(t)?g.renderbufferStorageMultisampleEXT(l.RENDERBUFFER,Ie(t),a,t.width,t.height):n?l.renderbufferStorageMultisample(l.RENDERBUFFER,Ie(t),a,t.width,t.height):l.renderbufferStorage(l.RENDERBUFFER,a,t.width,t.height),l.framebufferRenderbuffer(l.FRAMEBUFFER,o,l.RENDERBUFFER,e)}else{let e=t.textures;for(let r=0;r<e.length;r++){let i=e[r],a=m.convert(i.format,i.colorSpace),o=m.convert(i.type),s=j(i.internalFormat,a,o,i.normalized,i.colorSpace);L(t)?g.renderbufferStorageMultisampleEXT(l.RENDERBUFFER,Ie(t),s,t.width,t.height):n?l.renderbufferStorageMultisample(l.RENDERBUFFER,Ie(t),s,t.width,t.height):l.renderbufferStorage(l.RENDERBUFFER,s,t.width,t.height)}}l.bindRenderbuffer(l.RENDERBUFFER,null)}function Ae(e,t,n){let r=t.isWebGLCubeRenderTarget===!0;if(d.bindFramebuffer(l.FRAMEBUFFER,e),!(t.depthTexture&&t.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let i=f.get(t.depthTexture);i.__renderTarget=t;let a=r?t.depthTexture.image[0]:t.depthTexture.image;i.__webglTexture&&a.width===t.width&&a.height===t.height||(a.width=t.width,a.height=t.height,t.depthTexture.needsUpdate=!0),r?ve(t.depthTexture,0):F(t.depthTexture,0);let o=i.__webglTexture,s=Ie(t),c=r?l.TEXTURE_CUBE_MAP_POSITIVE_X+n:l.TEXTURE_2D,u=t.depthTexture.format===1027?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT;if(t.depthTexture.format===1026)L(t)?g.framebufferTexture2DMultisampleEXT(l.FRAMEBUFFER,u,c,o,0,s):l.framebufferTexture2D(l.FRAMEBUFFER,u,c,o,0);else if(t.depthTexture.format===1027)L(t)?g.framebufferTexture2DMultisampleEXT(l.FRAMEBUFFER,u,c,o,0,s):l.framebufferTexture2D(l.FRAMEBUFFER,u,c,o,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function je(e){let t=f.get(e),n=e.isWebGLCubeRenderTarget===!0;if(t.__boundDepthTexture!==e.depthTexture){let n=e.depthTexture;if(t.__depthDisposeCallback&&t.__depthDisposeCallback(),n){let e=()=>{delete t.__boundDepthTexture,delete t.__depthDisposeCallback,n.removeEventListener(`dispose`,e)};n.addEventListener(`dispose`,e),t.__depthDisposeCallback=e}t.__boundDepthTexture=n}if(e.depthTexture&&!t.__autoAllocateDepthBuffer){if(n)for(let n=0;n<6;n++)Ae(t.__webglFramebuffer[n],e,n);else e.texture.mipmaps.length>0?Ae(t.__webglFramebuffer[0],e,0):Ae(t.__webglFramebuffer,e,0)}else if(n){t.__webglDepthbuffer=[];for(let n=0;n<6;n++)if(d.bindFramebuffer(l.FRAMEBUFFER,t.__webglFramebuffer[n]),t.__webglDepthbuffer[n]===void 0)t.__webglDepthbuffer[n]=l.createRenderbuffer(),ke(t.__webglDepthbuffer[n],e,!1);else{let r=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT,i=t.__webglDepthbuffer[n];l.bindRenderbuffer(l.RENDERBUFFER,i),l.framebufferRenderbuffer(l.FRAMEBUFFER,r,l.RENDERBUFFER,i)}}else if(e.texture.mipmaps.length>0?d.bindFramebuffer(l.FRAMEBUFFER,t.__webglFramebuffer[0]):d.bindFramebuffer(l.FRAMEBUFFER,t.__webglFramebuffer),t.__webglDepthbuffer===void 0)t.__webglDepthbuffer=l.createRenderbuffer(),ke(t.__webglDepthbuffer,e,!1);else{let n=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT,r=t.__webglDepthbuffer;l.bindRenderbuffer(l.RENDERBUFFER,r),l.framebufferRenderbuffer(l.FRAMEBUFFER,n,l.RENDERBUFFER,r)}d.bindFramebuffer(l.FRAMEBUFFER,null)}function Me(e,t,n){let r=f.get(e);t!==void 0&&Oe(r.__webglFramebuffer,e,e.texture,l.COLOR_ATTACHMENT0,l.TEXTURE_2D,0),n!==void 0&&je(e)}function Ne(e){let t=e.texture,n=f.get(e),r=f.get(t);e.addEventListener(`dispose`,ie),ne(e);let i=e.textures,a=e.isWebGLCubeRenderTarget===!0,o=i.length>1;if(o||(r.__webglTexture===void 0&&(r.__webglTexture=l.createTexture()),r.__version=t.version,h.memory.textures++),a){n.__webglFramebuffer=[];for(let e=0;e<6;e++)if(t.mipmaps.length>0){n.__webglFramebuffer[e]=[];for(let r=0;r<t.mipmaps.length;r++)n.__webglFramebuffer[e][r]=l.createFramebuffer()}else n.__webglFramebuffer[e]=l.createFramebuffer()}else{if(t.mipmaps.length>0){n.__webglFramebuffer=[];for(let e=0;e<t.mipmaps.length;e++)n.__webglFramebuffer[e]=l.createFramebuffer()}else n.__webglFramebuffer=l.createFramebuffer();if(o)for(let e=0,t=i.length;e<t;e++){let t=f.get(i[e]);t.__webglTexture===void 0&&(t.__webglTexture=l.createTexture(),h.memory.textures++)}if(e.samples>0&&L(e)===!1){n.__webglMultisampledFramebuffer=l.createFramebuffer(),n.__webglColorRenderbuffer=[],d.bindFramebuffer(l.FRAMEBUFFER,n.__webglMultisampledFramebuffer);for(let t=0;t<i.length;t++){let r=i[t];n.__webglColorRenderbuffer[t]=l.createRenderbuffer(),l.bindRenderbuffer(l.RENDERBUFFER,n.__webglColorRenderbuffer[t]);let a=m.convert(r.format,r.colorSpace),o=m.convert(r.type),s=j(r.internalFormat,a,o,r.normalized,r.colorSpace,e.isXRRenderTarget===!0),c=Ie(e);l.renderbufferStorageMultisample(l.RENDERBUFFER,c,s,e.width,e.height),l.framebufferRenderbuffer(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0+t,l.RENDERBUFFER,n.__webglColorRenderbuffer[t])}l.bindRenderbuffer(l.RENDERBUFFER,null),e.depthBuffer&&(n.__webglDepthRenderbuffer=l.createRenderbuffer(),ke(n.__webglDepthRenderbuffer,e,!0)),d.bindFramebuffer(l.FRAMEBUFFER,null)}}if(a){d.bindTexture(l.TEXTURE_CUBE_MAP,r.__webglTexture),Se(l.TEXTURE_CUBE_MAP,t);for(let r=0;r<6;r++)if(t.mipmaps.length>0)for(let i=0;i<t.mipmaps.length;i++)Oe(n.__webglFramebuffer[r][i],e,t,l.COLOR_ATTACHMENT0,l.TEXTURE_CUBE_MAP_POSITIVE_X+r,i);else Oe(n.__webglFramebuffer[r],e,t,l.COLOR_ATTACHMENT0,l.TEXTURE_CUBE_MAP_POSITIVE_X+r,0);k(t)?A(l.TEXTURE_CUBE_MAP):t.mipmaps.length>0&&l.texParameteri(l.TEXTURE_CUBE_MAP,l.TEXTURE_MAX_LEVEL,t.mipmaps.length-1),d.unbindTexture()}else if(o){for(let t=0,r=i.length;t<r;t++){let r=i[t],a=f.get(r),o=l.TEXTURE_2D;(e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(o=e.isWebGL3DRenderTarget?l.TEXTURE_3D:l.TEXTURE_2D_ARRAY),d.bindTexture(o,a.__webglTexture),Se(o,r),Oe(n.__webglFramebuffer,e,r,l.COLOR_ATTACHMENT0+t,o,0),k(r)&&A(o)}d.unbindTexture()}else{let i=l.TEXTURE_2D;if((e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(i=e.isWebGL3DRenderTarget?l.TEXTURE_3D:l.TEXTURE_2D_ARRAY),d.bindTexture(i,r.__webglTexture),Se(i,t),t.mipmaps.length>0)for(let r=0;r<t.mipmaps.length;r++)Oe(n.__webglFramebuffer[r],e,t,l.COLOR_ATTACHMENT0,i,r);else Oe(n.__webglFramebuffer,e,t,l.COLOR_ATTACHMENT0,i,0);k(t)?A(i):t.mipmaps.length>0&&l.texParameteri(i,l.TEXTURE_MAX_LEVEL,t.mipmaps.length-1),d.unbindTexture()}e.depthBuffer&&je(e)}function I(e){let t=e.textures;for(let n=0,r=t.length;n<r;n++){let r=t[n];if(k(r)&&r.mipmapsAutoUpdate===!0){let t=ee(e),n=f.get(r).__webglTexture;d.bindTexture(t,n),A(t),d.unbindTexture()}}}let Pe=[];function Fe(e){if(e.samples>0){if(L(e)===!1){let t=e.textures,n=e.width,r=e.height,i=l.COLOR_BUFFER_BIT,a=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT,o=f.get(e),s=t.length>1;if(s)for(let e=0;e<t.length;e++)d.bindFramebuffer(l.FRAMEBUFFER,o.__webglMultisampledFramebuffer),l.framebufferRenderbuffer(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.RENDERBUFFER,null),d.bindFramebuffer(l.FRAMEBUFFER,o.__webglFramebuffer),l.framebufferTexture2D(l.DRAW_FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.TEXTURE_2D,null,0);d.bindFramebuffer(l.READ_FRAMEBUFFER,o.__webglMultisampledFramebuffer),e.texture.mipmaps.length>0?d.bindFramebuffer(l.DRAW_FRAMEBUFFER,o.__webglFramebuffer[0]):d.bindFramebuffer(l.DRAW_FRAMEBUFFER,o.__webglFramebuffer);for(let c=0;c<t.length;c++){if(e.resolveDepthBuffer&&(e.depthBuffer&&(i|=l.DEPTH_BUFFER_BIT),e.stencilBuffer&&e.resolveStencilBuffer&&(i|=l.STENCIL_BUFFER_BIT)),s){l.framebufferRenderbuffer(l.READ_FRAMEBUFFER,l.COLOR_ATTACHMENT0,l.RENDERBUFFER,o.__webglColorRenderbuffer[c]);let e=f.get(t[c]).__webglTexture;l.framebufferTexture2D(l.DRAW_FRAMEBUFFER,l.COLOR_ATTACHMENT0,l.TEXTURE_2D,e,0)}l.blitFramebuffer(0,0,n,r,0,0,n,r,i,l.NEAREST),_===!0&&(Pe.length=0,Pe.push(l.COLOR_ATTACHMENT0+c),e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&Pe.push(a),l.invalidateFramebuffer(l.READ_FRAMEBUFFER,Pe))}if(d.bindFramebuffer(l.READ_FRAMEBUFFER,null),d.bindFramebuffer(l.DRAW_FRAMEBUFFER,null),s)for(let e=0;e<t.length;e++){d.bindFramebuffer(l.FRAMEBUFFER,o.__webglMultisampledFramebuffer),l.framebufferRenderbuffer(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.RENDERBUFFER,o.__webglColorRenderbuffer[e]);let n=f.get(t[e]).__webglTexture;d.bindFramebuffer(l.FRAMEBUFFER,o.__webglFramebuffer),l.framebufferTexture2D(l.DRAW_FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.TEXTURE_2D,n,0)}d.bindFramebuffer(l.DRAW_FRAMEBUFFER,o.__webglMultisampledFramebuffer)}else if(e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&_){let t=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT;l.invalidateFramebuffer(l.DRAW_FRAMEBUFFER,[t])}}}function Ie(e){return Math.min(p.maxSamples,e.samples)}function L(e){let t=f.get(e);return e.samples>0&&u.has(`WEBGL_multisampled_render_to_texture`)===!0&&t.__useRenderToTexture!==!1}function Le(e){let t=h.render.frame;y.get(e)!==t&&(y.set(e,t),e.update())}function Re(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Pt.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&B(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):V(`WebGLTextures: Unsupported texture color space:`,n)),t}function R(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(v.width=e.naturalWidth||e.width,v.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(v.width=e.displayWidth,v.height=e.displayHeight):(v.width=e.width,v.height=e.height),v}this.allocateTextureUnit=me,this.resetTextureUnits=de,this.getTextureUnits=fe,this.setTextureUnits=pe,this.setTexture2D=F,this.setTexture2DArray=ge,this.setTexture3D=_e,this.setTextureCube=ve,this.rebindTextures=Me,this.setupRenderTarget=Ne,this.updateRenderTargetMipmap=I,this.updateMultisampleRenderTarget=Fe,this.setupDepthRenderbuffer=je,this.setupFrameBufferTexture=Oe,this.useMultisampledRTT=L,this.dispose=se}function Ju(e,t){function n(n,r=``){let i,a=Pt.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Yu=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Xu=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Zu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new qi(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new jo({vertexShader:Yu,fragmentShader:Xu,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new K(new vo(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Qu=class extends $e{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,u=null,d=null,f=null,p=null,h=null,g=typeof XRWebGLBinding<`u`,_=new Zu,v={},b=t.getContextAttributes(),x=null,S=null,C=[],D=[],O=new U,k=null,A=null,ee=new xs;ee.viewport=new Gt;let j=new xs;j.viewport=new Gt;let te=[ee,j],M=new js,ne=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new Dn,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new Dn,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new Dn,C[e]=t),t.getHandSpace()};function re(e){let t=D.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ie(){r.removeEventListener(`select`,re),r.removeEventListener(`selectstart`,re),r.removeEventListener(`selectend`,re),r.removeEventListener(`squeeze`,re),r.removeEventListener(`squeezestart`,re),r.removeEventListener(`squeezeend`,re),r.removeEventListener(`end`,ie),r.removeEventListener(`inputsourceschange`,ae);for(let e=0;e<C.length;e++){let t=D[e];t!==null&&(D[e]=null,C[e].disconnect(t))}ne=null,N=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(x),p=null,f=null,d=null,r=null,S=null,P.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(O.width,O.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return d===null&&g&&(d=new XRWebGLBinding(r,t)),d},this.getFrame=function(){return h},this.getSession=function(){return r},this.setSession=async function(u){if(r=u,r!==null){if(x=e.getRenderTarget(),r.addEventListener(`select`,re),r.addEventListener(`selectstart`,re),r.addEventListener(`selectend`,re),r.addEventListener(`squeeze`,re),r.addEventListener(`squeezestart`,re),r.addEventListener(`squeezeend`,re),r.addEventListener(`end`,ie),r.addEventListener(`inputsourceschange`,ae),b.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(O),g&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;b.depth&&(o=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=b.stencil?E:T,a=b.stencil?y:m);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};d=this.getBinding(),f=d.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new qt(f.textureWidth,f.textureHeight,{format:w,type:l,depthTexture:new Gi(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new qt(p.framebufferWidth,p.framebufferHeight,{format:w,type:l,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),P.setContext(r),P.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function ae(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=D.indexOf(n);r>=0&&(D[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=D.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=D.length){D.push(n),r=e;break}else if(D[e]===null){D[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}function oe(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),M.near=j.near=ee.near=t,M.far=j.far=ee.far=n,(ne!==M.near||N!==M.far)&&(r.updateRenderState({depthNear:M.near,depthFar:M.far}),ne=M.near,N=M.far),M.layers.mask=e.layers.mask|6,ee.layers.mask=M.layers.mask&-5,j.layers.mask=M.layers.mask&-3;let i=e.parent,a=M.cameras;oe(M,i);for(let e=0;e<a.length;e++)oe(a[e],i);M.projectionMatrix.copy(ee.projectionMatrix),M.projectionMatrixInverse.copy(ee.projectionMatrixInverse),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),se(e,M,i)};function se(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=rt*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)},this.getCameraTexture=function(e){return v[e]};let ce=null;function le(t,i){if(u=i.getViewerPose(c||a),h=i,u!==null){let t=u.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==M.cameras.length&&(M.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=d.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=te[n];o===void 0&&(o=new xs,o.layers.enable(n),o.viewport=new Gt,te[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(M.matrix.copy(o.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),i===!0&&M.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&g){d=n.getBinding();let e=d.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&g){e.state.unbindTexture(),d=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new qi,v[n]=e);let t=d.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=D[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ce&&ce(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),h=null}let P=new Xs;P.setAnimationLoop(le),this.setAnimationLoop=function(e){ce=e},this.dispose=function(){}}},$u=new Xt,ed=new G;ed.set(-1,0,0,0,1,0,0,0,1);function td(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Do(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4($u.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(ed),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function nd(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=o[e],r=h(t,s),i=n%16,a=i%r.boundary,l=i+a;n+=a,l!==0&&16-l<r.storage&&(n+=16-l),e===0&&(c=n),n+=r.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?B(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):B(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var rd=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),id=null;function ad(){return id===null&&(id=new bi(rd,16,16,k,g),id.name=`DFG_LUT`,id.minFilter=o,id.magFilter=o,id.wrapS=t,id.wrapT=t,id.generateMipmaps=!1,id.needsUpdate=!0),id}var od=class{constructor(e={}){let{canvas:t=Ke(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:u=!1,powerPreference:d=`default`,failIfMajorPerformanceCaveat:p=!1,reversedDepthBuffer:h=!1,outputBufferType:b=l}=e;this.isWebGLRenderer=!0;let x;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);x=n.getContextAttributes().alpha}else x=a;let S=b,C=new Set([ee,A,O]),w=new Set([l,m,f,y,_,v]),T=new Uint32Array(4),E=new Int32Array(4),D={textures:[],min:[],max:[],resolution:[]},k=null,j=null,te=[],M=[],ne=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let N=this,re=!1,ie=null,ae=null,oe=null,se=null;this._outputColorSpace=Re;let ce=0,le=0,P=null,ue=-1,de=null,fe=new Gt,pe=new Gt,me=null,he=new Mn(0),F=0,ge=t.width,_e=t.height,ve=1,ye=null,be=null,xe=new Gt(0,0,ge,_e),Se=new Gt(0,0,ge,_e),Ce=!1,we=new Ni,Te=new Fi,Ee=!1,De=!1,Oe=new Xt,ke=new W,Ae=new Gt,je={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Me=!1;function Ne(){return P===null?ve:1}let I=n;function Pe(e,n){return t.getContext(e,n)}let Fe,Ie,L,Le,R,z,ze,Be,Ve,Ue,We,Ge,qe,Ye,Xe,Qe,$e,et,tt,nt,rt,it,at;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:u,powerPreference:d,failIfMajorPerformanceCaveat:p};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,ct,!1),t.addEventListener(`webglcontextrestored`,lt,!1),t.addEventListener(`webglcontextcreationerror`,ut,!1),I===null){let t=`webgl2`;if(I=Pe(t,e),I===null)throw Pe(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ot()}catch(e){throw t.removeEventListener(`webglcontextlost`,ct,!1),t.removeEventListener(`webglcontextrestored`,lt,!1),t.removeEventListener(`webglcontextcreationerror`,ut,!1),V(`WebGLRenderer: `+e.message),e}function ot(){Fe=new Ec(I),Fe.init(),rt=new Ju(I,Fe),Ie=new oc(I,Fe,e,rt),L=new Ku(I,Fe),Ie.reversedDepthBuffer&&h&&L.buffers.depth.setReversed(!0),ae=I.createFramebuffer(),oe=I.createFramebuffer(),se=I.createFramebuffer(),Le=new kc(I),R=new Eu,z=new qu(I,Fe,L,R,Ie,rt,Le),ze=new Tc(N),Be=new Zs(I),it=new ic(I,Be),Ve=new Dc(I,Be,Le,it),Ue=new jc(I,Ve,Be,it,Le),et=new Ac(I,Ie,z),Xe=new sc(R),We=new Tu(N,ze,Fe,Ie,it,Xe),Ge=new td(N,R),qe=new Au,Ye=new Lu(Fe),$e=new rc(N,ze,L,Ue,x,s),Qe=new Gu(N,Ue,Ie),at=new nd(I,Le,Ie,L),tt=new ac(I,Fe,Le),nt=new Oc(I,Fe,Le),Le.programs=We.programs,N.capabilities=Ie,N.extensions=Fe,N.properties=R,N.renderLists=qe,N.shadowMap=Qe,N.state=L,N.info=Le}S!==1009&&(ne=new Nc(S,t.width,t.height,o,r,i));let st=new Qu(N,I);this.xr=st,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let e=Fe.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Fe.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ve},this.setPixelRatio=function(e){e!==void 0&&(ve=e,this.setSize(ge,_e,!1))},this.getSize=function(e){return e.set(ge,_e)},this.setSize=function(e,n,r=!0){st.isPresenting?B(`WebGLRenderer: Can't change size while VR device is presenting.`):(ge=e,_e=n,t.width=Math.floor(e*ve),t.height=Math.floor(n*ve),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),ne!==null&&ne.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ge*ve,_e*ve).floor()},this.setDrawingBufferSize=function(e,n,r){ge=e,_e=n,ve=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(S===1009)V(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){B(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}ne.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(fe)},this.getViewport=function(e){return e.copy(xe)},this.setViewport=function(e,t,n,r){e.isVector4?xe.set(e.x,e.y,e.z,e.w):xe.set(e,t,n,r),L.viewport(fe.copy(xe).multiplyScalar(Ne()).round())},this.getScissor=function(e){return e.copy(Se)},this.setScissor=function(e,t,n,r){e.isVector4?Se.set(e.x,e.y,e.z,e.w):Se.set(e,t,n,r),L.scissor(pe.copy(Se).multiplyScalar(Ne()).round())},this.getScissorTest=function(){return Ce},this.setScissorTest=function(e){L.setScissorTest(Ce=e)},this.setOpaqueSort=function(e){ye=e},this.setTransparentSort=function(e){be=e},this.getClearColor=function(e){return e.copy($e.getClearColor())},this.setClearColor=function(){$e.setClearColor(...arguments)},this.getClearAlpha=function(){return $e.getClearAlpha()},this.setClearAlpha=function(){$e.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(P!==null){let t=P.texture.format;e=C.has(t)}if(e){let e=P.texture.type,t=w.has(e),n=$e.getClearColor(),r=$e.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(T[0]=i,T[1]=a,T[2]=o,T[3]=r,I.clearBufferuiv(I.COLOR,0,T)):(E[0]=i,E[1]=a,E[2]=o,E[3]=r,I.clearBufferiv(I.COLOR,0,E))}else r|=I.COLOR_BUFFER_BIT}t&&(r|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&I.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),ie=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,ct,!1),t.removeEventListener(`webglcontextrestored`,lt,!1),t.removeEventListener(`webglcontextcreationerror`,ut,!1),$e.dispose(),qe.dispose(),Ye.dispose(),z.dispose(),R.dispose(),ze.dispose(),Ue.dispose(),Ve.dispose(),it.dispose(),at.dispose(),We.dispose(),st.dispose(),st.removeEventListener(`sessionstart`,_t),st.removeEventListener(`sessionend`,H),vt.stop()};function ct(e){e.preventDefault(),Je(`WebGLRenderer: Context Lost.`),re=!0}function lt(){Je(`WebGLRenderer: Context Restored.`),re=!1;let e=Le.autoReset,t=Qe.enabled,n=Qe.autoUpdate,r=Qe.needsUpdate,i=Qe.type;ot(),Le.autoReset=e,Qe.enabled=t,Qe.autoUpdate=n,Qe.needsUpdate=r,Qe.type=i}function ut(e){V(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function dt(e){let t=e.target;t.removeEventListener(`dispose`,dt),ft(t)}function ft(e){pt(e),R.remove(e)}function pt(e){let t=R.get(e).programs;t!==void 0&&(t.forEach(function(e){We.releaseProgram(e)}),e.isShaderMaterial&&We.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=je);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Ot(e,t,n,r,i);L.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ve.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;it.setup(i,r,s,n,c);let h,g=tt;if(c!==null&&(h=Be.get(c),g=nt,g.setIndex(h)),i.isMesh)r.wireframe===!0?(L.setLineWidth(r.wireframeLinewidth*Ne()),g.setMode(I.LINES)):g.setMode(I.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),L.setLineWidth(e*Ne()),i.isLineSegments?g.setMode(I.LINES):i.isLineLoop?g.setMode(I.LINE_LOOP):g.setMode(I.LINE_STRIP)}else i.isPoints?g.setMode(I.POINTS):i.isSprite&&g.setMode(I.TRIANGLES);if(i.isBatchedMesh){if(Fe.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Be.get(c).bytesPerElement:1,o=R.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(I,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function mt(e,t,n,r){ie!==null&&e.isNodeMaterial&&ie.setObject(r,e),Ee===!0&&Xe.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Tt(e,t,r),e.side=0,e.needsUpdate=!0,Tt(e,t,r),e.side=2):Tt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),ie!==null&&ie.renderStart(e,t,n),j=Ye.get(n),j.init(t),M.push(j),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(j.pushLight(e),e.castShadow&&j.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(j.pushLight(e),e.castShadow&&j.pushShadow(e))}),j.setupLights(),ie!==null&&ie.updateLights(j.state.lightsArray),De=this.localClippingEnabled,Ee=Xe.init(this.clippingPlanes,De),Ee===!0&&Xe.setGlobalState(this.clippingPlanes,t),ie!==null&&Qe.render(j.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];mt(o,n,t,e),r.add(o)}else mt(i,n,t,e),r.add(i)}}),j=M.pop(),ie!==null&&ie.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=R.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Fe.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let ht=null;function gt(e){ht&&ht(e)}function _t(){vt.stop()}function H(){vt.start()}let vt=new Xs;vt.setAnimationLoop(gt),typeof self<`u`&&vt.setContext(self),this.setAnimationLoop=function(e){ht=e,st.setAnimationLoop(e),e===null?vt.stop():vt.start()},st.addEventListener(`sessionstart`,_t),st.addEventListener(`sessionend`,H),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){V(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(re===!0)return;ie!==null&&ie.renderStart(e,t);let n=st.enabled===!0&&st.isPresenting===!0,r=ne!==null&&(P===null||n)&&ne.begin(N,P);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),st.enabled===!0&&st.isPresenting===!0&&(ne===null||ne.isCompositing()===!1)&&(st.cameraAutoUpdate===!0&&st.updateCamera(t),t=st.getCamera()),e.isScene===!0&&e.onBeforeRender(N,e,t,P),j=Ye.get(e,M.length),j.init(t),j.state.textureUnits=z.getTextureUnits(),M.push(j),Oe.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?Te.setFromArrayCamera(t):we.setFromProjectionMatrix(Oe,He,t.reversedDepth),De=this.localClippingEnabled,Ee=Xe.init(this.clippingPlanes,De),k=qe.get(e,te.length),k.init(),te.push(k),this.info.render.frame++,st.enabled===!0&&st.isPresenting===!0){let e=N.xr.getDepthSensingMesh();e!==null&&yt(e,t,-1/0,N.sortObjects)}yt(e,t,0,N.sortObjects),k.finish(),ie!==null&&ie.updateLights(j.state.lightsArray),N.sortObjects===!0&&k.sort(ye,be),Me=st.enabled===!1||st.isPresenting===!1||st.hasDepthSensing()===!1,Me&&$e.addToRenderList(k,e),this.info.autoReset===!0&&this.info.reset(),Ee===!0&&Xe.beginShadows();let i=j.state.shadowsArray;if(Qe.render(i,e,t),Ee===!0&&Xe.endShadows(),(r&&ne.hasRenderPass())===!1){let n=k.opaque,r=k.transmissive;if(j.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];xt(n,r,e,a)}Me&&$e.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];bt(k,e,n,n.viewport)}}else r.length>0&&xt(n,r,e,t),Me&&$e.render(e),bt(k,e,t)}P!==null&&le===0&&(z.updateMultisampleRenderTarget(P),z.updateRenderTargetMipmap(P)),r&&ne.end(N),e.isScene===!0&&e.onAfterRender(N,e,t),it.resetDefaultState(),ue=-1,de=null,M.pop(),M.length>0?(j=M[M.length-1],z.setTextureUnits(j.state.textureUnits),Ee===!0&&Xe.setGlobalState(N.clippingPlanes,j.state.camera)):j=null,te.pop(),k=te.length>0?te[te.length-1]:null,ie!==null&&ie.renderEnd()};function yt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)j.pushLight(e),e.castShadow&&j.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?Te:we;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&Ae.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Oe);let i=Ue.update(e),a=e.material;a.visible&&k.push(e,i,a,n,Ae.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?Te:we;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Ue.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Ae.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Ae.copy(e.boundingSphere.center)),Ae.applyMatrix4(e.matrixWorld).applyMatrix4(Oe)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&k.push(e,i,c,n,Ae.z,s,t)}}else a.visible&&k.push(e,i,a,n,Ae.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)yt(i[e],t,n,r)}function bt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;j.setupLightsView(n),Ee===!0&&Xe.setGlobalState(N.clippingPlanes,n),r&&L.viewport(fe.copy(r)),i.length>0&&St(i,t,n),a.length>0&&St(a,t,n),o.length>0&&St(o,t,n),L.buffers.depth.setTest(!0),L.buffers.depth.setMask(!0),L.buffers.color.setMask(!0),L.setPolygonOffset(!1)}function xt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(j.state.transmissionRenderTarget[r.id]===void 0){let e=Fe.has(`EXT_color_buffer_half_float`)||Fe.has(`EXT_color_buffer_float`);j.state.transmissionRenderTarget[r.id]=new qt(1,1,{generateMipmaps:!0,type:e?g:l,minFilter:c,samples:Math.max(4,Ie.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Pt.workingColorSpace})}let a=j.state.transmissionRenderTarget[r.id],o=r.viewport||fe;a.setSize(o.z*N.transmissionResolutionScale,o.w*N.transmissionResolutionScale);let s=N.getRenderTarget(),u=N.getActiveCubeFace(),d=N.getActiveMipmapLevel();N.setRenderTarget(a),N.getClearColor(he),F=N.getClearAlpha(),F<1&&N.setClearColor(16777215,.5),N.clear(),Me&&$e.render(n);let f=N.toneMapping;N.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),j.setupLightsView(r),Ee===!0&&Xe.setGlobalState(N.clippingPlanes,r),St(e,n,r),z.updateMultisampleRenderTarget(a),z.updateRenderTargetMipmap(a),Fe.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Ct(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(z.updateMultisampleRenderTarget(a),z.updateRenderTargetMipmap(a))}N.setRenderTarget(s,u,d),N.setClearColor(he,F),p!==void 0&&(r.viewport=p),N.toneMapping=f}function St(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Ct(o,t,n,s,l,c)}}function Ct(e,t,n,r,i,a){ie!==null&&i.isNodeMaterial&&ie.setObject(e,i),e.onBeforeRender(N,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(N,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,N.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,N.renderBufferDirect(n,t,r,i,e,a),i.side=2):N.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(N,t,n,r,i,a)}function wt(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Tt(e,t,n){t.isScene!==!0&&(t=je);let r=R.get(e),i=j.state.lights,a=j.state.shadowsArray,o=i.state.version,s=We.getParameters(e,i.state,a,t,n,j.state.lightProbeGridArray),c=We.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=ze.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,dt),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Dt(e,s),d}else s.uniforms=We.getUniforms(e),ie!==null&&e.isNodeMaterial&&ie.build(e,n,s),e.onBeforeCompile(s,N),d=We.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Xe.uniform),Dt(e,s),r.needsLights=G(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=wt(j.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Et(e,t,n,r,i){let a=R.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Tt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function U(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Hl.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Dt(e,t){let n=R.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Ot(e,t,n,r,i){t.isScene!==!0&&(t=je),z.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=P===null?N.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:Pt.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=ze.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(h=N.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=R.get(r),y=j.state.lights;if(Ee===!0&&(De===!0||e!==de)){let t=e===de&&r.id===ue;Xe.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Xe.numPlanes||v.numIntersection!==Xe.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===wt(j.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?Et(r,t,i,s,h):Tt(r,t,i),ie&&r.isNodeMaterial&&ie.onUpdateProgram(r,S,v));let C=!1,w=!1,T=!1,E=S.getUniforms(),O=v.uniforms;if(L.useProgram(S.program)&&(C=!0,w=!0,T=!0),r.id!==ue&&(ue=r.id,w=!0),C||de!==e){L.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(I,`projectionMatrix`,e.projectionMatrix),E.setValue(I,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(I,ke.setFromMatrixPosition(e.matrixWorld)),Ie.logarithmicDepthBuffer&&E.setValue(I,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(I,`isOrthographic`,e.isOrthographicCamera===!0),de!==e&&(de=e,w=!0,T=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(I,`sunShadowMap`,y.state.sunShadowMap,z),y.state.directionalShadowMap.length>0&&E.setValue(I,`directionalShadowMap`,y.state.directionalShadowMap,z),y.state.spotShadowMap.length>0&&E.setValue(I,`spotShadowMap`,y.state.spotShadowMap,z),y.state.pointShadowMap.length>0&&E.setValue(I,`pointShadowMap`,y.state.pointShadowMap,z)),i.isSkinnedMesh){E.setOptional(I,i,`bindMatrix`),E.setOptional(I,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(I,`boneTexture`,e.boneTexture,z))}i.isBatchedMesh&&(E.setOptional(I,i,`batchingTexture`),E.setValue(I,`batchingTexture`,i._matricesTexture,z),E.setOptional(I,i,`batchingIdTexture`),E.setValue(I,`batchingIdTexture`,i._indirectTexture,z),E.setOptional(I,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(I,`batchingColorTexture`,i._colorsTexture,z));let k=n.morphAttributes;if((k.position!==void 0||k.normal!==void 0||k.color!==void 0)&&et.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(I,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(O.envMapIntensity.value=t.environmentIntensity),O.dfgLUT!==void 0&&(O.dfgLUT.value=ad()),w){if(E.setValue(I,`toneMappingExposure`,N.toneMappingExposure),v.needsLights&&kt(O,T),a&&r.fog===!0&&Ge.refreshFogUniforms(O,a),Ge.refreshMaterialUniforms(O,r,ve,_e,j.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=D,t=0;for(let n of j.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;O.probesSH.value=e.textures,O.probesMin.value=e.min,O.probesMax.value=e.max,O.probesResolution.value=e.resolution}Hl.upload(I,U(v),O,z)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Hl.upload(I,U(v),O,z),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(I,`center`,i.center),E.setValue(I,`modelViewMatrix`,i.modelViewMatrix),E.setValue(I,`normalMatrix`,i.normalMatrix),E.setValue(I,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];at.update(n,S),at.bind(n,S)}}return S}function kt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function G(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return ce},this.getActiveMipmapLevel=function(){return le},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(e,t,n){let r=R.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),R.get(e.texture).__webglTexture=t,R.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=R.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){P=e,ce=t,le=n;let r=null,i=!1,a=!1;if(e){let o=R.get(e);if(o.__useDefaultFramebuffer!==void 0){L.bindFramebuffer(I.FRAMEBUFFER,o.__webglFramebuffer),fe.copy(e.viewport),pe.copy(e.scissor),me=e.scissorTest,L.viewport(fe),L.scissor(pe),L.setScissorTest(me),ue=-1;return}if(o.__webglFramebuffer===void 0)z.setupRenderTarget(e);else if(o.__hasExternalTextures)z.rebindTextures(e,R.get(e.texture).__webglTexture,R.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&R.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);z.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=R.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&z.useMultisampledRTT(e)===!1?R.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,fe.copy(e.viewport),pe.copy(e.scissor),me=e.scissorTest}else fe.copy(xe).multiplyScalar(ve).floor(),pe.copy(Se).multiplyScalar(ve).floor(),me=Ce;if(n!==0&&(r=ae),L.bindFramebuffer(I.FRAMEBUFFER,r)&&L.drawBuffers(e,r),L.viewport(fe),L.scissor(pe),L.setScissorTest(me),i){let r=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=R.get(e.textures[t]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,t.__webglTexture,n)}ue=-1};function At(e){let t=R.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Ie.textureFormatReadable(e.format),t.__typeReadable=Ie.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){L.bindFramebuffer(I.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let u=At(o);if(u.__formatReadable===!1){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&I.readPixels(t,n,r,i,rt.convert(c),rt.convert(l),a)}finally{let e=P===null?null:R.get(P).__webglFramebuffer;L.bindFramebuffer(I.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){L.bindFramebuffer(I.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let d=At(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,f),I.bufferData(I.PIXEL_PACK_BUFFER,a.byteLength,I.STREAM_READ),I.readPixels(t,n,r,i,rt.convert(l),rt.convert(u),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null);let p=P===null?null:R.get(P).__webglFramebuffer;L.bindFramebuffer(I.FRAMEBUFFER,p);let m=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await Ze(I,m,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,f),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,a),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(f),I.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;z.setTexture2D(e,0),I.copyTexSubImage2D(I.TEXTURE_2D,n,0,0,o,s,i,a),L.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=rt.convert(t.format),_=rt.convert(t.type),v;t.isData3DTexture?(z.setTexture3D(t,0),v=I.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(z.setTexture2DArray(t,0),v=I.TEXTURE_2D_ARRAY):(z.setTexture2D(t,0),v=I.TEXTURE_2D),L.activeTexture(I.TEXTURE0),L.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,t.flipY),L.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),L.pixelStorei(I.UNPACK_ALIGNMENT,t.unpackAlignment);let y=L.getParameter(I.UNPACK_ROW_LENGTH),b=L.getParameter(I.UNPACK_IMAGE_HEIGHT),x=L.getParameter(I.UNPACK_SKIP_PIXELS),S=L.getParameter(I.UNPACK_SKIP_ROWS),C=L.getParameter(I.UNPACK_SKIP_IMAGES);L.pixelStorei(I.UNPACK_ROW_LENGTH,h.width),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,h.height),L.pixelStorei(I.UNPACK_SKIP_PIXELS,l),L.pixelStorei(I.UNPACK_SKIP_ROWS,u),L.pixelStorei(I.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=R.get(e),r=R.get(t),h=R.get(n.__renderTarget),g=R.get(r.__renderTarget);L.bindFramebuffer(I.READ_FRAMEBUFFER,h.__webglFramebuffer),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(e).__webglTexture,i,d+n),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(t).__webglTexture,a,m+n)),I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.DEPTH_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||R.has(e)){let n=R.get(e),r=R.get(t);L.bindFramebuffer(I.READ_FRAMEBUFFER,oe),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,se);for(let e=0;e<c;e++)w?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,n.__webglTexture,i),T?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,r.__webglTexture,a),i===0?T?I.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):I.copyTexSubImage2D(v,a,f,p,l,u,o,s):I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.COLOR_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?I.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h);L.pixelStorei(I.UNPACK_ROW_LENGTH,y),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,b),L.pixelStorei(I.UNPACK_SKIP_PIXELS,x),L.pixelStorei(I.UNPACK_SKIP_ROWS,S),L.pixelStorei(I.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&I.generateMipmap(v),L.unbindTexture()},this.initRenderTarget=function(e){R.get(e).__webglFramebuffer===void 0&&z.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?z.setTextureCube(e,0):e.isData3DTexture?z.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?z.setTexture2DArray(e,0):z.setTexture2D(e,0),L.unbindTexture()},this.resetState=function(){ce=0,le=0,P=null,L.reset(),it.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return He}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Pt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Pt._getUnpackColorSpace()}},sd=(e,t,n,r,i,a,o,s=r-.04)=>({z:e,yb:t,hwB:s,yl:n,hw:r,ys:i,tw:a,yt:o});function cd(e,t){if(t>=e[0].z)return e[0];let n=e[e.length-1];if(t<=n.z)return n;for(let n=0;n<e.length-1;n++){let r=e[n],i=e[n+1];if(t<=r.z&&t>=i.z){let e=(r.z-t)/(r.z-i.z),n=(t,n)=>t+(n-t)*e;return{z:t,yb:n(r.yb,i.yb),hwB:n(r.hwB,i.hwB),yl:n(r.yl,i.yl),hw:n(r.hw,i.hw),ys:n(r.ys,i.ys),tw:n(r.tw,i.tw),yt:n(r.yt,i.yt)}}}return n}function ld(e){return[[-e.hwB,e.yb],[e.hwB,e.yb],[e.hw,e.yl],[e.hw,e.ys],[e.tw,e.yt],[-e.tw,e.yt],[-e.hw,e.ys],[-e.hw,e.yl]].map(([t,n])=>new W(t,n,e.z))}function ud(e,t){let n=e.map(ld),r=[],i=new Or,a=(e,t,n)=>r.push(e.x,e.y,e.z,t.x,t.y,t.z,n.x,n.y,n.z);for(let e=0;e<8;e++){let o=r.length/3,s=(e+1)%8;for(let t=0;t<n.length-1;t++){let r=n[t],i=n[t+1];a(r[e],i[e],i[s]),a(r[e],i[s],r[s])}i.addGroup(o,r.length/3-o,t(e))}let o=r.length/3,s=n[0],c=n[n.length-1];for(let e=1;e<7;e++)a(s[0],s[e],s[e+1]),a(c[0],c[e+1],c[e]);return i.addGroup(o,r.length/3-o,0),i.setAttribute(`position`,new gr(r,3)),i.computeVertexNormals(),i}function dd(e,t){let n=1e-8,r=e.map(e=>t.distanceToPoint(e));if(r.every(e=>e<=n))return{inside:[],outside:e};if(r.every(e=>e>=-1e-8))return{inside:e,outside:[]};let i=[],a=[];for(let t=0;t<e.length;t++){let o=e[t],s=e[(t+1)%e.length],c=r[t],l=r[(t+1)%e.length];if(c>=-1e-8&&i.push(o),c<=n&&a.push(o),c>n&&l<-1e-8||c<-1e-8&&l>n){let e=o.clone().lerp(s,c/(c-l));i.push(e),a.push(e)}}return{inside:i,outside:a}}function fd(e,t){if(!t.length)return e;let n=[];for(let e of t)for(let t of[-1,1]){let r=[new Ir(new W(t,0,0),-e.innerX),new Ir(new W(0,0,1),e.radius-e.z),new Ir(new W(0,0,-1),e.radius+e.z)];for(let t=0;t<12;t++){let n=(t+.5)*Math.PI/12;r.push(new Ir(new W(0,-Math.sin(n),-Math.cos(n)),e.radius*Math.cos(Math.PI/24)+e.cy*Math.sin(n)+e.z*Math.cos(n)))}n.push(r)}let r=e.index?e.toNonIndexed():e,i=r.getAttribute(`position`),a=[],o=new Or,s=r.groups.length?r.groups:[{start:0,count:i.count,materialIndex:0}];for(let e of s){let t=a.length/3;for(let t=e.start;t<e.start+e.count;t+=3){let e=[[0,1,2].map(e=>new W().fromBufferAttribute(i,t+e))];for(let t of n){let n=[];for(let r of e){let e=r;for(let r of t){let{inside:t,outside:i}=dd(e,r);if(i.length>=3&&n.push(i),e=t,e.length<3)break}}e=n}for(let t of e)for(let e=1;e<t.length-1;e++){let n=t[0],r=t[e],i=t[e+1];new W().subVectors(r,n).cross(new W().subVectors(i,n)).lengthSq()<1e-16||a.push(...n.toArray(),...r.toArray(),...i.toArray())}}o.addGroup(t,a.length/3-t,e.materialIndex)}return o.setAttribute(`position`,new gr(a,3)),o.computeVertexNormals(),r!==e&&r.dispose(),e.dispose(),o}var pd=class{car=new Tn;brakes=[];outer=new oi({color:328965,side:1});brakeMat=new No({color:13642282,emissive:3342336});arches;constructor(e=[]){this.arches=e,this.car.name=`car`}lam(e,t={}){return new No({color:e,flatShading:!0,...t})}decal(e){return this.lam(e,{side:2,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}hull(e,t,n){return new K(fd(ud(e,e=>+!!n.has(e)),this.arches),t)}outline(e,t=1.025){let n=e.geometry;n.boundingBox||n.computeBoundingBox();let r=n.boundingBox.getCenter(new W),i=new K(n,this.outer);return i.scale.setScalar(t),i.position.copy(r).multiplyScalar(1-t),i.raycast=()=>{},i.castShadow=!1,i.userData.isOutline=!0,e.add(i),e}box(e,t,n,r,i,a,o){let s=new K(new Ji(e,t,n),r);return s.position.set(i,a,o),this.car.add(s),s}cylZ(e,t,n,r,i,a,o){let s=new K(new Xi(e,e,t,n),r);return s.rotation.x=Math.PI/2,s.position.set(i,a,o),this.car.add(s),s}torusZ(e,t,n,r,i,a,o){let s=new K(new So(e,t,4,n),r);return s.position.set(i,a,o),this.car.add(s),s}beam(e,t,n,r){let i=new W().subVectors(t,e),a=new K(new Ji(n,i.length(),n),r);return a.position.copy(e).addScaledVector(i,.5),a.quaternion.setFromUnitVectors(new W(0,1,0),i.normalize()),this.car.add(a),a}windowPost(e,t,n,r,i){let a=cd(e,t),o=.012,s=new W(n*(a.hw+o),a.yb,t),c=new W(n*(a.hw+o),a.ys+o,t),l=new W(n*(a.tw+o),a.yt+o,t);this.beam(s,c,r,i),this.beam(c,l,r,i)}sidePanel(e,t,n,r){let i=new bo(new ka(e.map(([e,n])=>new U(t>0?-e:e,n))));i.rotateY(t*Math.PI/2),i.translate(t*n,0,0);let a=new K(fd(i,this.arches),r);return this.car.add(a),a}flankBand(e,t,n,r,i,a,o,s=.006){let c=[n,...e.map(e=>e.z).filter(e=>e<n&&e>r),r],l=[];for(let n=0;n<c.length-1;n++){let r=c[n],o=c[n+1],u=t*(cd(e,r).hw+s),d=t*(cd(e,o).hw+s),f=a(r),p=a(o);l.push(u,i,r,d,i,o,u,f,r),l.push(u,f,r,d,i,o,d,p,o)}let u=new Or;u.setAttribute(`position`,new gr(l,3)),u.computeVertexNormals();let d=new K(fd(u,this.arches),o);return this.car.add(d),d}flare(e,t,n,r){let i=[[e+n.ro,n.y0],[e+n.ro,n.cy]];for(let t=1;t<=16;t++){let r=t/16*Math.PI;i.push([e+n.ro*Math.cos(r),n.cy+n.ro*Math.sin(r)])}i.push([e-n.ro,n.y0],[e-n.ri,n.y0],[e-n.ri,n.cy]);for(let t=16;t>=1;t--){let r=t/16*Math.PI;i.push([e+n.ri*Math.cos(r),n.cy+n.ri*Math.sin(r)])}i.push([e+n.ri,n.y0]);let a=new K(new mo(new ka(i.map(([e,n])=>new U(t>0?-e:e,n))),{depth:n.depth,bevelEnabled:!1}),r);return a.rotation.y=t*Math.PI/2,a.position.x=t*n.x,this.car.add(a),a}archWell(e,t,n,r,i){let a=[[t-r.r,r.y0]];for(let e=16;e>=0;e--){let n=e/16*Math.PI;a.push([t+r.r*Math.cos(n),r.cy+r.r*Math.sin(n)])}a.push([t+r.r,r.y0]);let o=new K(new bo(new ka(a.map(([e,t])=>new U(n>0?-e:e,t)))),i);o.rotation.y=n*Math.PI/2,o.position.x=n*(r.innerX??.7),this.car.add(o);let s=[];for(let t=0;t<a.length-1;t++){let[r,i]=a[t],[c,l]=a[t+1],u=n*cd(e,r).hw,d=n*cd(e,c).hw,f=o.position.x;s.push(f,i,r,u,i,r,d,l,c,f,i,r,d,l,c,f,l,c)}let c=new Or;return c.setAttribute(`position`,new gr(s,3)),c.computeVertexNormals(),this.car.add(new K(c,i)),o}deckStrip(e,t,n,r,i,a,o=.008){let s=[r,...e.map(e=>e.z).filter(e=>e<r&&e>i),i],c=[];for(let r=0;r<s.length-1;r++){let i=s[r],a=s[r+1],l=cd(e,i).yt+o,u=cd(e,a).yt+o;c.push(t,l,i,n,u,a,t,u,a),c.push(t,l,i,n,l,i,n,u,a)}let l=new Or;l.setAttribute(`position`,new gr(c,3)),l.computeVertexNormals();let u=new K(fd(l,this.arches),a);return this.car.add(u),u}shoulderStrip(e,t,n,r,i,a,o,s=.006){let c=[i,...e.map(e=>e.z).filter(e=>e<i&&e>a),a],l=[],u=(e,t)=>{let n=(t-e.tw)/Math.max(.001,e.hw-e.tw);return e.yt+(e.ys-e.yt)*Math.max(0,Math.min(1,n))};for(let i of c){let a=cd(e,i),o=Math.min(n,a.hw-.008),c=Math.min(a.tw,a.hw-.008),d=Math.min(r,a.hw-.008);l.push([o,c,d].map(e=>new W(t*e,u(a,e)+s,i)))}let d=[];for(let e=0;e<l.length-1;e++){let t=l[e],n=l[e+1];for(let e=0;e<2;e++)d.push(t[e].x,t[e].y,t[e].z,t[e+1].x,t[e+1].y,t[e+1].z,n[e].x,n[e].y,n[e].z),d.push(t[e+1].x,t[e+1].y,t[e+1].z,n[e+1].x,n[e+1].y,n[e+1].z,n[e].x,n[e].y,n[e].z)}let f=new Or;f.setAttribute(`position`,new gr(d,3)),f.computeVertexNormals();let p=new K(fd(f,this.arches),o);return this.car.add(p),p}wheel(e,t){let n=new Tn,r=new Xi(e.radius,e.radius,e.width,e.cylSeg);r.rotateZ(Math.PI/2),n.add(this.outline(new K(r,t.tyre),e.tyreOutline));for(let r=0;r<e.treads;r++){let i=r/e.treads*Math.PI*2,a=new K(new Ji(e.width+.002,e.treadH,e.treadD),t.ink);a.position.set(0,Math.cos(i)*e.treadR,Math.sin(i)*e.treadR),a.rotation.x=i,n.add(a)}let i=new Tn;i.position.x=e.width/2+.004,n.add(i);let a=new Xi(e.discR,e.discR,e.discH,e.discSeg);if(a.rotateZ(Math.PI/2),i.add(new K(a,t.ink)),e.band&&t.band){let n=new So(e.band[0],e.band[1],4,18);n.rotateY(Math.PI/2),i.add(new K(n,t.band))}let o=new So(e.rim[0],e.rim[1],4,e.rimSeg);o.rotateY(Math.PI/2),i.add(new K(o,t.face));for(let n=0;n<5;n++){let r=new Tn;r.rotation.x=n*2*Math.PI/5;let a=new K(new Ji(e.spoke[0],e.spoke[1],e.spoke[2]),t.face);a.position.set(e.spokeAt[0],e.spokeAt[1],0),r.add(a),i.add(r)}let s=new Xi(e.hubR,e.hubR,.04,10);s.rotateZ(Math.PI/2),i.add(new K(s,t.face));let c=new Xi(e.capR,e.capR,.03,8);c.rotateZ(Math.PI/2);let l=new K(c,t.ink);return l.position.x=e.capX,i.add(l),n}finish(e){let t=1.025-e.wheel.width/2,n=[],r=[[`wheelFL`,-1,e.frontZ],[`wheelFR`,1,e.frontZ],[`wheelRL`,-1,e.rearZ],[`wheelRR`,1,e.rearZ]];for(let[i,a,o]of r){let r=new Tn;r.name=i+`Mount`,r.position.set(a*t,e.wheel.radius,o),a<0&&(r.rotation.y=Math.PI);let s=this.wheel(e.wheel,e.mats);s.name=i,r.add(s),this.car.add(r),n.push(s)}return this.car.userData.wheels=n,this.car.userData.frontMounts=this.car.children.filter(e=>e.name===`wheelFLMount`||e.name===`wheelFRMount`),this.car.userData.brakes=this.brakes,this.car.traverse(e=>{e.isMesh&&!e.userData.isOutline&&(e.castShadow=!0,e.receiveShadow=!0)}),this.car}tailLamp(e,t,n,r,i){let a=this.box(e,t,.02,this.brakeMat,n,r,i);return this.brakes.push(a),a}},md=[sd(2.15,.18,.26,.8,.58,.7,.6),sd(1.95,.16,.24,.88,.63,.78,.65),sd(1.7,.15,.23,.93,.68,.84,.72),sd(1.2,.15,.23,.95,.7,.86,.78),sd(.7,.15,.23,.96,.72,.88,.82),sd(.3,.15,.23,.96,.74,.88,.84),sd(-.3,.15,.23,.97,.74,.89,.86),sd(-1,.15,.23,.97,.74,.89,.86),sd(-1.6,.15,.23,.96,.74,.88,.85),sd(-2.1,.18,.26,.93,.72,.85,.84),sd(-2.3,.22,.3,.86,.7,.8,.82)],hd=[sd(.62,.8,.82,.8,.86,.74,.9),sd(.2,.82,.84,.82,1.02,.62,1.29),sd(-.2,.84,.86,.82,1.1,.62,1.3),sd(-.85,.84,.86,.82,1.1,.62,1.3),sd(-1.25,.84,.86,.8,1.02,.66,1.12),sd(-1.42,.84,.86,.76,.9,.7,.9)],gd={radius:.35,width:.27,cylSeg:16,tyreOutline:1.018,treads:10,treadH:.055,treadD:.07,treadR:.32,discR:.225,discH:.018,discSeg:16,rim:[.2,.026],rimSeg:16,spoke:[.032,.18,.058],spokeAt:[.01,.1],hubR:.062,capR:.038,capX:.024},_d=1.45,vd=-1.5,yd=15249452,bd=15920865,xd=13646386,Sd=1382172,Cd=2376790,wd=1315862,Td=10134187,Ed=15769648;function Dd(){let e=new pd([_d,vd].map(e=>({z:e,radius:.385,cy:gd.radius,innerX:.7}))),t=e.box.bind(e),n=e.beam.bind(e),r=e.sidePanel.bind(e),i=e.outline.bind(e),a=e=>cd(md,e),o=(t,n,r,i,a,o)=>e.deckStrip(md,t,n,r,i,a,o),s=(t,n,r,i,a,o,s)=>e.shoulderStrip(md,t,n,r,i,a,o,s),c={white:e.lam(bd),yellow:e.lam(yd),red:e.lam(xd),ink:e.lam(Sd),glass:e.lam(Cd),tyre:e.lam(wd),silver:e.lam(Td),amber:e.lam(Ed,{emissive:4202496}),lamp:e.lam(16249560,{emissive:1708548}),chrome:e.lam(13028306),dYellow:e.decal(yd),dRed:e.decal(xd),dInk:e.decal(Sd)},l=e.hull(md,[c.white,c.ink],new Set([0,1,7]));l.name=`body`,e.car.add(i(l,1.012));for(let e of[1,-1])s(e,.58,.93,2.14,.98,c.dYellow,.02),s(e,.58,.93,-.98,-2.14,c.dYellow,.02);let u=e.hull(hd,[c.glass],new Set);u.name=`cabin`,e.car.add(i(u,1.022));for(let r of[1,-1])n(new W(r*.8,.8,.62),new W(r*.62,1.28,.18),.06,c.white),n(new W(r*.62,1.28,.18),new W(r*.62,1.28,-.96),.055,c.white),n(new W(r*.62,1.28,-.96),new W(r*.8,.84,-1.4),.07,c.white),e.windowPost(hd,-.4,r,.065,c.white),t(.018,.022,1.86,c.dInk,r*.832,.795,-.36);i(t(1.2,.03,1.12,c.white,0,1.3,-.4),1.012),e.deckStrip(hd,-.14,.14,-.22,-.86,c.dRed,.025),i(t(.36,.075,.3,c.white,0,1.335,.01),1.04);for(let e of[1,-1])t(.012,.032,.18,c.ink,e*.185,1.338,.02);let d=new K(new Xi(.008,.008,.34,6),c.ink);d.position.set(-.46,1.47,-1.14),d.rotation.z=-.14,e.car.add(d),o(-.8,.8,.7,.55,c.dRed,.01),o(-.74,.74,-1.06,-1.18,c.dRed,.01),t(.4,.02,.26,c.ink,0,a(1.08).yt+.012,1.08);for(let e=0;e<3;e++)t(.3,.01,.02,c.chrome,0,a(1.08).yt+.026,1+e*.075);for(let e of[1,-1])t(.055,.016,.055,c.chrome,e*.56,a(1.82).yt+.012,1.82);for(let n of[1,-1]){r([[1.62,.22],[1.62,.52],[-1.72,.52],[-1.72,.22]],n,.966,c.dYellow),r([[1.62,.16],[1.62,.22],[-1.72,.22],[-1.72,.16]],n,.967,c.dInk),r([[-.98,.66],[-1.14,.66],[-1.34,.38],[-1.2,.38]],n,.969,c.dRed),t(.012,.016,.71,c.dInk,n*.97,.545,1.095),t(.012,.016,1.07,c.dInk,n*.97,.545,-.915),t(.012,.42,.01,c.dInk,n*.971,.51,.96),t(.012,.42,.01,c.dInk,n*.971,.51,-.58),t(.02,.03,.14,c.ink,n*.974,.66,.28),t(.02,.03,.14,c.ink,n*.974,.66,-.74),t(.05,.05,.1,c.ink,n*.998,.82,.62),t(.16,.1,.07,c.ink,n*1.04,.855,.6);let i=new K(new Xi(.075,.075,.012,10),c.chrome);i.rotation.z=Math.PI/2,i.position.set(n*.975,.64,-1.16),e.car.add(i)}let f={ro:.46,ri:.385,cy:.35,y0:.15,depth:.06,x:.985};for(let t of[1,-1])r([[.72,.32],[.72,.69],[-.36,.69],[-.36,.32]],t,.978,c.dInk),r([[.65,.35],[.65,.66],[-.29,.66],[-.29,.35]],t,.98,e.decal(bd)),r([[.44,.6],[.44,.54],[.12,.54],[.29,.39],[.16,.39],[-.03,.56],[-.03,.6]].map(([e,n])=>[t<0?.41-e:e,n]),t,.984,c.dInk);for(let n of[1,-1]){for(let t of[_d,vd])e.archWell(md,t,n,{r:.385,cy:gd.radius,y0:.14},c.dInk);e.flare(_d,n,f,c.yellow),e.flare(vd,n,f,c.yellow);for(let e of[1.01,-1.94])t(.26,.2,.025,c.ink,n*.885,.15,e)}t(1.76,.12,.16,c.yellow,0,.275,2.17),t(1.56,.14,.14,c.yellow,0,.18,2.19),t(1.84,.035,.2,c.ink,0,.12,2.185),t(1.52,.18,.08,c.ink,0,.435,2.175),t(1.54,.22,.1,c.ink,0,.585,2.16),t(.64,.1,.05,c.ink,0,.205,2.245);for(let e=0;e<3;e++)t(.86,.012,.02,c.chrome,0,.39+e*.026,2.218);t(.1,.06,.05,c.red,-.62,.235,2.255);for(let n of[1,-1]){e.cylZ(.086,.035,14,c.lamp,n*.36,.615,2.222),e.torusZ(.094,.012,14,c.ink,n*.36,.615,2.242);for(let t of[.5,.17])e.cylZ(.052,.03,10,c.lamp,n*t,.5,2.224),e.torusZ(.059,.009,10,c.ink,n*t,.5,2.242);t(.14,.06,.04,c.ink,n*.62,.33,2.24),t(.1,.035,.06,c.amber,n*.7,.395,2.23)}t(1.72,.16,.12,c.yellow,0,.32,-2.34),t(1.7,.17,.06,c.ink,0,.68,-2.315);for(let n of[1,-1])e.tailLamp(.34,.11,n*.55,.68,-2.35),t(.1,.06,.02,c.amber,n*.315,.665,-2.35);t(.3,.1,.02,c.white,0,.5,-2.35),t(1.1,.08,.2,c.ink,0,.165,-2.29);for(let e of[1,-1])n(new W(e*.42,.84,-2.02),new W(e*.42,1.2,-2.12),.05,c.ink),i(t(.045,.15,.28,c.ink,e*.8,1.225,-2.14),1.05);return i(t(1.6,.04,.26,c.ink,0,1.225,-2.14),1.02),t(1.6,.03,.03,c.ink,0,1.23,-2.275),e.cylZ(.048,.14,10,c.ink,.55,.215,-2.35),e.finish({wheel:gd,mats:{tyre:c.tyre,ink:c.ink,face:c.silver},frontZ:_d,rearZ:vd})}var Od=[sd(2.2,.22,.3,.78,.48,.6,.5),sd(1.9,.19,.27,.9,.6,.78,.62),sd(1.6,.18,.26,.94,.68,.86,.72),sd(1.1,.18,.26,.96,.7,.88,.76),sd(.6,.18,.26,.97,.72,.89,.78),sd(0,.18,.26,.97,.74,.9,.79),sd(-.9,.18,.26,.97,.75,.9,.79),sd(-1.7,.18,.26,.96,.74,.88,.78),sd(-2.25,.24,.32,.88,.68,.8,.74)],kd=[sd(.92,.76,.78,.8,.82,.74,.8),sd(.56,.79,.81,.83,.9,.68,1.15),sd(-.14,.81,.83,.85,.98,.58,1.3),sd(-.72,.81,.83,.85,.98,.58,1.3),sd(-1.62,.81,.83,.85,.98,.58,1.3),sd(-1.95,.8,.82,.83,.99,.62,1.12),sd(-2.16,.78,.8,.79,.86,.73,.86)],Ad={radius:.35,width:.29,cylSeg:16,tyreOutline:1.018,treads:12,treadH:.06,treadD:.078,treadR:.318,discR:.23,discH:.018,discSeg:16,rim:[.205,.028],rimSeg:16,band:[.293,.016],spoke:[.038,.185,.062],spokeAt:[.01,.105],hubR:.062,capR:.036,capX:.024},jd=1.45,Md=-1.5,Nd=15390118,Pd=14836255,Fd=15591128,Id=1382426,Ld=2837842,Rd=1315862,zd=9397520,Bd=15902266,Vd=15920865;function Hd(){let e=new pd([jd,Md].map(e=>({z:e,radius:.385,cy:Ad.radius,innerX:.7}))),t=e.box.bind(e),n=e.beam.bind(e),r=e.outline.bind(e),i=e=>cd(Od,e),a=e=>i(e).hw+.006,o=(t,n,r,i,a,o,s)=>e.shoulderStrip(Od,t,n,r,i,a,o,s),s={sand:e.lam(Nd),orange:e.lam(Pd),white:e.lam(Fd),ink:e.lam(Id),glass:e.lam(Ld),tyre:e.lam(Rd),gold:e.lam(zd,{emissive:1839104}),amber:e.lam(Bd,{emissive:4202496}),lamp:e.lam(16249560,{emissive:1708548}),band:e.lam(15920865),dOrange:e.decal(Pd),dInk:e.decal(Id),dCream:e.decal(Vd),rack:e.lam(3423296),rackEdge:e.lam(6713464),boardEdge:e.lam(16030533)},c=e.hull(Od,[s.sand,s.ink],new Set([0,1,7]));c.name=`body`,e.car.add(r(c,1.012));let l={r:.385,cy:.35,y0:.1},u={ro:.415,ri:.385,cy:.35,y0:.1,depth:.075,x:.94};for(let n of[1,-1]){e.archWell(Od,jd,n,l,s.dInk),e.archWell(Od,Md,n,l,s.dInk),e.flare(jd,n,{...u,x:i(jd).hw-.005},s.orange),e.flare(Md,n,{...u,x:i(Md).hw-.005},s.orange);for(let e of[.99,-1.96])t(.02,.26,.26,s.ink,n*(a(e)+.014),.175,e)}let d=e.hull(kd,[s.glass],new Set);d.name=`cabin`,e.car.add(r(d,1.022));for(let r of[1,-1])n(new W(r*.86,.86,.9),new W(r*.6,1.3,-.04),.075,s.sand),e.windowPost(kd,-.34,r,.075,s.sand),n(new W(r*.6,1.3,-.04),new W(r*.6,1.3,-1.62),.06,s.sand),n(new W(r*.6,1.3,-1.62),new W(r*.88,.86,-2.02),.075,s.sand),e.windowPost(kd,-.68,r,.065,s.sand),t(.018,.024,2.86,s.dInk,r*.842,.755,-.56);r(t(1.12,.03,1.54,s.sand,0,1.3,-.8325),1.012);for(let e of[1,-1])t(.016,.02,1.55,s.dInk,e*.552,1.296,-.8325);for(let e of[1,-1]){for(let n of[-.25,-1.42])t(.1,.05,.14,s.ink,e*.43,1.34,n);t(.05,.095,1.46,s.rack,e*.48,1.412,-.835),t(.052,.012,1.46,s.rackEdge,e*.48,1.459,-.835)}for(let e of[-.13,-1.54])t(.96,.065,.05,s.rack,0,1.398,e);for(let e=0;e<6;e++)t(.91,.026,.075,s.rack,0,1.37,-.25-e*.234);let f=new ka;f.moveTo(-.085,-.57),f.lineTo(.085,-.57),f.lineTo(.135,-.52),f.lineTo(.135,.52),f.lineTo(.085,.57),f.lineTo(-.085,.57),f.lineTo(-.135,.52),f.lineTo(-.135,-.52),f.closePath();for(let e of[-.36,-.12,.12,.36]){let t=new Oa;t.moveTo(-.065,e-.065),t.lineTo(-.065,e+.065),t.lineTo(.065,e+.065),t.lineTo(.065,e-.065),t.closePath(),f.holes.push(t)}let p=new mo(f,{depth:.026,bevelEnabled:!0,bevelThickness:.005,bevelSize:.008,bevelSegments:1});p.rotateX(-Math.PI/2);for(let n of[1,-1]){let r=new K(p,s.orange);r.position.set(n*.225,1.39,-.835),e.car.add(r);for(let e of[-1,1])t(.018,.015,.94,s.boardEdge,n*.225+e*.112,1.423,-.835)}for(let e of[-.32,-1.35])t(.79,.02,.045,s.ink,0,1.439,e),t(.075,.024,.065,s.rackEdge,0,1.453,e);n(new W(.9,.8,.74),new W(.86,1.33,.18),.055,s.ink),t(.076,.095,.15,s.ink,.86,1.375,.14),t(.44,.02,.22,s.ink,0,i(.9).yt+.012,.9),e.deckStrip(Od,-.26,.26,1.86,1.14,s.dOrange,.01);for(let e of[1,-1])o(e,.62,.83,1.74,1.18,s.dInk,.014);for(let e of[1,-1])t(.055,.016,.055,s.ink,e*.52,i(1.68).yt+.012,1.68);for(let n of[1,-1]){e.flankBand(Od,n,1.86,-2.12,.3,()=>.56,s.dOrange),e.flankBand(Od,n,1.86,-2.12,.56,()=>.6,s.dCream,.008),e.sidePanel([[.55,.32],[.55,.63],[-.2,.63],[-.2,.32]],n,a(0)+.008,s.dCream),e.sidePanel([[.37,.37],[.37,.58],[.25,.58],[.25,.37]],n,a(0)+.011,s.dInk),e.sidePanel([[.07,.37],[.07,.58],[-.05,.58],[-.05,.37]],n,a(0)+.011,s.dInk),t(.014,.016,2.7,s.dInk,n*(a(0)+.01),.25,0),t(.012,.4,.01,s.dInk,n*(a(0)+.002),.47,.92),t(.012,.4,.01,s.dInk,n*(a(0)+.002),.47,-.46),t(.024,.03,.15,s.ink,n*(a(0)+.006),.64,.22),t(.024,.03,.15,s.ink,n*(a(0)+.006),.64,-.62),t(.024,.06,.12,s.ink,n*(a(.8)+.004),.8,.8),t(.05,.04,.1,s.ink,n*.96,.87,.7),t(.14,.09,.06,s.ink,n*1.026,.895,.68),t(.035,.055,.22,s.amber,n*(a(1.5)+.004),.42,1.5);let r=new K(new Xi(.075,.075,.012,10),s.ink);r.rotation.z=Math.PI/2,r.position.set(n*(a(-1.52)+.004),.72,-1.52),e.car.add(r)}for(let e of[1,-1])o(e,.54,1,-1.12,-2.12,s.dOrange,.008);t(1.82,.04,.18,s.ink,0,.105,2.12),t(1.66,.16,.1,s.ink,0,.19,2.13),t(1.78,.13,.13,s.ink,0,.37,2.14),t(1.16,.21,.09,s.ink,0,.565,2.11);for(let n of[1,-1])t(.12,.3,.12,s.ink,n*.82,.44,2.14),t(.34,.08,.07,s.ink,n*.27,.46,2.17),t(.1,.035,.05,s.amber,n*.72,.375,2.16),e.cylZ(.135,.04,14,s.lamp,n*.3,.555,2.16),e.torusZ(.146,.016,14,s.ink,n*.3,.555,2.185),e.cylZ(.056,.03,10,s.lamp,n*.52,.5,2.13),e.torusZ(.063,.01,10,s.ink,n*.52,.5,2.145);t(.1,.055,.05,s.orange,-.62,.22,2.19),t(1.74,.15,.12,s.ink,0,.3,-2.26),t(.4,.1,.1,s.ink,.42,.255,-2.36),t(1.1,.08,.2,s.ink,0,.115,-2.2);for(let n of[1,-1])e.tailLamp(.34,.12,n*.5,.6,-2.3),t(.1,.05,.02,s.amber,n*.28,.6,-2.3);t(.3,.1,.02,s.white,0,.44,-2.31),r(t(1.34,.055,.16,s.ink,0,.905,-2.19),1.05),t(.06,.14,.1,s.ink,.56,.83,-2.18),t(.06,.14,.1,s.ink,-.56,.83,-2.18);let m=e.wheel(Ad,{tyre:s.tyre,ink:s.ink,face:s.gold,band:s.band});return m.rotation.y=Math.PI/2,m.position.set(0,.9,-2.32),e.car.add(m),t(.09,.34,.07,s.ink,0,.98,-2.22),e.cylZ(.05,.14,10,s.ink,.54,.22,-2.32),e.finish({wheel:Ad,mats:{tyre:s.tyre,ink:s.ink,face:s.gold,band:s.band},frontZ:jd,rearZ:Md})}var Ud=(e,t,n,r,i,a,o)=>sd(e,t,n,r,i,a,o,r-.1),Wd=[Ud(2.3,.2,.26,.66,.32,.5,.34),Ud(1.95,.17,.24,.86,.5,.66,.48),Ud(1.45,.15,.22,.95,.72,.7,.63),Ud(.95,.15,.22,.97,.68,.78,.65),Ud(.5,.15,.22,.98,.64,.8,.66),Ud(-.9,.15,.22,.98,.66,.8,.7),Ud(-1.5,.15,.22,.98,.73,.76,.71),Ud(-1.95,.17,.24,.97,.7,.84,.72),Ud(-2.3,.22,.28,.93,.66,.82,.7)],Gd=[Ud(.66,.58,.6,.8,.64,.72,.655),Ud(-.25,.6,.62,.82,.71,.58,.93),Ud(-.95,.62,.64,.82,.72,.58,.93),Ud(-1.35,.64,.66,.78,.7,.62,.74)],Kd={radius:.33,width:.26,cylSeg:14,tyreOutline:1.03,treads:0,treadH:0,treadD:0,treadR:0,discR:.25,discH:.02,discSeg:14,rim:[.22,.03],rimSeg:14,spoke:[.03,.2,.06],spokeAt:[.01,.11],hubR:.075,capR:.045,capX:.025},qd=1.45,Jd=-1.5,Yd=[{body:15852732,a:2074010,b:12724350}],Xd=Yd.length,Zd=Xd+1,Qd=Yd.length+2,$d=[`PEARL GT`,`GROUP B`,`DUNE RUNNER`];function ef(e=0){if(e===Xd)return Dd();if(e===Zd)return Hd();let t=Yd[(e%Yd.length+Yd.length)%Yd.length],n=new pd([qd,Jd].map(e=>({z:e,radius:.365,cy:Kd.radius,innerX:.7}))),r=n.car,i=n.box.bind(n),a=n.beam.bind(n),o=n.outline.bind(n),s=e=>cd(Wd,e),c={cream:n.lam(t.body),dark:n.lam(1513759),glass:n.lam(2112592),well:n.lam(789776),tyre:n.lam(1315860),gold:n.lam(12884524),amber:n.lam(15769648,{emissive:4202496}),teal:n.decal(t.a),magenta:n.decal(t.b)},l=new Set([0,1,7]),u=n.hull(Wd,[c.cream,c.dark],l);u.name=`body`,r.add(o(u,1.014));for(let e of[1,-1])for(let t of[qd,Jd])n.archWell(Wd,t,e,{r:.365,cy:Kd.radius,y0:.14},n.decal(1054492)),n.flare(t,e,{ro:.405,ri:.365,cy:Kd.radius,y0:.16,depth:.035,x:s(t).hw-.006},c.cream);let d=n.hull(Gd,[c.glass],new Set);d.name=`cabin`,r.add(o(d,1.012));for(let e of[1,-1])a(new W(e*.73,.655,.64),new W(e*.59,.935,-.25),.05,c.cream),a(new W(e*.59,.935,-.25),new W(e*.59,.935,-.95),.04,c.cream),a(new W(e*.59,.935,-.95),new W(e*.66,.74,-1.35),.05,c.cream),n.windowPost(Gd,-.6,e,.035,c.dark),i(.1,.045,.12,c.dark,e*.88,.69,.43),i(.14,.085,.2,c.cream,e*.99,.72,.43);i(1.12,.015,.68,c.cream,0,.938,-.6),i(1.04,.03,.6,c.dark,0,.725,-1.72);for(let e=0;e<6;e++)i(.98,.025,.04,c.cream,0,.745,-1.48-e*.095);i(.06,.03,.6,c.cream,0,.745,-1.72),n.deckStrip(Wd,-.16,-.045,2.2,.62,c.teal,.006),n.deckStrip(Wd,.045,.16,2.2,.62,c.magenta,.006),n.deckStrip(Gd,-.16,-.045,-.28,-.92,c.teal,.018),n.deckStrip(Gd,.045,.16,-.28,-.92,c.magenta,.018);let f=[[.4,.34],[-.45,.34],[-.85,.62],[-.67,.62],[-.36,.42],[.4,.42]],p=[[.4,.26],[-.55,.26],[-1.02,.62],[-.85,.62],[-.45,.34],[.4,.34]];for(let e of[1,-1])n.sidePanel(f,e,.986,c.teal),n.sidePanel(p,e,.986,c.magenta),n.sidePanel([[-.83,.44],[-1.06,.43],[-1.06,.65],[-.66,.62]],e,.992,n.decal(1450793)),i(.026,.028,.16,c.dark,e*.992,.6,-.36),i(.018,.3,.018,c.dark,e*.988,.48,.43),i(.075,.055,1.94,c.dark,e*.96,.2,-.04),i(.02,.04,.12,c.amber,e*(s(1.75).hw+.005),.36,1.75);i(1.3,.05,.16,c.dark,0,.16,2.26),i(.7,.04,.05,c.dark,0,.24,2.29);for(let e of[1,-1]){let t=i(.18,.03,.08,c.amber,e*.4,.43,2.1);t.rotation.x=.38}i(1.72,.15,.04,c.dark,0,.52,-2.31);for(let e of[1,-1])n.tailLamp(.42,.07,e*.55,.53,-2.335);o(i(1.5,.1,.3,c.dark,0,.17,-2.2),1.03);for(let e=0;e<4;e++)i(.02,.12,.28,c.dark,-.45+e*.3,.12,-2.22);for(let e of[1,-1])n.cylZ(.055,.12,10,c.gold,e*.61,.24,-2.34),n.cylZ(.036,.125,10,c.well,e*.61,.24,-2.35);for(let e of[1,-1])o(i(.04,.24,.26,c.dark,e*.78,.81,-2.17),1.03),o(i(.04,.14,.42,c.dark,e*.99,.9,-2.15),1.03);let m=i(1.98,.045,.4,c.dark,0,.93,-2.15);return m.name=`wing`,o(m,1.03),n.finish({wheel:Kd,mats:{tyre:c.tyre,ink:c.well,face:c.gold},frontZ:qd,rearZ:Jd})}var tf=[{name:`PEARL DRIFT`,blurb:`Better control: sharper steering, controlled drift grip, and a real pace surge out of corners.`,effect:`SPEED ×1.12 · STEERING ×1.35`,tagline:`SHARPER STEERING AND CORNER-EXIT PACE`,rating:6,duration:4,cooldown:7.5,color:10483176,speed:1.12,accel:1.35,grip:1,steer:1.35,driftGrip:.82,driftScore:3.5,exitBoost:1,orbs:!0},{name:`THUNDERCLAP`,blurb:`Makes you go faster: a launch shove, stronger acceleration, higher top speed, and a wilder rear.`,effect:`TOP SPEED ×1.16 · ACCEL ×1.55`,tagline:`HIGHER TOP SPEED WITH A WILDER REAR`,rating:7,duration:2.5,cooldown:10,color:16769354,speed:1.16,accel:1.55,grip:.92,steer:1.05,burst:2,zap:!0},{name:`TUNNEL`,blurb:`Takes you somewhere else: time stops, aim within 22 m, and emerge with an exit surge.`,effect:`PLACE ≤ 22 m · 1.5 s SURGE`,tagline:`TELEPORT WITHIN 22 M WITH AN EXIT SURGE`,rating:9,duration:1.5,cooldown:8,color:15246141,speed:1.15,accel:1.25,grip:1,steer:1,blink:22,aim:!0,ghost:!0}],nf=e=>`#${(tf[e]?.color??16777215).toString(16).padStart(6,`0`)}`,rf=[{top:32.5,accel:25.5,grip:1.16,steer:1.08,power:1.05},{top:33,accel:26,grip:.78,steer:.88,power:1},{top:30.5,accel:24,grip:1.08,steer:.97,power:.9}],af=[{surface:.62,drag:2.1},{surface:.62,drag:2.1},{surface:.92,drag:.8}],of=[{label:`SPEED`,lo:24,hi:34},{label:`ACCEL`,lo:16,hi:28},{label:`GRIP`,lo:.7,hi:1.2},{label:`HANDLING`,lo:.8,hi:1.1},{label:`POWER`,lo:0,hi:1}],sf=of.length-1;function cf(e,t,n){let r=(e-t)/(n-t);return Math.max(1,Math.min(10,Math.round(1+r*9)))}function lf(e){let t=rf[e]??rf[0];return[...[t.top,t.accel,t.grip,t.steer].slice(0,sf).map((e,t)=>cf(e,of[t].lo,of[t].hi)),tf[e]?.rating??5]}var uf=of.map((e,t)=>Math.max(...rf.map((e,n)=>lf(n)[t])));function df(e){let t=lf(e);return of.map((e,n)=>({label:e.label,rating:t[n],best:t[n]===uf[n]}))}var ff={hot:16173163,amber:15246141,terra:13919274,sand:13214826,dirt:9202500};function pf(e=32){let t=document.createElement(`canvas`);t.width=t.height=e;let n=t.getContext(`2d`),i=n.createRadialGradient(e/2,e/2,1,e/2,e/2,e/2);i.addColorStop(0,`rgba(255,255,255,0.30)`),i.addColorStop(.7,`rgba(255,255,255,0.12)`),i.addColorStop(.94,`rgba(255,255,255,0.55)`),i.addColorStop(1,`rgba(255,255,255,0)`),n.fillStyle=i,n.fillRect(0,0,e,e);let a=new Wi(t);return a.magFilter=r,a.minFilter=r,a.colorSpace=Re,a}function mf(e=22){let t=new Tn;t.name=`wormAim`,t.visible=!1;let n=pf(),r=new K(new Yi(e,48),new oi({map:n,color:ff.terra,transparent:!0,opacity:.22,depthWrite:!1,blending:2,toneMapped:!1}));r.rotation.x=-Math.PI/2,r.position.y=.04,r.renderOrder=2;let i=new K(new yo(e-.35,e,64),new oi({color:ff.sand,transparent:!0,opacity:.55,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));i.rotation.x=-Math.PI/2,i.position.y=.045,i.renderOrder=3,t.add(r,i);let a=new Tn,o=new oi({color:ff.amber,transparent:!0,opacity:.7,depthWrite:!1,blending:2,toneMapped:!1});for(let t=0;t<4;t++){let n=new bo(new ka([new U(e*.52,0),new U(e*.88,.3),new U(e*.72,0),new U(e*.88,-.3)]));n.rotateX(-Math.PI/2),n.rotateY(-Math.PI/2-(t-1.5)*.5+Math.PI/2);let r=new K(n,o);r.position.y=.05,r.renderOrder=4,a.add(r)}t.add(a);let s=new Tn;s.name=`wormMarker`;let c=new oi({color:ff.hot,transparent:!0,opacity:.95,depthWrite:!1,blending:2,toneMapped:!1}),l=new K(new yo(1.55,1.95,16),c);l.rotation.x=-Math.PI/2,l.position.y=.07,l.renderOrder=5,s.add(l);let u=new oi({color:2759696,transparent:!0,opacity:.45,depthWrite:!1,toneMapped:!1}),d=new K(new yo(1.95,2.35,16),u);d.rotation.x=-Math.PI/2,d.position.y=.065,d.renderOrder=4,s.add(d);let f=new bo(new ka([new U(.36,0),new U(-.2,.26),new U(-.04,0),new U(-.2,-.26)]));f.rotateX(-Math.PI/2);let p=new K(f,c);p.position.set(0,.071,.3),p.renderOrder=5,s.add(p);let m=new bo(new ka([new U(.3,0),new U(-.14,.2),new U(.02,0),new U(-.14,-.2)]));m.rotateX(-Math.PI/2);for(let e of[1,-1]){let t=new K(m,u);t.position.set(e*1.45,.069,.3),t.renderOrder=4,s.add(t)}return t.add(s),{group:t,radius:e,place(e,t,n){r.position.set(e,.04,t),i.position.set(e,.045,t),a.position.set(e,0,t),a.rotation.y=n,s.position.set(e,0,t)},marker(t,n){let i=t-r.position.x,a=n-r.position.z,o=Math.hypot(i,a),c=o>e?e/o:1;s.position.set(r.position.x+i*c,.07,r.position.z+a*c)},show(e){t.visible=e},dispose(){t.removeFromParent(),n.dispose();for(let e of[r,i,l,d,p,...s.children.filter(e=>e!==l&&e!==d&&e!==p),...a.children]){let t=e;t.geometry.dispose(),t.material.dispose()}o.dispose(),c.dispose(),u.dispose()}}}function hf(){let e=document.createElement(`canvas`);e.width=e.height=64;let t=e.getContext(`2d`),n=t.createRadialGradient(32,32,3,32,32,31);n.addColorStop(0,`rgba(255,255,255,0.95)`),n.addColorStop(.45,`rgba(255,255,255,0.35)`),n.addColorStop(1,`rgba(255,255,255,0)`),t.fillStyle=n,t.fillRect(0,0,64,64);let i=new Wi(e);return i.magFilter=r,i.minFilter=r,i.colorSpace=Re,i}function gf(e,t){let n=new W(1,0,0),r=new W,i=new W,a=0;for(let o=0;o<6;o++){let s=o/6*Math.PI*2+t*.7,c=Math.cos(s)*2.2,l=Math.sin(s)*2.2,u=1.42;for(let t=0;t<5;t++){let o=(t+1)/5,d=s+o*.4,f=Math.cos(d)*(2.2+o*.65)+(Math.random()-.5)*.55,p=Math.sin(d)*(2.2+o*.65)+(Math.random()-.5)*.55,m=1.42*(1-o)+.05*o;r.set(c,u,l),i.set(f,m,p);let h=i.clone().sub(r),g=h.length()||.001,_=e[a++];_.position.copy(r).addScaledVector(h,.5),_.scale.set(g,.14,.14),_.quaternion.setFromUnitVectors(n,h.normalize()),_.visible=!0,c=f,u=m,l=p}}}function _f(e,t){let n=hf(),r=new oi({map:n,color:t,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1}),i=new K(new vo(4.4,4.4),r);i.rotation.x=-Math.PI/2,i.position.y=.03,i.renderOrder=2,e.add(i);let a=new oi({map:n,color:t,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1}),o=new K(new vo(1,1),a);o.rotation.x=-Math.PI/2,o.position.y=.06,o.renderOrder=4,o.visible=!1,e.add(o);let s=new Cs(t,0,15,2);s.position.set(0,.9,0),e.add(s);let c=new oi({color:16773258,transparent:!0,opacity:.95,blending:2,depthWrite:!1,toneMapped:!1}),l=new Ji(1,.14,.14),u=new Tn,d=[];for(let e=0;e<30;e++){let e=new K(l,c);e.visible=!1,e.frustumCulled=!1,d.push(e),u.add(e)}u.visible=!1,e.add(u);let f=new oi({color:t,transparent:!0,opacity:.9,blending:2,depthWrite:!1,toneMapped:!1}),p=new Tn,m=[];for(let e=0;e<6;e++){let e=new K(new _o(.21,0),f);e.visible=!1,m.push(e),p.add(e)}return p.visible=!1,e.add(p),{ring:i,ringMat:r,arrival:o,arrivalMat:a,light:s,boltMat:c,bolts:u,boltSegs:d,orbMat:f,orbs:p,orbMeshes:m}}var vf=1.75,yf=.64,bf=1.9,xf=class{x=0;z=0;heading=0;groundY=0;trackIndex=0;vx=0;vz=0;steerAngle=0;speed=0;slip=0;drifting=!1;onRoad=!0;onKerb=!1;group=new Tn;tilt=new Tn;model;pitch=0;variant=0;driftScore=0;onImpact;skidTimer=0;powerTime=0;powerCd=0;fxLight;fxRing;fxRingMat;fxBolts;fxBoltMat;fxBoltSegs=[];fxOrbs;fxOrbMat;fxOrbMeshes=[];fxTimer=0;ghostOn=!1;glowOn=!1;powerCharge=0;aiming=!1;wormRings=[];wormMats=[];wormRimMats=[];wormLife=[];fxFlash=0;arrivalRing;arrivalRingMat;get power(){return tf[this.variant]??tf[0]}get powerActive(){return this.powerTime>0}get powerReady(){return this.powerCd<=0}async init(e){return this.group.add(this.tilt),await this.setSkin(),this.initFx(),this.x=e.start.x,this.z=e.start.z,this.heading=e.start.heading,this}async setSkin(){this.model&&this.tilt.remove(this.model),this.model=ef(this.variant),this.model.rotation.y=Math.PI,this.tilt.add(this.model),this.ghostOn=!1,this.glowOn=!1}setVariant(e){this.variant=(e%Qd+Qd)%Qd,this.powerTime=0,this.powerCd=0,this.powerCharge=0,this.aiming=!1,this.clearWormFx(),this.setSkin()}activatePower(e){if(this.powerCd>0)return!1;let t=this.power;if(t.aim&&e)return this.aiming=!0,!0;if(this.powerTime=t.duration,this.powerCd=t.cooldown*(rf[this.variant]?.power??1),this.powerCharge=0,t.burst&&(this.vx+=-Math.sin(this.heading)*t.burst,this.vz+=-Math.cos(this.heading)*t.burst),t.blink&&e){let n=-Math.sin(this.heading),r=-Math.cos(this.heading);this.dropWormRing(e,this.x,this.z),this.x+=n*t.blink,this.z+=r*t.blink,this.collide(e,!1),this.fxFlash=.38}return!0}confirmAim(e,t,n){if(!this.aiming)return!1;let r=this.power,i=t-this.x,a=n-this.z,o=Math.hypot(i,a),s=r.blink??22;o>s&&(i*=s/o,a*=s/o);let c=this.x,l=this.z;this.aiming=!1,this.dropWormRing(e,this.x,this.z),this.x+=i,this.z+=a,this.collide(e,!1);let u=this.x-c,d=this.z-l,f=Math.hypot(u,d);return f>s&&(this.x=c+u/f*s,this.z=l+d/f*s,this.collide(e,!1),u=this.x-c,d=this.z-l,f=Math.hypot(u,d)),this.fxFlash=.38,this.powerTime=r.duration,this.powerCd=r.cooldown*(rf[this.variant]?.power??1),this.powerCharge=0,!0}cancelAim(){return this.aiming?(this.aiming=!1,!0):!1}reset(e){this.x=e.start.x,this.z=e.start.z,this.heading=e.start.heading,this.vx=this.vz=0,this.steerAngle=0,this.driftScore=0,this.groundY=0,this.trackIndex=0,this.pitch=0,this.powerTime=0,this.powerCd=0,this.powerCharge=0,this.aiming=!1,this.setGhost(!1),this.clearWormFx(),this.sync()}place(e,t,n,r=0){this.x=e,this.z=t,this.heading=n,this.vx=this.vz=0,this.speed=0,this.slip=0,this.steerAngle=0,this.driftScore=0,this.drifting=!1,this.pitch=0,this.groundY=r,this.aiming=!1,this.sync()}sync(){this.group.position.set(this.x,this.groundY,this.z),this.group.rotation.y=this.heading,this.tilt.rotation.x=this.pitch}update(e,t,n){let r=-Math.sin(this.heading),i=-Math.cos(this.heading),a=Math.cos(this.heading),o=-Math.sin(this.heading),s=this.vx*r+this.vz*i,c=this.vx*a+this.vz*o;this.onRoad=n.roadAt(this.x,this.z),this.onKerb=n.kerbAt(this.x,this.z);let l=af[this.variant]??af[0],u=this.onRoad?1:l.surface,d=this.power,f=this.powerTime>0,p=f?d.speed:1,m=f?d.accel:1,h=rf[this.variant]??rf[0],g=t.throttle;if(g>0){let t=h.top*u*p;s<t&&(s+=h.accel*g*u*m*e)}else g<0&&(s>.6?s-=34*e:s>-10&&(s+=13*g*u*e));let _=this.onRoad?.55:l.drag;s-=s*_*e,s=Et.clamp(s,-10,(h.top+2)*p);let v=yf*h.steer*(1-.68*Math.min(1,Math.abs(s)/24))*(f?d.steer:1),y=t.steer*v;this.steerAngle+=(y-this.steerAngle)*Math.min(1,e*9);let b=s/vf*Math.tan(this.steerAngle);this.heading+=b*e;let x=f?d.driftGrip??d.grip:1,S=(t.handbrake?2.1:this.onRoad?9.5:5)*h.grip*x;c*=Math.exp(-S*e),t.handbrake&&Math.abs(s)>4&&(c+=-b*.55*e*Math.abs(s)),this.vx=r*s+a*c,this.vz=i*s+o*c,this.x+=this.vx*e,this.z+=this.vz*e;let C=f&&!!d.ghost&&d.duration-this.powerTime<=.5;this.collide(n,C);let w=Math.hypot(this.vx,this.vz);if(this.speed=s,this.slip=Math.abs(c),this.drifting=this.slip>2.4&&w>5,this.drifting?(this.driftScore+=this.slip*e*12*(f?d.driftScore??1:1),f&&d.driftScore&&(this.powerCharge=Math.min(40,this.powerCharge+this.slip*e*10))):this.driftScore=Math.max(0,this.driftScore-e*26),this.skidTimer-=e,this.drifting&&this.skidTimer<=0){this.skidTimer=.028;let e=this.x+r*-1.05,t=this.z+i*-1.05;n.addSkid(e+a*.55,t+o*.55,this.heading,this.slip/8),n.addSkid(e-a*.55,t-o*.55,this.heading,this.slip/8)}let T=this.powerTime>0;if(this.groundY=n.groundAt?n.groundAt(this.x,this.z,this.heading,this.trackIndex):0,n.groundAt){let t=.9,a=n.groundAt(this.x+r*t,this.z+i*t,this.heading,this.trackIndex),o=n.groundAt(this.x-r*t,this.z-i*t,this.heading,this.trackIndex),s=this.groundY>.02?Math.atan2(a-o,t*2):0;this.pitch+=(s-this.pitch)*Math.min(1,e*(this.groundY>.02?8:14))}else this.pitch+=(0-this.pitch)*Math.min(1,e*8);if(this.powerTime=Math.max(0,this.powerTime-e),this.powerCd=Math.max(0,this.powerCd-e),T&&this.powerTime<=0&&d.exitBoost&&this.powerCharge>0){let e=Math.min(11,this.powerCharge*d.exitBoost*.28);this.vx+=r*e,this.vz+=i*e}f||(this.powerCharge=0),this.updateFx(e),this.sync();let E=this.model.userData.wheels??[];for(let t of E)t.rotation.x-=s*e/.33;let D=this.model.userData.frontMounts??[];for(let e of D)e.userData.baseY===void 0&&(e.userData.baseY=e.rotation.y),e.rotation.y=e.userData.baseY+this.steerAngle;let O=this.model.userData.brakes??[],k=t.throttle<-.05||t.handbrake;for(let e of O){let t=e.material;t.emissiveIntensity=k?3.2:.5}let A=performance.now()*.001;this.model.position.y=Math.sin(A*46)*.0016*Math.min(1,Math.abs(s)/8)}initFx(){if(this.fxLight)return;let e=this.power,t=_f(this.group,e.color);this.fxRing=t.ring,this.fxRingMat=t.ringMat,this.arrivalRing=t.arrival,this.arrivalRingMat=t.arrivalMat,this.fxLight=t.light,this.fxBolts=t.bolts,this.fxBoltMat=t.boltMat,this.fxBoltSegs=t.boltSegs,this.fxOrbs=t.orbs,this.fxOrbMat=t.orbMat,this.fxOrbMeshes=t.orbMeshes}updateFx(e){if(!this.fxLight)return;let t=this.power,n=this.powerTime>0,r=performance.now()*.001,i=Math.max(0,this.fxFlash)/.38;this.fxFlash=Math.max(0,this.fxFlash-e),this.fxLight.color.setHex(t.color),this.fxLight.intensity=(n?3+Math.sin(r*34)*1.3:0)+5*i,t.blink&&(this.fxRingMat.color.setHex(ff.hot),this.arrivalRingMat.color.setHex(ff.hot),this.fxLight.color.setHex(ff.amber));let a=n?.34+Math.sin(r*16)*.1:0;this.fxRingMat.opacity=i>0?Math.max(a,.95*i):a,this.fxRing.scale.setScalar(i>0?.5+(1-i)*1.5:n?1+Math.sin(r*9)*.1:1);let o=t.blink&&i>0?i:0;this.arrivalRing.visible=o>0,o>0&&(this.arrivalRingMat.opacity=.95*o,this.arrivalRing.scale.setScalar(.15+(1-o)*2.9));for(let t=0;t<this.wormRings.length;t++){if(this.wormLife[t]<=0)continue;this.wormLife[t]-=e;let n=Math.max(0,this.wormLife[t])/.55,r=this.wormRings[t];r.visible=this.wormLife[t]>0,r.scale.setScalar(.72+(1-n)*.55),this.wormMats[t].opacity=Math.min(.95,n*1.6)}if(this.fxBolts.visible=n&&!!t.zap,this.fxOrbs.visible=n&&!!t.orbs,this.fxOrbMat.color.setHex(t.color),this.fxOrbs.visible)for(let e=0;e<this.fxOrbMeshes.length;e++){let t=r*2.2+e/this.fxOrbMeshes.length*Math.PI*2,n=1.75+Math.sin(r*3+e*2)*.14,i=this.fxOrbMeshes[e];i.position.set(Math.cos(t)*n,.86+Math.sin(r*4+e)*.22,Math.sin(t)*n),i.rotation.set(r*1.7+e,r*2.1+e,0),i.visible=!0}this.setGlow(n),this.setGhost(n&&!!t.ghost&&t.duration-this.powerTime<=.5),this.fxTimer-=e,this.fxBolts.visible&&this.fxTimer<=0&&(this.fxTimer=.045,gf(this.fxBoltSegs,r),this.fxBoltMat.opacity=.65+Math.random()*.35,this.fxBoltMat.color.setHex(Math.random()>.35?16773258:16769354))}setGlow(e){if(e===this.glowOn)return;this.glowOn=e;let t=this.model?.getObjectByName(`body`);if(!t)return;let n=Array.isArray(t.material)?t.material:[t.material];for(let t of n){let n=t;n.emissive&&(n.emissive.setHex(e?this.power.color:0),n.emissiveIntensity=e?this.power.zap?.45:.3:0)}}setGhost(e){e!==this.ghostOn&&(this.ghostOn=e,this.model&&this.model.traverse(t=>{let n=t;if(!n.isMesh)return;let r=Array.isArray(n.material)?n.material:[n.material];for(let t of r)t.transparent=e,t.opacity=e?.45:1,t.depthWrite=!e,t.needsUpdate=!0}))}dropWormRing(e,t,n){if(this.wormRings.length===0)for(let t=0;t<3;t++){let t=new oi({color:this.power.color,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1}),n=new oi({color:ff.sand,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1}),r=new Tn;r.visible=!1,r.renderOrder=3;let i=new K(new So(1.85,.16,5,26),n);i.rotation.x=-Math.PI/2;let a=new K(new So(1.15,.1,4,20),t);a.rotation.x=-Math.PI/2,r.add(i,a),this.wormRimMats.push(n),this.wormRings.push(r),this.wormMats.push(t),this.wormLife.push(0),e.group.add(r)}let r=0;for(let e=1;e<this.wormRings.length;e++)this.wormLife[e]<this.wormLife[r]&&(r=e);this.wormMats[r].color.setHex(ff.amber),this.wormMats[r].opacity=.95,this.wormRimMats[r].opacity=.8;let i=this.wormRings[r];i.position.set(t,.05,n),i.scale.setScalar(.72),i.visible=!0,this.wormLife[r]=.55}clearWormFx(){this.fxFlash=0;for(let e=0;e<this.wormRings.length;e++)this.wormLife[e]=0;for(let e of this.wormRings)e.visible=!1}collide(e,t=!1){let n=e=>{let t=this.x-e.x,n=this.z-e.z,r=Math.hypot(t,n),i=e.r+bf;if(r<i&&r>1e-4){let a=t/r,o=n/r;this.x=e.x+a*i,this.z=e.z+o*i;let s=this.vx*a+this.vz*o;s<0&&(this.vx-=s*a*1.4,this.vz-=s*o*1.4,-s>2&&this.onImpact&&this.onImpact(Math.min(1,-s/14)))}};if(!t)for(let t of e.colliders)n(t);if(!t&&this.groundY>.8)for(let t of e.bridgeColliders??[])n(t);let r=e.half-4;Math.abs(this.x)>r&&(this.x=Math.sign(this.x)*r,this.vx*=-.3),Math.abs(this.z)>r&&(this.z=Math.sign(this.z)*r,this.vz*=-.3)}separate(e){let t=3.4;for(let n of e){let e=this.x-n.x,r=this.z-n.z,i=Math.hypot(e,r);if(i>=t)continue;let a=i>1e-4?e/i:-Math.sin(this.heading),o=i>1e-4?r/i:-Math.cos(this.heading);this.x=n.x+a*t,this.z=n.z+o*t;let s=this.vx*a+this.vz*o;s<0&&(this.vx-=s*a*1.4,this.vz-=s*o*1.4,this.speed=this.vx*-Math.sin(this.heading)+this.vz*-Math.cos(this.heading),-s>2&&this.onImpact&&this.onImpact(Math.min(1,-s/14))),this.sync()}}};function Sf(e){return`./${e.replace(/^\//,``)}`}var Cf=new cs,wf=`v12`;function Tf(e,n=0){let i=`${e.includes(`?`)?`&`:`?`}${wf}${n?`r${n}`:``}`;return new Promise((a,o)=>{Cf.load(Sf(e)+i,e=>{e.magFilter=r,e.minFilter=r,e.generateMipmaps=!1,e.colorSpace=Re,e.wrapS=e.wrapT=t,a(e)},void 0,()=>{n<4?setTimeout(()=>Tf(e,n+1).then(a,o),120*(n+1)):o(Error(`sprite failed after retries: ${e}`))})})}function Ef(e,t,n){let r=e.clone();return r.needsUpdate=!0,r.repeat.set(1,1/t),r.offset.set(0,1-(n+1)/t),r}function Df(e,t,n,r){return new oi({map:Ef(e,t,n),alphaTest:.45,side:2,toneMapped:!1,color:r??16777215})}var Of=new vo(1,1);Of.rotateX(-Math.PI/2);function kf(e,t,n,r){let i=new Tn;if(n.length===0)return i;let a=t.worldW,o=t.worldW*t.sheetH/t.sheetW,s=new wn;for(let c=0;c<t.layers;c++){let l=new ki(Of,Df(e,t.layers,c,r),n.length);l.frustumCulled=!1;for(let e=0;e<n.length;e++){let r=n[e];s.position.set(r.x,c*t.lift,r.z),s.rotation.set(0,r.rot,0),s.scale.set(a*r.scale,1,o*r.scale),s.updateMatrix(),l.setMatrixAt(e,s.matrix)}l.instanceMatrix.needsUpdate=!0,i.add(l)}return i}function Af(e,t,n=1){let r=new vo(1,1);r.rotateX(-Math.PI/2);let i=new ki(r,new oi({map:e,transparent:!0,depthWrite:!1,opacity:.85,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-2}),Math.max(t.length,1));i.frustumCulled=!1,i.renderOrder=1;let a=new wn;return t.forEach((e,t)=>{a.position.set(e.x,.012,e.z),a.rotation.set(0,e.rot,0),a.scale.set(n*e.scale,1,n*e.scale),a.updateMatrix(),i.setMatrixAt(t,a.matrix)}),i.instanceMatrix.needsUpdate=!0,i}function jf(e,t){let n=t.x-e.x,r=t.z-e.z,i=Math.cos(e.rot),a=Math.sin(e.rot),o=Math.abs(n*i-r*a),s=Math.abs(n*a+r*i);return Math.hypot(Math.max(0,o-e.w/2),Math.max(0,s-.09))<=t.r}function Mf(e,t){let n=Math.max(e.top-t.base,t.top-e.base);return jf(e,{...t,r:t.r+n+.25})}function Nf(e,t,n,r,i,a=4){if(i(e,t))return{x:e,z:t};for(let o=.5;o<=a;o+=.5)for(let a of[o,-o]){let o=e+n*a,s=t+r*a;if(i(o,s))return{x:o,z:s}}}function Pf(e,t,n,r){if(r(e,t))return{x:e,z:t};for(let i=.5;i<=8;i+=.5)for(let a=0;a<16;a++){let o=n+a*Math.PI/8,s=e+i*Math.sin(o),c=t+i*Math.cos(o);if(r(s,c))return{x:s,z:c}}}function Ff(e,t,n){let r=JSON.stringify([e,+t.x.toFixed(4),+t.z.toFixed(4),+t.heading.toFixed(5),n.map(([e,t])=>[+e.toFixed(2),+t.toFixed(2)])]),i=14695981039346656037n;for(let e=0;e<r.length;e++)i=BigInt.asUintN(64,(i^BigInt(r.charCodeAt(e)))*1099511628211n);return i.toString(16).padStart(16,`0`)}var If=Object.freeze({coast:`0b375876424d4c5a`,alpine:`6d206e8fb21dc7b0`,sakura:`ba0a0200ed12135e`,mesa:`987d2557329afd77`,interlagos:`ee6d5663201819cb`});function Lf(e){return Object.hasOwn(If,e)?If[e]:void 0}function Rf(e){return e===`mesa`?`c950717543920480`:Lf(e)}var zf=172,J=4.4,Bf=2048,Vf=180,Hf=Vf/2,Y=Bf/Vf,Uf=zf/2,Wf=new Ji(1,1,1),Gf=[[-7,-5.8],[0,-6.9]];function Kf(e,t){let n=Math.max(0,1-((e+46)/22)**2-((t-19)/19)**2);return 2.6*n*n}var qf=[{id:`coast`,name:`Saltmarsh Coast`,roadHalf:4.4,ctrl:[[59.5,19],[59,8],[59.6,-2],[61.5,-12],[64.5,-22],[68,-31],[70.5,-39.5],[71.5,-47.5],[68.5,-55],[61,-58.5],[54,-55.5],[51,-48],[50.5,-41.5],[47.5,-36.5],[41,-33.5],[32,-32.5],[23.5,-29.5],[17,-23],[15,-10],[12,4],[4,15],[-9,20],[-21,20],[-32,16.5],[-41,16],[-51.4,18.6],[-59,26.3],[-61.8,36.7],[-59,47.1],[-51.4,54.7],[-41,57.5],[-27,57.5],[-14,57.5],[-6,56],[0,53],[6,52.5],[12,54.5],[19,57.5],[31.2,57.5],[42.2,55.1],[51.2,48.1],[56.5,40],[59.5,30]],palette:{grass:`#4f7c46`,tones:[`#5b8c4e`,`#3d6636`,`#6fa05d`,`#33582f`,`#7fb367`],bladeA:`#8cc274`,bladeB:`#356031`,sand:`#c9bd8b`,water:`#2f6f86`,waterLt:`rgba(96,170,186,0.55)`,shoulder:`#6b6350`,asphalt:`#43434b`,grainA:`#6a6a76`,grainB:`#2b2b33`,line:`rgba(232,226,206,0.85)`,kerbA:`#d8d2bc`,kerbB:`#c8463c`},lake:{x:92,z:-22,rx:20,rz:54},groundPad:36,lakes:[{x:58,z:-75.5,rx:20,rz:9}],trees:`mixed`,density:1,props:{trees:280,rocks:58,buildings:15,lampStride:58,rockScale:1},town:[[47.5,7],[48,-2.1],[49.5,-11],[51.8,-20.2],[39.2,-45],[31,-44.5],[22,-42],[38,-21.6],[30.5,-20.2]],dressing:{rows:[{near:[59,0],metres:60,side:1,offset:7,step:9,palm:!0},{near:[69,-36],metres:20,side:-1,offset:6.5,step:6,palm:!0},{near:[38,-33],metres:34,side:1,offset:7.5,step:6.5},{near:[16,-14],metres:30,side:-1,offset:7,step:6.5,palm:!0},{near:[15,-8],metres:30,side:1,offset:8,step:7},{near:[-58,30],metres:36,side:-1,offset:8,step:6.5,scale:1.1},{near:[-26,57.5],metres:34,side:-1,offset:7.5,step:6.5,scale:1.2},{near:[-22,57.5],metres:26,side:1,offset:8.5,step:7,scale:1.1},{near:[3,52.5],metres:26,side:-1,offset:7,step:6},{near:[26,57.5],metres:24,side:-1,offset:7.5,step:6.5,scale:1.2},{near:[26,57.5],metres:24,side:1,offset:8.5,step:7,scale:1.1}],groves:[{x:30,z:-61,r:12,n:16},{x:6,z:-58,r:13,n:14},{x:76,z:50,r:9,n:8},{x:70,z:66,r:12,n:12},{x:-76,z:44,r:11,n:11},{x:-74,z:-52,r:9,n:9},{x:-6,z:-36,r:9,n:8},{x:10,z:-44,r:7,n:6,palm:!0,scale:1.05},{x:2,z:-18,r:5,n:5}],beds:[{x:44,z:-62,r:5,n:6,scale:1.4},{x:8,z:40,r:8,n:5,scale:1.2},{x:-34,z:66,r:9,n:5}],open:[{x:-40,z:37,r:7},{x:-72,z:-28,r:18},{x:-30,z:-52,r:16},{x:-22,z:-10,r:14},{x:36,z:28,r:12},{x:-20,z:76,r:10}]},jetty:{x:67.5,z:-6,rot:Math.PI/2+.3,len:10},startNear:[59.3,5],shoreReeds:!0,marsh:!0,pylonWall:!0},{id:`alpine`,name:`Frostbite Pass`,roadHalf:4.2,smooth:!0,ctrl:[[-50,4],[-43,21],[-34,28],[-23,27],[-14,31],[-5,40],[8,43],[28,38],[46,28],[58,10],[58,-10],[50,-30],[34,-44],[12,-50],[-8,-48],[-14,-43],[-15,-36],[-10,-31],[0,-29],[10,-29],[19,-28],[26,-24],[29,-19],[28,-15],[21,-12],[9,-11],[-3,-11],[-15,-12],[-23,-14],[-27,-15],[-36,-19],[-44,-24],[-49,-18],[-52,-8]],palette:{grass:`#dfe6ea`,tones:[`#eef3f6`,`#c9d5dc`,`#f7fafc`,`#b6c6d0`,`#ffffff`],bladeA:`#ffffff`,bladeB:`#a9bcc8`,sand:`#b9c6cd`,water:`#8fc9dc`,waterLt:`rgba(205,240,248,0.65)`,shoulder:`#93a2ab`,asphalt:`#4a4f57`,grainA:`#737a84`,grainB:`#2f333a`,line:`rgba(250,252,255,0.85)`,kerbA:`#f2f6f8`,kerbB:`#3f6fb0`},lake:{x:7,z:7,rx:17,rz:9},trees:`pine`,density:1,tint:`#f3fbff`,snow:!0,snowGear:!0,props:{trees:230,rocks:44,buildings:0,lampStride:46,rockScale:1.2},fences:[[-1.6,-29.2,-3.1,-11],[24.7,-47.6,18.3,-28.2],[57.4,-12.6,29.1,-16.9]],town:[],sky:`#cfe4f2`,dressing:{rows:[{near:[-14,31],metres:26,side:-1,offset:7.5,step:5},{near:[38,34],metres:26,side:-1,offset:7.5,step:5},{near:[57,6],metres:54,side:-1,offset:7,step:5.5},{near:[55,2],metres:44,side:-1,offset:9.5,step:6.5},{near:[-49,3],metres:22,side:-1,offset:7,step:5},{near:[-40,22],metres:44,side:-1,offset:7.5,step:6},{near:[34,-44],metres:48,side:-1,offset:7.5,step:6.5},{near:[46,-34],metres:20,side:-1,offset:7.5,step:5},{near:[-24,-46],metres:54,side:-1,offset:7.5,step:6},{near:[-6,-49],metres:18,side:-1,offset:7.5,step:5},{near:[10,-32],metres:20,side:-1,offset:7,step:5},{near:[32,-21],metres:18,side:-1,offset:7,step:5}],groves:[{x:6,z:-62,r:16,n:22},{x:18,z:-70,r:11,n:12},{x:-66,z:16,r:13,n:14},{x:14,z:62,r:14,n:16},{x:24,z:20,r:7,n:8},{x:-6,z:-24,r:6,n:6},{x:34,z:24,r:8,n:11},{x:-20,z:-32,r:8,n:9},{x:-58,z:-30,r:9,n:12},{x:31,z:10,r:7,n:9},{x:-32,z:12,r:8,n:8},{x:-24,z:15,r:7,n:8},{x:-38,z:38,r:7,n:8},{x:-17,z:16,r:5.5,n:9},{x:16,z:13,r:6.5,n:10},{x:-3,z:18,r:5,n:4,scale:1.15},{x:18,z:4,r:5,n:6},{x:-15,z:5,r:4.5,n:5}],beds:[{x:-2,z:-20,r:7,n:5,scale:1.5},{x:20,z:2,r:8,n:6,scale:1.3},{x:-50,z:2,r:6,n:4,scale:1.4},{x:52,z:-34,r:7,n:5,scale:1.6},{x:-34,z:-24,r:6,n:4,scale:1.3}],open:[{x:-38,z:-66,r:18},{x:64,z:46,r:16},{x:-30,z:56,r:14},{x:33,z:-5,r:5},{x:35,z:34,r:8}]}},{id:`sakura`,name:`Sakura Circuit`,roadHalf:4.2,smooth:!0,ctrl:[[-14,-14],[0,0],[14,14],[27,26],[38,34],[51,39],[64,40],[74,35],[77,26],[73,17],[64,13],[54,13],[46,11],[41,5],[40,-4],[40,-14],[38,-23],[31,-27],[22,-23],[14,-14],[0,0],[-14,14],[-30,29],[-44,40],[-56,41],[-66,34],[-70,22],[-64,11],[-51,4],[-44,-5],[-47,-16],[-51,-27],[-45,-39],[-34,-42],[-23,-33]],palette:{grass:`#315b42`,tones:[`#3c6e4e`,`#244632`,`#4c825f`,`#1b3727`,`#5d9572`],bladeA:`#7fb38a`,bladeB:`#1c3a29`,sand:`#b9b08c`,water:`#2b6f72`,waterLt:`rgba(110,190,185,0.5)`,shoulder:`#6b6653`,asphalt:`#41434a`,grainA:`#646671`,grainB:`#282a30`,line:`rgba(248,246,232,0.88)`,kerbA:`#f2eee2`,kerbB:`#c8463c`},lake:{x:37,z:-39,rx:9,rz:6},trees:`sakura`,density:1.15,tint:`#ffe2ef`,petals:!0,props:{trees:190,rocks:38,buildings:0,lampStride:42,rockScale:1.1},town:[],sky:`#9fbea7`,ferris:{x:-32,z:46,rot:.25,scale:1.15},torii:{x:38,z:34,rot:Math.PI/2-Math.atan2(13,24),scale:1.1},pagoda:{x:64,z:27,rot:.12,scale:.8},pondBridge:!0,overpass:!0,shoreReeds:!0,dressing:{rows:[{near:[-47,-14],metres:64,side:1,offset:7.3,step:6.5},{near:[36,33],metres:48,side:-1,offset:7.5,step:6},{near:[50,12],metres:50,side:1,offset:8.5,step:7},{near:[-31,31],metres:30,side:1,offset:7.5,step:6.5}],groves:[{x:-58,z:-42,r:12,n:14},{x:58,z:-42,r:12,n:14},{x:-58,z:42,r:12,n:14},{x:58,z:42,r:13,n:15},{x:-34,z:14,r:9,n:10},{x:34,z:-14,r:9,n:10},{x:2,z:-62,r:10,n:11},{x:-4,z:62,r:10,n:11}],beds:[{x:22,z:-18,r:6,n:4,scale:1.3},{x:-20,z:24,r:6,n:4},{x:62,z:16,r:5,n:3,scale:1.1}],open:[{x:37,z:-39,r:13},{x:64,z:27,r:8},{x:-32,z:46,r:8},{x:38,z:34,r:9},{x:-16,z:6,r:12}]}},{id:`mesa`,name:`Mirage Mesa`,roadHalf:3.7,smooth:!0,ctrl:[[4.36,-33.49],[10.34,-33.37],[13.32,-33.1],[19.3,-32.64],[25.28,-32.54],[28.52,-32.04],[31.47,-30.59],[33.85,-28.33],[35.45,-25.46],[36.11,-22.24],[35.78,-18.97],[34.48,-15.95],[32.34,-13.46],[29.55,-11.72],[26.37,-10.9],[22.35,-10.95],[19.42,-11.57],[16.49,-12.77],[10.64,-14.66],[7.71,-13.97],[4.78,-12.05],[1.85,-9.64],[-1.07,-7.72],[-6.93,-7.62],[-9.86,-8.92],[-15.71,-10.74],[-20.82,-10.62],[-23.9,-9.48],[-26.5,-7.47],[-28.38,-4.78],[-29.36,-1.64],[-29.36,1.64],[-28.38,4.78],[-26.5,7.47],[-23.9,9.48],[-20.82,10.62],[-18.64,10.85],[-12.78,11.3],[-9.86,12.05],[-4,13.22],[-1.07,12.79],[1.85,11.6],[4.78,10.09],[10.64,8.47],[13.57,8.83],[16.49,9.64],[22.35,10.78],[27.46,11.07],[30.54,12.21],[33.14,14.22],[35.01,16.91],[36,20.05],[36,23.33],[35.01,26.47],[33.14,29.16],[30.54,31.17],[27.46,32.31],[25.28,32.54],[19.3,32.3],[16.31,31.84],[13.32,31.2],[10.34,30.57],[4.36,30.29],[1.37,30.9],[-1.62,31.94],[-4.6,33.13],[-7.59,34.17],[-13.57,34.88],[-16.56,34.5],[-19.54,33.87],[-22.53,33.23],[-28.51,32.57],[-33.75,32.54],[-37.52,32.46],[-40.48,31.87],[-43.27,30.72],[-45.79,29.04],[-47.92,26.9],[-49.6,24.39],[-50.76,21.6],[-51.35,18.63],[-51.42,17.12],[-51.42,14.01],[-51.42,10.9],[-51.42,7.78],[-51.42,4.67],[-51.42,1.56],[-51.42,-1.56],[-51.42,-4.67],[-51.42,-7.78],[-51.42,-10.9],[-51.42,-14.01],[-51.35,-18.63],[-50.76,-21.6],[-49.6,-24.39],[-47.92,-26.9],[-45.79,-29.04],[-43.27,-30.72],[-40.48,-31.87],[-37.52,-32.46],[-33.75,-32.54],[-28.51,-32.52],[-22.53,-32.24],[-19.54,-31.97],[-13.57,-31.55],[-7.59,-31.85],[-4.6,-32.28]],palette:{grass:`#c2a06a`,tones:[`#cdad74`,`#b08f5c`,`#dcc191`,`#9c7c4e`,`#e6cfa2`],bladeA:`#d8c48d`,bladeB:`#a8823f`,sand:`#e0c894`,water:`#3f8fa0`,waterLt:`rgba(120,190,190,0.5)`,shoulder:`#8d7448`,asphalt:`#4a4640`,grainA:`#6f6759`,grainB:`#2f2b26`,line:`rgba(240,232,206,0.85)`,kerbA:`#e8d7ab`,kerbB:`#b4553a`},trees:`palm`,density:.9,windRipples:!0,props:{trees:170,rocks:76,buildings:0,lampStride:52,rockScale:1.4},town:[],sky:`#e8c49a`,rockArch:{near:[-25,-32.4]},mesas:[{x:-63.8,z:-17,r:4.8,h:5.7,rot:.3},{x:35,z:0,r:3.8,h:4.8,rot:-.4},{x:-19,z:0,r:1.45,h:5.4,rot:.2},{x:-15.1,z:1,r:1.15,h:4.3,rot:-.5},{x:-16.4,z:-2.2,r:.85,h:3.4,rot:.7}],cacti:[{x:-62.6,z:1,rot:.4,scale:1.15},{x:-63.4,z:4,rot:2.1,scale:.9},{x:-64.8,z:3,rot:1.2,scale:1.35},{x:-62.5,z:7,rot:3.4,scale:1.05},{x:26,z:44,rot:1.7,scale:1.1,saguaro:!0},{x:29,z:45,rot:.2,scale:.85},{x:32,z:44,rot:2.6,scale:1.25,saguaro:!0},{x:34,z:43,rot:3.9,scale:.95},{x:11,z:-45,rot:.7,scale:1.2,saguaro:!0},{x:15,z:-44,rot:2.9,scale:.9},{x:17,z:-46,rot:1.4,scale:1.25,saguaro:!0},{x:19,z:-45,rot:2.2,scale:1}],dressing:{rows:[{near:[-10,34],metres:54,side:-1,offset:7.5,step:8,palm:!0}],groves:[],beds:[{x:-38,z:-44,r:5,n:6,scale:1.7},{x:47,z:0,r:6,n:7,scale:1.5},{x:-54,z:22,r:8,n:6,scale:1.9}]}},{id:`interlagos`,name:`Interlagos`,roadHalf:3.8,smooth:!0,world:250,ctrl:[[-118.34,69.83],[-119.11,59.96],[-120.72,50.12],[-121.73,40.2],[-121.75,30.24],[-120.5,20.35],[-118.79,10.53],[-116.71,.77],[-114.44,-8.93],[-114.21,-18.88],[-113.78,-28.81],[-110.93,-38.36],[-108.06,-47.91],[-105.3,-57.49],[-102.64,-67.1],[-100.08,-76.74],[-97.54,-86.38],[-95,-96.03],[-92.47,-105.67],[-89.93,-115.31],[-87.39,-124.96],[-84.85,-134.6],[-82.31,-144.25],[-79.77,-153.89],[-77.23,-163.53],[-74.69,-173.18],[-71.97,-182.77],[-64.77,-188.99],[-55.61,-185.43],[-47.11,-180.25],[-40.05,-173.25],[-32.72,-166.52],[-23.2,-165.56],[-14.57,-170.54],[-6.1,-175.8],[2.81,-180.2],[12.51,-182.35],[22.46,-182.14],[32.08,-179.61],[40.77,-174.79],[48.02,-167.98],[53.5,-159.69],[59.72,-152.21],[68.16,-147.13],[72.35,-138.92],[75.78,-129.66],[80.94,-121.13],[86.11,-112.6],[91.29,-104.08],[95.56,-95.22],[97.2,-85.38],[98.84,-75.54],[92.3,-68.07],[88.04,-59.91],[89.96,-50.13],[92.55,-40.49],[95.13,-30.86],[97.71,-21.23],[100.29,-11.6],[102.88,-1.97],[105.51,7.65],[108.13,17.27],[110.75,26.9],[113.46,36.49],[116.18,46.09],[118.9,55.68],[121.48,65.31],[121.02,75.16],[115.36,83.09],[106.1,86.55],[96.31,88.42],[86.48,90.13],[76.63,91.65],[66.69,91.92],[56.94,89.95],[47.91,85.78],[40,79.74],[33.27,72.39],[27.15,64.52],[21.23,56.5],[15.36,48.43],[9.52,40.36],[3.67,32.28],[-2.16,24.18],[-8.03,16.12],[-13.96,8.11],[-19.85,.06],[-25.74,-7.98],[-31.64,-16.03],[-37.01,-24.42],[-42.06,-33.02],[-50.55,-37.84],[-59.68,-41.6],[-69.07,-38.24],[-77.67,-33.68],[-84,-25.98],[-89.22,-17.6],[-92.94,-8.35],[-97.11,.65],[-98.62,10.51],[-100.47,20.31],[-101.9,30.17],[-100.38,39.79],[-91.75,43.85],[-82.82,39.71],[-74.78,33.85],[-65.15,31.91],[-56.2,35.95],[-51.07,44.34],[-51.8,54.13],[-57.87,61.96],[-64.98,68.95],[-71.95,76.09],[-78.43,83.66],[-83.2,92.38],[-85.6,102.06],[-87.56,111.83],[-88.07,121.71],[-81.36,128.52],[-72.48,125.54],[-65.7,118.23],[-59.19,110.68],[-52.52,103.26],[-45.09,96.67],[-36.21,92.19],[-26.45,90.33],[-16.51,90.65],[-7.04,93.7],[1.22,99.22],[7.73,106.73],[13.22,115.05],[18.56,123.47],[23.87,131.91],[29.15,140.37],[34.43,148.83],[39.53,157.4],[42.6,166.64],[37.13,174.5],[28.11,178.72],[18.79,182.25],[9.4,185.63],[-.08,188.7],[-9.99,188.38],[-19.84,186.8],[-29.65,184.99],[-39.33,182.68],[-48.66,179.15],[-57.75,175.05],[-66.77,170.8],[-75.59,166.16],[-83.82,160.53],[-91.37,154.04],[-97.76,146.42],[-102.69,137.77],[-105.94,128.35],[-108.35,118.68],[-110.43,108.92],[-112.24,99.12],[-114.1,89.32],[-116.13,79.56]].map(([e,t])=>[e*.62,t*.62]),palette:{grass:`#557a3a`,tones:[`#608549`,`#476b35`,`#759a53`,`#3a5b2c`,`#8aad60`],bladeA:`#a9c76b`,bladeB:`#36542c`,sand:`#e0cb9a`,water:`#1f6d84`,waterLt:`rgba(138,214,220,0.52)`,shoulder:`#7c6a4e`,asphalt:`#43444c`,grainA:`#6c6d77`,grainB:`#2c2d34`,line:`rgba(240,236,216,0.86)`,kerbA:`#f2eee4`,kerbB:`#c8463c`},lakes:[{x:-23,z:-55,rx:30,rz:26},{x:39,z:-52,rx:14,rz:11},{x:64,z:76,rx:15,rz:12}],jetty:{x:-17,z:-27,rot:-2.93,len:9},trees:`palm`,density:1.05,tint:`#ffeccb`,props:{trees:500,rocks:120,buildings:8,lampStride:30,rockScale:1.2},town:[[47,-15],[49,-6.5],[51.5,2.3],[54,11],[56.5,19.5],[59,28],[61.5,36.5],[64,43]],sky:`#e9a173`,grandstands:!0,armco:!0,flagKerbs:!0,shoreBarriers:!0,groves:!0,mown:!0,redEarth:!0,dressing:{rows:[{near:[66,10],metres:68,side:-1,offset:7.5,step:5.5,palm:!0},{near:[45,56],metres:38,side:-1,offset:8.5,step:5.5,palm:!0},{near:[-61,-50],metres:80,side:1,offset:8,step:5.5,palm:!0},{near:[-63,86],metres:49,side:1,offset:8.5,step:6,palm:!0}],groves:[{x:-11,z:-26,r:4.5,n:7,palm:!0},{x:-43,z:-81,r:5,n:6,palm:!0},{x:36,z:-67,r:5,n:5,palm:!0},{x:40,z:-37,r:4.5,n:5,palm:!0},{x:73,z:66,r:4.5,n:6,palm:!0}],open:[{x:-10,z:-41,r:12},{x:18,z:37,r:15}]}}];function Jf(e,t=.55){let n=[];for(let r=0;r<e.length;r++){let i=e[r],a=e[(r+1)%e.length],o=Math.hypot(a.x-i.x,a.z-i.z),s=Math.max(1,Math.ceil(o/t));for(let e=0;e<s;e++){let t=e/s;n.push({x:i.x+(a.x-i.x)*t,z:i.z+(a.z-i.z)*t})}}return n}function Yf(e,t=!0){if(t)return new ca(e.map(([e,t])=>new W(e,0,t)),!0,`catmullrom`,.5).getPoints(900).map(e=>({x:e.x,z:e.z}));let n=e.length,r=4.5,i=[];for(let t=0;t<n;t++){let a=e[(t-1+n)%n],o=e[t],s=e[(t+1)%n],c=Math.hypot(a[0]-o[0],a[1]-o[1])||1,l=Math.hypot(s[0]-o[0],s[1]-o[1])||1,u={x:o[0]+(a[0]-o[0])/c*r,z:o[1]+(a[1]-o[1])/c*r},d={x:o[0]+(s[0]-o[0])/l*r,z:o[1]+(s[1]-o[1])/l*r};i.push(u);for(let e=1;e<=6;e++){let t=e/6,n=1-t;i.push({x:n*n*u.x+2*n*t*o[0]+t*t*d.x,z:n*n*u.z+2*n*t*o[1]+t*t*d.z})}}return Jf(i)}function Xf(e,t){if(!t.startNear)return Zf(e,t.overpass?46:0);let[n,r]=t.startNear,i=0;return e.forEach((t,a)=>{let o=e[i];(t.x-n)**2+(t.z-r)**2<(o.x-n)**2+(o.z-r)**2&&(i=a)}),i}function Zf(e,t=0){let n=e.length,r=n>300?16:4,i=Math.max(24,Math.round(n*.08)),a=Math.floor(n/3),o=-1/0;for(let s=0;s<n;s+=2){let c=e[s];if(Math.hypot(c.x,c.z)<t)continue;let l=e[(s-r+n)%n],u=e[(s+r)%n],d=c.x-l.x,f=c.z-l.z,p=u.x-c.x,m=u.z-c.z,h=Math.hypot(d,f)||1,g=Math.hypot(p,m)||1,_=(d*p+f*m)/(h*g),v=Math.hypot(u.x-l.x,u.z-l.z),y=_*100+v;if(y<=o)continue;let b=!1;for(let t=0;t<n;t+=4){if(Math.min(Math.abs(t-s),n-Math.abs(t-s))<i)continue;let r=e[t];if((r.x-c.x)**2+(r.z-c.z)**2<196){b=!0;break}}b||(o=y,a=s)}return a}function Qf(e,t){let n=e.length>300?8:3,r=e[t],i=e[(t+n)%e.length];return{x:r.x,z:r.z,heading:Math.atan2(-(i.x-r.x),-(i.z-r.z))}}function $f(){return Object.fromEntries(qf.map(e=>{let t=Yf(e.ctrl,e.smooth!==!1),n=Qf(t,Xf(t,e));return[e.id,Ff(e.roadHalf,n,t.map(({x:e,z:t})=>[e,t]))]}))}function ep(e,t){return e.map((n,r)=>{let i=e[(r-1+e.length)%e.length],a=e[(r+1)%e.length],o=a.x-i.x,s=a.z-i.z,c=Math.hypot(o,s)||1;return{x:n.x+s/c*t,z:n.z-o/c*t}})}function tp(e,t){let n=e.length,r=e[(t-8+n)%n],i=e[t],a=e[(t+8)%n],o=i.x-r.x,s=i.z-r.z,c=a.x-i.x,l=a.z-i.z,u=Math.hypot(o,s)||1,d=Math.hypot(c,l)||1;return(o*l-s*c)/(u*d)}function np(e,t,n){let r=e.length,i=e[(t-3+r)%r],a=e[(t+3)%r],o=a.x-i.x,s=a.z-i.z,c=Math.hypot(o,s)||1;return{x:e[t].x+s/c*n,z:e[t].z-o/c*n}}function rp(e,t,n,r,i=!0){e.strokeStyle=n,e.lineWidth=r,e.lineJoin=`round`,e.lineCap=`round`,e.beginPath(),t.forEach((t,n)=>{let r=(t.x+Hf)*Y,i=(t.z+Hf)*Y;n?e.lineTo(r,i):e.moveTo(r,i)}),i&&e.closePath(),e.stroke()}function ip(e,t,n,r,i,a,o=!0){e.save(),e.strokeStyle=n,e.lineWidth=r,e.setLineDash([i,a]),e.lineCap=`butt`,e.beginPath(),t.forEach((t,n)=>{let r=(t.x+Hf)*Y,i=(t.z+Hf)*Y;n?e.lineTo(r,i):e.moveTo(r,i)}),o&&e.closePath(),e.stroke(),e.restore()}function ap(e,t,n){let r=document.createElement(`canvas`);r.width=r.height=Bf;let i=r.getContext(`2d`),a=op(1337),o=(t.lakes?.length??0)>0||!!t.shoreReeds;i.fillStyle=t.palette.grass,i.fillRect(0,0,Bf,Bf);let s=t.palette.tones;for(let e=0;e<42e3;e++){let e=a()*Bf|0,t=a()*Bf|0;i.fillStyle=s[a()*s.length|0],i.globalAlpha=.55+a()*.45,i.fillRect(e,t,2,2)}i.globalAlpha=1;for(let e=0;e<3e3;e++){let e=a()*Bf|0,n=a()*Bf|0;i.fillStyle=a()>.6?t.palette.bladeA:t.palette.bladeB,i.globalAlpha=.6+a()*.4,i.fillRect(e,n,1,2)}if(i.globalAlpha=1,t.mown){i.save(),i.translate(Bf/2,Bf/2),i.rotate(.62);let e=13*Y;i.fillStyle=`rgba(28,52,16,0.075)`;for(let t=-Bf;t<Bf;t+=e*2)i.fillRect(t,-Bf,e,Bf*2);i.fillStyle=`rgba(255,240,190,0.045)`;for(let t=-Bf+e;t<Bf;t+=e*2)i.fillRect(t,-Bf,e,Bf*2);i.restore()}if(t.redEarth){let n=[t.lake,...t.lakes??[]].filter(e=>!!e),r=[];for(let t=0;t<900&&r.length<150;t++){let t=-Hf+a()*2*Hf,o=-Hf+a()*2*Hf,s=(9+a()*20)*Y,c=(6+a()*12)*Y;if(r.some(e=>Math.hypot(t-e.x,o-e.z)<24)||n.some(e=>Math.hypot(t-e.x,o-e.z)<Math.max(e.rx,e.rz)+5)||e.some(e=>Math.hypot(t-e.x,o-e.z)<J+5))continue;r.push({x:t,z:o});let l=(t+Hf)*Y,u=(o+Hf)*Y;i.fillStyle=a()>.5?`rgba(146,64,36,0.15)`:`rgba(174,88,46,0.12)`,i.beginPath(),i.ellipse(l,u,s,c,a()*Math.PI,0,Math.PI*2),i.fill(),i.fillStyle=`rgba(206,134,84,0.09)`,i.beginPath(),i.ellipse(l+s*.2,u-c*.25,s*.55,c*.5,a()*Math.PI,0,Math.PI*2),i.fill()}}if(t.petals){for(let e=0;e<9e3;e++){let e=a()*Bf|0,t=a()*Bf|0;i.fillStyle=a()>.45?`rgba(255,196,218,0.55)`:`rgba(255,225,236,0.45)`,i.fillRect(e,t,a()>.6?2:1,1)}for(let e=0;e<180;e++){let e=a()*Bf,t=a()*Bf;for(let n=0;n<10;n++)i.fillStyle=a()>.5?`rgba(255,190,214,0.5)`:`rgba(255,232,240,0.4)`,i.fillRect(e+(a()-.5)*20|0,t+(a()-.5)*20|0,1,1)}}for(let e=0;e<420;e++){let e=a()*Bf,n=a()*Bf;for(let r=0;r<14;r++)i.fillStyle=a()>.5?t.palette.bladeB:t.palette.bladeA,i.globalAlpha=.35,i.fillRect(e+(a()-.5)*22|0,n+(a()-.5)*22|0,2,2)}if(i.globalAlpha=1,t.windRipples){i.save(),i.translate(Bf/2,Bf/2),i.rotate(.52);for(let e=0;e<1600;e++){let e=(a()-.5)*Bf*1.5,t=(a()-.5)*Bf*1.5;i.fillStyle=a()>.5?`rgba(232,210,164,0.28)`:`rgba(148,116,70,0.20)`,i.fillRect(e,t,9+a()*24,1)}i.restore()}if(t.marsh){let n=[t.lake,...t.lakes??[]].filter(e=>!!e),r=Math.cos(.35),o=Math.sin(.35),s=(e,t,i=0)=>n.some(n=>{let a=e-n.x,s=t-n.z,c=a*r+s*o,l=-a*o+s*r;return(c/(n.rx-2+i))**2+(l/(n.rz-1.8+i))**2<1}),c=(t,n,r)=>e.some(e=>(e.x-t)**2+(e.z-n)**2<r*r),l=e=>Math.floor(e/3)*3,u=(e,t,n,r)=>{let a=(e+Hf)*Y,o=(t+Hf)*Y,s=n*Y;i.fillStyle=r;for(let e=l(o-s);e<=o+s;e+=3)for(let t=l(a-s);t<=a+s;t+=3)(t+3/2-a)**2+(e+3/2-o)**2<=s*s&&i.fillRect(t,e,3,3)},d=(e,t)=>{let n=l((e+Hf)*Y),r=l((t+Hf)*Y);i.fillStyle=a()>.45?`#3f6436`:`#7c9a58`,i.fillRect(n,r-3,3,3*(2+(a()*2|0))),a()>.5&&i.fillRect(n+3,r,3,6)},f=(e,t,n,r,o)=>{let s=9+(a()*4|0),c=a()*Math.PI,u=.6+a()*.3,d=[];for(let r=0;r<s;r++){let i=r/s*Math.PI*2,o=n*(.72+a()*.4),l=Math.cos(i)*o,f=Math.sin(i)*o*u;d.push({x:(e+l*Math.cos(c)-f*Math.sin(c)+Hf)*Y,y:(t+l*Math.sin(c)+f*Math.cos(c)+Hf)*Y})}let f=(e,t)=>{let n=!1;for(let r=0,i=s-1;r<s;i=r++){let a=d[r],o=d[i];a.y>t!=o.y>t&&e<(o.x-a.x)*(t-a.y)/(o.y-a.y)+a.x&&(n=!n)}return n},p=d.map(e=>e.x),m=d.map(e=>e.y);for(let e=l(Math.min(...m));e<=Math.max(...m);e+=3)for(let t=l(Math.min(...p));t<=Math.max(...p);t+=3){let n=t+3/2,a=e+3/2;if(!f(n,a))continue;let s=!f(n-3,a)||!f(n+3,a)||!f(n,a-3)||!f(n,a+3);i.fillStyle=s?o:r,i.fillRect(t,e,3,3)}return f},p=(e,n,r,i,o)=>{let s=[],l=0;for(let t=0;t<i&&!c(e,n,J+2.5);t+=.6)s.push({x:e,z:n,a:r}),l=l*.9+(a()-.5)*.16,r+=l,e+=Math.cos(r)*.6,n+=Math.sin(r)*.6;let f=e=>o*(1-e/Math.max(1,s.length)*.55);s.forEach((e,t)=>u(e.x,e.z,f(t)+.5,`#6f6a4c`)),s.forEach((e,n)=>u(e.x,e.z,f(n),t.palette.water)),s.forEach((e,t)=>{if(!(t%3)){u(e.x,e.z,f(t)*.35,`#4f8fa0`);for(let n of[-1,1]){let r=f(t)+.7+a()*.9;d(e.x-Math.sin(e.a)*r*n,e.z+Math.cos(e.a)*r*n)}}})};for(let e of t.dressing?.open??[]){let t=f(e.x,e.z,e.r*.8,`#cfc79c`,`#a39d74`);f(e.x+(a()-.5)*e.r*.3,e.z+(a()-.5)*e.r*.3,e.r*.45,`#e6e0c2`,`#d6ceaa`);let n=Math.max(2,Math.round(e.r/6));for(let t=0;t<n;t++){let t=a()*Math.PI*2,n=e.r*(.55+a()*.35);f(e.x+Math.cos(t)*n,e.z+Math.sin(t)*n,e.r*(.18+a()*.12),`#ddd6b4`,`#9f9a72`)}for(let n=0;n<e.r*14;n++){let n=a()*Math.PI*2,r=Math.sqrt(a())*e.r*.8,o=l((e.x+Math.cos(n)*r+Hf)*Y),s=l((e.z+Math.sin(n)*r+Hf)*Y);t(o+3/2,s+3/2)&&(i.fillStyle=a()>.5?`#f6f3e4`:`#bdb58a`,i.fillRect(o,s,3,3))}let r=e.r>10?2:1;for(let t=0;t<r;t++){let t=a()*Math.PI*2;p(e.x+Math.cos(t)*e.r*1.05,e.z+Math.sin(t)*e.r*1.05,t+Math.PI+(a()-.5)*.6,e.r*1.7,.9+a()*.4)}for(let t=0;t<e.r*5;t++){let t=a()*Math.PI*2,n=e.r*(.85+a()*.3),r=e.x+Math.cos(t)*n,i=e.z+Math.sin(t)*n;!c(r,i,J+2)&&!s(r,i,1)&&d(r,i)}}for(let e of n){let t=Math.PI+.35;p(e.x+Math.cos(t)*(e.rx-2.5),e.z+Math.sin(t)*(e.rx-2.5),t+.2,26,1.4)}for(let n=0;n<e.length;n+=2)for(let r of[-1,1]){let i=0;for(let t=J+.6;t<J+12;t+=.5){let a=np(e,n,r*t);if(s(a.x,a.z,2)){i=t;break}}if(!i)continue;for(let a=J+.6;a<=i+.5;a+=.8){let i=np(e,n,r*a);c(i.x,i.z,J+.4)||u(i.x,i.z,.75,t.palette.sand)}let o=np(e,n,r*(J+1.3+a()*.6));if(u(o.x,o.z,.35,`#e4d9ae`),a()>.7){let t=J+2+a()*Math.max(.5,i-J-3),o=np(e,n,r*t);d(o.x,o.z)}}}if(t.town&&t.town.length>2){let e=t.town.map(([e,t])=>({x:(e+Hf)*Y,y:(t+Hf)*Y})),n=new Set,r=1*Y;i.lineCap=`round`;for(let t=0;t<e.length;t++){let a=e.map((n,r)=>({j:r,d:Math.hypot(n.x-e[t].x,n.y-e[t].y)})).filter(e=>e.j!==t&&e.d<16*r).sort((e,t)=>e.d-t.d).slice(0,2);for(let{j:o}of a){let a=t<o?`${t}-${o}`:`${o}-${t}`;n.has(a)||(n.add(a),i.strokeStyle=`rgba(150,132,98,0.55)`,i.lineWidth=3.2*r,i.beginPath(),i.moveTo(e[t].x,e[t].y),i.lineTo(e[o].x,e[o].y),i.stroke())}}for(let t=0;t<2400;t++){let t=e[a()*e.length|0];i.fillStyle=a()>.5?`rgba(120,104,74,0.5)`:`rgba(176,160,124,0.5)`,i.fillRect(t.x+(a()-.5)*26*r|0,t.y+(a()-.5)*26*r|0,1,1)}i.lineCap=`butt`}for(let n of[t.lake,...t.lakes??[]]){if(!n)continue;let r=(n.x+Hf)*Y,s=(n.z+Hf)*Y;i.fillStyle=t.palette.sand,i.beginPath(),i.ellipse(r,s,n.rx*Y,n.rz*Y,.35,0,Math.PI*2),i.fill(),i.fillStyle=t.palette.water,i.beginPath(),i.ellipse(r,s,(n.rx-2)*Y,(n.rz-1.8)*Y,.35,0,Math.PI*2),i.fill(),i.fillStyle=t.palette.waterLt,i.beginPath(),i.ellipse(r-2*Y,s-1.5*Y,n.rx*.55*Y,n.rz*.42*Y,.35,0,Math.PI*2),i.fill();for(let e=0;e<40;e++){let e=a()*Math.PI*2,t=a();i.fillStyle=`rgba(220,245,250,0.45)`,i.fillRect(r+Math.cos(e)*n.rx*.8*Y*t,s+Math.sin(e)*n.rz*.7*Y*t,6,2)}if(o){let e=Math.cos(.35),t=Math.sin(.35),o=(n,i)=>({x:r+(n*e-i*t)*Y,y:s+(n*t+i*e)*Y});i.save(),i.beginPath(),i.ellipse(r,s,(n.rx-2)*Y,(n.rz-1.8)*Y,.35,0,Math.PI*2),i.clip(),i.fillStyle=`rgba(12,44,62,0.26)`,i.beginPath(),i.ellipse(r,s,(n.rx-2)*.58*Y,(n.rz-1.8)*.58*Y,.35,0,Math.PI*2),i.fill(),i.restore(),i.strokeStyle=`rgba(226,246,244,0.42)`,i.lineWidth=1.6,i.beginPath(),i.ellipse(r,s,(n.rx-2)*Y,(n.rz-1.8)*Y,.35,0,Math.PI*2),i.stroke();for(let e=0;e<170;e++){let e=a()*Math.PI*2,t=o(Math.cos(e)*(n.rx-2)*(.94+a()*.05),Math.sin(e)*(n.rz-1.8)*(.94+a()*.05));i.fillStyle=a()>.45?`rgba(62,110,60,0.75)`:`rgba(96,146,78,0.7)`,i.fillRect(t.x|0,t.y|0,1,a()>.6?3:2)}for(let e=0;e<220;e++){let e=a()*Math.PI*2,t=o(Math.cos(e)*n.rx*(1+a()*.05),Math.sin(e)*n.rz*(1+a()*.05));i.fillStyle=a()>.5?`rgba(246,234,200,0.5)`:`rgba(150,128,92,0.4)`,i.fillRect(t.x|0,t.y|0,1,1)}}if(t.pylonWall){let t=Math.cos(.35),r=Math.sin(.35),a=(t,n,r)=>e.some(e=>(e.x-t)**2+(e.z-n)**2<r*r),o=(e,o,s)=>{i.strokeStyle=s,i.lineWidth=o,i.beginPath();let c=!1;for(let o=0;o<=64;o++){let s=o/64*Math.PI*2,l=n.x+Math.cos(s)*(n.rx-2)*e*t-Math.sin(s)*(n.rz-1.8)*e*r,u=n.z+Math.cos(s)*(n.rx-2)*e*r+Math.sin(s)*(n.rz-1.8)*e*t;if(!a(l,u,J+17)){c=!1;continue}let d=(l+Hf)*Y,f=(u+Hf)*Y;c?i.lineTo(d,f):i.moveTo(d,f),c=!0}i.stroke()};o(.965,3.6,`rgba(238,247,243,0.30)`),o(.925,2.2,`rgba(244,250,246,0.34)`),o(.885,1.6,`rgba(226,246,244,0.30)`)}if(t.id===`interlagos`){let r=Math.cos(.35),a=Math.sin(.35),o=(t,n,r)=>e.some(e=>(e.x-t)**2+(e.z-n)**2<r*r),s=(e,t,s)=>{i.strokeStyle=s,i.lineWidth=t,i.lineCap=`round`,i.beginPath();let c=!1;for(let t=0;t<=96;t++){let s=t/96*Math.PI*2,l=n.x+Math.cos(s)*(n.rx-2)*e*r-Math.sin(s)*(n.rz-1.8)*e*a,u=n.z+Math.cos(s)*(n.rx-2)*e*a+Math.sin(s)*(n.rz-1.8)*e*r;if(!o(l,u,J+18)){c=!1;continue}let d=(l+Hf)*Y,f=(u+Hf)*Y;c?i.lineTo(d,f):i.moveTo(d,f),c=!0}i.stroke()};s(1.04,5.5*Y,t.palette.sand),s(1.09,1.2*Y,`rgba(246,236,206,0.8)`),s(.975,1.6*Y,t.palette.waterLt),i.lineCap=`butt`}}if(t.snow&&t.lake){let e=t.lake,n=(e.x+Hf)*Y,r=(e.z+Hf)*Y,o=Math.cos(.35),s=Math.sin(.35),c=(e,t)=>({x:n+(e*o-t*s)*Y,y:r+(e*s+t*o)*Y}),l=e.rx-2,u=e.rz-1.8;i.save(),i.beginPath(),i.ellipse(n,r,l*Y,u*Y,.35,0,Math.PI*2),i.clip(),i.fillStyle=`#d4ecf5`,i.fillRect(n-l*Y,r-u*Y,l*2*Y,u*2*Y),i.fillStyle=`rgba(111,161,197,0.5)`,i.beginPath(),i.ellipse(n,r,l*.62*Y,u*.62*Y,.35,0,Math.PI*2),i.fill(),i.fillStyle=`rgba(63,111,176,0.35)`,i.beginPath(),i.ellipse(n,r,l*.34*Y,u*.34*Y,.35,0,Math.PI*2),i.fill();for(let e=0;e<26;e++){let e=-l+a()*l*2,t=-u+a()*u*2,n=c(e,t),r=c(e+5+a()*4,t+2.4+a()*1.6);i.strokeStyle=a()>.5?`rgba(255,255,255,0.30)`:`rgba(150,196,222,0.35)`,i.lineWidth=1+a()*2,i.beginPath(),i.moveTo(n.x,n.y),i.lineTo(r.x,r.y),i.stroke()}for(let e=0;e<130;e++){let e=a()*Math.PI*2,t=Math.sqrt(a()),n=c(Math.cos(e)*l*.9*t,Math.sin(e)*u*.9*t);i.fillStyle=a()>.4?`rgba(255,255,255,0.5)`:`rgba(214,236,246,0.6)`,i.fillRect(n.x|0,n.y|0,1,1)}for(let[e,t]of[[-3,1.5],[3.5,-2],[.5,3]])for(let n=0;n<5;n++){let r=n/5*Math.PI*2+a()*.5,o=e,s=t;i.beginPath();for(let e=0;e<6;e++){let t=1.2+a()*1.4;o+=Math.cos(r+(a()-.5)*.35)*t,s+=Math.sin(r+(a()-.5)*.35)*t*(u/l);let n=c(o,s);e?i.lineTo(n.x,n.y):i.moveTo(n.x,n.y)}i.strokeStyle=`rgba(43,84,120,0.5)`,i.lineWidth=1.4,i.stroke(),i.save(),i.translate(Y*.12,Y*.12),i.strokeStyle=`rgba(255,255,255,0.4)`,i.lineWidth=1,i.stroke(),i.restore()}i.strokeStyle=`rgba(255,255,255,0.55)`,i.lineWidth=1.4;for(let[e,t,n]of[[-2,5,3.2],[4,2,2.6]]){i.beginPath();for(let r=0;r<=22;r++){let a=r/22*Math.PI*2,o=c(e+Math.cos(a)*n*(1+.18*Math.sin(a*2)),t+Math.sin(a)*n*.62*(1+.18*Math.cos(a*3)));r?i.lineTo(o.x,o.y):i.moveTo(o.x,o.y)}i.stroke()}for(let[e,t]of Gf){let n=c(e,t);i.fillStyle=`rgba(21,42,64,0.9)`,i.beginPath(),i.ellipse(n.x,n.y,.55*Y,.4*Y,.35,0,Math.PI*2),i.fill(),i.strokeStyle=`rgba(233,247,252,0.8)`,i.lineWidth=1.2,i.beginPath(),i.ellipse(n.x,n.y,.7*Y,.52*Y,.35,0,Math.PI*2),i.stroke()}i.restore();for(let t=0;t<12;t++){let t=a()*Math.PI*2,n=Math.cos(t)*e.rx*(.98+a()*.06),r=Math.sin(t)*e.rz*(.98+a()*.06),o=c(n,r);i.strokeStyle=`rgba(250,253,255,0.85)`,i.lineWidth=2+a()*3,i.beginPath(),i.moveTo(o.x,o.y);let s=c(n+2.5+a()*2,r+1.2+a()*1.2);i.quadraticCurveTo(o.x+(s.x-o.x)*.4,o.y-3,s.x,s.y),i.stroke()}}if(t.snowGear){let t=[[],[]];for(let n=0;n<e.length;n++){let r=tp(e,n);for(let[a,o]of[-1,1].entries()){let s=np(e,n,o*(J+2.7)),c=!e.some(e=>(e.x-s.x)**2+(e.z-s.z)**2<(J+1.7)**2);if(r*o>.12&&c)t[a].push([s.x,s.z]);else if(t[a].length){if(t[a].length>=5)for(let[e,n,r]of[[`#a6b9c7`,2.2,.3],[`#eff6fb`,1.8,0],[`#fafcff`,.7,-.24]])rp(i,t[a].map(([e,t])=>({x:e,z:t+r})),e,n*Y,!1);t[a]=[]}}}}if(t.petals){let t=op(4183);for(let n of[-1,1]){rp(i,ep(e,n*(J+1.4)),`rgba(214,130,163,0.38)`,2.5*Y);for(let r=0;r<e.length-1;r++){let a=e[r],o=e[r+1],s=Math.round(Math.hypot(o.x-a.x,o.z-a.z)*30);for(let c=0;c<s;c++){let s=np(e,r,n*(J+.85+t()**1.6*2)),c=t(),l=(s.x+(o.x-a.x)*c+Hf)*Y,u=(s.z+(o.z-a.z)*c+Hf)*Y;i.fillStyle=t()<.4?`rgba(255,219,231,0.78)`:`rgba(240,155,187,0.65)`,i.fillRect(l|0,u|0,t()<.5?2:1,1)}}}}if(t.flagKerbs){let r=e.length,o=-999;for(let s=0;s<r;s++){let c=Math.abs(tp(e,s));if(c<.5||c<Math.abs(tp(e,(s-1+r)%r))||c<Math.abs(tp(e,(s+1)%r))||s-o<40)continue;o=s;let l=tp(e,s)>0?1:-1,u=[],d=[];if(!Array.from({length:27},(e,t)=>(s+t-13+r)%r).some(n)){for(let t=-13;t<=13;t++){let n=Math.abs(t)/13,i=5.2*(1-n*n*n),a=(s+t+r)%r;u.push(np(e,a,l*(J+.3))),d.push(np(e,a,l*(J+.3+i)))}if(!d.some(e=>[t.lake,...t.lakes??[]].some(t=>t&&((e.x-t.x)/(t.rx+1.6))**2+((e.z-t.z)/(t.rz+1.6))**2<1))){i.beginPath(),u.forEach((e,t)=>{let n=(e.x+Hf)*Y,r=(e.z+Hf)*Y;t?i.lineTo(n,r):i.moveTo(n,r)});for(let e=d.length-1;e>=0;e--){let t=d[e];i.lineTo((t.x+Hf)*Y,(t.z+Hf)*Y)}i.closePath(),i.fillStyle=`#b9ae8e`,i.fill(),i.save(),i.clip();for(let e=0;e<900;e++){let e=d[a()*d.length|0],t=u[a()*u.length|0],n=a(),r=(t.x+(e.x-t.x)*n+Hf)*Y,o=(t.z+(e.z-t.z)*n+Hf)*Y;i.fillStyle=a()>.5?`#cbc2a4`:`#9c9274`,i.fillRect(r|0,o|0,1,1)}i.restore(),rp(i,d,`#efe9d8`,.8*Y,!1),ip(i,d,`#c8463c`,.8*Y,1.1*Y,1.1*Y,!1)}}}}rp(i,e,t.palette.shoulder,(J*2+1.6)*Y),rp(i,e,t.palette.asphalt,J*2*Y),i.globalAlpha=1;for(let n=0;n<24e3;n++){let n=e[a()*e.length|0],r=a()*Math.PI*2,o=Math.sqrt(a())*J*.96,s=(n.x+Math.cos(r)*o+Hf)*Y,c=(n.z+Math.sin(r)*o+Hf)*Y;i.globalAlpha=.5+a()*.4,i.fillStyle=a()>.5?t.palette.grainA:t.palette.grainB,i.fillRect(s|0,c|0,a()>.7?2:1,1)}i.globalAlpha=1;let c=e.findIndex((e,t)=>n(t)),l=(e,t)=>{if(c<0){t(e,!0);return}let r=[];for(let i=1;i<=e.length;i++){let a=(c+i)%e.length;n(a)?(r.length>1&&t(r,!1),r=[]):r.push(e[a])}};for(let n of[1,-1])l(ep(e,n*(J-.45)),(e,n)=>rp(i,e,t.palette.line,.34*Y,n));for(let n of[1,-1])l(ep(e,n*(J+.15)),(e,n)=>{rp(i,e,t.palette.kerbA,.7*Y,n),ip(i,e,t.palette.kerbB,.7*Y,1.5*Y,1.5*Y,n)});if(t.flagKerbs){let t=e.length,r=0;for(;r<t;){if(n(r)||Math.abs(tp(e,r))<.18){r++;continue}let a=r;for(;r<t&&!n(r)&&Math.abs(tp(e,r))>=.18;)r++;if(!(r-a<10))for(let o of[1,-1]){let s=[];for(let i=a;i<=r&&!n(i%t);i++)s.push(np(e,i%t,o*(J+.15)));rp(i,s,`#f4c518`,.7*Y,!1),ip(i,s,`#0e7f3c`,.7*Y,1.5*Y,1.5*Y,!1)}}}l(e,(e,t)=>ip(i,e,`rgba(246,246,240,0.62)`,.16*Y,1.9*Y,2.4*Y,t));let u=Xf(e,t),d=e[u],f=e[(u+3)%e.length],p=Math.atan2(f.z-d.z,f.x-d.x)+Math.PI*.5;i.save(),i.translate((d.x+Hf)*Y,(d.z+Hf)*Y),i.rotate(p);let m=.9*Y;for(let e=0;e<2;e++)for(let t=-6;t<6;t++)i.fillStyle=(e+t)%2==0?`#f2eee2`:`#33333a`,i.fillRect(t*m*.85,(e-1)*m*.85,m*.85,m*.85);return i.restore(),r}function op(e){return function(){e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function sp(e,t){let n=document.createElement(`canvas`);n.width=160,n.height=48;let i=n.getContext(`2d`);i.fillStyle=`#f2eee1`,i.fillRect(0,0,160,48),i.fillStyle=t,i.fillRect(0,0,160,4),i.fillRect(0,44,160,4),i.fillStyle=`#14161a`,i.fillRect(6,9,148,2),i.fillRect(6,37,148,2),i.font=`bold 20px monospace`,i.textAlign=`center`,i.textBaseline=`middle`,i.fillText(e,80,25);for(let e=0;e<4;e++)i.fillStyle=e%2==0?t:`#14161a`,i.fillRect(4+e*4,4,3,3),i.fillRect(153-e*4,41,3,3);let a=new Wi(n);return a.magFilter=r,a.minFilter=r,a.colorSpace=Re,a}var cp=`"Drift Japanese", "Noto Sans CJK JP", "Noto Sans JP", sans-serif`;function lp(e,t){let n=document.createElement(`canvas`);n.width=160,n.height=64;let i=n.getContext(`2d`);i.fillStyle=`#f6f0e4`,i.fillRect(0,0,160,64),i.fillStyle=t,i.fillRect(0,0,160,7),i.fillRect(0,57,160,7),i.fillStyle=`#22252a`,i.fillRect(5,9,150,2),i.fillRect(5,53,150,2),i.beginPath(),i.arc(25,27,11,0,Math.PI*2),i.fillStyle=`#c8463c`,i.fill(),i.fillStyle=`#f6f0e4`,i.beginPath(),i.arc(25,27,7,0,Math.PI*2),i.fill(),i.font=`bold 27px ${cp}`,i.textAlign=`center`,i.textBaseline=`middle`,i.fillStyle=`#1b1d22`,i.fillText(e,100,32);let a=new Wi(n);return a.magFilter=r,a.minFilter=r,a.colorSpace=Re,a}function up(e,t){let n=document.createElement(`canvas`);n.width=64,n.height=192;let i=n.getContext(`2d`);i.fillStyle=`#f6f0e4`,i.fillRect(0,0,64,192),i.fillStyle=t,i.fillRect(0,0,64,8),i.fillRect(0,184,64,8),i.fillStyle=`#22252a`,i.fillRect(4,12,56,2),i.fillRect(4,178,56,2),i.font=`bold 44px ${cp}`,i.textAlign=`center`,i.textBaseline=`middle`,i.fillStyle=`#1b1d22`,[...e].forEach((e,t)=>i.fillText(e,32,40+t*54));let a=new Wi(n);return a.magFilter=r,a.minFilter=r,a.colorSpace=Re,a}function dp(e,t){let n=document.createElement(`canvas`);n.width=192,n.height=64;let i=n.getContext(`2d`);i.fillStyle=t?`#ffce00`:`#0b8043`,i.fillRect(0,0,192,64),i.fillStyle=t?`#0b8043`:`#ffce00`,i.fillRect(0,0,192,7),i.fillRect(0,57,192,7),i.fillStyle=`#1d3f94`,i.fillRect(5,11,16,4),i.fillRect(171,49,16,4),i.fillStyle=t?`#0b3a20`:`#ffe97a`,i.textAlign=`center`,i.textBaseline=`middle`;let a=30;for(i.font=`bold ${a}px monospace`;i.measureText(e).width>176&&a>11;)a--,i.font=`bold ${a}px monospace`;i.fillText(e,96,34);let o=new Wi(n);return o.magFilter=r,o.minFilter=r,o.colorSpace=Re,o}function fp(e,t){let n=document.createElement(`canvas`);n.width=64,n.height=192;let i=n.getContext(`2d`);i.fillStyle=t?`#ffce00`:`#0b8043`,i.fillRect(0,0,64,192),i.fillStyle=t?`#0b8043`:`#ffce00`,i.fillRect(0,0,64,9),i.fillRect(0,183,64,9);let a=[...e],o=Math.min(46,170/Math.max(1,a.length));i.font=`bold ${Math.min(34,Math.round(o*.95))}px monospace`,i.textAlign=`center`,i.textBaseline=`middle`,i.fillStyle=t?`#0b3a20`:`#ffe97a`,a.forEach((e,t)=>i.fillText(e,32,11+o*.5+t*o));let s=new Wi(n);return s.magFilter=r,s.minFilter=r,s.colorSpace=Re,s}function pp(e){let t=document.createElement(`canvas`);t.width=64,t.height=64;let n=t.getContext(`2d`);n.fillStyle=`#14161a`,n.fillRect(0,0,64,64),n.fillStyle=`#f2eee1`,n.fillRect(0,0,64,3),n.fillRect(0,61,64,3),n.fillRect(0,0,3,64),n.fillRect(61,0,3,64),n.fillStyle=`#e0513f`;for(let t=0;t<3;t++){let r=18+t*14;for(let t=0;t<6;t++){let i=8+t*4,a=56-t*4;n.fillRect(e>0?r+t*3:r-t*3,i,3,6),n.fillRect(e>0?r+t*3:r-t*3,a,3,6)}}let i=new Wi(t);return i.magFilter=r,i.minFilter=r,i.colorSpace=Re,i}async function mp(e,t){let n=qf.find(e=>e.id===t)??qf[0],i=n.id===`mesa`?`rock-mesa`:n.snow?`rock-snow`:`rock`,a=n.id===`coast`?`harbor-post`:n.id===`sakura`?`toro`:n.snow?`slalom-pole`:`lamp`,o=Promise.all([Tf(`./sprites/pine.png`),Tf(`./sprites/sakura.png`),Tf(`./sprites/pine-snow.png`),Tf(`./sprites/palm.png`),Tf(`./sprites/${i}.png`),Tf(`./sprites/${a}.png`),Tf(`./sprites/tyres.png`),Tf(`./sprites/building-a.png`),Tf(`./sprites/building-b.png`),Tf(`./sprites/building-c.png`),Tf(`./sprites/shadow.png`),n.fences?.length?Tf(`./sprites/snow-fence.png`):null,n.id===`sakura`||n.overpass?document.fonts.load(`bold 27px "Drift Japanese"`,`桜`).catch(()=>[]):null]);J=n.roadHalf??4.4,zf=n.world??172,Vf=zf+2*(n.groundPad??4),Bf=zf>300?3072:Math.round(2048*Vf/180),Hf=Vf/2,Y=Bf/Vf,Uf=zf/2;let s=new Tn;e.add(s);let c=Yf(n.ctrl,n.smooth!==!1),l=null,u=[];if(n.overpass){let e=[];for(let t=0;t<c.length;t+=2)Math.hypot(c[t].x,c[t].z)<2.2&&e.push(t);let t=e[0]??0,n=e.find(e=>Math.abs(e-t)>c.length/4)??(t+Math.floor(c.length/2))%c.length,r=e=>{let t=c[(e-5+c.length)%c.length],n=c[(e+5)%c.length],r=n.x-t.x,i=n.z-t.z,a=Math.hypot(r,i)||1;return{x:r/a,z:i/a}},i=r(t),a=r(n),o=i.x>=a.x?i:a;l={cx:0,cz:0,dirx:o.x,dirz:o.z,halfW:J+1.2,ramp:14,height:3.4,upperIdx:o===i?t:n}}let d=n.snowGear?Kf:()=>0,f=e=>{if(!l)return!1;let t=Math.abs(e-l.upperIdx);return Math.min(t,c.length-t)<=70},p=e=>{if(!l)return 0;let t=Math.abs(e);if(t>=l.ramp)return 0;let n=t/l.ramp;return l.height*(1-n*n)},m=(e,t,n,r)=>{if(!l)return d(e,t);if(r!==void 0&&!f(r))return 0;let i=e-l.cx,a=t-l.cz,o=i*l.dirx+a*l.dirz,s=i*-l.dirz+a*l.dirx;if(Math.abs(s)>l.halfW||Math.abs(o)>=l.ramp)return 0;if(r===void 0){let e=-Math.sin(n),t=-Math.cos(n);if(e*l.dirx+t*l.dirz<.6)return 0}return p(o)},h=Math.ceil(zf/1),g=new Uint8Array(h*h),_=new Uint8Array(h*h),v=e=>Math.floor((e+Uf)/1),y=new Float64Array(h*h).fill(1/0),b=Math.ceil(J+.55)+1;for(let e of c){let t=v(e.x),n=v(e.z);for(let r=t-b;r<=t+b;r++){if(r<0||r>=h)continue;let t=r*1-Uf+1/2;for(let i=n-b;i<=n+b;i++){if(i<0||i>=h)continue;let n=i*1-Uf+1/2,a=(e.x-t)**2+(e.z-n)**2,o=i*h+r;a<y[o]&&(y[o]=a)}}}for(let e=0;e<y.length;e++){let t=Math.sqrt(y[e]);t<J&&(g[e]=1),t>=J-1&&t<=J+.55&&(_[e]=1)}let x=(e,t)=>{let n=v(e),r=v(t);return n<0||r<0||n>=h||r>=h?!1:g[r*h+n]===1},S=(e,t)=>{let n=v(e),r=v(t);return n<0||r<0||n>=h||r>=h?!1:_[r*h+n]===1},C=(e,t,n)=>{for(let r of c)if((r.x-e)**2+(r.z-t)**2<n*n)return!0;return!1},w=new Wi(ap(c,n,e=>{let t=c[e];return!!l&&f(e)&&Math.abs((t.x-l.cx)*l.dirx+(t.z-l.cz)*l.dirz)<l.ramp}));w.magFilter=r,w.minFilter=r,w.generateMipmaps=!1,w.colorSpace=Re,w.anisotropy=4;let T=new vo(Vf,Vf,n.snowGear?64:1,n.snowGear?64:1);if(n.snowGear){let e=T.attributes.position;for(let t=0;t<e.count;t++)e.setZ(t,d(e.getX(t),-e.getY(t)))}let E=new K(T,new oi({map:w,toneMapped:!1}));E.rotation.x=-Math.PI/2,E.position.y=0,s.add(E);let D=document.createElement(`canvas`);D.width=D.height=512;let O=D.getContext(`2d`),k=new Wi(D);k.colorSpace=Re;let A=n.snowGear?T.clone():new vo(zf,zf);if(n.snowGear){let e=A.attributes.uv;for(let t=0;t<e.count;t++)e.setXY(t,.5+(e.getX(t)-.5)*Vf/zf,.5+(e.getY(t)-.5)*Vf/zf)}let ee=new K(A,new oi({map:k,transparent:!0,depthWrite:!1,opacity:.55,toneMapped:!1}));ee.rotation.x=-Math.PI/2,ee.position.y=.008,ee.renderOrder=1,s.add(ee);let j=!1,te=!1,M=(e,t,n,r)=>{if(te)return;te=!0;let i=(e+Uf)/zf*512,a=(t+Uf)/zf*512;O.save(),O.translate(i,a),O.rotate(-n),O.fillStyle=`rgba(22,20,24,${Math.min(.32,.12+r*.25)})`,O.fillRect(-2.2,-5,2,10),O.fillRect(.6,-5,2,10),O.restore(),j=!0,requestAnimationFrame(()=>{te=!1})},ne=()=>{O.clearRect(0,0,512,512),j=!0},[N,re,ie,ae,oe,se,ce,le,P,ue,de,fe]=await o,pe={pine:{layers:18,sheetW:40,sheetH:40,worldW:3.1,lift:.125},sakura:{layers:18,sheetW:40,sheetH:40,worldW:3.1,lift:.125},palm:{layers:18,sheetW:40,sheetH:40,worldW:3.4,lift:.135},rock:{layers:10,sheetW:28,sheetH:28,worldW:1.9,lift:.09},lamp:{layers:26,sheetW:16,sheetH:16,worldW:1,lift:.075},"harbor-post":{layers:16,sheetW:16,sheetH:16,worldW:1,lift:.064},toro:{layers:24,sheetW:20,sheetH:20,worldW:1.45,lift:.077},"slalom-pole":{layers:23,sheetW:12,sheetH:12,worldW:.8,lift:.064},snowFence:{layers:17,sheetW:32,sheetH:6,worldW:1.5,lift:.064},tyres:{layers:12,sheetW:24,sheetH:24,worldW:1.5,lift:.072},snowpine:{layers:18,sheetW:40,sheetH:40,worldW:3.1,lift:.125},bldA:{layers:14,sheetW:64,sheetH:64,worldW:7,lift:.3},bldB:{layers:14,sheetW:64,sheetH:64,worldW:7,lift:.3},bldC:{layers:14,sheetW:64,sheetH:64,worldW:7,lift:.3}},me=[],he=[],F=op(90210),ge=[],_e=(e,t,r=1)=>{for(let i of[n.lake,...n.lakes??[]]){if(!i)continue;let n=(e-i.x)/(i.rx+r),a=(t-i.z)/(i.rz+r);if(n*n+a*a<1)return!0}return!1},ve=n.dressing?.open??[],ye=(e,t)=>{for(let n of ve)if((n.x-e)**2+(n.z-t)**2<n.r*n.r)return!0;return!1},be=(e,t,n,r=2.4)=>{if(Math.abs(e)>Uf-2||Math.abs(t)>Uf-2||_e(e,t,1.5)||ye(e,t)||C(e,t,J+r+n))return!1;for(let r of ge)if((r.x-e)**2+(r.z-t)**2<(r.r+n)**2)return!1;return!0},xe=[[2,-8],[13,-10],[20,-2],[6,2],[17,7],[-2,6],[4,14],[14,16],[-6,-2],[22,26],[-10,12],[10,22],[-14,-4],[26,14],[0,26]],Se=[[],[],[]],Ce=n.town??xe,we=n.props?.buildings??Ce.length;Ce.slice(0,we).forEach(([e,t],r)=>{let i=4.2;if(!be(e,t,i))return;let a=Math.round(F()*3)*(Math.PI/2)+(F()-.5)*.15;Se[r%3].push({x:e,z:t,rot:a,scale:(n.buildingScale??1)*(.9+F()*.25)}),ge.push({x:e,z:t,r:i}),me.push({x:e,z:t,r:4}),he.push({x:e,z:t,rot:a,scale:1.35})});let Te=[],Ee=[],De=[],Oe=(e,t,r=!1,i=0)=>{if(!be(e,t,1.5,.9))return!1;let a=i>0?i:.85+F()*.45;return n.trees===`sakura`?De.push({x:e,z:t,rot:F()*6.28,scale:a}):r?Ee.push({x:e,z:t,rot:F()*6.28,scale:a}):Te.push({x:e,z:t,rot:F()*6.28,scale:a}),ge.push({x:e,z:t,r:1.5}),me.push({x:e,z:t,r:.7}),he.push({x:e,z:t,rot:0,scale:1.7}),!0},ke=[],Ae=(e,t,n)=>be(e,t,1.3)?(ke.push({x:e,z:t,rot:F()*6.28,scale:n}),ge.push({x:e,z:t,r:1.3}),me.push({x:e,z:t,r:.7}),he.push({x:e,z:t,rot:0,scale:1.5}),!0):!1,je=[0];for(let e=1;e<c.length;e++)je.push(je[e-1]+Math.hypot(c[e].x-c[e-1].x,c[e].z-c[e-1].z));let Me=je[je.length-1]+Math.hypot(c[0].x-c[je.length-1].x,c[0].z-c[je.length-1].z),Ne=e=>{let t=(e%Me+Me)%Me,n=0,r=je.length-1;for(;n<r;){let e=n+r>>1;je[e]<t?n=e+1:r=e}return n},I=(e,t)=>{let n=0,r=1/0;for(let i=0;i<c.length;i++){let a=(c[i].x-e)**2+(c[i].z-t)**2;a<r&&(r=a,n=i)}return n},Pe=n.dressing;for(let e of Pe?.rows??[]){let t=je[I(e.near[0],e.near[1])]-e.metres/2,n=e.scale??1;for(let r=t;r<=t+e.metres;r+=e.step){let t=np(c,Ne(r+(F()-.5)*e.step*.3),e.side*(e.offset+(F()-.5)*1.1));Oe(t.x,t.z,!!e.palm,n*(.9+F()*.2))}}for(let e of Pe?.groves??[]){let t=e.scale??1;for(let n=0;n<e.n;n++){let r=n<e.n*.7?.12+F()*.6:.72+F()*.7,i=F()*Math.PI*2,a=e.r*Math.sqrt(r);Oe(e.x+Math.cos(i)*a,e.z+Math.sin(i)*a,!!e.palm,t*(.88+F()*.24))}}if(!Pe?.groves){for(let e=0;e<c.length;e+=9){if(F()>.62)continue;let t=c[e],r=c[(e+4)%c.length],i=r.x-t.x,a=r.z-t.z,o=Math.hypot(i,a)||1,s=F()>.5?1:-1,l=J+1.8+F()*7.5,u=t.x+a/o*l*s,d=t.z-i/o*l*s,f=n.lake?Math.hypot(u-n.lake.x,d-n.lake.z)<n.lake.rx+2:!1,p=n.snow?0:n.trees===`palm`?.9:n.trees===`mixed`?.45:.08;Oe(u+(F()-.5)*2,d+(F()-.5)*2,!n.snow&&f?F()>.35:F()<p)}let e=0,t=n.props?.trees??Math.round(190*(n.density??1)),r=[];if(n.groves)for(let e=0;e<400&&r.length<8;e++){let e=(F()-.5)*(zf-40),t=(F()-.5)*(zf-40);C(e,t,J+16)||_e(e,t,8)||r.some(n=>Math.hypot(n.x-e,n.z-t)<56)||r.push({x:e,z:t})}for(;Te.length+Ee.length+De.length<t&&e++<3e3;){let e=(F()-.5)*(zf-8),t=(F()-.5)*(zf-8);if(r.length&&F()<.78){let n=r[F()*r.length|0],i=F()*Math.PI*2,a=Math.sqrt(F())*30;e=n.x+Math.cos(i)*a,t=n.z+Math.sin(i)*a}let i=n.snow?0:n.trees===`palm`?.9:n.trees===`mixed`?.45:.08,a=n.lake?Math.hypot(e-n.lake.x,t-n.lake.z)<n.lake.rx+3:!1;Oe(e,t,!n.snow&&a?F()>.35:F()<i)}}for(let e of Pe?.beds??[])for(let t=0;t<e.n;t++){let t=F()*Math.PI*2,n=e.r*Math.sqrt(F());Ae(e.x+Math.cos(t)*n,e.z+Math.sin(t)*n,(e.scale??1)*(.7+F()*.7))}if(!Pe?.beds){let e=n.props?.rocks??34;for(let t=0;t<e;t++)Ae((F()-.5)*(zf-10),(F()-.5)*(zf-10),(.7+F()*.7)*(n.props?.rockScale??1))}let Fe=[],Ie=c.length;for(let e=0;e<Ie;e+=14){let t=c[(e-8+Ie)%Ie],n=c[e],r=c[(e+8)%Ie],i=n.x-t.x,a=n.z-t.z,o=r.x-n.x,s=r.z-n.z,l=Math.hypot(i,a)||1,u=Math.hypot(o,s)||1,d=(i*s-a*o)/(l*u);if(Math.abs(d)<.14||Fe.some(e=>(e.x-n.x)**2+(e.z-n.z)**2<64))continue;let f=a/l,p=-i/l,m=d>0?1:-1;for(let e=-2;e<=2;e++){let t=n.x+f*m*(J+1.1)+i/l*e*1.5,r=n.z+p*m*(J+1.1)+a/l*e*1.5,o=J+.15+.95,s=(e,t)=>{let n=1/0;for(let r of c){let i=(r.x-e)**2+(r.z-t)**2;i<n&&(n=i)}return o-Math.sqrt(n)},u=s(t,r);u>0&&(t+=f*m*u,r+=p*m*u,u=s(t,r)),u>0||(Fe.push({x:t,z:r,rot:F()*6.28,scale:.95+F()*.15}),me.push({x:t,z:r,r:.62}),he.push({x:t,z:r,rot:0,scale:.9}))}}let L=[];for(let[e,t,r,i]of n.fences??[]){let n=r-e,a=i-t,o=Math.hypot(n,a),s=J+1.3;if(o<=s*2)continue;let c=n/o,l=a/o,u=o-s*2,d=Math.max(1,Math.round(u/pe.snowFence.worldW)),f=u/d,p=Math.atan2(-a,n);for(let n=0;n<=d;n++){let r=s+f*n,i=e+c*r,a=t+l*r,o=F()*6.28,u=.75+F()*.15;L.push({x:i,z:a,rot:p,scale:f/pe.snowFence.worldW}),me.push({x:i,z:a,r:.62}),he.push({x:i,z:a,rot:o,scale:u})}}if(n.shoreBarriers)for(let e of n.lakes??[]){let t=Math.cos(.35),r=Math.sin(.35),i=Math.max(24,Math.round((e.rx+e.rz)*3.2));for(let a=0;a<i;a++){let o=a/i*Math.PI*2,s=Math.cos(o)*e.rx,c=Math.sin(o)*e.rz,l=e.x+s*t-c*r,u=e.z+s*r+c*t;if(C(l,u,J+18)&&!C(l,u,J+1.2)&&!(n.jetty&&Math.hypot(l-n.jetty.x,u-n.jetty.z)<4.5)&&!Fe.some(e=>(e.x-l)**2+(e.z-u)**2<.81)&&(Fe.push({x:l,z:u,rot:F()*6.28,scale:.95+F()*.15}),me.push({x:l,z:u,r:.62}),he.push({x:l,z:u,rot:0,scale:.9}),C(l,u,J+9))){let t=l+(l-e.x)*.05,n=u+(u-e.z)*.05;!C(t,n,J+1.2)&&!Fe.some(e=>(e.x-t)**2+(e.z-n)**2<.81)&&(Fe.push({x:t,z:n,rot:F()*6.28,scale:.95+F()*.15}),me.push({x:t,z:n,r:.62}),he.push({x:t,z:n,rot:0,scale:.9}))}}}let Le=new Map,R=e=>{let t=Le.get(e);return t||(t=new oi({color:e,toneMapped:!1}),Le.set(e,t)),t},z=(e,t,n,r,i,a,o,s)=>{let c=new wn;return c.userData.box={w:t,h:n,d:r,color:i},c.position.set(a,o,s),e.add(c),c},ze=e=>{let t=new Map,n=[];e.traverse(e=>{let r=e.userData.box;if(!r)return;n.push(e),e.updateWorldMatrix(!0,!1);let i=new Xt().makeScale(r.w,r.h,r.d),a=new Xt().multiplyMatrices(e.matrixWorld,i),o=t.get(r.color);o?o.push(a):t.set(r.color,[a])});for(let e of n)e.removeFromParent();for(let[n,r]of t){let t=new ki(Wf,R(n),r.length);r.forEach((e,n)=>t.setMatrixAt(n,e)),t.instanceMatrix.needsUpdate=!0,t.frustumCulled=!1,e.add(t)}};if(n.grandstands){let e=0,t=0;for(let n of c)e+=n.x,t+=n.z;e/=c.length,t/=c.length;let r=Xf(c,n),i=[14700863,15920865,2846074],a=e=>{let t=c[e%c.length],n=c[(e+1)%c.length];return Math.atan2(n.z-t.z,n.x-t.x)},o=a(r),l=0;for(;l<400;){let e=Math.abs(a(r+l)-o)%(Math.PI*2);if(e>Math.PI&&(e=Math.PI*2-e),e>.16)break;l++}let u=(n,r)=>{n%=c.length;let a=c[n],o=c[(n+6)%c.length],l=o.x-a.x,u=o.z-a.z,d=Math.hypot(l,u)||1,f=u/d,p=-l/d,m=Math.hypot(a.x+f*4-e,a.z+p*4-t)>Math.hypot(a.x-f*4-e,a.z-p*4-t)?1:-1,h=a.x+f*m*(J+7.4),g=a.z+p*m*(J+7.4),_=new Tn;_.position.set(h,0,g),_.rotation.y=Math.atan2(l,u),z(_,6.2,.3,13.5,5921378,0,.15,0);for(let e=0;e<4;e++){let t=m*(-1.9+e*1.2);z(_,1.25,.45,12.6,i[(e+r)%3],t,.55+e*.46,0)}z(_,.4,1.35,13.6,2829619,m*3,.68,0),z(_,.14,.7,7,14700863,m*-3,1.45,0),z(_,.1,.18,13.4,15920865,m*3,1.4,0),s.add(_),me.push({x:h,z:g,r:7})},d=Math.max(3,Math.min(7,Math.round(l/16))),f=l>=24?l:c.length;for(let e=0;e<d;e++)u(r+Math.round(f*(.06+.88*e/(d-1))),e)}if(n.armco){let e=[],t=Math.max(1,Math.round(2*(c.length-1)/Me)),n=.09,r=pe.tyres.worldW/Math.SQRT2;for(let i=0;i<c.length-1;i+=t){let a=Math.min(i+t,c.length-1)%(c.length-1);for(let t of[-1,1]){let o=np(c,i,t*(J+1.15)),s=np(c,a,t*(J+1.15));if(C(o.x,o.z,J+.6)||C(s.x,s.z,J+.6))continue;let l=s.x-o.x,u=s.z-o.z,d=Math.hypot(l,u);d<.3||Fe.some(e=>{let t=Et.clamp(((e.x-o.x)*l+(e.z-o.z)*u)/(d*d),-.06,1.06),i=r*e.scale+n;return(e.x-o.x-l*t)**2+(e.z-o.z-u*t)**2<i**2})||e.push({x:(o.x+s.x)/2,z:(o.z+s.z)/2,rot:Math.atan2(l,u),len:d*1.12})}}let i=new Ji(.12,.46,1),a=new Ji(2*n,.08,1),o=new ki(i,R(12172996),e.length),l=new ki(a,R(15659244),e.length),u=new wn;e.forEach((e,t)=>{u.position.set(e.x,.4,e.z),u.rotation.set(0,e.rot,0),u.scale.set(1,1,e.len),u.updateMatrix(),o.setMatrixAt(t,u.matrix),u.position.y=.66,u.updateMatrix(),l.setMatrixAt(t,u.matrix),me.push({x:e.x,z:e.z,r:.8})}),o.instanceMatrix.needsUpdate=!0,l.instanceMatrix.needsUpdate=!0,s.add(o,l)}if(n.jetty){let e=n.jetty,t=new Tn;t.position.set(e.x,0,e.z),t.rotation.y=e.rot;let r=7033398;z(t,2,.2,e.len,10123858,0,.62,e.len/2);for(let n of[-.8,.8])for(let i=.8;i<e.len;i+=1.8)z(t,.18,.85,.18,r,n,.3,i);z(t,.3,.42,.3,r,.75,.83,e.len-.5),s.add(t)}for(let e of n.pylonWall?[n.lake,...n.lakes??[]]:[]){if(!e)continue;let t=Math.cos(.35),n=Math.sin(.35),r=3.9/Math.max(e.rx-2,e.rz-1.8);for(let i=0;i<Math.PI*2-r*.5;i+=r){let r=e.x+Math.cos(i)*(e.rx-2)*.965*t-Math.sin(i)*(e.rz-1.8)*.965*n,a=e.z+Math.cos(i)*(e.rx-2)*.965*n+Math.sin(i)*(e.rz-1.8)*.965*t;if(!C(r,a,J+17)||C(r,a,J+.7))continue;let o=new Tn,c=3.1+F()*1.2;o.position.set(r,0,a),o.rotation.y=F()*6.28,z(o,.36,c,.36,2893344,0,c/2,0),z(o,.46,.34,.46,15328463,0,c-.5,0),s.add(o),me.push({x:r,z:a,r:.45}),he.push({x:r,z:a,rot:0,scale:.5})}}if(n.cacti){let e=8627541,t=5209407,r=3957552,i=2770470,a=11125867,o=14198903,c=11569763,l=e=>{let t=e*2654435761+2654435769>>>0;return t=Math.imul(t^t>>>15,739982445)>>>0,(t^t>>>12)>>>0},u=e=>l(e)%1e3/1e3,d=(n,o,s,c,l,u,d)=>(z(n,c*.54,d,l,t,o,u+d/2,s),z(n,c*.34,d,l*.92,e,o+c*.3,u+d/2,s),z(n,c*.34,d,l*.92,r,o-c*.3,u+d/2,s),z(n,c*.09,d*.98,.14,i,o-c*.1,u+d/2,s-l*.48),z(n,c*.07,d*.94,.12,a,o+c*.34,u+d/2,s-l*.46),u+d),f=(n,r,i,o,s,c)=>(z(n,o*1.02,.22,s*1.02,e,r,c+.11,i),z(n,o*.68,.26,s*.68,t,r,c+.35,i),z(n,o*.34,.13,s*.34,a,r+o*.08,c+.53,i),c+.6),p=(n,i,o,s,c,l)=>{let u=.46,d=s*.28*l,f=s*.62*l,p=s*.82*l;z(n,s*.62,u*.9,u*.9,t,i*(.3+s*.3),o,d),z(n,s*.44,u*.76,u*.76,t,i*(.3+s*.76),o-.08,f);let m=i*(.3+s*.92),h=o-.12;z(n,u*.54,c,u,t,m,h+c/2,p),z(n,u*.34,c,u*.92,e,m+i*.14,h+c/2,p),z(n,u*.34,c,u*.92,r,m-i*.14,h+c/2,p),z(n,u*1.02,.18,u*1.02,e,m+i*.02,h+c+.05,p),z(n,u*.5,.1,u*.5,a,m+i*.04,h+c+.19,p)},m=(e,t,n,r,i,a)=>{for(let o=0;o<i;o++){let i=u(a+o*7)*6.283,s=.06+u(a+o*13)*.14;z(e,.16,.13,.16,15918251,t+Math.cos(i)*s,n,r+Math.sin(i)*s)}},h=(e,t,n)=>{let r=u(n+7)*6.283;z(e,t*.66,.07,t*.54,c,0,.035,0),z(e,t*.34,.06,t*.3,c,Math.cos(r)*t*.2,.06,Math.sin(r)*t*.16);for(let r=0;r<3;r++){let i=u(n+r*17)*6.283,a=t*(.4+u(n+r*23)*.26),s=.17+u(n+r*29)*.12;z(e,s,.14,s*.86,r===1?o:c,Math.cos(i)*a,.1,Math.sin(i)*a*.8)}let i=u(n+41)*6.283;z(e,.12,.36,.11,o,Math.cos(i)*t*.5,.18,Math.sin(i)*t*.42),z(e,.09,.13,.09,c,Math.cos(i)*t*.5+.1,.29,Math.sin(i)*t*.42)},g=(n,o,s,c,l)=>{z(n,c*1.06,.1,c*1.06,i,o,.05,s);let u=[{f:1,share:.42,core:t,dark:r,lit:e},{f:.84,share:.3,core:t,dark:r,lit:e},{f:.64,share:.2,core:t,dark:r,lit:e},{f:.42,share:.12,core:e,dark:t,lit:a}],d=.1;for(let e of u){let t=c*e.f,r=l*e.share;z(n,t*.54,r,t,e.core,o,d+r/2,s),z(n,t*.34,r,t*.92,e.lit,o+t*.3,d+r/2,s),z(n,t*.34,r,t*.92,e.dark,o-t*.3,d+r/2,s),z(n,t*.09,r*.9,.13,i,o+t*.1,d+r/2,s-t*.47),d+=r}z(n,c*.2,.07,c*.2,a,o,d+.03,s)};n.cacti.forEach((n,r)=>{let i=new Tn;i.position.set(n.x,0,n.z),i.rotation.y=n.rot,i.scale.setScalar(n.scale);let o=l(r*7919+13),c=n.saguaro?0:l(r*2654435761+19)%3;if(c===0){let e=.84,t=3+u(o)*.6,n=d(i,0,0,e,e,0,t);f(i,0,0,e,e,n);let r=u(o+8)>.5?1:-1;p(i,r,t*(.58+u(o+2)*.08),.62+u(o+4)*.2,t*(.3+u(o+6)*.12),.3+u(o+11)*.5),p(i,-r,t*(.42+u(o+3)*.08),.66+u(o+5)*.2,t*(.36+u(o+7)*.1),-(.25+u(o+12)*.45)),l(o)%2==0&&m(i,0,n+.62,0,3+l(o+1)%2,o),h(i,1.9,o)}else if(c===1){let e=.82,t=2+u(o)*.6,n=(u(o+1)-.5)*.9;for(let r=0;r<3;r++){let a=t/3;d(i,n*.16*r,0,e*(1-r*.07),e*(1-r*.07),r*a,a+.03)}let r=n*.32,a=f(i,r,0,e*.8,e*.8,t);p(i,n>=0?-1:1,t*(.5+u(o+2)*.1),.44+u(o+3)*.16,t*(.32+u(o+4)*.14),(u(o+6)-.5)*.5),m(i,r,a+.06,0,3+l(o+5)%2,o),h(i,1.5,o)}else{let n=.7+u(o)*.16,r=.76+u(o+1)*.18,s=3+l(o+9)%2;for(let r=0;r<s;r++){let c=r/s*6.283+u(o+r*5)*.7,f=n*(.44+u(o+r*7)*.3),p=.66+u(o+r*11)*.8,h=Math.cos(c)*f,g=Math.sin(c)*f*.85,_=d(i,h,g,n*.5,n*.5,0,p);z(i,n*.5,.14,n*.5,e,h,_+.07,g),z(i,n*.32,.12,n*.32,t,h,_+.19,g),z(i,n*.18,.08,n*.18,a,h+n*.04,_+.28,g),p>1.12&&m(i,h,_+.36,g,2+l(o+r)%2,o+r*3)}g(i,0,0,n,r),h(i,1.6,o)}s.add(i),me.push({x:n.x,z:n.z,r:.7})})}if(n.mesas)for(let e of n.mesas){let t=new Tn;t.position.set(e.x,0,e.z),t.rotation.y=e.rot;let n=[11888197,10440760,13007954,11625282],r=e.h/4;for(let i=0;i<4;i++){let a=1-i*.11,o=(i%2?1.08:.92)*a,s=(i%2?.88:1.04)*a;z(t,e.r*2*o,r,e.r*1.55*s,n[i%n.length],(i%2?-.05:.06)*e.r,r*(i+.5),(i%2?.05:-.06)*e.r)}z(t,e.r*2*.72,.5,e.r*1.55*.72,14128486,0,e.h+.25,0);{let n=Math.cos(e.rot),r=Math.sin(e.rot),i=(t,i,a,o)=>c.every(s=>{let c=s.x-e.x,l=s.z-e.z,u=c*n-l*r,d=c*r+l*n,f=Math.max(Math.abs(u-t)-a,0),p=Math.max(Math.abs(d-i)-o,0);return Math.hypot(f,p)>=J+.7}),a=e.r*1.25,o=e.r;for(;a>e.r*.5&&!i(0,0,a,o);)a*=.85,o*=.85;i(0,0,a,o)&&z(t,a*2,.5,o*2,11569763,0,.25,0),i(-e.r*.9,e.r*.6,e.r*.45,e.r*.35)&&z(t,e.r*.9,.8,e.r*.7,10517074,-e.r*.9,.4,e.r*.6),i(e.r*1.05,-e.r*.5,e.r*.3,e.r*.25)&&z(t,e.r*.6,.55,e.r*.5,11569763,e.r*1.05,.28,-e.r*.5)}s.add(t);for(let t=0;t<6;t++){let n=t/6*Math.PI*2;me.push({x:e.x+Math.cos(n)*e.r*.8,z:e.z+Math.sin(n)*e.r*.62,r:e.r*.42})}}let Be;if(n.rockArch){let e=I(...n.rockArch.near),t=c[e],r=np(c,e,1),i=new Tn;i.name=`rockArch`,i.position.set(t.x,0,t.z),i.rotation.y=Math.atan2(t.z-r.z,r.x-t.x);let a=J+5.9,o=new Tn;o.name=`rockArchRoof`,i.add(o);let l=[],u=(e,t,n,r,i)=>{let a=new mo(new ka(t.map(([e,t])=>new U(e,t))),{depth:n,bevelSegments:1,bevelThickness:.24,bevelSize:.24,steps:1});a.translate(0,0,-n/2);let s=[R(r),R(i)];if(e===o){for(let e=0;e<s.length;e++)s[e]=s[e].clone();l.push(...s)}e.add(new K(a,s))};u(i,[[-a-2.3,0],[-a-1.64,3.95],[-a+1.8,3.35],[-a+1.7,0]],3.6,11361088,12811092),u(i,[[a-1.8,0],[a-1.8,3.45],[a+1.53,3.75],[a+2,0]],3.6,11361088,12811092),u(o,[[-a-1.7,3.7],[-a-.6,6.2],[-6.4,7.9],[-2.2,8.3],[1.8,7.8],[5.9,8.1],[a+.5,6.7],[a+1.6,3.5],[a-1.5,3.2],[5.6,5.5],[2.6,6.1],[-2.9,5.9],[-5.8,5.2],[-a+1.5,3.1]],3.6,11361088,12811092),u(o,[[-a-.15,6.3],[-6.5,8],[-2.25,8.35],[1.8,7.9],[5.95,8.15],[a+.3,6.85],[6.1,7.2],[1.75,7.05],[-3.1,7.4]],3.8,13205848,14128486),Be=e=>{let n=e?Math.hypot(e.x-t.x,e.z-t.z):1/0,r=.12+.88*Et.smoothstep(n,12,20);for(let e of l){e.opacity=r;let t=r<1;e.transparent!==t&&(e.transparent=t,e.depthWrite=!t,e.needsUpdate=!0)}};for(let t of[-1,1]){let n=np(c,e,t*a);me.push({...n,r:2.2}),he.push({...n,rot:i.rotation.y,scale:1.8}),z(i,4.2,.75,4.4,10639420,t*a,.375,0)}s.add(i)}if(n.ferris){let e=n.ferris,t=new Tn;t.position.set(e.x,0,e.z),t.rotation.y=e.rot,t.scale.setScalar(e.scale);let r=new K(new So(5,.18,4,30),R(15920865));r.position.y=7.2,t.add(r);let i=new K(new So(4.6,.09,4,30),R(14700863));i.position.y=7.2,t.add(i);let a=new K(new Xi(.5,.5,.5,12),R(2829619));a.rotation.x=Math.PI/2,a.position.y=7.2,t.add(a);for(let e=0;e<12;e++){let n=e/12*Math.PI*2,r=z(t,.1,5,.1,14211288,Math.cos(n)*2.5,7.2+Math.sin(n)*2.5,0);r.rotation.z=n-Math.PI/2,z(t,.62,.62,.62,[14700863,15920865,2846074][e%3],Math.cos(n)*5,7.2+Math.sin(n)*5,0)}for(let e of[-3.6,3.6]){let n=z(t,.34,8.2,.34,15920865,e*.5,3.6,0);n.rotation.z=e>0?-.38:.38}z(t,8,.3,2,2829619,0,.15,0),s.add(t),me.push({x:e.x,z:e.z,r:4})}if(l){let e=new Tn;e.position.set(l.cx,0,l.cz),e.rotation.y=Math.atan2(l.dirx,l.dirz);let t=l.halfW*2,n=l.height,r=l.ramp,i=new oi({color:7031354,toneMapped:!1}),a=[];for(let e=0;e<18;e++){let n=-r+2*r*e/18,i=-r+2*r*(e+1)/18,o=p(n),s=p(i);a.push(-t/2,o,n,t/2,s,i,t/2,o,n),a.push(-t/2,o,n,-t/2,s,i,t/2,s,i)}let o=new Or;o.setAttribute(`position`,new gr(a,3)),o.computeVertexNormals(),e.add(new K(o,i));for(let n=1;n<18;n++){let i=-r+2*r*n/18;z(e,t-.34,.02,.1,4862504,0,p(i)+.025,i)}let c=(t,n,r,i,a,o,s,c)=>{let l=new W(t,n,r),u=new W(i,a,o).clone().sub(l),d=z(e,s,u.length(),s,c,0,0,0);d.position.copy(l).addScaledVector(u,.5),d.quaternion.setFromUnitVectors(new W(0,1,0),u.clone().normalize())};for(let n of[-t/2+.12,t/2-.12]){for(let e=0;e<18;e++){let t=-r+2*r*e/18,i=-r+2*r*(e+1)/18,a=p(t),o=p(i);c(n,a+.04,t,n,o+.04,i,.22,15920865),c(n,a+.55,t,n,o+.55,i,.085,11883071),c(n,a+1.02,t,n,o+1.02,i,.075,11883071)}for(let t=0;t<=18;t++){let i=-r+2*r*t/18,a=p(i);z(e,.13,.95,.13,11883071,n,a+.5,i),t%4==0&&(z(e,.3,.34,.3,16769440,n,a+1.2,i),z(e,.46,.1,.46,2829619,n,a+1.42,i))}}let d=11054515;for(let n of[-t/2+.3,t/2-.3])for(let t of[-7.2,7.2]){let r=p(t);z(e,.58,r,.58,d,n,r/2,t);let i=l.cx+n*l.dirz+t*l.dirx,a=l.cz-n*l.dirx+t*l.dirz;me.push({x:i,z:a,r:.5})}z(e,t-.7,.28,.55,d,0,n-.34,0);for(let e of[-t/2+.35,t/2-.35])for(let t=-10;t<=10;t+=2.5){let n=l.cx+e*l.dirz+t*l.dirx,r=l.cz-e*l.dirx+t*l.dirz;u.push({x:n,z:r,r:.35})}for(let r of[-t/2-.02,t/2+.02]){let t=new K(new vo(2.2,.95),new oi({map:lp(`桜橋`,`#c8463c`),toneMapped:!1}));t.position.set(r,n+.72,0),t.rotation.y=r>0?Math.PI/2:-Math.PI/2,e.add(t)}s.add(e)}if(n.pagoda){let e=n.pagoda,t=new Tn;t.position.set(e.x,0,e.z),t.rotation.y=e.rot,t.scale.setScalar(e.scale);let r=13125180,i=9383727,a=15260866;z(t,9.2,.6,9.2,10133670,0,.3,0),z(t,4.8,3,4.8,a,0,2.1,0);for(let e of[-2.1,2.1])for(let n of[-2.1,2.1])z(t,.34,3.2,.34,r,e,2.1,n);z(t,7.6,.45,7.6,i,0,3.85,0),z(t,7.9,.1,7.9,a,0,4.05,0),z(t,3.6,2.6,3.6,a,0,5.35,0);for(let e of[-1.5,1.5])for(let n of[-1.5,1.5])z(t,.28,2.8,.28,r,e,5.35,n);z(t,6.4,.42,6.4,i,0,6.85,0),z(t,6.7,.1,6.7,a,0,7.04,0),z(t,2.6,2.2,2.6,a,0,8.15,0);for(let e of[-1,1])for(let n of[-1,1])z(t,.24,2.4,.24,r,e,8.15,n);z(t,5.2,.38,5.2,i,0,9.45,0),z(t,5.5,.1,5.5,a,0,9.62,0),z(t,.22,1.7,.22,14267482,0,10.4,0),s.add(t),me.push({x:e.x,z:e.z,r:5.2})}if(n.pondBridge&&n.lake){let e=new Tn;e.position.set(n.lake.x,0,n.lake.z);let t=13125180;for(let n=-2;n<=2;n++){let r=1.2+(1-Math.abs(n)/2)*.9;z(e,3.4,.18,2.4,14267482,n*3.1,r,0);for(let i of[-1.25,1.25])z(e,.14,.9,.14,t,n*3.1,r+.6,i)}for(let n of[-1.25,1.25])z(e,15.6,.12,.12,t,0,2.65,n),z(e,15.6,.1,.1,t,0,2.15,n);s.add(e)}if(n.fuji){let e=n.fuji,t=new Tn;t.position.set(e.x,0,e.z),t.scale.setScalar(e.scale);let r=new K(new Zi(24,32,6),R(7307926));r.position.y=16,t.add(r);let i=new K(new Zi(8.5,11,6),R(15922936));i.position.y=26.5,t.add(i),s.add(t)}if(n.torii){let e=n.torii,t=new Tn;t.position.set(e.x,0,e.z),t.rotation.y=e.rot;let r=J+2.7;t.scale.set(r/2.2,e.scale,e.scale);let i=13125180,a=1908516;z(t,.55,6,.55,i,-2.2,3,0),z(t,.55,6,.55,i,2.2,3,0),z(t,6.3,.5,.7,i,0,6.1,0),z(t,5.4,.36,.62,i,0,4.9,0),z(t,6.9,.14,.82,a,0,6.42,0),z(t,.8,.25,.8,a,-2.2,.12,0),z(t,.8,.25,.8,a,2.2,.12,0),s.add(t);for(let t of[-1,1])me.push({x:e.x+t*r*Math.cos(e.rot),z:e.z-t*r*Math.sin(e.rot),r:.7})}if(n.snowGear){let e=16054523,t=5214133,r=13125180,i=2237996,a=10135472,o=new Tn,l=[[-48,6],[-62,8.2],[-76,10.4]],u=e=>l.find(([t])=>t===e)[1]+.3;for(let[e,t]of l)z(o,.55,t,.55,a,42,t/2,e),z(o,3.4,.24,.3,a,42,t+.3,e),z(o,.32,.34,.32,r,40.4,t+.1,e),z(o,.32,.34,.32,r,43.6,t+.1,e);let f=(e,t,n,r,i,a,s,c)=>{let l=new W(e,t,n),u=new W(r,i,a).clone().sub(l),d=z(o,s,u.length(),s,c,0,0,0);d.position.copy(l).addScaledVector(u,.5),d.quaternion.setFromUnitVectors(new W(0,1,0),u.clone().normalize())};for(let e of[40.5,43.5])f(e,u(-48),-48,e,u(-62),-62,.12,i),f(e,u(-62),-62,e,u(-76),-76,.12,i);for(let[t,n]of[[-53,.18],[-58,.36],[-68,.64],[-72,.82]]){let a=u(-48)+(u(-76)-u(-48))*n;z(o,.08,1,.08,i,42,a-.5,t),z(o,1,1.15,1.15,r,42,a-1.3,t),z(o,.8,.7,.9,e,42,a-1.25,t)}s.add(o);let p=I(35,34),m=c[p],h=c[(p+4)%c.length],g=Math.atan2(h.x-m.x,h.z-m.z),_=new Tn,v=6833462,y=10185549,b=J+2;_.position.set(m.x,d(m.x,m.z),m.z),_.rotation.y=g;for(let e of[-b,b]){for(let t of[-2.3,2.3])z(_,.48,4.45,.48,v,e,2.225,t),me.push({x:m.x+e*Math.cos(g)+t*Math.sin(g),z:m.z-e*Math.sin(g)+t*Math.cos(g),r:.42});z(_,.3,.35,5.6,y,e,3.75,0)}for(let e of[-2.3,2.3])z(_,b*2+.7,.36,.55,v,0,4.1,e);for(let t of[-1,1])z(_,6.9,.32,5.9,v,t*3.3,5.07,0).rotation.z=-t*.24,z(_,6.9,.18,5.9,e,t*3.3,5.33,0).rotation.z=-t*.24;s.add(_);let x=(n,r,a)=>{let o=new Tn;o.position.set(n,d(n,r),r),o.rotation.y=a,z(o,1,.28,1,i,0,.14,0),z(o,.55,2.3,.55,e,0,1.3,0);let c=new K(new Xi(.3,.38,2,8),R(t));c.rotation.x=Math.PI/2.7,c.position.set(0,2.65,.65),o.add(c),z(o,.75,.75,.1,i,0,2.9,1.55);let l=new K(new Zi(1.6,1,7),R(e));l.position.set(0,.5,2),o.add(l),s.add(o),me.push({x:n,z:r,r:1.1})};x(-55,20,.6),x(61,-28,-.7),x(20,-56,Math.PI);let S=null;for(let e=0;e<96&&!S;e++){let t=e*.61,n=7+e%6*3.5,r=34+Math.cos(t)*n,i=6+Math.sin(t)*n;be(r,i,3)&&(S=[r,i])}if(S){let[t,n]=S,o=new Tn;o.position.set(t,0,n),o.rotation.y=.4,z(o,4.2,1.2,2,r,0,1,0),z(o,2,1.2,1.7,e,-.7,2.05,0),z(o,1.7,.7,1.5,i,-.7,2.15,-.58);for(let e of[-1.6,1.6]){z(o,.55,1.2,3,i,e,.62,0);for(let t of[-.9,0,.9])z(o,.62,.1,.16,a,e,.74,t)}let c=z(o,4.2,1.5,.22,e,0,.85,2.15);c.rotation.x=-.18,z(o,.25,2.2,.25,r,-1.1,3.1,-.65),z(o,.25,2.2,.25,r,1.1,3.1,-.65),s.add(o),me.push({x:t,z:n,r:3.2})}{let t=new Tn;t.position.set(32,0,-4),t.rotation.y=-.55,z(t,5.8,.3,4.4,a,0,.15,0),z(t,5.5,2.55,4,r,0,1.58,0);for(let n of[-1,1])z(t,3.4,.29,4.7,v,n*1.55,3.47,0).rotation.z=-n*.4,z(t,3.4,.2,4.7,e,n*1.55,3.72,0).rotation.z=-n*.4,z(t,1.2,.88,.12,y,n*1.65,1.65,-2.03),z(t,1,.69,.12,16765323,n*1.65,1.65,-2.11);z(t,1,1.8,.12,v,0,1.18,-2.02),z(t,.56,1.36,.62,v,1.35,4,1.1),s.add(t),me.push({x:32,z:-4,r:3.4})}for(let[n,r,a]of[[47,-42,.3],[52,-46,-.4],[44,-46,.8]]){let o=new Tn;o.position.set(n,0,r),o.rotation.y=a,z(o,2.2,1.7,2.2,e,0,.85,0),z(o,2.5,.22,2.5,t,0,1.8,0),z(o,.55,1,.08,i,0,.8,1.12),z(o,.22,.9,.22,i,.6,2.2,-.4),s.add(o),me.push({x:n,z:r,r:1.7})}if(n.lake){let a=I(20,-12),o=I(-14,-12);for(let t=a;t<=o;t+=4){let n=c[t%c.length],r=c[(t+4)%c.length],i=r.x-n.x,o=r.z-n.z,l=Math.hypot(i,o)||1,u=o/l,d=-i/l,f=new Tn;f.position.set(n.x,0,n.z),f.rotation.y=Math.atan2(i,o);let p=((t-a)/4|0)%2==0?15922936:4157360,m=Math.hypot(i,o)*1.08;z(f,.5,.13,m,p,-(J+.42),.065,0),z(f,.6,.3,m,p,-(J+.95),.15,0),z(f,.62,.05,m,e,-(J+.95),.325,0),s.add(f),(t-a)/4%2==0&&me.push({x:n.x+u*-(J+.95),z:n.z+d*-(J+.95),r:.5})}let l=n.lake,u=(e,t)=>({x:l.x+e*Math.cos(.35)-t*Math.sin(.35),z:l.z+e*Math.sin(.35)+t*Math.cos(.35)});for(let[n,r,a]of[[-17.5,-3.2,.5],[-19,1,-.2]]){let{x:o,z:c}=u(n,r),l=new Tn;l.position.set(o,0,c),l.rotation.y=a,z(l,2.2,1.7,2.2,e,0,.85,0),z(l,2.5,.22,2.5,t,0,1.8,0),z(l,.55,1,.08,i,0,.8,1.12),z(l,.22,.9,.22,i,.6,2.2,-.4),s.add(l),me.push({x:o,z:c,r:1.7})}{let e=new Tn,{x:t,z:n}=u(-16.5,-5.8);e.position.set(t,0,n),e.rotation.y=.9,z(e,1.5,.1,.9,r,0,.14,0),z(e,.12,.12,.9,i,-.66,.07,0),z(e,.12,.12,.9,i,.66,.07,0),z(e,1.5,.28,.1,r,.66,.32,0),s.add(e)}{let t=new Tn,{x:n,z:r}=u(-20.5,-1.7);t.position.set(n,0,r),t.rotation.y=.25;for(let n=0;n<3;n++)z(t,.34,.34,1.7,i,(n-1)*.36,.17,0),z(t,.36,.1,1.6,e,(n-1)*.36,.39,0);s.add(t)}for(let[t,n]of Gf){let{x:r,z:a}=u(t,n),o=new Tn;o.position.set(r,0,a),o.rotation.y=r,z(o,.5,.1,.5,e,0,.05,0),z(o,.08,1.7,.08,i,0,.85,0),z(o,.74,.36,.05,2320563,.39,1.53,0),s.add(o),me.push({x:r,z:a,r:.3})}}}let Ve=null;if(n.snow){let e=2400,t=new Float32Array(e*3),n=new Float32Array(e);for(let r=0;r<e;r++)t[r*3]=(Math.random()-.5)*zf,t[r*3+1]=Math.random()*32,t[r*3+2]=(Math.random()-.5)*zf,n[r]=.018+Math.random()*.025;let r=new Or;r.setAttribute(`position`,new pr(t,3));let i=new Vi(r,new Ii({color:16777215,size:2,sizeAttenuation:!1,transparent:!0,opacity:.85,depthWrite:!1,toneMapped:!1}));i.frustumCulled=!1,s.add(i),Ve={points:i,pos:t,speed:n}}let He=n.tint?new Mn(n.tint):void 0;s.add(kf(n.snow?ie:N,n.snow?pe.snowpine:pe.pine,Te,He)),s.add(kf(re,pe.sakura,De,He)),s.add(kf(ae,pe.palm,Ee,He)),s.add(kf(oe,pe.rock,ke,He)),fe&&s.add(kf(fe,pe.snowFence,L,He)),s.add(kf(ce,pe.tyres,Fe,He)),s.add(kf(le,pe.bldA,Se[0],He)),s.add(kf(P,pe.bldB,Se[1],He)),s.add(kf(ue,pe.bldC,Se[2],He));let Ue=Xf(c,n),We=Qf(c,Ue),Ge=(e,t,i,a=!1)=>{let o=new Tn,c=2764083,l=(J+(n.id===`interlagos`?2.1:1.6))*2;for(let e of[-1,1])z(o,.28,5.2,.28,c,e*(l/2-.14),2.6,0),z(o,.7,.18,.7,c,e*(l/2-.14),.09,0);z(o,l,.3,.36,c,0,5.2,0);let u=document.createElement(`canvas`);u.width=256,u.height=48;let f=u.getContext(`2d`);f.fillStyle=`#f2eee1`,f.fillRect(0,0,256,48);for(let e=0;e<32;e++)f.fillStyle=e%2==0?`#22252a`:`#f2eee1`,f.fillRect(e*8,0,8,10);f.fillStyle=`#22252a`,f.textAlign=`center`,n.id===`sakura`?(f.font=`bold 19px ${cp}`,f.fillText(`桜サーキット`,128,34)):n.id===`interlagos`?(f.fillStyle=`#0b8043`,f.fillRect(0,10,256,38),f.fillStyle=`#ffce00`,f.fillRect(0,10,256,3),f.fillRect(0,45,256,3),f.fillStyle=`#ffce00`,f.font=`bold 21px monospace`,f.fillText(a?`RETA OPOSTA`:`INTERLAGOS`,128,35)):(f.font=`bold 16px monospace`,f.fillText(`PIXEL DRIFT`,128,34));let p=new Wi(u);p.magFilter=r,p.minFilter=r,p.colorSpace=Re;let m=new vo(l-.6,.95);for(let e of[.19,-.19]){let t=new K(m,new oi({map:p,side:2,toneMapped:!1}));t.position.set(0,4.6,e),t.rotation.y=e>0?0:Math.PI,t.name=`gantryBanner`,o.add(t)}o.position.set(e,d(e,t),t),o.rotation.y=i,s.add(o)};if(Ge(We.x,We.z,We.heading),n.id===`interlagos`){let e=c[450],t=c[456];Ge(e.x,e.z,Math.atan2(e.x-t.x,e.z-t.z),!0)}if(n.id===`interlagos`){let e=c.length,t=Ue+50,n=Ue+80;for(let r=t;r<=n;r+=3){let n=c[(r%e+e)%e],i=c[((r+3)%e+e)%e],a=i.x-n.x,o=i.z-n.z,l=Math.hypot(a,o)||1,u=o/l,d=-a/l,f=new Tn;f.position.set(n.x,0,n.z),f.rotation.y=Math.atan2(a,o);let p=((r-t)/3|0)%2==0?16041240:950076,m=Math.hypot(a,o)*1.12;z(f,.44,.13,m,p,J+.37,.065,0),z(f,.54,.3,m,p,J+.76,.15,0),z(f,.56,.05,m,15920868,J+.76,.325,0),s.add(f),(r-t)/3%2==0&&me.push({x:n.x+u*(J+.76),z:n.z+d*(J+.76),r:.5})}}let Ke=[],qe=(e,{x:t,z:n,scale:r})=>{let i=d(t,n);return{x:t,z:n,r:e.worldW*r*Math.hypot(1,e.sheetH/e.sheetW)/2,base:i,top:i+(e.layers-1)*e.lift}},Je=[[n.snow?pe.snowpine:pe.pine,Te],[pe.sakura,De],[pe.palm,Ee],[pe.rock,ke],[pe.tyres,Fe],[pe.snowFence,L],[pe.bldA,Se[0]],[pe.bldB,Se[1]],[pe.bldC,Se[2]]].flatMap(([e,t])=>t.map(t=>qe(e,t)));{let e=new Tn,t=c.length,r=[...ge,...me,...L.map(({x:e,z:t,scale:n})=>({x:e,z:t,r:pe.snowFence.worldW*n*.52}))],i=(t,n,i,a,o,s,l,u=a)=>{if(_e(t,n,1.4))return!1;let f=Pf(t,n,i,(e,t)=>{if(_e(e,t,1.4))return!1;let n=d(e,t),a={x:e,z:t,rot:i,w:o,base:n,top:n+l+s};return Je.some(e=>Mf(a,e))||c.some(e=>jf(a,{...e,r:J+.55}))?!1:!r.some(e=>jf(a,e))});if(!f)return!1;let p=new Tn;for(let e of[-1,1])z(p,.12,l+s*.5,.12,2369067,e*(o/2-.22),(l+s*.5)/2,0);let m=new vo(o,s),h=new K(m,new oi({map:a,toneMapped:!1}));h.position.set(0,l+s/2,.02),p.add(h);let g=new K(m,u===a?h.material:new oi({map:u,toneMapped:!1}));g.position.set(0,l+s/2,-.02),g.rotation.y=Math.PI,p.add(g);let _=d(f.x,f.z),v=_+l+s;return p.position.set(f.x,_,f.z),p.rotation.y=i,e.add(p),Ke.push({...f,rot:i,w:o,base:_,top:v}),Je.push({...f,r:Math.hypot(o/2,.09),base:_,top:v}),!0},a=0,o=0;for(let e of c)a+=e.x,o+=e.z;a/=t,o/=t;let l=(e,t,n)=>Math.hypot(e.x+t*4-a,e.z+n*4-o)>Math.hypot(e.x-t*4-a,e.z-n*4-o)?1:-1,u=n.id===`interlagos`,f=n.id===`alpine`,p=n.id===`sakura`?[`桜`,`鈴鹿`,`日本`,`富士`,`速度`,`東京`]:u?[`INTERLAGOS`,`SENNA`,`BRASIL`,`SÃO PAULO`,`OLEO`,`PIXEL`]:f?[`FROSTBITE`,`GLACIER`,`ICEWORKS`,`NORTH PASS`,`SNOWLINE`,`PIXEL`]:[`PIXEL`,`TURBO`,`DRIFT`,`8-BIT`,`NITRO`,`OIL`],m=f?[`#3f6fb0`,`#22262c`,`#7fb3d0`]:[`#e0513f`,`#2b6d7a`,`#b5432f`],h=0,g=[];for(let e=-140;e<=140;e+=34){if(Math.abs(e)<22||u&&e>22)continue;let r=((Ue+e)%t+t)%t,a=c[r],o=c[(r+4)%t],s=o.x-a.x,d=o.z-a.z,f=Math.hypot(s,d)||1,g=d/f,_=-s/f,v=l(a,g,_),y=J+2+h%2*.3;i(a.x+g*v*y,a.z+_*v*y,Math.atan2(-s,-d)-v*.55,n.id===`sakura`?lp(p[h%p.length],m[h%m.length]):u?dp(p[h%p.length],h%2==0):sp(p[h%p.length],m[h%m.length]),3.9,1.18,1.05),h++}if(n.id===`sakura`&&[`桜`,`鈴鹿`].forEach((e,n)=>{let r=((Ue+(n===0?-16:16))%t+t)%t,a=c[r],o=c[(r+4)%t],s=o.x-a.x,u=o.z-a.z,d=Math.hypot(s,u)||1,f=u/d,p=-s/d,m=l(a,f,p),h=a.x+f*m*(J+2.6),g=a.z+p*m*(J+2.6),_=Math.atan2(-s,-u)-m*.35;i(h,g,_,up(e,n===0?`#c8463c`:`#22252a`),1.5,3.4,1.1)}),u){let e=(e,n,r,a,o,s,l=!1)=>{let u=((Ue+e)%t+t)%t,d=c[u],f=c[(u+4)%t],p=f.x-d.x,m=f.z-d.z,h=Math.hypot(p,m)||1,_=m/h,v=-p/h,y=((tp(c,(u+12)%t)||tp(c,u))>0?1:-1)*(n?1:-1),b=J+2.7,x=d.x+_*y*b,S=d.z+v*y*b;if(C(x,S,J+1)||_e(x,S,.5))return;let w=Math.atan2(-p,-m)-y*.5,T=l?fp(r,a):dp(r,a);i(x,S,w,T,o,s,l?1.15:1.2)&&g.push(u)};e(50,!0,`SENNA`,!0,5.4,1.7),e(56,!0,`AYRTON`,!1,4.2,1.35),e(64,!1,`SENNA`,!0,1.6,3.6,!0),e(72,!0,`S DO SENNA`,!0,4.6,1.45),e(80,!0,`BRASIL`,!1,4.2,1.35),e(90,!0,`PIXEL`,!0,3.9,1.18),e(96,!1,`BRASIL`,!0,1.6,3.6,!0),e(112,!0,`INTERLAGOS`,!1,4.6,1.45),e(258,!0,`SENNA`,!0,4.4,1.4),e(348,!0,`SÃO PAULO`,!1,4.4,1.4),e(398,!0,`OLEO`,!0,3.9,1.18),e(-26,!0,`INTERLAGOS`,!0,4.4,1.4)}let _=e=>{let n=c[(e-8+t)%t],r=c[e],i=c[(e+8)%t],a=r.x-n.x,o=r.z-n.z,s=i.x-r.x,l=i.z-r.z,u=Math.hypot(a,o)||1,d=Math.hypot(s,l)||1;return(a*l-o*s)/(u*d)},v=-999;for(let e=0;e<t;e++){let n=Math.abs(_(e));if(n<.14||n<Math.abs(_((e-1+t)%t))||n<Math.abs(_((e+1)%t))||e-v<80||g.some(n=>Math.min(Math.abs(n-e),t-Math.abs(n-e))<22))continue;let r=c[e],a=c[(e+4)%t],o=c[(e-4+t)%t],s=a.x-o.x,l=a.z-o.z,u=Math.hypot(s,l)||1,d=l/u,f=-s/u,p=_(e)>0?1:-1,m=r.x+d*p*(J+3),h=r.z+f*p*(J+3);C(m,h,J+1.2)||i(m,h,Math.atan2(-s,-l)-p*.35,pp(p),2.1,2.1,1,pp(-p))&&(v=e)}s.add(e)}let Ye=[],B=pe[a],V=B.worldW*.56,Xe=.28,Ze=J+.7+bf+Xe;for(let e=0;e<c.length;e+=n.props?.lampStride??58){let t=c[e],n=c[(e+6)%c.length],r=n.x-t.x,i=n.z-t.z,a=Math.hypot(r,i)||1,o=t.x+i/a*(J+1.6),s=t.z-r/a*(J+1.6);if(C(o,s,J+.7)||_e(o,s,1.2))continue;let l=(e,t)=>{let n=qe(B,{x:e,z:t,scale:1});return Ke.some(e=>Mf(e,n))?!1:e===o&&t===s?!0:C(e,t,Ze)||_e(e,t,1.2)?!1:!me.some(n=>(n.x-e)**2+(n.z-t)**2<(n.r+V)**2)},u=Nf(o,s,r/a,i/a,l,8)??Nf(o,s,i/a,-r/a,l,8);u&&(Ye.push({...u,rot:Math.atan2(r,i),scale:1}),me.push({...u,r:Xe}),he.push({...u,rot:0,scale:.6}))}if(s.add(kf(se,pe[a],Ye,He)),s.add(Af(de,he,2.6)),n.snowGear){let e=new Xt;s.traverse(t=>{if(t instanceof ki){for(let n=0;n<t.count;n++)t.getMatrixAt(n,e),e.elements[13]+=d(e.elements[12],e.elements[14]),t.setMatrixAt(n,e);t.instanceMatrix.needsUpdate=!0}})}return ze(s),{group:s,colliders:me,roadAt:x,kerbAt:S,start:We,addSkid:M,clearSkid:ne,roadHalf:J,half:Uf,sky:n.sky??`#4e7a45`,minimapPath:c.filter((e,t)=>t%2==0),track:c,groundAt:m,bridgeColliders:l?u:void 0,update(e){if(Be?.(e),j&&=(k.needsUpdate=!0,!1),Ve){let e=Ve.pos;for(let t=0;t<Ve.speed.length;t++)e[t*3+1]-=Ve.speed[t],e[t*3]+=.004,e[t*3+1]<0&&(e[t*3+1]=30+Math.random()*4,e[t*3]=(Math.random()-.5)*zf,e[t*3+2]=(Math.random()-.5)*zf);Ve.points.geometry.getAttribute(`position`).needsUpdate=!0}}}}var hp=`CC BY 4.0`,gp=`sprite-drift:music`,_p=`sprite-drift:music-volume`,vp=.35,yp=.3,bp=[{id:`crypto`,url:`./music/crypto.mp3`,title:`Crypto`,artist:`Kevin MacLeod`,license:hp,sourceUrl:`https://incompetech.com/music/royalty-free/`},{id:`dizzy-spells`,url:`./music/dizzy-spells.mp3`,title:`A Night Of Dizzy Spells`,artist:`Eric Skiff`,license:hp,sourceUrl:`https://ericskiff.com/music/`},{id:`chibi-ninja`,url:`./music/chibi-ninja.mp3`,title:`Chibi Ninja`,artist:`Eric Skiff`,license:hp,sourceUrl:`https://ericskiff.com/music/`},{id:`resistors`,url:`./music/resistors.mp3`,title:`We're the Resistors`,artist:`Eric Skiff`,license:hp,sourceUrl:`https://ericskiff.com/music/`},{id:`surf-shimmy`,url:`./music/surf-shimmy.mp3`,title:`Surf Shimmy`,artist:`Kevin MacLeod`,license:hp,sourceUrl:`https://incompetech.com/music/royalty-free/`,map:`coast`},{id:`loopster`,url:`./music/loopster.mp3`,title:`Loopster`,artist:`Kevin MacLeod`,license:hp,sourceUrl:`https://incompetech.com/music/royalty-free/`,map:`alpine`},{id:`ave-marimba`,url:`./music/ave-marimba.mp3`,title:`Ave Marimba`,artist:`Kevin MacLeod`,license:hp,sourceUrl:`https://incompetech.com/music/royalty-free/`,map:`sakura`},{id:`cyborg-ninja`,url:`./music/cyborg-ninja.mp3`,title:`Cyborg Ninja`,artist:`Kevin MacLeod`,license:hp,sourceUrl:`https://incompetech.com/music/royalty-free/`,map:`mesa`},{id:`firebrand`,url:`./music/firebrand.mp3`,title:`Firebrand`,artist:`Kevin MacLeod`,license:hp,sourceUrl:`https://incompetech.com/music/royalty-free/`,map:`interlagos`}];function xp(e){return bp.find(t=>t.map===e)??null}function Sp(e){return bp.find(t=>t.id===e)??bp.find(t=>t.url===e)??null}function Cp(e){try{return localStorage.getItem(e)}catch{return null}}function wp(e,t){try{localStorage.setItem(e,t)}catch{}}var Tp=class{opts;ctx=null;vol=null;duckNode=null;src=null;track=null;decodes=new Map;inflight=new Map;ducked=!1;lastError=null;enabled;volume;constructor(e={}){this.opts=e,this.enabled=Cp(gp)!==`0`;let t=Cp(_p),n=t==null?NaN:Number(t);this.volume=Number.isFinite(n)&&n>=0&&n<=1?n:vp}get tracks(){return bp}get playing(){return this.src!=null}get trackId(){return this.track}get error(){return this.lastError}get state(){return{enabled:this.enabled,volume:this.volume,playing:this.playing,trackId:this.track,ducked:this.ducked,decoded:this.decodes.size,tracks:bp.length,error:this.lastError}}ensure(){if(this.ctx&&this.vol&&this.duckNode)return this.ctx;let e=this.opts.context,t=e?e():null;if(e&&!t)return null;if(!t){let e=typeof window<`u`?window.AudioContext??window.webkitAudioContext:void 0;if(!e)return null;t=new e}this.ctx=t,this.vol=t.createGain(),this.vol.gain.value=this.volume,this.duckNode=t.createGain(),this.duckNode.gain.value=this.ducked?yp:1,this.vol.connect(this.duckNode);let n=this.opts.destination?.()??null;return this.duckNode.connect(n??t.destination),t}async load(e){let t=Sp(e);if(!t)return null;let n=this.decodes.get(t.id);if(n)return n;let r=this.inflight.get(t.id);if(r)return r;let i=this.ensure();if(!i)return null;let a=(async()=>{try{let e=await(this.opts.fetchImpl??fetch)(Sf(t.url));if(!e.ok)throw Error(`${t.url}: ${e.status}`);let n=await e.arrayBuffer(),r=await i.decodeAudioData(n);return this.decodes.set(t.id,r),r}catch(e){return this.lastError=e instanceof Error?e.message:String(e),null}finally{this.inflight.delete(t.id)}})();return this.inflight.set(t.id,a),a}async play(e){if(!this.enabled)return!1;let t=e??this.track??bp[0].id,n=await this.load(t),r=this.ctx;if(!n||!r||!this.vol)return!1;this.stopSource(),r.state===`suspended`&&r.resume().catch(()=>{});let i=r.createBufferSource();return i.buffer=n,i.loop=!0,i.connect(this.vol),i.start(r.currentTime+.02),this.src=i,this.track=Sp(t)?.id??t,!0}stop(){this.stopSource()}stopSource(){let e=this.src;if(this.src=null,e){try{e.stop()}catch{}e.disconnect()}}setVolume(e){this.volume=Math.max(0,Math.min(1,Number.isFinite(e)?e:vp)),wp(_p,String(this.volume));let t=this.ctx;return this.vol&&t&&this.vol.gain.setTargetAtTime(this.volume,t.currentTime,.08),this.volume}setEnabled(e){return this.enabled=!!e,wp(gp,this.enabled?`1`:`0`),this.enabled||this.stop(),this.enabled}toggle(){return this.setEnabled(!this.enabled)}duck(e=yp,t=.3){this.ducked=!0,this.targetDuck(Math.max(0,Math.min(1,e)),t)}unduck(e=.6){this.ducked=!1,this.targetDuck(1,e)}targetDuck(e,t){let n=this.ctx;this.duckNode&&n&&this.duckNode.gain.setTargetAtTime(e,n.currentTime,Math.max(.01,t/3))}dispose(){this.stop(),this.vol?.disconnect(),this.duckNode?.disconnect(),this.decodes.clear(),this.vol=null,this.duckNode=null,this.ctx=null}},Ep=class{keys=new Set;steer=0;throttle=0;handbrake=!1;look=0;zoom=0;resetPressed=!1;paused=!1;device=`keyboard`;constructor(){addEventListener(`keydown`,e=>{[`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,`Space`].includes(e.code)&&e.preventDefault(),this.keys.add(e.code),e.code===`KeyR`&&(this.resetPressed=!0)}),addEventListener(`keyup`,e=>this.keys.delete(e.code)),addEventListener(`blur`,()=>this.keys.clear()),addEventListener(`wheel`,e=>{this.zoom+=e.deltaY*.0015},{passive:!0});let e=()=>navigator.getGamepads?.()[0]??null;this.pad=e(),addEventListener(`gamepadconnected`,()=>{this.pad=e()})}pad=null;read(){let e=this.keys,t=0,n=0,r=!1,i=!1;(e.has(`KeyA`)||e.has(`ArrowLeft`))&&(t+=1,i=!0),(e.has(`KeyD`)||e.has(`ArrowRight`))&&(--t,i=!0),(e.has(`KeyW`)||e.has(`ArrowUp`))&&(n+=1,i=!0),(e.has(`KeyS`)||e.has(`ArrowDown`))&&(--n,i=!0),e.has(`Space`)&&(r=!0,i=!0),this.look=0,e.has(`KeyQ`)&&--this.look,e.has(`KeyE`)&&(this.look+=1),this.pad=navigator.getGamepads?.()[0]??this.pad;let a=this.pad,o=!1;if(a){let e=a.axes[0]??0,i=a.buttons[7]?.value??0,s=a.buttons[6]?.value??0;Math.abs(e)>.12&&(t-=e,o=!0),(i>.02||s>.02)&&(o=!0),n+=i-s,(a.buttons[0]?.pressed||a.buttons[5]?.pressed)&&(r=!0,o=!0),this.look+=(a.buttons[4]?.pressed?-1:0)+ +!!a.buttons[5]?.pressed}return(i||o)&&(this.device=i&&o?`mixed`:o?`gamepad`:`keyboard`),this.steer=Dp(t,-1,1),this.throttle=Dp(n,-1,1),this.handbrake=r,{throttle:this.throttle,steer:this.steer,handbrake:this.handbrake}}clear(){this.keys.clear(),this.resetPressed=!1,this.look=this.zoom=0}forget(...e){for(let t of e)this.keys.delete(t)}consumeKey(e){return this.keys.has(e)?(this.keys.delete(e),!0):!1}consumeReset(){let e=this.resetPressed;return this.resetPressed=!1,e}},Dp=(e,t,n)=>Math.max(t,Math.min(n,e)),Op=class{sources=[`pearl-drift-defined`,`thunderclap-defined`,`tunnel-defined`].map(e=>new URL(Sf(`./clips/${e}.webm`),location.href).href);video=document.createElement(`video`);poster=new Image;selected=-1;fallback=!1;active=!1;failed=!1;constructor(){this.video.muted=this.video.defaultMuted=!0,this.video.autoplay=this.video.loop=this.video.playsInline=!0,this.video.disablePictureInPicture=!0,this.video.preload=`auto`,this.video.addEventListener(`error`,()=>{this.fallback?this.failed=!0:(this.fallback=!0,this.video.src=this.source(),this.video.load(),this.play())}),document.addEventListener(`visibilitychange`,()=>{document.hidden?this.video.pause():this.active&&this.play()});for(let e of[`pointerdown`,`keydown`])addEventListener(e,()=>{this.active&&this.video.paused&&this.play()})}play(){this.video.play().catch(()=>{})}source(){return this.fallback?this.sources[this.selected].replace(/\.webm$/,`.mp4`):this.sources[this.selected]}select(e){if(e===null){this.active&&this.video.pause(),this.active=!1;return}let t=this.active;this.active=!0;let n=(e%this.sources.length+this.sources.length)%this.sources.length;n===this.selected?t||this.play():(this.selected=n,this.fallback=!this.video.canPlayType(`video/webm; codecs="vp9"`),this.failed=!1,this.poster.src=this.sources[n].replace(/\.webm$/,`.jpg`),this.video.src=this.source(),this.video.load(),this.play())}draw(e,t){let n=this.video.readyState>=2&&this.video.currentSrc===this.source(),r=this.poster.complete&&this.poster.naturalWidth>0;if(n||r){let r=n?this.video:this.poster,i=n?this.video.videoWidth:this.poster.naturalWidth,a=n?this.video.videoHeight:this.poster.naturalHeight,o=Math.max(t.w/i,t.h/a),s=t.w/o,c=t.h/o;e.drawImage(r,(i-s)/2,(a-c)/2,s,c,t.x,t.y,t.w,t.h)}return n?``:this.failed?`VIDEO UNAVAILABLE`:`LOADING VIDEO`}};function kp(e,t){let n=0,r=-1/0,i=t?.driftScore??1,a=null;for(let o of e)if(o&&Number.isFinite(o.t)){if(a){let e=(o.t-a.t)/1e3;if(e>0){let t=typeof o.s==`number`&&Number.isFinite(o.s)?o.s:0,s=o.e===`blink`?0:Math.hypot(o.x-a.x,o.z-a.z)/e;if(t>2.4&&s>5){let a=o.t<=r?i:1;n+=t*e*12*a}else n=Math.max(0,n-26*e)}}o.e===`power`&&i>1&&(r=o.t+t.duration*1e3),a=o}return n}function Ap(e){return!Number.isFinite(e)||e<=0?0:Math.min(0,Math.round(e*0))}var X=`#f2eee1`,jp=`#14161a`,Z=`#e0513f`,Mp={coast:`#1fb5a8`,alpine:`#4a7fd6`,sakura:`#d4547e`,mesa:`#d0803a`,interlagos:`#2f9e55`},Np=e=>e&&Mp[e]||Z,Pp=`rgba(242,238,225,0.55)`,Fp=`rgba(20,22,26,0.55)`,Ip=`rgba(43,43,51,0.88)`,Lp=`rgba(242,238,225,0.22)`,Rp=`rgba(242,238,225,0.14)`,zp=`rgba(224,81,63,0.22)`,Bp=`rgba(20,22,26,0.18)`,Vp=`rgba(8,10,12,0.8)`,Hp=`rgba(242,238,225,0.58)`,Up=`#2b2b33`,Wp=`#3fc7a8`,Gp=e=>{if(!isFinite(e)||e<=0)return`--:--.--`;let t=Math.floor(e/60),n=Math.floor(e%60),r=Math.floor(e*100%100);return`${t}:${n.toString().padStart(2,`0`)}.${r.toString().padStart(2,`0`)}`},Kp=e=>{if(!Number.isFinite(e)||e<=0)return`0:00`;let t=Math.floor(e/1e3),n=Math.floor(t/3600),r=Math.floor(t%3600/60),i=String(t%60).padStart(2,`0`);return n>0?`${n}:${String(r).padStart(2,`0`)}:${i}`:`${r}:${i}`},qp=e=>{if(!isFinite(e)||e<=0)return`--:--.--`;let t=Math.floor(e/6e4),n=Math.floor(e%6e4/1e3),r=Math.floor(e%1e3/10);return`${t}:${n.toString().padStart(2,`0`)}.${r.toString().padStart(2,`0`)}`},Jp=e=>{let t=Math.round(e*100)/100;return`${t>=0?`+`:``}${t.toFixed(2)}`};function Q(e,t,n,r,i,a){e.fillStyle=a,e.fillRect(t+1,n,r-2,i),e.fillRect(t,n+1,r,i-2)}function $(e,t,n,r,i,a){e.fillStyle=a,e.fillRect(t+1,n,r-2,1),e.fillRect(t+1,n+i-1,r-2,1),e.fillRect(t,n+1,1,i-2),e.fillRect(t+r-1,n+1,1,i-2)}var Yp=class{canvas;ctx;w=576;h=360;mapPts;mapCX=0;mapCZ=0;mapExt=1;tickX=0;tickZ=0;tickNX=0;tickNZ=0;bCarPrev={id:`prev-car`,x:0,y:0,w:24,h:24,label:`<`};bCarNext={id:`next-car`,x:0,y:0,w:24,h:24,label:`>`};bInfo={id:`power-info`,x:0,y:0,w:70,h:12,label:`POWER INFO`};bGarage={id:`garage`,x:0,y:0,w:64,h:12,label:`VIEW CAR`};bGarageBack={id:`garage-back`,x:0,y:0,w:48,h:14,label:`BACK`};bSettings={id:`settings`,x:0,y:0,w:66,h:14,label:`SETTINGS`};bSolo={id:`solo`,x:0,y:0,w:148,h:28,label:`SOLO`};bMenu={id:`menu`,x:0,y:0,w:66,h:18,label:`M MENU`};bLogin={id:`login`,x:0,y:0,w:72,h:14,label:`SIGN IN`};bLogout={id:`logout`,x:0,y:0,w:72,h:14,label:`SIGN OUT`};bAdmin={id:`admin`,x:0,y:0,w:62,h:14,label:`ADMIN`};bAdminClear={id:`admin-clear`,x:0,y:0,w:104,h:16,label:`CLEAR BOARD`};bAdminDash={id:`admin-dashboard`,x:0,y:0,w:104,h:16,label:`DASHBOARD`};bAdminUpload={id:`admin-upload`,x:0,y:0,w:120,h:16,label:`UPLOAD RUNS`};bAdminClose={id:`admin-close`,x:0,y:0,w:58,h:16,label:`CLOSE`};buttons=[];bRetry={id:`retry`,x:0,y:0,w:50,h:14,label:`RETRY`};lastBest=-1;bestUntil=-1;paceMark=-1;paceDelta=null;titleAt=-1;now=0;pressId=null;pressAt=-1;hx=-1;hy=-1;hoverId=null;menuOpen=!1;settingsKeys=!1;lastGear=``;gearFlash=0;menuAt=-1;wasStarted=!1;wasGarage=!1;wipeAt=-1;wipeCb=null;bootCover=!1;outlines=new Map;garageClips=new Op;garageBandTop=0;onAction;actionTest=null;deadIds=new Set;setActionTest(e){this.actionTest=e}get deadButtons(){return[...this.deadIds]}audit(){let e=this.actionTest;if(e)for(let t of this.buttons){if(e(t.id)||this.deadIds.has(t.id))continue;this.deadIds.add(t.id);let n=`ui: "${t.id}" is drawn but no handler answers to it (see ACTIONS in src/main.ts)`;setTimeout(()=>{throw Error(n)},0)}}constructor(e,t,n){this.canvas=e,this.ctx=e.getContext(`2d`);let r=1/0,i=-1/0,a=1/0,o=-1/0;for(let e of t)e.x<r&&(r=e.x),e.x>i&&(i=e.x),e.z<a&&(a=e.z),e.z>o&&(o=e.z);this.mapCX=(r+i)/2,this.mapCZ=(a+o)/2,this.mapExt=Math.max(i-r,o-a,1),this.mapPts=new Float32Array(t.length*2);for(let e=0;e<t.length;e++)this.mapPts[e*2]=(t[e].x-this.mapCX)/this.mapExt,this.mapPts[e*2+1]=(t[e].z-this.mapCZ)/this.mapExt;let s=n??t[0],c=0,l=1/0;for(let e=0;e<t.length;e++){let n=(t[e].x-s.x)**2+(t[e].z-s.z)**2;n<l&&(l=n,c=e)}let u=t[c],d=t[(c+1)%t.length]??u,f=d.x-u.x,p=d.z-u.z,m=Math.hypot(f,p)||1;f/=m,p/=m,this.tickX=(u.x-this.mapCX)/this.mapExt,this.tickZ=(u.z-this.mapCZ)/this.mapExt,this.tickNX=-p,this.tickNZ=f,this.resize(),addEventListener(`pointermove`,e=>{this.hx=e.clientX,this.hy=e.clientY}),addEventListener(`pointerdown`,e=>{this.hx=e.clientX,this.hy=e.clientY;let t=this.hitIdAt(e.clientX,e.clientY);t?(this.pressId=t,this.pressAt=-1,t!==`menu`&&(this.menuOpen=!1)):this.menuOpen=!1},!0)}toggleMenu(){this.menuOpen=!this.menuOpen,this.menuAt=this.now}resize(){this.w=this.canvas.width,this.h=this.canvas.height,this.ctx.imageSmoothingEnabled=!1}font(e,t=400){this.ctx.font=`${t} ${e}px Silkscreen, ui-monospace, monospace`}measure(e,t,n,r=0){let i=this.ctx;this.font(t,n),i.letterSpacing=`${r}px`;let a=i.measureText(e).width;return i.letterSpacing=`0px`,Math.ceil(a)}text(e,t,n,r={}){let i=this.ctx;this.font(r.size??8,r.weight??400),i.letterSpacing=`${r.spacing??0}px`,i.fillStyle=r.color??X,i.textAlign=r.align??`left`,i.textBaseline=r.baseline??`top`,i.fillText(e,t,n),i.letterSpacing=`0px`}fit(e,t,n,r=400,i=0){if(this.measure(e,n,r,i)<=t)return e;let a=e;for(;a.length>1&&this.measure(`${a}…`,n,r,i)>t;)a=a.slice(0,-1);return`${a}…`}skeleton(e,t){let n=this.ctx,r=Math.floor(this.now*2.4%3);for(let i=0;i<3;i++)n.fillStyle=i===r?`rgba(242,238,225,0.6)`:`rgba(242,238,225,0.16)`,n.fillRect(Math.round(e)-10+i*8,Math.round(t),3,3)}retryChip(e,t){let n=this.ctx,r=this.bRetry;r.w=this.measure(`RETRY`,8,700)+18,r.h=14,r.x=Math.round(e-r.w/2),r.y=Math.round(t);let i=this.hoverId===r.id;Q(n,r.x,r.y,r.w,r.h,i?`rgba(242,238,225,0.18)`:Ip),$(n,r.x,r.y,r.w,r.h,i?X:`rgba(242,238,225,0.55)`),this.text(r.label,r.x+r.w/2,r.y+3,{size:8,weight:700,color:X,align:`center`}),this.buttons.push({...r})}hitIdAt(e,t){let n=this.canvas.getBoundingClientRect();if(!n.width||!n.height)return null;let r=(e-n.left)/n.width*this.w,i=(t-n.top)/n.height*this.h;for(let e of this.buttons)if(r>=e.x&&r<=e.x+e.w&&i>=e.y&&i<=e.y+e.h)return e.id;return null}hit(e,t){return this.hitIdAt(e,t)}draw(e,t){this.garageClips.select(e.garage&&!e.started&&!e.powerInfo&&!e.adminPanel?e.car.variant:null),this.paint(e,t),this.audit()}paint(e,t){let n=this.ctx;if(this.now=t,this.garageBandTop=0,n.clearRect(0,0,this.w,this.h),n.imageSmoothingEnabled=!1,this.bootCover&&=(this.wipeAt=t-.2852,!1),(e.started!==this.wasStarted||!!e.garage!==this.wasGarage)&&this.wipeAt<0&&(this.wipeAt=t,this.menuOpen=!1,this.titleAt=-1),e.started!==this.wasStarted&&(this.wasStarted=e.started),!!e.garage!==this.wasGarage&&(this.titleAt=-1,this.wasGarage=!!e.garage),e.adminPanel){this.drawAdminPanel(e),this.drawWipe(t);return}if(!e.started){e.garage?this.drawGarage(e):this.drawTitle(t,e),this.drawWipe(t);return}this.buttons.length=0;let r=e.car,i=Math.round(Math.abs(r.speed)*3.6),a=r.speed<-.5?`R`:Math.min(6,1+Math.floor(i/22)).toString(),o=e.bestTime;this.lastBest<0||isFinite(o)&&o>0&&(this.lastBest<=0||o<this.lastBest-1e-6)&&(this.bestUntil=t+2.6),this.lastBest=o,e.bestFlash&&(this.bestUntil=Math.max(this.bestUntil,t+2.6)),Q(n,8,16,136,46,X),n.fillStyle=Z,n.fillRect(8,19,3,40);let s=`LAP `+Math.min(99,e.laps+1).toString().padStart(2,`0`);this.font(8,700);let c=Math.ceil(n.measureText(s).width)+14;Q(n,10,7,c,11,Z),this.text(s,10+c/2,9,{size:8,weight:700,color:X,align:`center`}),this.text(`TIME`,18,23,{size:8,color:Fp}),this.text(Gp(e.lapTime),136,20,{size:16,weight:700,color:jp,align:`right`}),n.fillStyle=Bp,n.fillRect(16,43,122,1),this.text(`BEST`,18,47,{size:8,color:Fp}),this.text(Gp(e.bestTime),136,47,{size:8,color:jp,align:`right`}),e.room||this.drawPaceChip(e);let l=this.w-88-8,u=r.drifting;Q(n,l,34,88,46,u?Z:Ip),$(n,l,34,88,46,u?t*9%2<1?`rgba(242,238,225,1)`:`rgba(242,238,225,0.45)`:`rgba(242,238,225,0.25)`),this.text(`DRIFT`,l+6,38,{size:8,color:u?X:Pp}),this.text(String(Math.round(r.driftScore)),l+88-6,46,{size:16,weight:700,color:X,align:`right`});let d=Ap(r.driftScore);d>0&&this.text(`-${(d/1e3).toFixed(2)}`,l+88-6,63,{size:8,weight:700,color:X,align:`right`}),n.fillStyle=u?`rgba(242,238,225,0.2)`:Rp,n.fillRect(l+6,73,76,3);let f=Math.min(180,this.w-230),p=Math.round((this.w-f)/2)+f+10,m=e.power;if(m){let t=f,r=Math.round((this.w-t)/2),i=m.active,a=i&&m.color===`#ffe14a`;Q(n,r,8,t,34,i?m.color:Ip),$(n,r,8,t,34,i?`rgba(242,238,225,0.9)`:Lp),this.text(m.name,r+6,12,{size:8,weight:700,color:i&&a?jp:X});let o=e.aiming?`AIMING`:i?`ACTIVE`:m.ready?`READY`:`${Math.ceil(m.cd)}s`;this.text(o,r+t-6,12,{size:8,weight:700,align:`right`,color:i?a?jp:X:m.ready?Z:Pp});let s=i&&m.charge!==void 0?Math.min(1,m.charge):void 0,c=s===void 0?i?Math.min(1,m.time/m.duration):1-Math.min(1,m.cd/m.cooldown):s;n.fillStyle=i?`rgba(20,22,26,0.28)`:Rp,n.fillRect(r+6,34,t-12,3),n.fillStyle=i?a?jp:X:m.color,n.fillRect(r+6,34,Math.max(1,Math.round((t-12)*c)),3);let l=e.aiming?`POSITION SHIFTED · CLICK TO PLACE`:i?m.charge===void 0?`ACTIVE`:`SLIDE TO CHARGE`:`PRESS SHIFT`;this.text(this.fit(l,t-12,8),r+6,24,{size:8,color:i?a?jp:X:Pp})}{this.font(8,700);let t=Math.ceil(n.measureText(`M MENU`).width)+22,r=this.w-t-8;Q(n,r,8,t,18,Ip),$(n,r,8,t,18,Lp),this.text(`M MENU`,r+t/2,13,{size:8,weight:700,color:X,align:`center`}),this.bMenu.x=r,this.bMenu.y=8,this.bMenu.w=t,this.bMenu.h=18,this.buttons.push(this.bMenu);let i=e.camLocked===!1,a=i?`T RELOCK CAM`:`T UNLOCK CAM`;this.font(8,i?700:400);let o=r-6-p,s=e.atLine?[`C CAR   ${a}`,a,`T CAM`]:[a,`T CAM`],c=s[s.length-1],l=0;for(let e of s){let t=Math.ceil(n.measureText(e).width)+12;if(t<=o){c=e,l=t;break}}l===0&&(l=Math.ceil(n.measureText(c).width)+12);let u=Math.max(8,r-l-6);Q(n,u,11,l,13,i?Z:Ip),$(n,u,11,l,13,i?X:Lp),this.text(c,u+6,14,{size:8,weight:i?700:400,color:i?X:Hp})}if(e.warning?this.drawToast(e.warning,78):e.offTrack?this.drawOffChip(t):e.notice&&this.drawNotice(e.notice,78),t<this.bestUntil){let e=Math.round(this.w/2-59);Q(n,e,50,118,22,Z),$(n,e,50,118,22,t*10%2<1?`rgba(242,238,225,1)`:`rgba(242,238,225,0.3)`),this.text(`NEW BEST`,this.w/2,53,{size:16,weight:700,color:X,align:`center`});for(let t=0;t<2;t++)for(let r=0;r<2;r++)n.fillStyle=(t+r)%2==0?X:`rgba(242,238,225,0.35)`,n.fillRect(e+6+t*3,56+r*3,3,3),n.fillRect(e+118-9-t*3,56+r*3,3,3)}let h=(e.mapName??e.maps?.[e.mapIndex??0]?.name??`PIXEL DRIFT`).toUpperCase();this.font(8,700);let g=Math.ceil(n.measureText(h).width),_=this.w<480?80:Math.max(96,Math.min(112,g+12)),v=this.h-_-26;Q(n,8,v,_,_,Ip),$(n,8,v,_,_,Lp),this.drawMap(r,13,v+5,_-10,Np(e.maps?.[e.mapIndex??0]?.id),e.remoteCars),h=this.fit(h,_-10,8,700),Q(n,8,v+_+6,_,14,X),this.text(h,8+_/2,v+_+8,{size:8,weight:700,color:jp,align:`center`});let y=this.w-150-8,b=this.h-82-8;Q(n,y,b,150,82,Ip),$(n,y,b,150,82,Lp),this.text(`KM/H`,y+150-8,b+5,{size:8,color:Pp,align:`right`});let x=String(i),S=x.length>=3?40:48;this.text(x,y+150-10,b+(x.length>=3?19:14),{size:S,weight:700,color:X,align:`right`}),a===this.lastGear?this.gearFlash>0&&this.gearFlash--:(this.lastGear=a,this.gearFlash=7),n.fillStyle=this.gearFlash>0?X:Z,n.fillRect(y+10,b+26,22,22),this.text(a,y+21,b+30,{size:16,weight:700,color:this.gearFlash>0?jp:X,align:`center`}),this.text(`GEAR`,y+10,b+52,{size:8,color:Pp});let C=y+8+5,w=b+82-11,T=Math.round(Math.min(1,i/120)*14);for(let e=0;e<14;e++){let t=e>=11;n.fillStyle=e<T?t?Z:X:t?zp:Rp,n.fillRect(C+e*9,w,6,5)}if(e.aiming){let e=`AIM · CLICK TO PLACE · ESC CANCELS`;this.font(8,700);let r=Math.ceil(n.measureText(e).width)+16,i=Math.round(this.w/2-r/2),a=this.h-18;Q(n,i,a,r,14,X),$(n,i,a,r,14,t*3%1<.5?jp:`rgba(21,24,26,0.35)`),this.text(e,this.w/2,a+3,{size:8,weight:700,color:jp,align:`center`})}else if(e.laps===0){let e=[`WASD DRIVE`,`SPACE DRIFT`,`SHIFT/F POWER`,`R RESET`],t=this.w<480?12:16,r=8+_+8,i=this.w-158-8,a=this.fitRows(e,i-r,t);this.font(8);let o=Math.max(...a.map(e=>Math.ceil(n.measureText(e).width)))+t,s=this.w/2,c=s-o/2>=r&&s+o/2<=i?s:(r+i)/2,l=Math.round(c-o/2),u=this.h-18-(a.length-1)*16,d=14+(a.length-1)*16;Q(n,l,u,o,d,Ip),$(n,l,u,o,d,Lp),a.forEach((e,t)=>this.text(e,c,this.h-18-(a.length-1-t)*16+3,{size:8,color:`rgba(242,238,225,0.8)`,align:`center`}))}if(e.lapBar&&!e.aiming){let t=e.lapBar,r=`LAP ${qp(t.ms)}`,i=t.driftMs&&t.driftMs>0?`-${(t.driftMs/1e3).toFixed(2)} DRIFT`:``,a=t.pb?`NEW PB`:t.delta==null?``:`+${(t.delta/1e3).toFixed(2)}`,o=this.measure(r,8,700),s=i?this.measure(i,8,700)+12:0,c=a?this.measure(a,8,700)+12:0,l=o+s+c+26,u=Math.round(this.w/2-l/2),d=this.h-18;n.globalAlpha=t.a,Q(n,u,d,l,14,Ip),$(n,u,d,l,14,t.pb?Z:Lp),this.text(r,u+13,d+3,{size:8,weight:700,color:X}),i&&this.text(i,u+13+o+12,d+3,{size:8,weight:700,color:Z}),a&&this.text(a,u+13+o+s+12,d+3,{size:8,weight:700,color:t.pb?Z:Pp}),n.globalAlpha=1}if(e.room&&this.drawRoomChip(e,66,`left`),e.toast&&this.drawToast(e.toast,78),(e.countdown??0)>0){let t=Math.ceil(e.countdown),r=Math.round(this.w/2);Q(n,r-26,48,52,22,`rgba(16,19,22,0.85)`),$(n,r-26,48,52,22,Lp);for(let e=0;e<3;e++)n.fillStyle=t<=3-e?t===1?`#49c46a`:Z:`rgba(242,238,225,0.14)`,n.fillRect(r-18+e*13,56,9,9)}e.finished&&this.drawRoomResults(e),e.paused&&this.drawPause(e),this.drawWipe(t)}cover(e){this.wipeAt=performance.now()/1e3,this.wipeCb=e}startCovered(){this.bootCover=!0}static checkerField(e){let t=e.getContext(`2d`);if(t)for(let n=0;n*8<e.width;n++)for(let r=0;r*8<e.height;r++)t.fillStyle=(n+r)%2==0?X:Up,t.fillRect(n*8,r*8,8,8)}drawWipe(e){if(this.wipeAt<0)return;let t=(e-this.wipeAt)/.46;if(this.wipeCb){if(t<0)return;let e=t<.62?Math.round(Math.min(1,t/.62)*7)/7:1;if(this.wipeField(e),e>=1){let e=this.wipeCb;this.wipeCb=null,e()}t>=1&&(this.wipeAt=-1);return}if(t<0||t>=1){this.wipeAt=-1;return}let n=e=>Math.round(Math.min(1,Math.max(0,e))*7)/7,r=t<.62?n(t/.62):1-n((t-.62)/.38);this.wipeField(r)}wipeField(e){let t=this.ctx,n=Math.ceil(this.w/8),r=Math.ceil(this.h/8),i=Math.round(n*e);for(let e=0;e<i;e++)for(let n=0;n<r;n++)t.fillStyle=(e+n)%2==0?X:Up,t.fillRect(e*8,n*8,8,8);i>0&&i<n&&(t.fillStyle=Z,t.fillRect(i*8-8,0,8,this.h))}drawAdminPanel(e){let t=this.ctx;this.buttons.length=0,t.fillStyle=`rgba(10,12,16,0.72)`,t.fillRect(0,0,this.w,this.h);let n=Math.min(430,this.w-20),r=Math.round((this.w-n)/2),i=Math.round((this.h-296)/2);Q(t,r,i,n,296,Ip),$(t,r,i,n,296,Z),this.text(`ADMIN`,r+14,i+11,{size:16,weight:700,color:Z,spacing:1}),this.text((e.mapName??`LEADERBOARD`).toUpperCase(),r+n-14,i+13,{size:8,weight:700,color:X,align:`right`,spacing:1}),this.text(`DELETE A TIME OR CLEAR THE BOARD`,r+14,i+30,{size:8,color:Pp}),t.fillStyle=Lp,t.fillRect(r+12,i+42,n-24,1),this.text(`RK`,r+14,i+48,{size:8,color:Pp}),this.text(`PLAYER`,r+38,i+48,{size:8,color:Pp}),this.text(`TIME`,r+n-46,i+48,{size:8,color:Pp,align:`right`});let a=e.account?.times??[],o=Math.min(10,a.length);for(let e=0;e<o;e++){let o=a[e],s=i+62+e*15;this.text(String(o.rank).padStart(2,`0`),r+14,s,{size:8,color:Pp});let c=o.username.toUpperCase();for(this.font(8);c.length>1&&t.measureText(c).width>n-120;)c=c.slice(0,-1);this.text(c,r+38,s,{size:8,color:X}),this.text(qp(o.ms),r+n-46,s,{size:8,color:X,align:`right`});let l=r+n-32,u=s-2;Q(t,l,u,18,11,`rgba(224,81,63,0.18)`),$(t,l,u,18,11,`rgba(224,81,63,0.75)`),this.text(`X`,l+9,u+1,{size:8,weight:700,color:Z,align:`center`}),this.buttons.push({id:`admin-del-${e}`,x:l,y:u,w:18,h:11,label:`X`})}o===0&&this.text(`NO TIMES ON THIS BOARD`,r+n/2,i+80,{size:8,color:Pp,align:`center`,spacing:1}),this.bAdminClear.label=e.adminConfirm?`SURE? CLEAR`:`CLEAR BOARD`,this.bAdminClear.x=r+12,this.bAdminClear.y=i+296-30,Q(t,this.bAdminClear.x,this.bAdminClear.y,this.bAdminClear.w,this.bAdminClear.h,e.adminConfirm?Z:Ip),$(t,this.bAdminClear.x,this.bAdminClear.y,this.bAdminClear.w,this.bAdminClear.h,e.adminConfirm?X:`rgba(242,238,225,0.55)`),this.text(this.bAdminClear.label,this.bAdminClear.x+this.bAdminClear.w/2,this.bAdminClear.y+4,{size:8,weight:700,color:X,align:`center`}),this.buttons.push(this.bAdminClear),e.adminDashboard!==!1&&(this.bAdminDash.x=r+124,this.bAdminDash.y=i+296-30,Q(t,this.bAdminDash.x,this.bAdminDash.y,this.bAdminDash.w,this.bAdminDash.h,Ip),$(t,this.bAdminDash.x,this.bAdminDash.y,this.bAdminDash.w,this.bAdminDash.h,`rgba(242,238,225,0.55)`),this.text(this.bAdminDash.label,this.bAdminDash.x+this.bAdminDash.w/2,this.bAdminDash.y+4,{size:8,color:X,align:`center`}),this.buttons.push(this.bAdminDash)),this.bAdminClose.x=r+n-this.bAdminClose.w-12,this.bAdminClose.y=i+296-30,Q(t,this.bAdminClose.x,this.bAdminClose.y,this.bAdminClose.w,this.bAdminClose.h,Ip),$(t,this.bAdminClose.x,this.bAdminClose.y,this.bAdminClose.w,this.bAdminClose.h,`rgba(242,238,225,0.55)`),this.text(this.bAdminClose.label,this.bAdminClose.x+this.bAdminClose.w/2,this.bAdminClose.y+4,{size:8,color:X,align:`center`}),this.buttons.push(this.bAdminClose),this.text(e.adminUpload??`UPLOAD THIS BROWSER'S 60 HZ RUNS`,r+n/2,i+296-68,{size:8,color:e.adminUpload?Z:Hp,align:`center`}),this.bAdminUpload.x=Math.round(r+n/2-this.bAdminUpload.w/2),this.bAdminUpload.y=i+296-52,Q(t,this.bAdminUpload.x,this.bAdminUpload.y,this.bAdminUpload.w,this.bAdminUpload.h,Ip),$(t,this.bAdminUpload.x,this.bAdminUpload.y,this.bAdminUpload.w,this.bAdminUpload.h,`rgba(242,238,225,0.55)`),this.text(this.bAdminUpload.label,this.bAdminUpload.x+this.bAdminUpload.w/2,this.bAdminUpload.y+4,{size:8,color:X,align:`center`}),this.buttons.push(this.bAdminUpload)}drawPowerInfo(e){let t=this.ctx;this.buttons.length=0,t.fillStyle=`rgba(10,12,16,0.62)`,t.fillRect(0,0,this.w,this.h);let n=Math.min(330,this.w-24),r=Math.round((this.w-n)/2),i=Math.round((this.h-146)/2);Q(t,r,i,n,146,Ip),$(t,r,i,n,146,`rgba(242,238,225,0.75)`);let a=e.power?.name??`POWER`;this.text(a,r+n/2,i+10,{size:16,weight:700,color:Z,align:`center`}),this.text(`CAR POWER`,r+n/2,i+32,{size:8,color:Pp,align:`center`,spacing:2});let o=e.powerBlurb??``;this.font(8);let s=o.split(` `),c=[],l=``;for(let e of s){let r=l?`${l} ${e}`:e;t.measureText(r).width>n-28&&l?(c.push(l),l=e):l=r}l&&c.push(l),c.forEach((e,t)=>{this.text(e,r+n/2,i+48+t*11,{size:8,color:X,align:`center`})}),e.powerEffect&&this.text(e.powerEffect,r+n/2,i+78,{size:8,weight:700,color:Z,align:`center`,spacing:1}),this.text(`PRESS SHIFT TO ACTIVATE`,r+n/2,i+92,{size:8,weight:700,color:X,align:`center`,spacing:1}),this.text(`${(e.powerDuration??0).toFixed(1)}s ACTIVE   ${e.powerCooldown??0}s COOLDOWN`,r+n/2,i+106,{size:8,color:Pp,align:`center`}),this.bInfo.label=`CLOSE`,this.bInfo.w=70,this.bInfo.x=Math.round(r+n/2-35),this.bInfo.y=i+146-22,Q(t,this.bInfo.x,this.bInfo.y,this.bInfo.w,this.bInfo.h,Ip),$(t,this.bInfo.x,this.bInfo.y,this.bInfo.w,this.bInfo.h,`rgba(242,238,225,0.6)`),this.text(this.bInfo.label,this.bInfo.x+this.bInfo.w/2,this.bInfo.y+2,{size:8,color:X,align:`center`}),this.buttons.push(this.bInfo)}drawGarage(e){let t=this.ctx;this.buttons.length=0;let n=this.w,r=Math.round(n/2),i=e.carStatRows??[],a=e.carNames??[`CAR`],o=(e.car.variant%a.length+a.length)%a.length,s=(a[o]??`CAR`).toUpperCase(),c=tf[o]??tf[0],l=nf(o),u=n<600,d=u?104:100,f=this.h-8-d;Q(t,8,f,n-16,d,Ip),$(t,8,f,n-16,d,Lp),this.garageBandTop=f;let p=n<440,m=p?10:u?14:18,h=p?60:u?66:78,g=p?3:u?4:6,_=h+10*(g+1)+22,v=i.length>0&&r-34-_-6>=(p?24:40),y=v?r-34-(_+6):Math.round((n-96)/2),b=16,x=this.measure(s,b,700);for(;b>8&&x>y*2;)b-=4,x=this.measure(s,b,700);this.text(s,r,f+6+(16-b)/2,{size:b,weight:700,color:X,align:`center`}),this.bCarPrev.x=Math.max(12,Math.round(r-x/2-34)),this.bCarPrev.y=f+4,this.bCarNext.x=Math.min(n-36,Math.round(r+x/2+10)),this.bCarNext.y=f+4;for(let[e,n]of[[this.bCarPrev,-1],[this.bCarNext,1]])Q(t,e.x,e.y,e.w,e.h,Ip),$(t,e.x,e.y,e.w,e.h,`rgba(242,238,225,0.55)`),this.pixelArrow(e.x+6,e.y+7,n),this.buttons.push(e);t.fillStyle=Lp,t.fillRect(12,f+32,n-24,1);let S=v?_+12:16,C=Math.max(96,Math.min(u?148:210,n-S-118)),w=n-14-C,T=f+36,E=Math.max(70,w-12-S),D=f+38;t.fillStyle=l,t.fillRect(S-6,D,2,48),this.text(`CAR POWER`,S,D,{size:8,color:Pp,spacing:1});let O=u?16:20,k=this.measure(c.name,O,700);for(;O>12&&k>E;)O-=4,k=this.measure(c.name,O,700);if(this.text(c.name,S,D+12,{size:O,weight:700,color:l}),this.wrap(c.tagline??``,E,8,400).slice(0,3).forEach((e,t)=>{this.text(e,S,D+30+t*10,{size:8,color:X})}),Q(t,w,T,C,54,`#292e36`),$(t,w,T,C,54,l+`66`),!e.powerInfo){let e=this.garageClips.draw(t,{x:w+1,y:T+1,w:C-2,h:52});e&&this.text(e,w+C/2,T+27-4,{size:8,color:X,align:`center`})}if(v)for(let e=0;e<i.length;e++){let n=i[e],r=D+e*10;this.text(n.label,m,r,{size:8,color:n.best?Z:Pp});for(let e=0;e<10;e++)t.fillStyle=e<n.rating?Z:Rp,t.fillRect(h+e*(g+1),r+1,g,4);this.text(String(n.rating),h+10*(g+1)+5,r,{size:8,weight:700,color:n.best?Z:X})}let A=this.hoverId,ee=(e,n,r,i)=>{let a=this.press(e.id);e.label=n,e.x=r,e.y=10+a.dy,e.h=16+a.dh;let o=A===e.id;Q(t,e.x,e.y,e.w,e.h,Ip),$(t,e.x,e.y,e.w,e.h,o?X:`rgba(242,238,225,0.55)`),i(o),this.buttons.push({...e})};this.bGarageBack.w=60,ee(this.bGarageBack,`BACK`,10,()=>{this.pixelArrow(this.bGarageBack.x+6,this.bGarageBack.y+4,-1),this.text(`BACK`,this.bGarageBack.x+18,this.bGarageBack.y+4,{size:8,color:X})}),this.bInfo.w=70,ee(this.bInfo,`POWER INFO`,n-10-this.bInfo.w,e=>{this.text(`POWER INFO`,this.bInfo.x+this.bInfo.w/2,this.bInfo.y+4,{size:8,color:X,align:`center`,weight:e?700:400})}),e.powerInfo&&this.drawPowerInfo(e),this.hoverId=this.hitIdAt(this.hx,this.hy)}wrap(e,t,n,r,i=0){let a=this.ctx;this.font(n,r),a.letterSpacing=`${i}px`;let o=[],s=``;for(let n of e.split(` `)){let e=s?`${s} ${n}`:n;s&&a.measureText(e).width>t?(o.push(s),s=n):s=e}return s&&o.push(s),a.letterSpacing=`0px`,o}fitRows(e,t,n){let r=e=>this.measure(e,8,400)+n;for(let n of[1,2])for(let i of[`   `,`  `,` `]){let a=[],o=!0;for(let s of e){if(!a.length){a.push(s);continue}let e=`${a[a.length-1]}${i}${s}`;if(r(e)<=t)a[a.length-1]=e;else if(a.length<n)a.push(s);else{o=!1;break}}if(o&&a.every(e=>r(e)<=t))return a}return e}drawNotice(e,t){let n=this.ctx;this.font(8,700);let r=Math.ceil(n.measureText(e).width)+22,i=Math.round(this.w/2-r/2);Q(n,i,t,r,16,X),$(n,i,t,r,16,jp),this.text(e,this.w/2,t+4,{size:8,weight:700,color:jp,align:`center`})}drawToast(e,t){let n=this.ctx;this.font(8,700);let r=Math.ceil(n.measureText(e).width)+18,i=Math.round((this.w-r)/2);Q(n,i,t,r,15,Z),$(n,i,t,r,15,`rgba(242,238,225,0.85)`),this.text(e,this.w/2,t+4,{size:8,weight:700,color:X,align:`center`})}drawOffChip(e){let t=this.ctx,n=`OFF TRACK`,r=this.measure(n,8,700)+22,i=e*2%1<.7;Q(t,8,84,r,15,Ip),$(t,8,84,r,15,i?Z:zp),t.fillStyle=Z,t.fillRect(9,87,3,9),this.text(n,18,88,{size:8,weight:700,color:i?Z:Pp})}drawPaceChip(e){let t=this.ctx,n=e.bestTime,r=Math.max(0,Math.min(1,e.lapProgress??0)),i=Math.floor(r*10+1e-6);i!==this.paceMark&&(this.paceMark=i,this.paceDelta=n>0&&i>0?e.lapTime-n*i/10:null);let a=e.lapDelta!=null&&!e.lapBar,o=a?`FINAL`:`PB`,s=n<=0&&!a?`NEW`:a?Jp(e.lapDelta/1e3):this.paceDelta==null?`–`:Jp(this.paceDelta),c=a?e.lapDelta<=0:(this.paceDelta??1)<=0,l=n<=0&&!a?X:a||this.paceDelta!=null?c?Wp:Z:Pp,u=this.measure(o,8,700),d=this.measure(s,8,700),f=22+u+8+d;Q(t,8,66,f,15,Ip),$(t,8,66,f,15,Lp),t.fillStyle=l,t.fillRect(9,69,3,9),this.text(o,18,70,{size:8,weight:700,color:Pp}),this.text(s,18+u+8,70,{size:8,weight:700,color:l})}selfMark(e,t,n){let r=this.ctx;r.fillStyle=n;for(let n=0;n<3;n++)r.fillRect(e+n,t+n,1,5-n*2)}drawPause(e){let t=this.ctx;t.fillStyle=`rgba(10,12,16,0.68)`,t.fillRect(0,0,this.w,this.h);let n=[[`RESUME`,`ESC / P`],[`RESTART`,`R`],[`EXIT TO TITLE`,`M`]],r=50+n.length*15+8,i=Math.round((this.w-180)/2),a=Math.round((this.h-r)/2);Q(t,i+3,a+3,180,r,Vp),Q(t,i,a,180,r,Ip),$(t,i,a,180,r,`rgba(242,238,225,0.78)`),t.fillStyle=jp,t.fillRect(i+1,a+1,178,14),t.fillStyle=Z,t.fillRect(i+5,a+4,2,8),this.text(`PAUSED`,i+12,a+3,{size:8,weight:700,color:X,spacing:2});let o=e.maps?.[e.mapIndex??0]?.id??``,s=(e.mapName??`THIS CIRCUIT`).toUpperCase();for(this.font(8,700);s.length>1&&t.measureText(s).width>156;)s=s.slice(0,-1);this.text(s,i+12,a+19,{size:8,weight:700,color:Np(o),spacing:1});let c=e.stats?.maps.find(e=>e.map===o.toUpperCase())?.best??e.bestTime,l=c>0;this.text(`CURRENT BEST`,i+12,a+31,{size:8,color:Pp}),this.text(l?qp(c*1e3):`—`,i+180-12,a+31,{size:8,weight:l?700:400,color:l?X:Pp,align:`right`}),t.fillStyle=Lp,t.fillRect(i+12,a+43,156,1);for(let e=0;e<n.length;e++){let t=a+50+e*15;this.text(n[e][0],i+12,t,{size:8,weight:700,color:X}),this.text(n[e][1],i+180-12,t,{size:8,weight:700,color:Z,align:`right`})}}drawMap(e,t,n,r,i,a){let o=this.ctx,s=1e9,c=-1e9,l=1e9,u=-1e9;for(let e=0;e<this.mapPts.length;e+=2)s=Math.min(s,this.mapPts[e]),c=Math.max(c,this.mapPts[e]),l=Math.min(l,this.mapPts[e+1]),u=Math.max(u,this.mapPts[e+1]);let d=Math.max(c-s,u-l,.001),f=(r-6)/d,p=t+r/2-(s+c)/2*f,m=n+r/2-(l+u)/2*f,h=e=>p+e*f,g=e=>m+e*f,_=()=>{o.beginPath();for(let e=0;e<this.mapPts.length;e+=2)e===0?o.moveTo(h(this.mapPts[0]),g(this.mapPts[1])):o.lineTo(h(this.mapPts[e]),g(this.mapPts[e+1]));o.closePath()};o.lineJoin=`round`,o.lineCap=`round`,_(),o.strokeStyle=`rgba(10,12,16,0.85)`,o.lineWidth=4,o.stroke(),_(),o.strokeStyle=i,o.lineWidth=2,o.stroke(),(this.tickX||this.tickZ)&&(o.strokeStyle=`rgba(242,238,225,0.55)`,o.lineWidth=1,o.beginPath(),o.moveTo(h(this.tickX-this.tickNX*.05),g(this.tickZ-this.tickNZ*.05)),o.lineTo(h(this.tickX+this.tickNX*.05),g(this.tickZ+this.tickNZ*.05)),o.stroke());for(let e of a??[]){let t=Math.round(h((e.x-this.mapCX)/this.mapExt)),n=Math.round(g((e.z-this.mapCZ)/this.mapExt));o.fillStyle=X,o.fillRect(t-2,n-2,4,4),o.fillStyle=jp,o.fillRect(t-1,n-1,2,2)}let v=h((e.x-this.mapCX)/this.mapExt),y=g((e.z-this.mapCZ)/this.mapExt),b=-Math.sin(e.heading),x=-Math.cos(e.heading),S=Math.cos(e.heading),C=-Math.sin(e.heading);o.beginPath(),o.moveTo(v+b*4.2,y+x*4.2),o.lineTo(v-b*2.4+S*2.6,y-x*2.4+C*2.6),o.lineTo(v-b*1,y-x*1),o.lineTo(v-b*2.4-S*2.6,y-x*2.4-C*2.6),o.closePath(),o.fillStyle=Z,o.fill(),o.strokeStyle=`#f2eee1`,o.lineWidth=1,o.stroke()}stage(e,t,n=.12,r=4){let i=(e-t)/n;return i<=0?0:i>=1?1:Math.round(i*r)/r}press(e){if(this.pressId!==e||this.pressAt<0)return{dy:0,dh:0};let t=this.now-this.pressAt;return t<.07?{dy:2,dh:-3}:t<.16?{dy:0,dh:2}:(this.pressId=null,this.pressAt=-1,{dy:0,dh:0})}outline(e){let t=this.outlines.get(e);if(t)return t;let n=qf.find(t=>t.id===e);if(!n)return null;let r=n.ctrl,i=[];if(n.smooth===!1)for(let[e,t]of r)i.push([e,t]);else{let e=r.length;for(let t=0;t<e;t++){let n=r[(t-1+e)%e],a=r[t],o=r[(t+1)%e],s=r[(t+2)%e];for(let e=0;e<5;e++){let t=e/5,r=t*t,c=r*t,l=(e,n,i,a)=>.5*(2*n+(-e+i)*t+(2*e-5*n+4*i-a)*r+(-e+3*n-3*i+a)*c);i.push([l(n[0],a[0],o[0],s[0]),l(n[1],a[1],o[1],s[1])])}}}if(i.length>128){let e=0;for(let t=1;t<i.length;t++)e+=Math.hypot(i[t][0]-i[t-1][0],i[t][1]-i[t-1][1]);let t=e/127,n=[i[0]],r=0;for(let e=1;e<i.length&&n.length<127;e++){let a=i[e-1][0],o=i[e-1][1],s=i[e][0]-a,c=i[e][1]-o,l=Math.hypot(s,c);for(;r+l>=t&&n.length<127;){let e=(t-r)/l;n.push([a+s*e,o+c*e]),r-=t}r+=l}n.push(i[i.length-1]),i.length=0,i.push(...n)}let a=1/0,o=-1/0,s=1/0,c=-1/0;for(let[e,t]of i)e<a&&(a=e),e>o&&(o=e),t<s&&(s=t),t>c&&(c=t);let l=(a+o)/2,u=(s+c)/2,d=Math.max(o-a,c-s,1),f=new Float32Array(i.length*2);for(let e=0;e<i.length;e++)f[e*2]=i[e][0]-l,f[e*2+1]=i[e][1]-u;let p={pts:f,ext:d,dot:i.length<3};return this.outlines.set(e,p),p}miniOutline(e,t,n,r,i,a,o){let s=this.outline(e);if(!s||s.dot)return!1;let c=this.ctx,l=Math.min(r,i)*.94/s.ext,u=t+r/2,d=n+i/2;c.beginPath();for(let e=0;e<s.pts.length;e+=2)e===0?c.moveTo(u+s.pts[e]*l,d+s.pts[e+1]*l):c.lineTo(u+s.pts[e]*l,d+s.pts[e+1]*l);return c.closePath(),c.lineJoin=`round`,c.lineCap=`round`,c.strokeStyle=a,c.lineWidth=o,c.stroke(),!0}drawMapCard(e,t,n,r,i){let a=this.ctx;Q(a,e,t,n,r,i.on?i.accent:Ip),$(a,e,t,n,r,i.on?X:i.hot?`rgba(242,238,225,0.85)`:Lp);let o=t+3,s=r-14,c=i.on?jp:i.hot?i.accent:i.accent+`cc`;this.miniOutline(i.id,e+3,o,n-6,s,c,i.on?2:1)||(a.fillStyle=c,a.fillRect(e+n/2-1,o+s/2-1,2,2)),this.text(i.digit,e+4,t+2,{size:8,color:i.on?`rgba(20,22,26,0.55)`:`rgba(242,238,225,0.35)`});let l=(i.best??0)>0,u=i.best===void 0?null:l?qp(i.best*1e3):`–`;if(u&&n>=64){let a=this.measure(u,8,l?700:400),o=this.fit(i.label,n-a-12,8,700);this.text(o,e+4,t+r-11,{size:8,weight:700,color:i.on||i.hot?X:Pp}),this.text(u,e+n-4,t+r-11,{size:8,weight:l?700:400,align:`right`,color:i.on?l?X:`rgba(20,22,26,0.55)`:l?X:Pp})}else{let a=this.fit(i.label,n-8,8,700);this.text(a,e+n/2,t+r-11,{size:8,weight:700,color:i.on||i.hot?X:Pp,align:`center`})}}drawRoomChip(e,t,n=`center`){let r=e.roomStatus?`ROOM ${e.room} · ${e.roomStatus}`:e.roomFull?`ROOM ${e.room} · ROOM FULL`:e.connected?e.started?`ROOM ${e.room}  ${e.racers??1} RACING`+(e.place?`  P${e.place}/${e.racers}`:``):`ROOM ${e.room} · ${e.racers??1} IN ROOM · ${e.gamePixRoom?`INVITE IN GAMEPIX`:`SHARE THIS LINK`}`:`ROOM ${e.room} · CONNECTING…`,i=Math.ceil(this.measure(r,8,700))+14,a=n===`left`?8:Math.round((this.w-i)/2);Q(this.ctx,a,t,i,16,Ip),$(this.ctx,a,t,i,16,e.connected?Lp:Z),this.text(r,n===`left`?a+7:this.w/2,t+4,{size:8,weight:700,color:e.connected?X:Z,align:n===`left`?`left`:`center`})}drawRoomResults(e){let t=this.ctx;t.fillStyle=`rgba(8,11,10,0.82)`,t.fillRect(0,0,this.w,this.h);let n=(e.results??[]).slice(0,8),r=Math.min(310,this.w-16),i=96+n.length*13,a=Math.round((this.w-r)/2),o=Math.round((this.h-i)/2);Q(t,a,o,r,i,`rgba(14,17,20,0.96)`),$(t,a,o,r,i,`rgba(242,238,225,0.4)`),this.text(`RACE COMPLETE`,this.w/2,o+8,{size:24,weight:700,align:`center`}),this.text(e.winner?`${e.winner.toUpperCase()} WINS`:`BEST OF 3`,this.w/2,o+38,{size:8,weight:700,color:Z,align:`center`,spacing:1}),this.text(`FIRST TO ${e.lapsToFinish??3} LAPS   BEST ${qp(n[0]?.best??0)}`,this.w/2,o+50,{size:8,color:X,align:`center`}),n.forEach((e,t)=>{this.text(`${t+1}  ${e.name.toUpperCase().slice(0,16)}  ${qp(e.best)}`,this.w/2,o+66+t*13,{size:8,color:Pp,align:`center`})}),this.text(`R TO RACE AGAIN`,this.w/2,o+i-14,{size:8,color:Pp,align:`center`})}drawTitle(e,t){let n=this.ctx,{w:r,h:i}=this;this.buttons.length=0,this.titleAt<0&&(this.titleAt=e);let a=e-this.titleAt;this.pressId&&this.pressAt<0&&(this.pressAt=e);let o=this.hoverId;(t.garage||t.powerInfo||t.settings||t.fullBoard)&&(this.menuOpen=!1),n.fillStyle=`rgba(12,14,18,0.74)`,n.fillRect(0,0,r,i),this.checkerEdge(0,e,-1),this.checkerEdge(i-16,e,1);let s=t.maps&&t.maps.length?t.maps:[{id:``,name:t.mapName??`Pixel Drift`}],c=Math.max(0,Math.min(s.length-1,t.mapIndex??0)),l=t.carNames??[`CAR`],u=(t.car.variant%l.length+l.length)%l.length,d=(l[u]??`CAR`).toUpperCase(),f=s.length<=3?Math.max(1,s.length):s.length<=6?3:4,p=Math.ceil(s.length/f),m=Math.min(248,r-56),h=Math.floor((m-8*(f-1))/f),g=i<340,_=p>=4?26:g?28:p===3?30:36,v=p*_+(p-1)*8,y=p>2,b=p>=4?30:g?28:y?36:48,x=[b*2+2,10,v,10,24,11,t.room?39:10,28,9],S=[2.2,.4,1.8,.35,.6,1.9,.6,.7,.5],C=i-34,w=x.reduce((e,t)=>e+t,0),T=Math.max(0,C-22-w),E=T/S.reduce((e,t)=>e+t,0),D=S.map(e=>Math.max(2,Math.min(18,Math.round(E*e)))),O=Math.max(0,Math.floor((T-D.reduce((e,t)=>e+t,0))/2)),k=[];for(let e=0,t=22+O;e<x.length;e++)k.push(t),t+=x[e]+(D[e]??2);let A=Math.round(r/2),ee=Math.round((r-m)/2),j=ee+m,te=k[6],M=k[7],ne=k[8],N=this.stage(a,.02,.1,3),re=this.stage(a,.1,.1,3);if(N>0){let e=Math.round((1-N)*12);this.text(`PIXEL`,A+3,k[0]+3+e,{size:b,weight:700,color:Vp,align:`center`}),this.text(`PIXEL`,A,k[0]+e,{size:b,weight:700,color:X,align:`center`})}if(re>0){let e=Math.round((1-re)*12);this.text(`DRIFT`,A+3,k[0]+b+5+e,{size:b,weight:700,color:Vp,align:`center`}),this.text(`DRIFT`,A,k[0]+b+2+e,{size:b,weight:700,color:Z,align:`center`})}let ie=this.stage(a,.2,.12,5);if(ie>0){n.save(),n.beginPath(),n.rect(ee-2,k[1]-1,Math.round((m+4)*ie),13),n.clip(),this.text(`TRACK`,ee,k[1]+1,{size:8,color:Hp,spacing:2});let e=(s[c]?.name??`Pixel Drift`).toUpperCase(),t=this.fit(e,m*.62,8,700);this.text(t,j,k[1]+1,{size:8,weight:700,color:Np(s[c]?.id),align:`right`,spacing:1}),n.restore()}let ae=new Map((t.stats?.maps??[]).map(e=>[e.map,e.best]));for(let e=0;e<s.length;e++){let t=this.stage(a,.24+e*.045,.09,3);if(t<=0)continue;let n=Math.floor(e/f),r=e%f,i=Math.min(f,s.length-n*f),l=Math.round((f-i)*(h+8)/2),u=Math.round((1-t)*2),d=e===c,p=d?Math.round((1-t)*1):0,m=o===`pick-map-${e}`&&!d?-1:0,g=d?{dy:0,dh:0}:this.press(`pick-map-${e}`),v=ee+l+r*(h+8)+u,y=k[2]+n*(_+8)+u+p+m+g.dy,b=h-u*2,x=_-u*2+g.dh;this.drawMapCard(v,y,b,x,{id:s[e].id,label:(s[e].id||s[e].name).toUpperCase(),digit:e<9?String(e+1):``,on:d,hot:o===`pick-map-${e}`,accent:Np(s[e].id),best:ae.get(s[e].id.toUpperCase())}),this.buttons.push({id:`pick-map-${e}`,x:Math.round(v),y:Math.round(y),w:b,h:x,label:s[e].id})}if(this.stage(a,.34,.1,4)>0){this.text(`CAR`,ee,k[3]+1,{size:8,color:Hp,spacing:2});let e=`${String(u+1).padStart(2,`0`)}/${String(l.length).padStart(2,`0`)}`;this.text(e,j,k[3]+1,{size:8,weight:700,color:l.length>1?X:Pp,align:`right`,spacing:1})}let oe=this.stage(a,.4,.1,4);if(oe>0){let e=Math.round((1-oe)*-6),t=m-64,r=y?12:16,i=this.measure(d,r,700);for(;r>8&&i>t;)r-=4,i=this.measure(d,r,700);let a=d;for(this.font(r,700);a.length>1&&n.measureText(a).width>t;)a=a.slice(0,-1);this.font(r,700),i=Math.ceil(n.measureText(a).width);let s=k[4]+1;this.text(a,A+2+e,s+3,{size:r,weight:700,color:Vp,align:`center`}),this.text(a,A+e,s,{size:r,weight:700,color:X,align:`center`});for(let[t,r]of[[this.bCarPrev,-1],[this.bCarNext,1]]){let a=this.press(t.id);t.x=r<0?Math.max(ee,Math.round(A+e-i/2-30)):Math.min(j-24,Math.round(A+e+i/2+6)),t.y=s+a.dy,t.w=24,t.h=22+a.dh;let c=o===t.id;Q(n,t.x,t.y,t.w,t.h,c?`rgba(242,238,225,0.18)`:Ip),$(n,t.x,t.y,t.w,t.h,c?X:`rgba(242,238,225,0.55)`),this.pixelArrow(t.x+6,t.y+7,r),this.buttons.push({...t})}}if(this.stage(a,.5,.1,3)>0){let e=this.press(this.bGarage.id),t=`VIEW CAR`,r=this.measure(t,8,700)+12;this.bGarage.x=Math.round(A-r/2),this.bGarage.y=k[5]+e.dy,this.bGarage.w=r,this.bGarage.h=11+e.dh;let i=o===this.bGarage.id;this.text(t,A,this.bGarage.y+1,{size:8,weight:i?700:400,color:i?X:Hp,align:`center`}),n.fillStyle=i?X:`rgba(242,238,225,0.32)`,n.fillRect(this.bGarage.x+3,this.bGarage.y+9,r-6,1),this.buttons.push({...this.bGarage})}let se=(e,t,r,i,a,s,c)=>{Q(n,r+2,i+2,a,s,Vp),Q(n,r,i,a,s,Ip),$(n,r,i,a,s,o===e?X:Lp),this.text(t,r+a/2,i+(s-c)/2,{size:c,weight:700,color:X,align:`center`}),this.buttons.push({id:e,label:t,x:r,y:i,w:a,h:s})},ce=Math.floor((m-5)/2),le=ee+ce+5;if(this.stage(a,.53,.1,4)>0){if(t.room){this.text(`ROOM CODE ${t.room.slice(0,4)}`,ee,te,{size:9,weight:700,color:X}),t.roomCap&&this.text(`${t.racers}/${t.roomCap} RACERS`,j,te,{size:9,weight:700,color:X,align:`right`});let e=t.roomPeers?.[0],n=t.roomError??t.roomStatus,r=t.gamePixRoom?`SHARE ROOM CODE OR INVITE IN GAMEPIX`:window.parent===window?`SHARE THE LINK IN YOUR ADDRESS BAR`:`SHARE THE ROOM CODE`,i=n??(t.connected?t.inviteFeedback===`manual`?r:e?`YOU + ${e.toUpperCase().slice(0,18)}`:t.gamePixRoom?`INVITE IN GAMEPIX`:`WAITING FOR A FRIEND`:`CONNECTING TO ROOM…`);this.text(i,ee,te+12,{size:8,color:n?`#ffc1ad`:Hp}),t.connected&&se(`copy-invite`,t.inviteFeedback===`copied`?`LINK COPIED`:`COPY INVITE LINK`,ee,te+24,124,15,8),se(`leave-room`,`LEAVE ROOM`,j-90,te+24,90,15,8)}else t.roomStatus&&this.text(t.roomStatus,ee,te+12,{size:8,color:Z})}let P=(e,t,r,i)=>{let a=o===e.id,s=a?4:2+i;Q(n,e.x+s,e.y+s,e.w,e.h,Vp),Q(n,e.x,e.y,e.w,e.h,r?a?`#e6604e`:Z:Ip),n.fillStyle=X,n.fillRect(e.x,e.y,e.w,1),n.fillRect(e.x,e.y+e.h-1,e.w,1),n.fillRect(e.x,e.y+1,1,e.h-2),n.fillRect(e.x+e.w-1,e.y+1,1,e.h-2),this.text(e.label,e.x+e.w/2,e.y+(e.h-t)/2,{size:t,weight:700,color:r?X:Hp,align:`center`}),r&&this.buttons.push({...e})},ue=this.stage(a,.56,.12,3);if(ue>0){let n=this.press(this.bSolo.id),r=Math.round((1-ue)*8),i=e*1.8%2<1?0:1,a=!t.room||t.connected===!0&&!t.roomStatus;this.bSolo.label=t.room?`START RACE`:`PLAY SOLO`,this.bSolo.w=t.room?128:ce,this.bSolo.h=28+n.dh,this.bSolo.x=Math.round(t.room?A-this.bSolo.w/2:ee),this.bSolo.y=M+r+n.dy-i,P(this.bSolo,t.room?15:10,a,i),t.room||P({id:`online`,label:`ONLINE`,x:le,y:this.bSolo.y,w:j-le,h:this.bSolo.h},10,!0,i)}this.stage(a,.7,.1,2)>0&&(!t.room||t.connected&&!t.roomStatus)&&this.text(t.room?`SPACE TO START`:`J TO OPEN ONLINE`,A,ne,{size:8,color:Hp,align:`center`,spacing:1});let de=t.account,fe=Math.max(r-188,j+10),pe=r-8-fe,me=!!de&&t.board!==!1,he=me&&!t.room,F=he&&r>=560&&pe>=116,ge=he&&!F&&pe>=96,_e=20;F?_e=20+this.drawBoardPanel(t,fe,20,pe)+6:ge&&(_e=20+this.drawBoardMini(t,fe,20,pe)+6);{let e=me&&(r>=560&&pe>=116||ge)?`ALL MAPS · L`:`BOARDS · L`,t=this.measure(e,8,700)+18,i=r-t-8;Q(n,i,_e,t,13,o===`board-all`?`rgba(242,238,225,0.18)`:Ip),$(n,i,_e,t,13,o===`board-all`?X:`rgba(242,238,225,0.55)`),this.text(e,i+t/2,_e+2.5,{size:8,weight:700,color:X,align:`center`}),this.buttons.push({id:`board-all`,x:i,y:_e,w:t,h:13,label:`ALL MAPS`})}this.drawMenuButton(t,e,o),this.menuOpen&&this.drawMenuPanel(t,e,o);{let e=this.fitRows([`WASD DRIVE`,`SPACE DRIFT`,`SHIFT/F POWER`,`Q E LOOK`,`R RESET`,`N MUTE`],r-16,0);e.forEach((t,n)=>{this.text(t,A,i-28-(e.length-1-n)*11,{size:8,color:Hp,align:`center`})})}t.powerInfo&&this.drawPowerInfo(t),t.settings&&this.drawSettings(t),t.fullBoard&&this.drawFullBoard(t),this.hoverId=this.hitIdAt(this.hx,this.hy)}drawBoardPanel(e,t,n,r){let i=this.ctx,a=e.account,o=t+r-9,s=a.offline?0:Math.min(10,a.times.length),c=s===0?0:13,l=s===0?58:26+c+s*14+5;Q(i,t,n,r,l,Ip),Q(i,t,n,r,26,jp),$(i,t,n,r,l,`rgba(242,238,225,0.45)`);let u=Np(e.maps?.[e.mapIndex??0]?.id);i.fillStyle=u,i.fillRect(t+5,n+4,2,15);let d=this.fit((e.mapName??``).toUpperCase(),o-t-14,8,700);this.text(`LEADERBOARD`,t+12,n+4,{size:8,weight:700,color:X,spacing:2}),this.text(d,t+12,n+14,{size:8,weight:700,color:u,spacing:1});let f=t+30,p=f-8;this.font(8,700);let m=o-Math.ceil(i.measureText(`00:00.00`).width)-8-f;if(s===0){let e=t+r/2;a.offline?(this.text(`OFFLINE`,e,n+26+6,{size:8,weight:700,color:Z,align:`center`,spacing:2}),this.retryChip(e,n+26+16)):a.loading?this.skeleton(e,n+26+14):(this.text(`NO TIMES YET`,e,n+26+11,{size:8,weight:700,color:X,align:`center`,spacing:2}),this.text(`BE THE FIRST`,e,n+26+22,{size:8,color:Pp,align:`center`}))}else{this.text(`RK`,p,n+26+2,{size:8,color:Pp,align:`right`}),this.text(`PLAYER`,f,n+26+2,{size:8,color:Pp}),this.text(`TIME`,o,n+26+2,{size:8,color:Pp,align:`right`}),i.fillStyle=Lp,i.fillRect(t+6,n+26+11,r-12,1);let e=(a.user?.username??``).toUpperCase();for(let l=0;l<s;l++){let s=a.times[l],d=n+26+c+l*14,h=s.rank===1,g=e!==``&&s.username.toUpperCase()===e;h?Q(i,t+3,d,r-6,14,u):g?(i.fillStyle=`rgba(242,238,225,0.1)`,i.fillRect(t+3,d,r-6,14)):l%2==1&&(i.fillStyle=`rgba(242,238,225,0.045)`,i.fillRect(t+3,d,r-6,14)),g&&this.selfMark(t+4,d+5,X);let _=d+4;this.text(String(s.rank).padStart(2,`0`),p,_,{size:8,weight:h?700:400,color:h?X:Pp,align:`right`});let v=h||g?700:400,y=this.fit(s.username.toUpperCase(),m,8,v);this.text(y,f,_,{size:8,weight:v,color:X}),this.text(qp(s.ms),o,_,{size:8,weight:700,color:X,align:`right`})}}return l}drawBoardMini(e,t,n,r){let i=this.ctx,a=e.account,o=t+r-6,s=a.offline?0:Math.min(3,a.times.length),c=13+(s===0?22:s*12)+4;Q(i,t,n,r,c,Ip),$(i,t,n,r,c,`rgba(242,238,225,0.45)`);let l=Np(e.maps?.[e.mapIndex??0]?.id);i.fillStyle=l,i.fillRect(t+4,n+3,2,7),this.text(`TOP TIMES`,t+10,n+2.5,{size:8,weight:700,color:X,spacing:1});let u=t+6+12;this.font(8,700);let d=o-Math.ceil(i.measureText(`00:00.00`).width)-4-u;if(s===0)this.text(a.offline?`OFFLINE`:`NO TIMES YET`,t+r/2,n+13+5,{size:8,weight:700,color:a.offline?Z:X,align:`center`,spacing:1});else{let e=(a.user?.username??``).toUpperCase();for(let c=0;c<s;c++){let s=a.times[c],f=n+13+c*12,p=s.rank===1,m=e!==``&&s.username.toUpperCase()===e;p?Q(i,t+3,f,r-6,12,l):m&&(i.fillStyle=`rgba(242,238,225,0.1)`,i.fillRect(t+3,f,r-6,12)),this.text(String(s.rank).padStart(2,`0`),t+6+6,f+3,{size:8,weight:p?700:400,color:p?X:Pp,align:`right`});let h=s.username.toUpperCase();for(this.font(8,p||m?700:400);h.length>1&&i.measureText(h).width>d;)h=h.slice(0,-1);this.text(h,u,f+3,{size:8,weight:p||m?700:400,color:X}),this.text(qp(s.ms),o,f+3,{size:8,weight:700,color:X,align:`right`})}}return c}drawMenuButton(e,t,n){let r=this.ctx,i=e.account,a=i?.user?.role===`admin`,o=i?.user?i.user.username.toUpperCase():`GUEST`,s=this.measure(`MENU`,8,700,1),c=this.fit(o,84,8,400),l=this.measure(c,8,400),u=+!!this.menuOpen,d=this.bMenu;d.x=8,d.y=20+u,d.w=18+s+7+l+8,d.h=17;let f=this.press(`menu`);d.y+=f.dy,d.h+=f.dh;let p=n===`menu`||this.menuOpen;Q(r,d.x+2,d.y+2,d.w,d.h,Vp),Q(r,d.x,d.y,d.w,d.h,p?`rgba(242,238,225,0.16)`:Ip),$(r,d.x,d.y,d.w,d.h,p?X:`rgba(242,238,225,0.55)`),r.fillStyle=X;for(let e=0;e<3;e++)r.fillRect(d.x+7,d.y+5+e*3,6,1);this.text(`MENU`,d.x+18,d.y+5,{size:8,weight:700,color:X,spacing:1}),this.text(c,d.x+d.w-8,d.y+5,{size:8,color:a?Z:Hp,align:`right`}),this.buttons.push({...d})}drawMenuPanel(e,t,n){let r=this.ctx,i=e.account,a=i?.user?.role===`admin`,o=Math.min(184,this.w-16),s=o-20,c=[{b:this.bSettings,label:`SETTINGS`},{b:this.bInfo,label:`POWER INFO`}],l=20+(i?.user?48:33)+c.length*20-6,u=Math.round(l*this.stage(t-this.menuAt,.01,.09,3));Q(r,10,42,o,u,Vp),Q(r,8,40,o,u,Ip),$(r,8,40,o,u,X),r.save(),r.beginPath(),r.rect(8,40,o,u),r.clip();let d=[],f=50;if(i?.user){this.text(`SIGNED IN`,18,f,{size:8,color:Pp,spacing:2}),f+=10;let e=this.fit(i.user.username.toUpperCase(),s,8,700);this.text(e,18,f,{size:8,weight:700,color:a?Z:X}),f+=16,a?(this.bAdmin.label=`ADMIN`,this.bAdmin.w=64,this.bAdmin.h=14,this.bAdmin.x=18,this.bAdmin.y=f,Q(r,this.bAdmin.x,this.bAdmin.y,this.bAdmin.w,this.bAdmin.h,Z),$(r,this.bAdmin.x,this.bAdmin.y,this.bAdmin.w,this.bAdmin.h,X),this.text(`ADMIN`,this.bAdmin.x+this.bAdmin.w/2,this.bAdmin.y+3,{size:8,weight:700,color:X,align:`center`}),d.push({...this.bAdmin}),this.bLogout.label=i.busy?`...`:`SIGN OUT`,this.bLogout.w=72,this.bLogout.h=14,this.bLogout.x=8+o-this.bLogout.w-10,this.bLogout.y=f,Q(r,this.bLogout.x,this.bLogout.y,this.bLogout.w,this.bLogout.h,Ip),$(r,this.bLogout.x,this.bLogout.y,this.bLogout.w,this.bLogout.h,`rgba(242,238,225,0.55)`),this.text(this.bLogout.label,this.bLogout.x+this.bLogout.w/2,this.bLogout.y+3,{size:8,color:X,align:`center`}),d.push({...this.bLogout})):(this.bLogout.label=i.busy?`...`:`SIGN OUT`,this.bLogout.w=s,this.bLogout.h=14,this.bLogout.x=18,this.bLogout.y=f,Q(r,this.bLogout.x,this.bLogout.y,this.bLogout.w,this.bLogout.h,Ip),$(r,this.bLogout.x,this.bLogout.y,this.bLogout.w,this.bLogout.h,`rgba(242,238,225,0.55)`),this.text(this.bLogout.label,this.bLogout.x+this.bLogout.w/2,this.bLogout.y+3,{size:8,color:X,align:`center`}),d.push({...this.bLogout})),f+=22}else this.text(`NOT SIGNED IN`,18,f,{size:8,color:Pp,spacing:2}),f+=11,this.bLogin.label=i?.busy?`...`:`SIGN IN`,this.bLogin.w=s,this.bLogin.h=14,this.bLogin.x=18,this.bLogin.y=f,Q(r,this.bLogin.x,this.bLogin.y,this.bLogin.w,this.bLogin.h,Z),$(r,this.bLogin.x,this.bLogin.y,this.bLogin.w,this.bLogin.h,X),this.text(this.bLogin.label,this.bLogin.x+this.bLogin.w/2,this.bLogin.y+3,{size:8,weight:700,color:X,align:`center`}),d.push({...this.bLogin}),f+=22;for(let t of c){let i=t.b;i.label=t.label,i.w=s,i.h=14,i.x=18,i.y=f;let a=n===i.id;if(Q(r,i.x,i.y,i.w,i.h,a?`rgba(242,238,225,0.16)`:Ip),$(r,i.x,i.y,i.w,i.h,a?X:`rgba(242,238,225,0.55)`),this.text(i.label,i.x+6,i.y+3,{size:8,color:X}),i.id===`power-info`){let t=this.fit((e.power?.name??``).toUpperCase(),s-96,8,400);this.text(t,i.x+i.w-6,i.y+3,{size:8,color:Z,align:`right`})}d.push({...i}),f+=20}r.restore(),this.buttons.unshift(...d.map(e=>({id:e.id,x:Math.round(e.x),y:Math.round(e.y),w:e.w,h:e.h,label:e.label})))}drawSettings(e){let t=this.ctx;this.buttons.length=0,t.fillStyle=`rgba(10,12,16,0.62)`,t.fillRect(0,0,this.w,this.h);let n=e.settingsRows??[],r=[[`DRIVE`,`W A S D`],[`DRIFT`,`SPACE`],[`POWER`,`SHIFT / F`],[`RESET`,`R`],[`PAUSE`,`P / ESC`],[`MUTE`,`N`],[`LOOK`,`Q / E`],[`CAMERA`,`T`],[`BOARDS`,`L`],[`SWAP CAR`,`C`],[`CIRCUITS`,`1-5`],[`MENU`,`M`]],i=this.settingsKeys?30+r.length*14+30:204+n.length*20,a=Math.round((this.w-244)/2),o=Math.round((this.h-i)/2);Q(t,a,o,244,i,Ip),Q(t,a,o,244,14,jp),$(t,a,o,244,i,`rgba(242,238,225,0.75)`),t.fillStyle=Z,t.fillRect(a+5,o+4,2,8),this.text(`SETTINGS`,a+12,o+3,{size:8,weight:700,color:X,spacing:2});let s=this.settingsKeys?`BACK`:`KEYS`,c=this.measure(s,8,700)+14,l=a+244-c-5;if(Q(t,l,o+2,c,10,Ip),$(t,l,o+2,c,10,`rgba(242,238,225,0.55)`),this.text(s,l+c/2,o+4,{size:8,weight:700,color:X,align:`center`}),this.buttons.push({id:`setting-keys`,x:l,y:o+2,w:c,h:10,label:s}),this.settingsKeys){this.text(`KEYBINDINGS`,a+12,o+22,{size:8,color:Pp,spacing:1});for(let e=0;e<r.length;e++){let t=o+36+e*14;this.text(r[e][0],a+12,t,{size:8,weight:700,color:X}),this.text(r[e][1],a+244-12,t,{size:8,weight:700,color:Z,align:`right`})}this.bSettings.label=`CLOSE`,this.bSettings.w=48,this.bSettings.x=Math.round(a+122-24),this.bSettings.y=o+i-22,Q(t,this.bSettings.x,this.bSettings.y,this.bSettings.w,this.bSettings.h,Ip),$(t,this.bSettings.x,this.bSettings.y,this.bSettings.w,this.bSettings.h,`rgba(242,238,225,0.6)`),this.text(this.bSettings.label,this.bSettings.x+this.bSettings.w/2,this.bSettings.y+3,{size:8,color:X,align:`center`}),this.buttons.push(this.bSettings);return}for(let e=0;e<n.length;e++){let r=n[e],i=o+28+e*20;this.text(r.label,a+12,i,{size:8,weight:700,color:X});let s=r.value!==void 0,c=r.value??(r.on?`ON`:`OFF`),l=this.measure(c,8,700)+(s?18:16),u=a+244-l-12,d=i-3;Q(t,u,d,l,14,s?Ip:r.on?Z:Ip),$(t,u,d,l,14,s||r.on?X:`rgba(242,238,225,0.55)`),this.text(c,u+l/2,d+3,{size:8,weight:700,color:s||r.on?X:Pp,align:`center`}),this.buttons.push({id:`setting-${r.name}`,x:u,y:d,w:l,h:14,label:c})}let u=n.length;t.fillStyle=Lp,t.fillRect(a+10,o+38+u*20,224,1);let d=e.stats,f=a+12,p=a+140,m=o+50+u*20;this.text(`YOUR BESTS`,f,m,{size:8,color:Pp,spacing:1}),this.text(`LIFETIME`,p,m,{size:8,color:Pp,spacing:1});let h=m+14;if(d){for(let e=0;e<d.maps.length;e++){let t=d.maps[e],n=h+e*13,r=t.best>0;this.text(t.map,f,n,{size:8,color:r?X:Pp}),this.text(r?qp(t.best*1e3):`—`,a+124,n,{size:8,weight:r?700:400,color:r?X:Pp,align:`right`})}let e=h+d.maps.length*13,n=d.pbAvg>0;this.text(`PB AVG`,f,e,{size:8,color:Pp}),this.text(n?qp(d.pbAvg*1e3):`—`,a+124,e,{size:8,weight:n?700:400,color:n?Z:Pp,align:`right`}),this.text(`LAPS`,p,h,{size:8,color:X}),this.text(String(d.laps),a+244-12,h,{size:8,weight:700,color:X,align:`right`}),this.text(`ON TRACK`,p,h+13,{size:8,color:X});let r=Kp(d.driveMs),i=this.measure(`ON TRACK`,8,400);for(this.font(8,700);r.length>1&&t.measureText(r).width>a+244-12-p-i-6;)r=r.slice(0,-1);this.text(r,a+244-12,h+13,{size:8,weight:700,color:X,align:`right`}),this.text(`FAV CAR`,p,h+26,{size:8,color:X}),this.text(d.favCar||`—`,a+244-12,h+39,{size:8,weight:700,color:Z,align:`right`})}let g=o+i-56;this.text(`BEST TIMES`,a+12,g,{size:8,color:X});let _=this.measure(`RESET`,8,700)+18,v=a+244-_-12;Q(t,v,g-3,_,14,`rgba(224,81,63,0.16)`),$(t,v,g-3,_,14,`rgba(224,81,63,0.75)`),this.text(`RESET`,v+_/2,g,{size:8,weight:700,color:Z,align:`center`}),this.buttons.push({id:`setting-reset`,x:v,y:g-3,w:_,h:14,label:`RESET`}),this.bSettings.label=`CLOSE`,this.bSettings.w=48,this.bSettings.x=Math.round(a+122-24),this.bSettings.y=o+i-22,Q(t,this.bSettings.x,this.bSettings.y,this.bSettings.w,this.bSettings.h,Ip),$(t,this.bSettings.x,this.bSettings.y,this.bSettings.w,this.bSettings.h,`rgba(242,238,225,0.6)`),this.text(this.bSettings.label,this.bSettings.x+this.bSettings.w/2,this.bSettings.y+3,{size:8,color:X,align:`center`}),this.buttons.push(this.bSettings)}drawFullBoard(e){let t=this.ctx,n=e.fullBoard;this.buttons.length=0,t.fillStyle=`rgba(10,12,16,0.62)`,t.fillRect(0,0,this.w,this.h);let r=n.maps,i=Math.max(0,Math.min(n.page,r.length-1)),a=Np(r[i]?.id),o=Math.max(1,Math.min(12,r.reduce((e,t)=>Math.max(e,t.rows.length),0))),s=Math.min(this.w-16,620),c=Math.min(this.h-16,44+o*13+22),l=Math.round((this.w-s)/2),u=Math.round((this.h-c)/2);Q(t,l,u,s,c,Ip),Q(t,l,u,s,14,jp),$(t,l,u,s,c,`rgba(242,238,225,0.75)`),t.fillStyle=a,t.fillRect(l+5,u+4,2,8),this.text(`FULL LEADERBOARD`,l+12,u+3,{size:8,weight:700,color:X,spacing:2}),n.offline&&this.text(`OFFLINE`,l+s-12,u+3,{size:8,color:Z,align:`right`});let d=u+20,f=l+10;this.font(8,700);for(let e=0;e<r.length;e++){let n=(r[e].id||r[e].name).toUpperCase(),o=this.measure(n,8,700)+14,s=e===i;Q(t,f,d,o,13,s?a:Ip),$(t,f,d,o,13,s?X:`rgba(242,238,225,0.4)`),this.text(n,f+o/2,d+2.5,{size:8,weight:700,color:s?X:Pp,align:`center`}),this.buttons.push({id:`fb-map-${e}`,x:f,y:d,w:o,h:13,label:n}),f+=o+6}let p=r[i],m=u+44,h=c-44-22,g=Math.max(1,Math.floor(h/13)),_=l+12,v=l+s-16;if(p.rows.length===0)n.offline?this.retryChip(l+s/2,m+3):n.loading?this.skeleton(l+s/2,m+12):(this.text(`NO TIMES YET`,l+s/2,m+10,{size:8,weight:700,color:X,align:`center`,spacing:2}),this.text(`BE THE FIRST`,l+s/2,m+22,{size:8,color:Pp,align:`center`}));else for(let e=0;e<g;e++){let r=e+n.scroll;if(r>=p.rows.length)break;let i=p.rows[r],o=m+e*13,s=i.rank===1,c=n.me!==``&&i.username.toUpperCase()===n.me;s?Q(t,_,o,v-_,13,a):c?(t.fillStyle=`rgba(242,238,225,0.1)`,t.fillRect(_,o,v-_,13)):r%2==1&&(t.fillStyle=`rgba(242,238,225,0.045)`,t.fillRect(_,o,v-_,13)),c&&this.selfMark(_+3,o+4,X);let l=o+2.5;this.text(String(i.rank).padStart(2,`0`),_+19,l,{size:8,weight:s?700:400,color:s?X:Pp,align:`right`});let u=i.username.toUpperCase();this.text(u,_+25,l,{size:8,weight:s||c?700:400,color:X}),this.text(qp(i.ms),v,l,{size:8,weight:700,color:X,align:`right`})}if(p.rows.length>g){let e=m,r=g*13;t.fillStyle=Lp,t.fillRect(l+s-8,e,2,r);let i=Math.max(10,Math.round(g/p.rows.length*r)),a=p.rows.length-g,o=e+Math.round(Math.min(n.scroll,a)/a*(r-i));t.fillStyle=`rgba(242,238,225,0.7)`,t.fillRect(l+s-8,o,2,i)}let y=u+c-15;this.text(`A D FLIP · WHEEL SCROLLS · L CLOSES`,l+12,y,{size:8,color:Pp});let b=v-48;Q(t,b,y-4,48,14,Ip),$(t,b,y-4,48,14,`rgba(242,238,225,0.6)`),this.text(`CLOSE`,b+24,y,{size:8,color:X,align:`center`}),this.buttons.push({id:`fullboard-close`,x:b,y:y-4,w:48,h:14,label:`CLOSE`})}pixelArrow(e,t,n){let r=this.ctx;r.fillStyle=X;for(let i=0;i<4;i++){let a=n<0?3+i*2:9-i*2,o=Math.round(t+(9-a)/2);r.fillRect(e+i*2,o,2,a)}}checkerEdge(e,t,n){let r=this.ctx,i=Math.floor(t*2.5*n),a=Math.ceil(this.w/8);for(let t=0;t<a;t++)for(let n=0;n<2;n++)r.fillStyle=((t-i+n)%2+2)%2==0?X:Up,r.fillRect(t*8,e+n*8,8,8)}};function Xp(e){let t=Math.round(Math.abs(e)*3.6),n=e<-.5,r=Math.min(6,1+Math.floor(t/22)),i=(r-1)*22;return{gear:r,reverse:n,frac:Math.max(0,Math.min(1,(t-i)/22)),kmh:t}}var Zp=(e,t)=>t.idle+Math.max(0,Math.min(1,e))*(t.redline-t.idle),Qp=e=>e/60,$p={idle:1e3,redline:7800,fire:2.6,character:{intake:1.18,intakeHz:40,cutoffHz:180,limiter:{wave:`sine`,hz:17,depth:.2},wastegate:null,lift:0,scrub:{hz:40,q:.18,level:.92},thud:{hz:1,level:1}},stack:[{order:1,type:`triangle`,gain:.45},{order:2,type:`triangle`,gain:.34},{order:3,type:`triangle`,gain:.18},{order:4,type:`sine`,gain:.1}]},em=[$p,{idle:850,redline:6600,fire:2,character:{intake:.86,intakeHz:-200,cutoffHz:-120,limiter:{wave:`square`,hz:34,depth:.5},wastegate:{flutter:800,crackle:.09},lift:1,scrub:{hz:-25,q:-.15,level:1.15},thud:{hz:.9,level:1.05}},stack:[{order:.5,type:`triangle`,gain:.2},{order:1,type:`sawtooth`,gain:.4},{order:2,type:`sawtooth`,gain:.22},{order:3,type:`sine`,gain:.08}]},{idle:750,redline:5800,fire:1.8,character:{intake:1.05,intakeHz:-260,cutoffHz:-140,limiter:{wave:`square`,hz:22,depth:.34},wastegate:null,lift:.35,scrub:{hz:-75,q:-.1,level:1.05},thud:{hz:.72,level:1.22}},stack:[{order:.5,type:`sine`,gain:.28},{order:1,type:`sawtooth`,gain:.46},{order:2,type:`sine`,gain:.3},{order:3,type:`triangle`,gain:.16}]}];function tm(e){return em[Math.max(0,Math.min(em.length-1,Math.round(e)))]??$p}var nm=(e,t)=>420+Math.max(0,Math.min(1,e))*550+Math.max(0,Math.min(1,t))*560,rm=(e,t,n)=>Math.max(200,nm(t,n)+e.character.cutoffHz),im=(e,t)=>400+Math.max(0,Math.min(1,e))*380+Math.max(0,Math.min(1,t))*160,am=(e,t,n)=>Math.max(220,im(t,n)+e.character.intakeHz),om=(e,t)=>Qp(e)*t.fire,sm=(e,t)=>.032+Math.abs(t)*.03+Math.min(1,e/130)*.016,cm=e=>.1+Math.max(0,Math.min(1,e))*.12,lm=(e,t)=>560+Math.max(0,Math.min(1,e/6))*320+Math.min(120,t*.7),um=e=>1.1+Math.max(0,Math.min(1,e/6))*1.1,dm=(e,t,n)=>Math.max(420,lm(t,n)+e.character.scrub.hz),fm=(e,t)=>Math.max(1,Math.min(2.4,um(t)+e.character.scrub.q)),pm=(e,t,n,r,i,a)=>a==null?{k:`tone`,at:e,f:t,dur:n,type:r,gain:i}:{k:`tone`,at:e,f:t,to:a,dur:n,type:r,gain:i},mm=(e,t,n,r,i,a,o)=>a==null?{k:`noise`,at:e,centre:t,q:n,dur:r,gain:i,rate:o}:{k:`noise`,at:e,centre:t,to:a,q:n,dur:r,gain:i,rate:o};function hm(e,t=0){let n=Math.max(0,Math.min(1,e)),r=tm(t).character.thud,i=[pm(0,130*r.hz,.22+(1-r.hz)*.08,`triangle`,Math.min(.34,(.1+n*.26)*r.level),40*r.hz),mm(0,620+n*420,.9,.1,.06+n*.1),mm(0,3200,.7,.035,.035+n*.045)];return n>.25&&(i.push(mm(.01,2400,.6,.12+n*.2,.1*n,1200)),i.push(mm(.07,1700,.7,.1+n*.16,.06*n,900,.8))),i}function gm(e){let t=tm(e).character;if(t.lift<=0)return[];let n=t.wastegate?t.wastegate.flutter:900,r=[mm(0,n,1.4,.09,.11*t.lift,n*.55),mm(.045,n*.6,1.1,.07,.07*t.lift,n*.33,.9)];return t.wastegate&&(r.push(mm(.1,n*2.1,2.2,.03,t.wastegate.crackle)),r.push(mm(.19,n*1.7,2.4,.028,t.wastegate.crackle*.8)),r.push(mm(.3,n*2.4,2.6,.025,t.wastegate.crackle*.62))),r}function _m(e){let t=tm(e).character;if(t.lift<=0)return[];let n=t.wastegate?t.wastegate.flutter*.45:420;return[mm(0,n,1.6,.06+.02*t.lift,.05*t.lift,n*.62,.85)]}var vm={name:`PEARL DRIFT`,events:[pm(0,1318.5,.9,`sine`,.1),pm(0,2637,.55,`sine`,.038),pm(0,3730,.35,`sine`,.026),pm(0,660,.28,`sine`,.062,990),mm(0,6e3,.8,.45,.026,9e3)]},ym={name:`THUNDERCLAP`,events:[pm(0,1800,.06,`square`,.055,1200),pm(.01,420,.28,`square`,.1,90),pm(0,150,.24,`triangle`,.14,48),mm(.005,3500,.7,.3,.085,400)]},bm={name:`TUNNEL`,events:[pm(0,400,.35,`sine`,.11,1500),pm(.002,404,.35,`sine`,.062,1516),mm(0,600,1.2,.38,.082,2400)]},xm=[pm(0,1400,.12,`sine`,.09,180),pm(0,120,.14,`triangle`,.07,58),mm(0,1800,2,.05,.06)],Sm=[vm,ym,bm];function Cm(e){return Sm.find(t=>t.name===e)??{name:e||`POWER`,events:[pm(0,520,.09,`square`,.06,780),pm(.09,780,.14,`square`,.045,1040)]}}var wm=class{ctx=null;master;pump;filter;engGain;stack=[];limiterLfo;limiterDepth;voice=tm(0);voiceOf=-1;lastLoad=0;nextFlutter=0;nextBurble=0;musicGain=null;squeal;squealBp;hiss;hissBp;noiseBuf=null;lastGear=1;lastFrac=0;muted=(()=>{try{return localStorage.getItem(`sprite-drift:muted`)===`1`}catch{return!1}})();get context(){return this.ctx}get musicBus(){return this.musicGain}platformMuted=!1;setPlatformMuted(e){this.platformMuted=e;let t=this.ctx;t&&(this.master.gain.cancelScheduledValues(t.currentTime),this.master.gain.setValueAtTime(e||this.muted?0:.55,t.currentTime),this.musicGain?.gain.setValueAtTime(e?0:.55,t.currentTime))}wake(){this.ctx&&this.ctx.state===`suspended`&&this.ctx.resume().catch(()=>{})}start(){if(this.ctx){this.ctx.resume();return}let e=new(window.AudioContext||window.webkitAudioContext);this.ctx=e,this.master=e.createGain(),this.master.gain.value=this.muted||this.platformMuted?0:.55,this.pump=e.createDynamicsCompressor(),this.pump.threshold.value=-16,this.pump.knee.value=10,this.pump.ratio.value=3,this.pump.attack.value=.004,this.pump.release.value=.18,this.master.connect(this.pump).connect(e.destination),this.musicGain=e.createGain(),this.musicGain.gain.value=this.platformMuted?0:.55,this.musicGain.connect(this.pump),this.filter=e.createBiquadFilter(),this.filter.type=`lowpass`,this.filter.frequency.value=rm(tm(0),0,0),this.filter.Q.value=1.1,this.engGain=e.createGain(),this.engGain.gain.value=0,this.filter.connect(this.engGain).connect(this.master),this.limiterLfo=e.createOscillator(),this.limiterLfo.type=`square`,this.limiterLfo.frequency.value=28,this.limiterDepth=e.createGain(),this.limiterDepth.gain.value=0,this.limiterLfo.connect(this.limiterDepth).connect(this.engGain.gain),this.limiterLfo.start(),this.buildEngine(0);let t=e.sampleRate*2,n=e.createBuffer(1,t,e.sampleRate),r=n.getChannelData(0);for(let e=0;e<t;e++)r[e]=Math.random()*2-1;this.noiseBuf=n;let i=e.createBufferSource();i.buffer=n,i.loop=!0,this.hissBp=e.createBiquadFilter(),this.hissBp.type=`bandpass`,this.hissBp.frequency.value=am(this.voice,0,0),this.hissBp.Q.value=1.1,this.hiss=e.createGain(),this.hiss.gain.value=0,i.connect(this.hissBp).connect(this.hiss).connect(this.master),this.squealBp=e.createBiquadFilter(),this.squealBp.type=`bandpass`,this.squealBp.frequency.value=dm(this.voice,0,0),this.squealBp.Q.value=fm(this.voice,0),this.squeal=e.createGain(),this.squeal.gain.value=0,i.connect(this.squealBp).connect(this.squeal).connect(this.master),i.start(),addEventListener(`keydown`,e=>{e.code===`KeyN`&&!e.repeat&&this.toggleMute()})}toggleMute(){this.muted=!this.muted;try{localStorage.setItem(`sprite-drift:muted`,this.muted?`1`:`0`)}catch{}let e=this.ctx;return e&&this.master.gain.setTargetAtTime(this.muted||this.platformMuted?0:.55,e.currentTime,.05),this.muted}play(e){let t=this.ctx;if(!t||this.muted||this.platformMuted)return;let n=t.currentTime;for(let r of e){let e=n+r.at,i=t.createGain();if(i.gain.setValueAtTime(1e-4,e),i.gain.linearRampToValueAtTime(r.gain,e+Math.min(.006,r.dur*.3)),i.gain.exponentialRampToValueAtTime(8e-4,e+r.dur),i.connect(this.master),r.k===`tone`){let n=t.createOscillator();n.type=r.type,n.frequency.setValueAtTime(r.f,e),r.to!=null&&n.frequency.exponentialRampToValueAtTime(r.to,e+r.dur),n.connect(i),n.start(e),n.stop(e+r.dur+.02);continue}if(!this.noiseBuf){i.disconnect();continue}let a=t.createBufferSource();a.buffer=this.noiseBuf,a.loop=!0,a.playbackRate.value=r.rate??1;let o=t.createBiquadFilter();o.type=`bandpass`,o.Q.value=r.q,o.frequency.setValueAtTime(r.centre,e),r.to!=null&&o.frequency.exponentialRampToValueAtTime(r.to,e+r.dur),a.connect(o).connect(i),a.start(e),a.stop(e+r.dur+.02)}}impact(e){this.play(hm(e,this.voiceOf))}power(e){this.play(Cm(e).events)}powerLand(){this.play(xm)}get levels(){return{master:this.master?this.master.gain.value:0,engine:this.engGain?this.engGain.gain.value:0,hiss:this.hiss?this.hiss.gain.value:0,squeal:this.squeal?this.squeal.gain.value:0}}get engineState(){return{gear:this.lastGear,frac:this.lastFrac,base:Qp(Zp(this.lastFrac,this.voice)),cutoff:this.filter?this.filter.frequency.value:0,limiter:this.limiterDepth?this.limiterDepth.gain.value:0}}buildEngine(e){this.ctx&&(this.teardownStack(),this.voice=tm(e),this.voiceOf=e,this.limiterLfo&&(this.limiterLfo.type=this.voice.character.limiter.wave,this.limiterLfo.frequency.value=this.voice.character.limiter.hz),this.lastLoad=0,this.buildStack())}buildStack(){let e=this.ctx;if(e)for(let t of this.voice.stack){let n=e.createOscillator();n.type=t.type,n.frequency.value=om(Zp(0,this.voice),this.voice)*t.order,n.detune.value=(Math.random()*2-1)*4;let r=e.createGain();r.gain.value=t.gain,n.connect(r).connect(this.filter),n.start(),this.stack.push({osc:n,gain:r,spec:t})}}teardownStack(){for(let e of this.stack){try{e.osc.stop()}catch{}e.osc.disconnect(),e.gain.disconnect()}this.stack.length=0}update(e,t,n){if(!this.ctx)return;let r=this.ctx.currentTime;e.variant!==this.voiceOf&&this.buildEngine(e.variant);let i=Xp(e.speed),{reverse:a,kmh:o}=i,s=a?Math.min(1,o/14):i.frac;this.lastFrac=s,this.lastGear=i.gear;let c=n?0:Math.min(1,Math.abs(t)),l=this.voice.character,u=Zp(s,this.voice);for(let e of this.stack)e.osc.frequency.setTargetAtTime(om(u,this.voice)*e.spec.order,r,.05);this.filter.frequency.setTargetAtTime(rm(this.voice,s,c),r,.08);let d=n?0:sm(o,t);this.engGain.gain.setTargetAtTime(d,r,.08),this.hissBp.frequency.setTargetAtTime(am(this.voice,s,c),r,.08),this.hiss.gain.setTargetAtTime(n?0:d*cm(c)*l.intake,r,.08);let f=!n&&!a&&s>.94&&c>.55;this.limiterDepth.gain.setTargetAtTime(f?d*l.limiter.depth:0,r,.02),!n&&l.lift>0&&c<=.2&&this.lastLoad>.45&&o>3&&r>this.nextFlutter&&(this.nextFlutter=r+.4,this.play(gm(this.voiceOf))),!n&&l.lift>0&&c<=.15&&o>18&&r>this.nextBurble&&(this.nextBurble=r+.3+Math.random()*.55,this.play(_m(this.voiceOf))),this.lastLoad=c;let p=Math.max(0,e.slip),m=n||!e.onRoad?0:Math.min(.05,Math.min(1,p/6)**1.3*Math.min(1,o/25)*.05*l.scrub.level);this.squeal.gain.setTargetAtTime(m,r,m>0?.05:.12),this.squealBp.frequency.setTargetAtTime(dm(this.voice,p,o),r,.04),this.squealBp.Q.setTargetAtTime(fm(this.voice,p),r,.06)}},Tm=$f(),Em=(e,t)=>Object.hasOwn(Tm,e)&&Tm[e]===(t??Lf(e)),Dm=(e,t)=>Object.fromEntries(Object.entries(e).filter(([e])=>Em(e,t?.[e]))),Om=(e,t)=>t?.ghost&&Em(e,t.ghost.layout??t.layout)?t.ghost:null,km=`pixel-drift:pending-laps`,Am=`pixel-drift:session-token`,jm=()=>localStorage,Mm=null,Nm=e=>{Mm=e;try{e?jm()?.setItem(Am,e):jm()?.removeItem(Am)}catch{}};try{Mm=jm()?.getItem(Am)??null}catch{}function Pm(){try{let e=localStorage.getItem(km),t=e?JSON.parse(e):[];return Array.isArray(t)?t:[]}catch{return[]}}function Fm(e){try{localStorage.setItem(km,JSON.stringify(e.slice(-8)))}catch{}}var Im=/^[a-z0-9_]{3,16}$/,Lm=8,Rm=1e3,zm=`cannot reach the server`;function Bm(e,t){switch(e){case 400:return t===`invalid_username`?`username must be 3-16 chars: a-z, 0-9, _`:t===`invalid_password`?`password must be at least 8 characters`:`invalid input`;case 401:return`wrong username or password`;case 403:return t===`human_check_failed`?`human check failed — try again`:`not allowed`;case 409:return`that username is taken`;case 429:return`too many attempts, wait a minute`;default:return`server error, try again`}}var Vm=!1,Hm=[`drift.lucasian.tech`,`drift.iammridul.me`,`iammridul.me`,`devdrift.lucasian.tech`,`localhost`,`127.0.0.1`].includes(location.hostname)?``:`https://drift.lucasian.tech`;function Um(e,t){let n=new Headers(t.headers);return Mm&&n.set(`Authorization`,`Bearer ${Mm}`),fetch(`${Hm}${e}`,{...t,headers:n,credentials:Hm?`include`:`same-origin`})}async function Wm(e,t,n){if(Vm)return{ok:!1,status:0};try{let r=await Um(e,{method:t,headers:n===void 0?void 0:{"Content-Type":`application/json`},body:n===void 0?void 0:JSON.stringify(n)});if(r.status===204)return{ok:!0,status:204};let i;try{i=await r.json()}catch{}return r.status===404&&i===void 0&&e.startsWith(`/api/`)?(Vm=!0,{ok:!1,status:0}):{ok:r.ok,status:r.status,body:i}}catch{return{ok:!1,status:0}}}var Gm={user:null,map:`coast`,times:[],features:null,bests:null,ghost:null,offline:!1,busy:!1,get loading(){return this.busy&&this.times.length===0},rearm(){Vm=!1},async refresh(e){this.busy=!0;let t=e??this.map,n=t===this.map;this.map=t;let r=!1,i=null,a=n?this.times:[],o=null,s=await Wm(`/api/me`,`GET`);s.status===0||s.status>=500?r=!0:s.ok&&(i=s.body?.user??null,o=s.body?.bests?Dm(s.body.bests,s.body.layouts):null);let c=await Wm(`/api/times?map=${encodeURIComponent(t)}`,`GET`);if(c.status===0||c.status>=500)r=!0;else if(c.ok){let e=Em(t,c.body?.layout);a=e?c.body?.times??[]:[],this.ghost=e?Om(t,c.body):null,this.features=c.body?.features??s.body?.features??this.features}else s.ok&&(this.features=s.body?.features??this.features,this.ghost=null);this.user=i,this.times=a,this.bests=i?o:null,this.offline=r,this.busy=!1},async fetchAllBoards(){let e=await Wm(`/api/times?map=all`,`GET`);return e.status===0||e.status>=500||!e.ok?null:e.body?.all?Dm(e.body.all,e.body.layouts):null},async login(e,t){return Km(`/api/login`,e,t)},async signup(e,t,n){return Km(`/api/signup`,e,t,n)},async logout(){this.busy=!0;let e=await Wm(`/api/logout`,`POST`);return this.busy=!1,e.ok?(Nm(null),this.user=null,this.bests=null,{ok:!0}):{ok:!1,error:zm}},async adminDeleteTime(e,t){return this.adminPost(`/api/admin/delete-time`,{map:e,username:t})},async adminClearMap(e){return this.adminPost(`/api/admin/clear-map`,{map:e})},async adminPost(e,t){let n=await Wm(e,`POST`,t);return n.status===401&&(this.user=null),n.ok?(this.times=Em(t.map,n.body?.layout)?n.body?.times??[]:[],this.ghost=null,{ok:!0,removed:n.body?.removed}):{ok:!1,error:n.status===403?`admin only`:`request failed`}},async submitLap(e,t,n,r){if(!this.user)return{ok:!1,error:`sign in to save times`};if(!Number.isInteger(e)||e<Rm||e>18e5)return{ok:!1,error:`lap time out of range`};let i=n??this.map,a=this.user.username,o=e-(r?.driftBonusMs??0),s=this.times.find(e=>e.username===a)?.ms,c=r?.proof??void 0,l={ms:e,trace:t,map:i,layout:Tm[i],car:r?.car,variant:r?.variant,proof:c},u=await Wm(`/api/times`,`POST`,l);if(!u.ok)return u.status===401&&(this.user=null),u.status===0||u.status===401||u.status>=500?(Fm([...Pm(),l]),{ok:!1,error:`LAP NOT SAVED · WILL RETRY`}):{ok:!1,error:`LAP NOT SAVED · ${(typeof u.body?.reason==`string`?u.body.reason:`lap not saved`).toUpperCase()}`};let d=Em(i,u.body?.layout)?u.body?.times??[]:[];return this.applySavedLap(i,u.body),{ok:!0,rank:d.find(e=>e.username===a&&e.ms===o)?.rank,improved:s===void 0||o<s}},applySavedLap(e,t){if(!t||(t.bests&&(this.bests=Dm(t.bests,t.layouts)),e!==this.map))return;let n=Em(e,t.layout);this.times=n?t.times??this.times:[],this.features=t.features??this.features,this.ghost=n?Om(e,t):null},async flushPending(){if(!this.user)return 0;let e=Pm();if(!e.length)return 0;let t=[],n=0;for(let r of e){let e=await Wm(`/api/times`,`POST`,r);e.ok?(n++,this.applySavedLap(r.map,e.body),t.push(r)):(e.status===401&&(this.user=null),e.status===0||e.status===401||e.status>=500||t.push(r))}let r=new Set(t.map(e=>JSON.stringify(e)));return Fm(Pm().filter(e=>!r.has(JSON.stringify(e)))),n}};async function Km(e,t,n,r){if(!Im.test(t))return{ok:!1,error:`username must be 3-16 chars: a-z, 0-9, _`};if(n.length<Lm)return{ok:!1,error:`password must be at least 8 characters`};Gm.busy=!0;let i=await Wm(e,`POST`,{username:t,password:n,...r?{turnstileToken:r}:{}});return Gm.busy=!1,i.ok?(Nm(i.body?.token??null),Gm.user=i.body?.user??null,Gm.offline=!1,Gm.refresh(Gm.map),{ok:!0}):{ok:!1,error:i.status===0?zm:Bm(i.status,i.body?.error)}}var qm=(e,t)=>`pixel-drift:best:${e}:${t}`;function Jm(e,t){let n=[qm(e,t)];return t===Rf(e)&&n.push(`pixel-drift:best:${e}`,`sprite-drift:best:${e}`),n}function Ym(e,t,n,r){for(let i of Jm(t,n)){let t=Number(e.getItem(i));if(Number.isFinite(t)&&t>0&&t*1e3>=r)return t}return 0}var Xm=20;function Zm(e,t){let n=-Math.sin(e.heading),r=-Math.cos(e.heading),i=Math.cos(e.heading),a=-Math.sin(e.heading),o=Math.floor(t/2),s=t%2==0?-1:1,c=2.2+o*5.4,l=s*2.5;return{x:e.x-n*c+i*l,z:e.z-r*c+a*l}}function Qm(e){let t=document.createElement(`canvas`);t.width=128,t.height=24;let n=t.getContext(`2d`);n.fillStyle=`rgba(18,20,24,0.82)`,n.fillRect(0,0,128,24),n.fillStyle=`#f2eee1`,n.fillRect(0,21,128,2),n.font=`bold 14px monospace`,n.textAlign=`center`,n.textBaseline=`middle`,n.fillText(e.toUpperCase().slice(0,12),64,11);let i=new Wi(t);i.magFilter=r,i.minFilter=r,i.colorSpace=Re;let a=new $r(new zr({map:i,transparent:!0,depthWrite:!1,toneMapped:!1}));return a.scale.set(3.2,.6,1),a.position.y=1.55,a}var $m=class{room=``;map=`coast`;full=!1;reconnecting=!1;cap=0;onDisconnect;attempt=0;blink=!1;id=``;connected=!1;count=0;place=0;best=null;topLap=0;finished=!1;winner=null;lapsToFinish=3;myBest=0;myLap=0;finalStandings=[];notice=``;noticeUntil=0;onWelcome;onRoomChange;racing=!1;roomError=``;onFinish;onRematch;onStart;onMap;pendingStart=null;ws=null;scene=null;start={x:0,z:0,heading:0};remotes=new Map;nameOf(e){return this.known.get(e)??`RACER`}peerLaps(){return[...this.remotes.entries()].map(([e,t])=>({id:e,best:t.best||(t.laps.length?Math.min(...t.laps):0)})).filter(e=>e.best>0)}remoteBodies(){let e=[];for(let[t,n]of this.remotes)e.push({id:t,x:n.group.position.x,z:n.group.position.z});return e}known=new Map;peerNames(){return[...this.known.values()]}sendIn=0;retry=null;closed=!0;wantStart=!1;inviting=!1;connect(e,t,n,r=`coast`,i=!1){this.room=e.toUpperCase(),this.map=r,this.scene=t,this.start=n,this.closed=!1,this.inviting=i,this.open()}async open(){if(this.closed||!this.room)return;let e=++this.attempt,t=await Wm(`/api/rooms`,`POST`,{room:this.room,map:this.map,...this.inviting&&{invite:!0}});if(this.closed||e!==this.attempt)return;if(!t.ok||!t.body?.ticket){this.inviting?this.rejectInvite(t.body?.error):this.scheduleRetry();return}if(this.inviting&&this.onMap&&t.body.map!==this.map){this.onMap(t.body.map);return}let n=new URL(`/api/ws`,Hm||location.origin);n.protocol===`https:`&&(n.protocol=`wss:`),n.protocol===`http:`&&(n.protocol=`ws:`),n.searchParams.set(`room`,this.room),n.searchParams.set(`map`,this.map),n.searchParams.set(`ticket`,t.body.ticket);let r;try{r=new WebSocket(n.toString())}catch{this.scheduleRetry();return}this.ws=r,r.onopen=()=>{this.sendIn=0},r.onmessage=e=>{let t;try{t=JSON.parse(String(e.data))}catch{return}this.handle(t),this.onRoomChange?.()},r.onclose=e=>{this.ws===r&&(this.full=e.code===4005,this.connected=!1,this.racing=!1,this.id=``,this.count=0,this.cap=0,this.place=0,this.finished=!1,this.winner=null,this.myBest=0,this.myLap=0,this.finalStandings=[],this.notice=``,this.known.clear(),this.clearRemotes(),this.ws===r&&(this.ws=null),this.onDisconnect?.(),this.inviting?this.rejectInvite(e.reason):this.full||this.scheduleRetry())},r.onerror=()=>{}}rejectInvite(e){this.roomError=e===`room_full`?`ROOM FULL`:e===`race_in_progress`?`RACE STARTED`:e===`room_gone`?`ROOM CLOSED`:`JOIN FAILED`}scheduleRetry(){this.closed||this.retry||(this.reconnecting=!0,this.retry=setTimeout(()=>{this.retry=null,this.open()},1800))}handle(e){if(e.t===`welcome`){this.inviting=!1,this.connected=!0,this.full=!1,this.reconnecting=!1,this.map=String(e.map||this.map),this.id=typeof e.id==`string`?e.id:``,this.count=Number(e.count)||1,this.cap=Number(e.cap)||this.cap,this.racing=!!e.racing,this.myLap=0,this.best=e.best??null,this.winner=e.winner??null,this.setFinished(!!e.finished),this.lapsToFinish=Number(e.laps)||3,this.known.clear();let t=Array.isArray(e.racers)?e.racers:[];for(let e of t)e&&typeof e.id==`string`&&e.id!==this.id&&this.known.set(e.id,String(e.name||`RACER`));this.onWelcome?.(Number(e.slot)||0),e.finished&&(this.finalStandings=(Array.isArray(e.standings)?e.standings:t).filter(e=>e&&typeof e.id==`string`).map(e=>({name:String(e.name||`RACER`),best:Number(e.best)||0,lap:Number(e.lap)||0})));let n=this.wantStart;this.wantStart=!1;let r=Number(e.startIn)||0;this.finished||(r>0?this.emitStart(r):e.racing?this.emitStart(0):n&&this.startRace())}else if(e.t===`states`){let t=Array.isArray(e.racers)?e.racers:[];this.count=Number(e.count)||t.length,this.cap=Number(e.cap)||this.cap,this.racing=!!e.racing,this.topLap=t.reduce((e,t)=>Math.max(e,Math.round(Number(t.lap)||0)),0),this.best=e.best??null,this.lapsToFinish=Number(e.laps)||this.lapsToFinish,e.winner&&(this.winner=e.winner),this.setFinished(!!e.finished);let n=new Set;for(let e of t){if(!e||typeof e.id!=`string`||!Number.isFinite(e.x)||!Number.isFinite(e.z))continue;if(n.add(e.id),e.id===this.id){this.place=Number(e.place)||0,this.myBest=Number(e.best)||0,this.myLap=Number(e.lap)||0;continue}let t=String(e.name||`RACER`);this.known.has(e.id)||this.announce(`${t} JOINED`),this.known.set(e.id,t),this.upsert(e)}for(let e of[...this.remotes.keys()])!n.has(e)&&this.id&&(this.known.delete(e),this.remove(e))}else if(e.t===`left`&&typeof e.id==`string`){this.count=Number(e.count)||this.count;let t=this.known.get(e.id)??(typeof e.name==`string`?e.name:``);t&&this.announce(`${t} LEFT`),this.known.delete(e.id),this.remove(e.id)}else if(e.t===`lap`){let t=String(e.id),n=this.remotes.get(t),r=this.known.get(t)??(typeof e.name==`string`?e.name:`RACER`),i=Number(e.ms);if(t===this.id&&(this.myLap=Number(e.lap)||this.myLap),e.valid!==!1){if(n&&Number.isFinite(i)){n.laps.push(i);let t=Number(e.bestLap)||i;(!n.best||t<n.best)&&(n.best=t)}}else{let t=typeof e.reason==`string`?e.reason:`invalid`;t===`off_track`?this.announce(`${r} LAP VOID — OFF TRACK`):t!==`lap_order`&&this.announce(`${r} LAP VOID`)}this.best=e.best??null}else if(e.t===`start`)this.racing=!0,this.wantStart=!1,this.emitStart(Number(e.ms)||0);else if(e.t===`map`&&typeof e.map==`string`){if(e.map===this.map)return;this.map=e.map,this.onMap?.(this.map)}else if(e.t===`finish`){this.winner=e.winner??null,this.lapsToFinish=Number(e.laps)||this.lapsToFinish;let t=Array.isArray(e.standings)?e.standings:[];this.finalStandings=t.filter(e=>e&&typeof e.id==`string`).map(e=>({name:String(e.name||`RACER`),best:Number(e.best)||0,lap:Number(e.lap)||0})),this.setFinished(!0)}else if(e.t===`rematch`){this.lapsToFinish=Number(e.laps)||this.lapsToFinish,this.winner=null,this.myBest=0,this.myLap=0,this.finalStandings=[],this.wantStart=!1;for(let e of this.remotes.values())e.laps.length=0,e.best=0;this.finished=!1,this.onRematch?.()}}setFinished(e){e!==this.finished&&(this.finished=e,e&&this.onFinish?.())}emitStart(e){this.onStart?this.onStart(e):this.pendingStart=e}takeStart(){let e=this.pendingStart;return this.pendingStart=null,e}upsert(e){if(!this.scene)return;let t=this.remotes.get(e.id);if(!t){let n=new Tn,r=ef(e.variant??0);r.rotation.y=Math.PI,n.add(r),n.add(Qm(e.name||`RACER`)),n.name=`remote-`+e.id,this.scene.add(n),t={group:n,variant:e.variant??0,target:new W(e.x,e.y??0,e.z),targetHeading:e.h,heading:e.h,laps:[],best:0},n.position.copy(t.target),n.rotation.y=e.h,this.remotes.set(e.id,t)}if(t){if(t.variant!==(e.variant??0)){let n=t.group.children[0];this.dispose(n),t.group.remove(n);let r=ef(e.variant??0);r.rotation.y=Math.PI,t.group.add(r),t.group.children.splice(t.group.children.indexOf(r),1),t.group.children.unshift(r),t.variant=e.variant??0}t.target.set(e.x,e.y??0,e.z),t.targetHeading=e.h,Number.isFinite(e.best)&&Number(e.best)>0&&(t.best=Number(e.best))}}dispose(e){e.traverse(e=>{let t=e;t.geometry?.dispose();let n=Array.isArray(t.material)?t.material:t.material?[t.material]:[];for(let e of n)e.map?.dispose(),e.dispose()})}remove(e){let t=this.remotes.get(e);t&&this.scene&&(this.scene.remove(t.group),this.dispose(t.group),this.remotes.delete(e))}announce(e){this.notice=e,this.noticeUntil=performance.now()/1e3+3}clearRemotes(){for(let e of[...this.remotes.keys()])this.remove(e)}switchMap(e){if(this.connected&&this.ws)try{this.ws.send(JSON.stringify({t:`map`,map:e}))}catch{}}startRace(){this.finished?this.resetRace():(this.wantStart=!0,this.sendStart())}sendStart(){if(this.connected&&this.ws)try{this.ws.send(JSON.stringify({t:`start`}))}catch{}}markBlink(){this.blink=!0}sendLap(e,t,n){if(this.connected&&this.ws)try{this.ws.send(JSON.stringify({t:`lap`,ms:e,lap:t,clean:n}))}catch{}}resetRace(e=!1){if(this.connected&&this.ws)try{this.ws.send(JSON.stringify({t:`reset`,...e&&{lobby:!0}}))}catch{}}update(e,t){for(let t of this.remotes.values()){let n=1-Math.exp(-e*11);t.group.position.x+=(t.target.x-t.group.position.x)*n,t.group.position.y+=(t.target.y-t.group.position.y)*n,t.group.position.z+=(t.target.z-t.group.position.z)*n;let r=t.targetHeading-t.heading;r=Math.atan2(Math.sin(r),Math.cos(r)),t.heading+=r*n,t.group.rotation.y=t.heading}if(t&&this.connected&&this.ws&&(this.sendIn-=e,!(this.sendIn>0))){this.sendIn=1/Xm;try{this.ws.send(JSON.stringify({t:`state`,x:t.x,z:t.z,h:t.heading,sp:t.speed,u:t.u,lap:t.lap,variant:t.variant,y:t.groundY,...this.blink?{e:`blink`}:{}})),this.blink=!1}catch{}}}disconnect(){if(this.closed=!0,this.attempt++,this.wantStart=!1,this.retry&&=(clearTimeout(this.retry),null),this.connected=!1,this.reconnecting=!1,this.id=``,this.count=0,this.cap=0,this.place=0,this.finished=!1,this.winner=null,this.myBest=0,this.myLap=0,this.finalStandings=[],this.notice=``,this.known.clear(),this.clearRemotes(),this.ws){let e=this.ws;this.ws=null;try{e.close()}catch{}}}},eh=`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`;function th(e){return e.length===4&&[...e].every(e=>`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`.includes(e))}function nh(e,t){let n=e.trim(),r=n.toUpperCase();if(th(r))return r;try{let e=new URL(n);if(e.protocol!==`https:`&&e.protocol!==`http:`||e.origin!==t)return null;let r=e.searchParams.get(`room`)?.toUpperCase()??``;return th(r)?r:null}catch{return null}}function rh(e,t,n){let r=new URL(e);return r.search=``,r.hash=``,r.searchParams.set(`room`,t),r.searchParams.set(`map`,n),r}function ih(){let e=``;for(let t=0;t<4;t++)e+=eh[Math.random()*32|0];return e}var ah=new WeakMap;function oh(e,...t){if(e.length+t.length>2e3){let t=0;for(let n=0;n<e.length;n++){let r=e[n];(n%2==0||n===e.length-1||r.e||e[n+1]?.e===`blink`)&&(e[t++]=r)}e.length=t,ah.set(e,(ah.get(e)??200)*2)}e.length+t.length<=2e3&&e.push(...t)}function sh(e,t){oh(e,t)}function ch(e,t,n,r,i,a){let o=ah.get(e)??200;t>18e5||t-(e.at(-1)?.t??-1/0)<o||sh(e,{x:+n.toFixed(2),z:+r.toFixed(2),h:+i.toFixed(2),s:+a.toFixed(2),t})}function lh(e,t,n){if(t.t>18e5)return;let r=e[e.length-1],i={...n,e:`blink`};!r||r.x!==t.x||r.z!==t.z?oh(e,t,i):oh(e,i)}var uh=.38,dh=class{p;light;ringMat;ring;arrivalMat;arrival;orbs;orbMeshes=[];boltMat;bolts;boltSegs=[];boltTimer=0;glowOn=!1;bodyMats=[];bodyOn=!1;constructor(e,t){this.p=tf[t]??tf[0];let n=e.children[0];n&&n.traverse(e=>{let t=e;if(!t.isMesh)return;let n=Array.isArray(t.material)?t.material:[t.material];for(let e of n)e&&this.bodyMats.push(e)});let r=_f(e,this.p.color);this.ringMat=r.ringMat,this.ring=r.ring,this.arrivalMat=r.arrivalMat,this.arrival=r.arrival,this.light=r.light,this.boltMat=r.boltMat,this.bolts=r.bolts,this.boltSegs=r.boltSegs,this.orbs=r.orbs,this.orbMeshes=r.orbMeshes}update(e,t,n){let r=performance.now()*.001,i=Math.max(0,Math.min(1,n/uh)),a=t||i>0;if(a!==this.bodyOn){this.bodyOn=a;for(let e of this.bodyMats)e.opacity=a?.8:.4}this.light.color.setHex(this.p.color),this.light.intensity=(t?4.6+Math.sin(r*34)*1.9:0)+5*i,this.p.blink&&(this.ringMat.color.setHex(ff.hot),this.arrivalMat.color.setHex(ff.hot),this.light.color.setHex(ff.amber));let o=t?.52+Math.sin(r*16)*.16:0;this.ringMat.opacity=i>0?Math.max(o,.95*i):o,this.ring.scale.setScalar(i>0?.5+(1-i)*1.5:t?1.3+Math.sin(r*9)*.14:1);let s=this.p.blink&&i>0?i:0;if(this.arrival.visible=s>0,s>0&&(this.arrivalMat.opacity=.95*s,this.arrival.scale.setScalar(.15+(1-s)*2.9)),this.bolts.visible=t&&!!this.p.zap,this.orbs.visible=t&&!!this.p.orbs,this.orbs.visible)for(let e=0;e<this.orbMeshes.length;e++){let t=r*2.2+e/this.orbMeshes.length*Math.PI*2,n=1.75+Math.sin(r*3+e*2)*.14,i=this.orbMeshes[e];i.position.set(Math.cos(t)*n,.86+Math.sin(r*4+e)*.22,Math.sin(t)*n),i.rotation.set(r*1.7+e,r*2.1+e,0),i.visible=!0}this.setGlow(t||i>0),this.boltTimer-=e,this.bolts.visible&&this.boltTimer<=0&&(this.boltTimer=.045,gf(this.boltSegs,r),this.boltMat.opacity=.65+Math.random()*.35,this.boltMat.color.setHex(Math.random()>.35?16773258:16769354)),!t&&i===0&&(this.bolts.visible=!1)}setGlow(e){if(e===this.glowOn)return;this.glowOn=e;let t=this.ring.parent?.getObjectByName(`body`);if(!t)return;let n=Array.isArray(t.material)?t.material:[t.material];for(let t of n){let n=t;n.emissive&&(n.emissive.setHex(e?this.p.color:0),n.emissiveIntensity=e?this.p.zap?.45:.3:0)}}};function fh(e){if(!Array.isArray(e))return[];let t=[];for(let n of e){if(Array.isArray(n)){let[e,r,i,a,o]=n;Number.isFinite(e)&&Number.isFinite(r)&&Number.isFinite(i)&&t.push({x:e,z:r,t:i,h:Number.isFinite(a)?a:null,e:o===`blink`||o===`power`?o:void 0});continue}let e=n;e&&Number.isFinite(e.x)&&Number.isFinite(e.z)&&Number.isFinite(e.t)&&t.push({x:e.x,z:e.z,t:e.t,h:Number.isFinite(e.h)?e.h:null,e:e.e})}return t}var ph=(e,t)=>Math.atan2(-(t.x-e.x),-(t.z-e.z)),mh=(e,t,n)=>{let r=t-e;for(;r>Math.PI;)r-=Math.PI*2;for(;r<-Math.PI;)r+=Math.PI*2;return e+r*n},hh=(e,t,n,r,i)=>e.h!==null&&t.h!==null?mh(e.h,t.h,n):e.h===null?t.h===null?i?.(r.x,r.z)??ph(e,t):t.h:e.h;function gh(e,t,n){let r=fh(e);if(r.length===0)return null;if(!Number.isFinite(t)||r.length===1)return{x:r[0].x,z:r[0].z,heading:n?.(r[0].x,r[0].z)??0};let i=r[0];if(t<i.t)return{x:i.x,z:i.z,heading:hh(r[0],r[1],0,r[0],n)};for(let e=1;e<r.length;e++){let i=r[e];if(t>=i.t)continue;let a=r[e-1];if(i.e===`blink`)return{x:a.x,z:a.z,heading:hh(r[e-2]??a,a,1,a,n)};let o=i.t-a.t,s=o>0?(t-a.t)/o:1,c=a.x+(i.x-a.x)*s,l=a.z+(i.z-a.z)*s;return{x:c,z:l,heading:hh(a,i,s,{x:c,z:l,t,h:null},n)}}let a=r[r.length-1];return{x:a.x,z:a.z,heading:hh(r[r.length-2],a,1,a,n)}}function _h(e){return fh(e).filter(e=>e.e).map(e=>({t:e.t,e:e.e}))}function vh(e=0){let t=ef(Number.isInteger(e)&&e>=0&&e<Qd?e:0);t.rotation.y=Math.PI;let n=new Tn;n.name=`ghost`,n.add(t);let r=new Set;n.traverse(e=>{let t=e;if(!t.isMesh)return;t.castShadow=!1,t.receiveShadow=!1;let n=Array.isArray(t.material)?t.material:[t.material];for(let e of n)e&&r.add(e)});for(let e of r)e.transparent=!0,e.opacity=.4,e.depthWrite=!1;return n}function yh(e){e.removeFromParent();let t=new Set;e.traverse(e=>{if(e instanceof Cs&&t.add(e),!(e instanceof K))return;t.add(e.geometry);let n=Array.isArray(e.material)?e.material:[e.material];for(let e of n)t.add(e),e.map&&t.add(e.map)});for(let e of t)e.dispose()}var bh=class{scene;rig=null;record=null;events=[];lastTime=-1/0;eventsSeen=0;burst=0;constructor(e){this.scene=e}get model(){return this.rig?.model??null}resetEffects(){this.eventsSeen=0,this.burst=0}update(e,t,n,r,i){if(!e){this.rig&&(this.rig.model.visible=!1),this.burst=Math.max(0,this.burst-n);return}let a=typeof e.variant==`number`&&Number.isInteger(e.variant)&&e.variant>=0&&e.variant<Qd?e.variant:Math.max(0,$d.indexOf(e.car??``));if(this.rig?.variant!==a){this.rig&&yh(this.rig.model);let e=vh(a);this.rig={model:e,fx:new dh(e,a),variant:a},this.scene.add(e)}e===this.record?t<this.lastTime&&this.resetEffects():(this.record=e,this.events=_h(e.trace),this.resetEffects()),this.lastTime=t;let{model:o,fx:s}=this.rig,c=gh(e.trace,t,r);if(o.visible=c!==null,c){let{x:e,z:t,heading:n}=c;o.position.set(e,i?.(e,t,n)??0,t),o.rotation.y=n}let l=(tf[a]?.duration??0)*1e3,u=this.events.some(e=>t>=e.t&&t<e.t+(e.e===`blink`?500:l)),d=this.events.filter(e=>e.t<=t).length;d>this.eventsSeen&&(this.burst=.38),this.eventsSeen=d,s.update(n,u,this.burst),this.burst=Math.max(0,this.burst-n)}},xh={x:18.7949,z:-49.0105,layout:`34b42c9dda0744a6`,mergedAt:`2026-12-05T01:44:41Z`},Sh={x:-33.606914,z:32.193712,layout:`b4adad250c0087e2`,mergedAt:`2026-12-05T01:59:24Z`},Ch={x:-18.5161,z:36.653,layout:Lf(`alpine`)},wh={x:-57.998935,z:.457491,layout:Lf(`sakura`)},Th={x:-20.509087,z:-32.056204,layout:Rf(`mesa`)},Eh={x:-5.49246,z:-32.14843,layout:Lf(`mesa`)};function Dh(e,t,n){return Array.isArray(e)&&e.length>=2&&[e[0],e.at(-1)].every(e=>Math.hypot((e?.x??e?.[0])-t.x,(e?.z??e?.[1])-t.z)<=n)}function Oh(e,t){let n=t.filter(t=>Dh(e,t,35.01));return n.length===1?n[0].layout:void 0}function kh(e){return Oh(e,[Ch,xh])}function Ah(e){return Oh(e,[wh,Sh])}function jh(e){if(Dh(e,Th,7))return Th.layout}function Mh(e){if(Dh(e,Eh,7))return Eh.layout}function Nh(e,t,n){if(e===`alpine`)return kh(t);if(e===`sakura`)return Ah(t);if(e===`mesa`)return Mh(t)??jh(t);if(!n)return Rf(e)}var Ph=(e,t)=>`${e}:${t}`;function Fh(e){let t=e.mapId??e.id,n=e.layout??Ff(e.roadHalf,e.start,e.points);return{...e,id:Ph(t,n),mapId:t,layout:n}}var Ih=[`x`,`z`,`heading`,`vx`,`vz`,`speed`,`slip`,`steerAngle`,`groundY`,`pitch`,`drifting`,`onRoad`,`onKerb`,`trackIndex`,`progress`,`trackDist`,`powerTime`,`powerCd`,`powerCharge`],Lh=[`throttle`,`steer`,`handbrake`,`power`],Rh=`pixel-drift/runs@1`,zh=`pixel-drift@1`,Bh=`pixel-drift-runs`,Vh=`sprite-drift-runs`,Hh=1,Uh=`episodes`,Wh=`tracks`,Gh=20;function Kh(){let e=globalThis.crypto;return e?.randomUUID?e.randomUUID():`run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`}var qh=e=>Math.round(e*1e3)/1e3,Jh=e=>Math.round(e*100)/100;function Yh(e=Bh){return new Promise(t=>{try{if(typeof indexedDB>`u`)return t(null);let n=indexedDB.open(e,Hh);n.onupgradeneeded=()=>{let e=n.result;e.objectStoreNames.contains(Uh)||e.createObjectStore(Uh,{keyPath:`id`}),e.objectStoreNames.contains(Wh)||e.createObjectStore(Wh,{keyPath:`id`})},n.onsuccess=()=>t(n.result),n.onerror=()=>t(null),n.onblocked=()=>t(null)}catch{t(null)}})}function Xh(e,t){return new Promise(n=>{if(!e)return n([]);try{let r=e.transaction(t,`readonly`).objectStore(t).getAll();r.onsuccess=()=>n(r.result??[]),r.onerror=()=>n([])}catch{n([])}})}function Zh(e,t,n){return new Promise(r=>{if(!e)return r();try{let i=e.transaction(t,`readwrite`);i.objectStore(t).put(n),i.oncomplete=()=>r(),i.onerror=()=>r(),i.onabort=()=>r()}catch{r()}})}function Qh(e,t,n){return new Promise(r=>{if(!e)return r();try{let i=e.transaction(t,`readwrite`);i.objectStore(t).delete(n),i.oncomplete=()=>r(),i.onerror=()=>r()}catch{r()}})}var $h=class{on=!0;fps=60;onEpisode;map;uploadFetch;track;layouts;db=null;ready;acc=0;episodeIndex=0;current=null;completed=[];powerPulse=!1;sessionLaps=0;sessionSamples=0;lapOpen=!1;lapSamples=0;lapSteer=0;lapThrottle=0;constructor(e,t={}){this.map=e,this.track=Fh({id:e.id,name:e.name,roadHalf:e.roadHalf,start:e.start,points:e.track.map(({x:e,z:t})=>[+e.toFixed(2),+t.toFixed(2)])}),this.layouts={...t.layouts,[e.id]:this.track.layout},this.fps=t.fps===120?120:60,this.uploadFetch=t.fetch??((e,t)=>fetch(e,t)),this.ready=this.initStore()}get maxSamples(){return 1200*this.fps}async initStore(){this.db=await Yh(),await this.migrateLegacy(),await Zh(this.db,Wh,this.track)}async migrateLegacy(){if(!this.db)return;try{let e=await indexedDB.databases?.();if(e&&!e.some(e=>e.name===Vh))return}catch{}let e=await Yh(Vh);if(!e)return;let t=await Xh(e,Uh),n=await Xh(e,Wh);if(e.close(),t.length===0&&n.length===0)try{indexedDB.deleteDatabase(Vh)}catch{}else{for(let e of t)await Zh(this.db,Uh,e);for(let e of n)await Zh(this.db,Wh,Fh(e));try{indexedDB.deleteDatabase(Vh)}catch{}}}markPower(){this.powerPulse=!0}beginLap(e){this.on&&!this.current&&(this.lapOpen=!0,this.current={id:Kh(),index:this.episodeIndex++,mapId:this.map.id,layout:this.track.layout,carName:e.carName,variant:e.variant,power:e.power,driver:e.driver??`human`,player:e.player??`guest`,input:e.input??`keyboard`,launch:!!e.launch,createdAt:new Date().toISOString(),lapMs:null,complete:!1,events:[],stats:null,obs:[],act:[]})}noteEvent(e,t={}){let n=this.current;if(!n)return;let r=Math.floor(n.obs.length/Ih.length);n.events.push({step:r,t:+(r/this.fps).toFixed(3),kind:e,...t})}lapProof(){return this.lapOpen?{samples:this.lapSamples,steer:this.lapSteer,throttle:this.lapThrottle}:null}endLap(e,t){this.lapOpen=!1,this.lapSamples=0,this.lapSteer=0,this.lapThrottle=0,this.closeEpisode(e,t)}closeEpisode(e,t){let n=this.current;if(!n)return;let r=Ih.length,i=Lh.length,a=Math.floor(n.obs.length/r);n.lapMs=e,n.complete=t;let o=0,s=0;for(let e=0;e<a;e++)n.obs[e*r+11]===0&&o++,n.act[e*i+3]&&s++;n.stats={offTrackSeconds:+(o/this.fps).toFixed(2),powerUses:s,impacts:n.events.filter(e=>e.kind===`impact`).length,resets:n.events.filter(e=>e.kind===`reset`).length},this.current=null,a<Gh||(this.completed.push(n),this.sessionSamples+=a,t&&this.sessionLaps++,Zh(this.db,Uh,n).then(()=>this.onEpisode?.(n)))}tick(e,t,n,r){if(!this.on)return;let i=1/this.fps;if(this.acc+=e,this.acc<i)return;this.acc-=i;let a=Jh(n.throttle),o=Jh(n.steer);this.lapOpen&&r.timed&&(this.lapSamples++,o!==0&&this.lapSteer++,a>0&&this.lapThrottle++);let s=this.current;if(!s)return;let c=s.obs;c.push(qh(t.x),qh(t.z),qh(t.heading),qh(t.vx),qh(t.vz),qh(t.speed),qh(t.slip),qh(t.steerAngle),qh(t.groundY),qh(t.pitch),+!!t.drifting,+!!t.onRoad,+!!t.onKerb,t.trackIndex,qh(r.progress),qh(r.trackDist),Jh(t.powerTime),Jh(t.powerCd),Jh(t.powerCharge)),s.act.push(a,o,+!!n.handbrake,+!!this.powerPulse),this.powerPulse=!1,c.length/Ih.length>=this.maxSamples&&this.closeEpisode(null,!1)}setEnabled(e){this.on=e,e||this.endLap(this.current?.lapMs??null,!1)}async exportJsonl(){return this.buildJsonl(await this.collectEpisodes())}async collectEpisodes(){await this.ready;let e=await Xh(this.db,Uh),t=await this.currentTracks(),n=new Map;for(let t of e)n.set(t.id,t);for(let e of this.completed)n.set(e.id,e);return this.current&&n.set(this.current.id,{...this.current,complete:!1}),[...n.values()].filter(e=>t.has(e.mapId)&&this.isCurrentLayout(e)).sort((e,t)=>e.createdAt.localeCompare(t.createdAt))}isCurrentLayout(e,t=!1){if(!Object.hasOwn(this.layouts,e.mapId))return!1;if(e.layout!=null)return this.layouts[e.mapId]===e.layout;let n=Ih.length,r=Math.floor(e.obs.length/n),i=(r-1)*n,a=e.complete&&r>=2?[[e.obs[0],e.obs[1]],[e.obs[i],e.obs[i+1]]]:void 0;return this.layouts[e.mapId]===Nh(e.mapId,a,t)}async currentTracks(){await this.ready;let e=await Xh(this.db,Wh);return new Map([...e.map(Fh),this.track].filter(e=>Object.hasOwn(this.layouts,e.mapId)&&this.layouts[e.mapId]===e.layout).map(e=>[e.mapId,e]))}async buildJsonl(e){let t=await this.currentTracks(),n=new Set(e.map(e=>e.mapId)),r=[];r.push(JSON.stringify({kind:`header`,schema:Rh,exportedAt:new Date().toISOString(),gameVersion:zh,fps:this.fps,physicsHz:120,obs:Ih,act:Lh,units:{x:`m`,z:`m`,heading:`rad`,vx:`m/s`,vz:`m/s`,speed:`m/s`,steerAngle:`rad`,trackIndex:`index`,progress:`0..1`,trackDist:`m`,powerTime:`s`,powerCd:`s`},notes:`steer +1 = left; power is a one-tick activation pulse; handbrake 0/1.`}));for(let{mapId:e,layout:i,name:a,roadHalf:o,start:s,points:c}of t.values())n.has(e)&&r.push(JSON.stringify({kind:`track`,id:e,layout:i,name:a,roadHalf:o,start:s,points:c}));let i=Ih.length,a=Lh.length,o=0;for(let t of e){let e=Math.floor(t.obs.length/i),n=o++;r.push(JSON.stringify({kind:`episode`,id:t.id,index:n,map:t.mapId,layout:this.layouts[t.mapId],car:t.carName,variant:t.variant,power:t.power,driver:t.driver,player:t.player??`guest`,input:t.input??`keyboard`,launch:!!t.launch,createdAt:t.createdAt,lapMs:t.lapMs,samples:e,complete:t.complete,partial:!t.complete,stats:t.stats,events:t.events}));for(let o=0;o<e;o++){let e=t.obs.slice(o*i,(o+1)*i),s=t.act.slice(o*a,(o+1)*a);r.push(JSON.stringify({e:n,s:o,o:e,a:s}))}}return r.join(`
`)+`
`}async postRun(e){let t=e,n=`application/x-ndjson`;try{if(typeof CompressionStream<`u`){let r=new Blob([e]).stream().pipeThrough(new CompressionStream(`gzip`));t=await new Response(r).blob(),n=`application/gzip`}}catch{}let r=this.uploadFetch,i=await r(`/api/runs`,{method:`POST`,credentials:`same-origin`,headers:{"Content-Type":n},body:t});if(!i.ok)throw Error(`upload failed (${i.status})`);return await i.json()}async uploadEpisode(e){if(!this.isPendingUpload(e)||!(await this.currentTracks()).has(e.mapId))return{episodes:0,bytes:0};let t=await this.buildJsonl([e]),n=await this.postRun(t);return await this.markUploaded(e),{episodes:n.episodes??1,bytes:n.bytes??t.length}}isPendingUpload(e){return!e.uploaded&&e.player!==`guest`&&e.id!==this.current?.id&&this.isCurrentLayout(e,!0)}async markUploaded(e){e.uploaded=!0,this.completed=this.completed.filter(t=>t.id!==e.id),await Zh(this.db,Uh,e),e.layout!=null&&await Qh(this.db,Uh,e.id)}async uploadPending(){let e=(await this.collectEpisodes()).filter(e=>this.isPendingUpload(e)),t=0;for(let n of e)try{await this.uploadEpisode(n),t++}catch{}return{episodes:t}}async download(){let e=await this.exportJsonl(),t=new Set(e.match(/"kind":"episode"/g)??[]).size,n=new Blob([e],{type:`application/x-ndjson`}),r=URL.createObjectURL(n),i=document.createElement(`a`),a=new Date().toISOString().slice(0,19).replace(/[:T]/g,`-`);return i.href=r,i.download=`pixel-drift-runs-${a}.jsonl`,document.body.appendChild(i),i.click(),i.remove(),setTimeout(()=>URL.revokeObjectURL(r),1e4),t}async upload(){let e=(await this.collectEpisodes()).filter(e=>this.isPendingUpload(e));if(e.length===0)return{episodes:0,bytes:0};let t=await this.buildJsonl(e),n=await this.postRun(t);for(let t of e)await this.markUploaded(t);return{episodes:n.episodes??e.length,bytes:n.bytes??t.length}}};function eg(e){return null}var tg=.22,ng=.07,rg=18;function ig(e,t,n){let r=Et.smoothstep(n,8,26);if(!r)return tg;let i=e[t],a=i,o=0;for(let n=1;n<e.length;n++){let s=e[(t+n)%e.length],c=s.x-a.x,l=s.z-a.z,u=Math.hypot(c,l);if(o+u>=rg){let e=(rg-o)/u,t=Math.hypot(a.x-i.x+c*e,a.z-i.z+l*e),n=Et.smoothstep(t/rg,.975,.998);return tg+ng*r*n}o+=u,a=s}return tg}var ag=`pixel-drift:sid`,og=12e4,sg=null,cg=!1;function lg(){if(sg)return sg;try{let e=sessionStorage.getItem(ag);if(e&&e.length>=8)return sg=e,e}catch{}let e=typeof crypto<`u`&&typeof crypto.randomUUID==`function`?crypto.randomUUID():`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,12)}`;sg=e;try{sessionStorage.setItem(ag,e)}catch{}return e}function ug(){let e=typeof location<`u`?location.hostname.toLowerCase():``;return e.includes(`itch.zone`)||e.includes(`itch.io`)||e.includes(`hwcdn.net`)?`itch`:e.includes(`github.io`)?`mirror`:e.includes(`devdrift`)?`dev`:e.includes(`drift.lucasian.tech`)||e.includes(`iammridul.me`)||e===`localhost`||e===`127.0.0.1`?`web`:`other`}function dg(){if(typeof window>`u`)return`desktop`;let e=typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches,t=/mobile|android|iphone|ipad/i.test(navigator.userAgent||``);return e||t?`mobile`:`desktop`}function fg(e,t){try{Um(`/api/telemetry`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({type:e,sid:lg(),channel:ug(),device:dg(),...t?{map:t}:{}}),keepalive:!0}).catch(()=>{})}catch{}}function pg(e){fg(`visit`,e()),cg||typeof window>`u`||(cg=!0,window.setInterval(()=>{document.visibilityState===`visible`&&fg(`heartbeat`,e())},og))}location.protocol===`http:`&&location.hostname!==`localhost`&&location.hostname!==`127.0.0.1`&&location.replace(`https://${location.host}${location.pathname}${location.search}${location.hash}`);var mg=!1,hg=document.getElementById(`game`),gg=document.getElementById(`ui`),_g=document.getElementById(`boot-error`),vg=document.querySelector(`#online`),yg=360,bg=`0x4AAAAAAGWSXQab4CExjYpd`,xg=(()=>{let e=document.createElement(`style`);e.textContent=`
#login-overlay { position: fixed; inset: 0; z-index: 6; display: none;
  place-items: center; background: rgba(12,14,18,0.55);
  font-family: Silkscreen, ui-monospace, monospace; color: #f2eee1; }
#login-overlay.open { display: grid; }
#login-overlay form { width: 26em; min-width: 21rem; max-width: calc(100vw - 2em);
  padding: 1em 1em 1.1em; background: #14161a;
  border: 2px solid #f2eee1; box-shadow: 4px 4px 0 rgba(8,10,12,0.8); }
#login-overlay h2 { margin: 0 0 0.75em; font-size: 1em; font-weight: 700;
  letter-spacing: 0.3em; color: #e0513f; }
#login-overlay label { display: block; margin: 0.9em 0 0.3em; color: rgba(242,238,225,0.55); }
#login-overlay input { width: 100%; padding: 0.55em; font: inherit; color: #f2eee1;
  background: #0e1013; border: 2px solid rgba(242,238,225,0.35); caret-color: #e0513f; }
#login-overlay input:focus { outline: none; border-color: #f2eee1; }
#login-overlay button:focus-visible { outline: 2px solid #e0513f; outline-offset: 2px; }
/* an empty error line is no line: nothing reserved, nothing shifted */
#login-error { margin: 0.7em 0 0; color: #e0513f; }
#login-error:empty { display: none; }
/* the human check lives in a frame of its own: the Cloudflare iframe arrives
   light-grey and widget-sized, so the container gives it the panel's own ink,
   its own pixel border and the width the widget needs */
#login-turnstile { margin: 0.8em 0 0; }
#login-turnstile:empty { margin: 0; }
#login-turnstile > div, .login-check-fail { display: flex; align-items: center;
  justify-content: center; gap: 0.6em; padding: 0.45em;
  background: #0e1013; border: 2px solid rgba(242,238,225,0.35); }
.login-check-fail { flex-wrap: wrap; color: rgba(242,238,225,0.65); font-size: 0.72em;
  letter-spacing: 0.1em; }
.login-check-fail button { font: inherit; font-size: 1em; padding: 0.4em 0.8em;
  cursor: pointer; color: #f2eee1; background: #1c2026;
  border: 2px solid rgba(242,238,225,0.55); white-space: nowrap; }
.login-check-fail button:hover { border-color: #f2eee1; }
/* three buttons on one grid: equal cells, one line each. CREATE ACCOUNT used
   to wrap inside its own box while its neighbours sat on one line, which read
   as three differently-sized buttons rather than one row */
.login-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5em; margin-top: 0.9em; }
.login-row button { font: inherit; font-size: 0.92em; padding: 0.6em 0.2em;
  cursor: pointer; border: 2px solid #f2eee1; white-space: nowrap; }
#login-go { background: #e0513f; color: #f2eee1; }
#login-new { background: #f2eee1; color: #14161a; }
/* cancel is the whole second row: a quiet way out, not a third competing chip */
#login-cancel { grid-column: 1 / -1; background: #14161a;
  border-color: rgba(242,238,225,0.55); color: rgba(242,238,225,0.8); }`,document.head.appendChild(e);let t=document.createElement(`div`);t.id=`login-overlay`,t.setAttribute(`role`,`dialog`),t.setAttribute(`aria-modal`,`false`),t.setAttribute(`aria-labelledby`,`login-title`),t.innerHTML=`
    <form novalidate>
      <h2 id="login-title">SIGN IN</h2>
      <label for="login-user">USERNAME</label>
      <input id="login-user" autocomplete="username" spellcheck="false" maxlength="16" />
      <label for="login-pass">PASSWORD</label>
      <input id="login-pass" type="password" autocomplete="current-password" />
      <p id="login-error" aria-live="polite"></p>
      <div id="login-turnstile"></div>
      <div class="login-row">
        <button type="submit" id="login-go">SIGN IN</button>
        <button type="button" id="login-new">CREATE ACCOUNT</button>
        <button type="button" id="login-cancel">CANCEL</button>
      </div>
    </form>`,document.body.appendChild(t);let n=t.querySelector(`form`),r=t.querySelector(`#login-user`),i=t.querySelector(`#login-pass`),a=t.querySelector(`#login-error`),o=t.querySelector(`#login-turnstile`),s=t.querySelector(`#login-new`),c=t.querySelector(`#login-cancel`),l=Array.from(t.querySelectorAll(`button`)),u=null,d=0,f=!1,p=()=>{d&&=(clearTimeout(d),0)},m=()=>({sitekey:bg,theme:`dark`,callback:()=>p(),"error-callback":()=>h(),"timeout-callback":()=>h()});function h(){if(f)return;f=!0,p(),u=null;let e=document.createElement(`div`);e.className=`login-check-fail`;let t=document.createElement(`span`);t.textContent=`HUMAN CHECK DID NOT LOAD`;let n=document.createElement(`button`);n.type=`button`,n.id=`login-retry`,n.textContent=`RETRY`,n.addEventListener(`click`,()=>{f=!1,o.replaceChildren(),_(!0),g()}),e.append(t,n),o.replaceChildren(e)}function g(){p(),d=window.setTimeout(()=>{d=0,t.classList.contains(`open`)&&(v()||h())},2e4)}function _(e=!1){if(window.turnstile){u||=window.turnstile.render(o,m());return}let t=document.querySelector(`script[data-turnstile]`);if(t){if(!e)return;t.remove()}let n=document.createElement(`script`);n.src=`https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit`,n.async=!0,n.defer=!0,n.setAttribute(`data-turnstile`,``),n.addEventListener(`load`,()=>{window.turnstile&&!u&&!f&&(u=window.turnstile.render(o,m()))}),document.head.appendChild(n)}function v(){return window.turnstile&&u!==null&&window.turnstile.getResponse(u)||void 0}function y(){window.turnstile&&u!==null&&(window.turnstile.reset(u),g())}let b=()=>{t.style.fontSize=`${Math.max(8,8*innerHeight/360)}px`};addEventListener(`resize`,b),addEventListener(`keydown`,e=>{t.classList.contains(`open`)&&(t.contains(e.target)||(e.stopPropagation(),e.key===`Escape`&&(e.preventDefault(),w())))},{capture:!0}),t.addEventListener(`keydown`,e=>{e.stopPropagation(),e.key===`Escape`&&(e.preventDefault(),w())}),t.addEventListener(`pointerdown`,e=>{e.stopPropagation(),e.target===t&&w()});let x=!1;async function S(e){if(x)return;if(a.textContent=``,e===`signup`){let e=v();if(!e){a.textContent=f?`human check did not load — press RETRY`:`human check still running — one moment`;return}x=!0;for(let e of l)e.disabled=!0;let t=await Gm.signup(r.value.trim().toLowerCase(),i.value,e);x=!1;for(let e of l)e.disabled=!1;if(t.ok){w(),i.value=``;return}a.textContent=t.error??`something went wrong`,y();return}x=!0;for(let e of l)e.disabled=!0;let t=await Gm.login(r.value.trim().toLowerCase(),i.value);x=!1;for(let e of l)e.disabled=!1;t.ok?(w(),i.value=``):a.textContent=t.error??`something went wrong`}function C(){a.textContent=``,t.classList.add(`open`),b();let e=f;f=!1,e&&o.replaceChildren(),_(e),g(),setTimeout(()=>r.focus(),0)}function w(){t.classList.remove(`open`),a.textContent=``,p(),document.activeElement?.blur?.()}return n.addEventListener(`submit`,e=>{e.preventDefault(),S(`login`)}),s?.addEventListener(`click`,()=>void S(`signup`)),c.addEventListener(`click`,w),{open:C,isOpen:()=>t.classList.contains(`open`)}})();async function Sg(){let e=Tf(`./sprites/shadow.png`),t=new URLSearchParams(location.search),n=e=>Gm.features?.[e]===!0||Gm.user?.role===`admin`,i=(t.get(`room`)??``).toUpperCase(),a=mg,o=new $m,s=0,c=t.has(`cover`),l=i?t.get(`hostCar`):null;if(c||l!==null){let e=new URL(location.href);e.searchParams.delete(`cover`),e.searchParams.delete(`hostCar`),history.replaceState(null,``,e)}let u=e=>{gg.getContext(`2d`)?.clearRect(0,0,gg.width,gg.height),_g.textContent=`${e} — REFRESH`,_g.style.display=`block`},d=-1;c&&(Yp.checkerField(gg),d=window.setTimeout(()=>u(`THE CIRCUIT DID NOT COME UP`),15e3));let f=new od({canvas:hg,antialias:!1,powerPreference:`high-performance`});f.setPixelRatio(1),f.outputColorSpace=Re;let p=new Pn;p.background=new Mn(`#4e7a45`),p.add(new Ds(16777215,2.1));let m=new Es(16777215,1.6);m.position.set(-.6,1.2,-.35),p.add(m);let h=t.get(`map`),g=qf.some(e=>e.id===h)?h:`coast`,_=Gm.refresh(g),v=await mp(p,g);p.background=new Mn(v.sky);let y=Math.max(0,qf.findIndex(e=>e.id===g)),b=t.has(`overview`),x=e=>{v.group.traverse(t=>{t.name===`gantryBanner`&&(t.visible=e)})};x(!1);let S=await new xf().init(v),C=0;try{let e=Number(localStorage.getItem(`pixel-drift:car`));Number.isInteger(e)&&e>=0&&e<$d.length&&(C=e)}catch{}let w=Number(l??t.get(`car`)??C);S.setVariant(Number.isFinite(w)?w:0),p.add(S.group);let T=mf(tf.find(e=>e.blink)?.blink??22);p.add(T.group);let E=new Gs,D=new Ir(new W(0,1,0),0),O=new U,k=new W,A=(e,t)=>{let n=hg.getBoundingClientRect();n.width&&n.height&&(O.set((e-n.left)/n.width*2-1,-((t-n.top)/n.height*2-1)),E.setFromCamera(O,oe),E.ray.intersectPlane(D,k))},ee=()=>{let e=S.power.blink??22,t=k.x-S.x,n=k.z-S.z,r=Math.hypot(t,n);return r<=e||r===0?{x:k.x,z:k.z}:{x:S.x+t/r*e,z:S.z+n/r*e}},j=new $h({id:g,name:qf[y]?.name??g,roadHalf:v.roadHalf,start:v.start,track:v.track},{fps:t.get(`rec`)===`120`?120:60,fetch:void 0,layouts:Tm});j.onEpisode=e=>{Gm.user&&e.player!==`guest`&&j.uploadEpisode(e).catch(()=>{})},_.then(()=>{Gm.user&&j.uploadPending().catch(()=>{})});let te=t.has(`demo`)?`autopilot`:`human`,M=()=>({carName:$d[S.variant]??`CAR ${S.variant+1}`,variant:S.variant,power:S.power.name,driver:te,player:Gm.user?.username??`guest`,input:H.device}),ne=Af(await e,[{x:0,z:0,rot:0,scale:1}],2.7);ne.material.opacity=.5,p.add(ne);let N=t.get(`ghost`),re=()=>N!==`0`&&(N===`1`||n(`ghost`)&&$e),ie=new bh(p),ae=new wn,oe=new ws(-1,1,1,-1,.1,600),se=Et.degToRad(50),ce=t.has(`overview`)?96:14,le=null,P=e=>{le={from:ce,to:e,t:0}},ue=1,de=0,fe=!1,pe=new W(S.x,0,S.z),me=new W,he=0,F=!1;function ge(){let e=gg.width/Math.max(1,gg.height),t=ce*ue,n=F&&he>0?-(gg.height/2-he*.58)*(t/Math.max(1,gg.height)):0;oe.left=-t*e/2,oe.right=t*e/2,oe.top=t/2+n,oe.bottom=-t/2+n,oe.updateProjectionMatrix()}function _e(){let e=devicePixelRatio||1,t=Math.max(1,Math.round(innerWidth*e)),n=Math.max(1,Math.round(innerHeight*e)),r=Math.max(1,Math.round(n/yg));for(;r>1&&t/r<360;)r--;return{s:r,dpr:e,w:Math.max(1,Math.floor(t/r)),h:Math.max(1,Math.floor(n/r))}}function ve(){let{s:e,dpr:t,w:n,h:r}=_e(),i=n*e/t,a=r*e/t,o=Math.floor((innerWidth-i)/2),s=Math.floor((innerHeight-a)/2);for(let e of[hg,gg])e.width!==n&&(e.width=n),e.height!==r&&(e.height=r),e.style.width=`${i}px`,e.style.height=`${a}px`,e.style.left=`${o}px`,e.style.top=`${s}px`;return{w:n,h:r}}function ye(){let{w:e,h:t}=ve();f.setSize(e,t,!1),ge()}addEventListener(`resize`,()=>{ye(),be.resize()}),ye();let be=new Yp(gg,v.minimapPath,v.start);c&&(Yp.checkerField(gg),be.startCovered(),window.clearTimeout(d));let xe=new wm,Se=new Tp({context:()=>xe.context,destination:()=>xe.musicBus}),Ce=xp(g)?.id??`chibi-ninja`;pg(()=>g);let we=()=>{xe.wake(),Te&&!Se.playing&&Se.play(Ce)};window.addEventListener(`pointerdown`,we),window.addEventListener(`keydown`,we),S.onImpact=e=>{xe.impact(e),j.noteEvent(`impact`,{strength:e,x:S.x,z:S.z})};let Te=!1,Ee=0,De=0,Oe=!1,ke=0,Ae=(e=!1)=>{Te||o.roomError||!e&&i&&!o.connected||(H.forget(`ShiftLeft`,`ShiftRight`,`KeyF`,`KeyC`,`KeyV`,`KeyX`,`KeyR`),H.consumeReset(),H.paused=!1,S.powerTime=0,S.powerCd=0,S.powerCharge=0,S.vx=S.vz=0,S.speed=0,S.steerAngle=0,ke=0,Te=!0,fg(`race_start`,g),fe=!0,de=S.heading,x(!0),ct=!1,j.beginLap({...M(),launch:!0}),xe.start(),Se.playing||Se.play(Ce),i&&!e&&(De=performance.now()+3600,o.startRace()))},je=(e,{map:t=g,invite:n=!1,hostCar:r}={})=>{fg(`room_join`,t);let i=new URL(location.href);i.searchParams.set(`room`,e.toUpperCase()),i.searchParams.set(`map`,t),r!==void 0&&i.searchParams.set(`hostCar`,String(r)),location.href=i.toString()},Me=()=>{o.disconnect();let e=new URL(location.href);e.searchParams.delete(`room`),e.searchParams.delete(`gpInvite`),location.href=e.toString()},Ne,I=0,Pe=async()=>{let e=rh(new URL(location.href),i,o.map);try{await navigator.clipboard.writeText(e.toString()),Ne=`copied`}catch{Ne=`manual`}I=performance.now()/1e3+5},Fe=vg.querySelector(`form`),Ie=Fe.querySelector(`input`),L=Fe.querySelector(`.join-status`),Le=Fe.querySelector(`button[type="submit"]`),R=vg.querySelector(`#online-track`),z=0,ze=()=>{z++,Le.disabled=!1,Ie.readOnly=!1,L.textContent=``,Fe.reset(),R.textContent=qf[y]?.name??g,vg.showModal()};vg.addEventListener(`keydown`,e=>e.stopPropagation()),vg.querySelector(`#online-cancel`).addEventListener(`click`,()=>vg.close()),vg.querySelector(`#create-room`).addEventListener(`click`,()=>{vg.close(),je(ih(),{hostCar:S.variant})}),Fe.addEventListener(`submit`,async e=>{if(e.preventDefault(),Le.disabled)return;let t=nh(Ie.value,location.origin);if(!t){L.textContent=`Enter a valid 4-character code or an invite link from this site.`,Ie.focus();return}let n=++z;Le.disabled=!0,Ie.readOnly=!0,L.textContent=`Finding room…`;let r=await Wm(`/api/rooms?room=${t}`,`GET`);if(!vg.open||n!==z)return;let i=r.body;if(r.ok&&i&&qf.some(e=>e.id===i.map)){if(i.players<i.cap){je(t,{map:i.map});return}L.textContent=`Room is full. Ask your friend for another invite.`}else L.textContent=r.status===404?`Room not found. Check the code or ask your friend to host.`:`Could not reach the room. Try again.`;Le.disabled=!1,Ie.readOnly=!1,Ie.focus()});let Be=e=>{let t=new URL(location.href);t.searchParams.set(`map`,e),t.searchParams.set(`cover`,`1`),be.cover(()=>{location.href=t.toString()})},Ve=e=>{let t=qf[Math.max(0,Math.min(qf.length-1,e))];t&&(i?o.switchMap(t.id):Be(t.id))},He=e=>Ve((y+e+qf.length)%qf.length),Ue=e=>{S.setVariant(S.variant+e)},We=!1,Ge=!1,Ke=!1,qe=!1,Je=null,Ye=!1,B=0,V=y,Xe=()=>{Je=null,Ye=!0,Gm.fetchAllBoards().then(e=>{Ye=!1,e&&(Je=e)})},Ze=()=>{qe?qe=!1:(Ke&&=!1,Ge&&=!1,qe=!0,B=0,V=y,Xe())},Qe=`sprite-drift:ghost`,$e=!0;try{$e=localStorage.getItem(Qe)!==`0`}catch{}let et=`pixel-drift:board`,tt=!0;try{tt=localStorage.getItem(et)!==`0`}catch{}let nt=`pixel-drift:stats@2`;try{localStorage.removeItem(`pixel-drift:stats`)}catch{}let rt=0,it=0,at={};try{let e=JSON.parse(localStorage.getItem(nt)??`null`);rt=Number(e?.laps)||0,it=Number(e?.ms)||0;for(let[t,n]of Object.entries(e?.cars??{}))at[t]=Number(n)||0}catch{}let ot={coast:5070,alpine:5e3,sakura:5490,mesa:4740,interlagos:11650},st=e=>{try{return Ym(localStorage,e,Tm[e],ot[e]??0)}catch{}return 0},ct=!1,lt=0,ut=``,dt=0,ft=null,pt=null,mt={x:S.x,z:S.z,heading:S.heading},ht={x:0,z:260},gt=e=>{if(e!==We){if(We=e,F=e,Ge=!1,e){mt.x=S.x,mt.z=S.z,mt.heading=S.heading,p.background=new Mn(`#f4efe6`),S.x=ht.x,S.z=ht.z,S.heading=v.start.heading,S.vx=S.vz=0,S.speed=0,S.steerAngle=0,S.powerTime=0,S.powerCd=0,S.powerCharge=0,S.pitch=0,S.groundY=.24,S.tilt.rotation.x=0,S.trackIndex=0,H.forget(`ShiftLeft`,`ShiftRight`,`KeyF`,`KeyC`,`KeyV`,`KeyX`,`KeyR`),H.consumeReset(),S.group.position.set(S.x,.24,S.z),S.group.rotation.y=S.heading,pe.set(S.x,0,S.z),pt=new Tn;let e=new K(new Yi(22,64),new oi({color:16249577,toneMapped:!1}));e.rotation.x=-Math.PI/2,e.position.set(S.x,0,S.z),pt.add(e);let t=new K(new So(4.6,.05,4,96),new oi({color:14669509,toneMapped:!1}));t.rotation.x=Math.PI/2,t.position.set(S.x,.02,S.z),pt.add(t),p.add(pt),ft=new K(new Xi(3.2,3.4,.24,24),new oi({color:2829619,toneMapped:!1})),ft.position.set(S.x,.12,S.z);let n=new K(new So(2.9,.06,4,32),new oi({color:15920865,toneMapped:!1}));n.rotation.x=Math.PI/2,n.position.y=.25,ft.add(n),p.add(ft),P(7.4),de=.6,ke=0,ge()}else ft&&=(ft.traverse(e=>{let t=e;t.geometry?.dispose();let n=t.material;Array.isArray(n)?n.forEach(e=>e.dispose()):n?.dispose()}),p.remove(ft),null),p.background=new Mn(v.sky),pt&&=(pt.traverse(e=>{let t=e;t.geometry?.dispose();let n=t.material;Array.isArray(n)?n.forEach(e=>e.dispose()):n?.dispose()}),p.remove(pt),null),S.x=mt.x,S.z=mt.z,S.heading=mt.heading,S.vx=S.vz=0,S.speed=0,S.steerAngle=0,S.powerTime=0,S.powerCd=0,S.powerCharge=0,S.pitch=0,S.groundY=0,S.tilt.rotation.x=0,S.trackIndex=0,H.forget(`ShiftLeft`,`ShiftRight`,`KeyF`,`KeyC`,`KeyV`,`KeyX`,`KeyR`),H.consumeReset(),S.group.position.set(S.x,0,S.z),S.group.rotation.y=S.heading,pe.set(S.x,0,S.z),de=S.heading,ke=0,P(14),ge()}},_t=[{key:`solo`,run:()=>{Ae(),qe=!1}},{key:`menu`,run:()=>be.toggleMenu()},{key:`online`,run:ze},{key:`pick-map-`,prefix:!0,run:e=>{let t=Math.min(qf.length-1,Math.max(0,Number(e.slice(9))||0));t!==y&&Ve(t)}},{key:`prev-car`,run:()=>Ue(-1)},{key:`copy-invite`,run:()=>void Pe()},{key:`leave-room`,run:Me},{key:`next-car`,run:()=>Ue(1)},{key:`power-info`,run:()=>{Ge=!Ge,Ge&&(qe=!1)}},{key:`board-all`,run:()=>Ze()},{key:`fullboard-close`,run:()=>{qe=!1}},{key:`retry`,run:()=>{Gm.rearm(),Gm.refresh(g),qe&&Xe()}},{key:`fb-map-`,prefix:!0,run:e=>{V=Math.min(qf.length-1,Math.max(0,Number(e.slice(7))||0)),B=0}},{key:`settings`,run:()=>{Ke=!Ke,be.settingsKeys=!1,Ke&&(Ge=!1,qe=!1)}},{key:`setting-keys`,run:()=>{be.settingsKeys=!be.settingsKeys}},{key:`setting-sound`,run:()=>xe.toggleMute()},{key:`setting-music`,run:()=>Se.toggle()},{key:`setting-ghost`,run:()=>{$e=!$e,ie.resetEffects();try{localStorage.setItem(Qe,$e?`1`:`0`)}catch{}}},{key:`setting-board`,run:()=>{tt=!tt;try{localStorage.setItem(et,tt?`1`:`0`)}catch{}}},{key:`setting-car`,run:()=>{C=(C+1)%$d.length,S.setVariant(C);try{localStorage.setItem(`pixel-drift:car`,String(C))}catch{}}},{key:`setting-reset`,run:()=>{try{for(let e of qf)for(let t of Jm(e.id,Tm[e.id]))localStorage.removeItem(t)}catch{}Ft=0,Ut(`BESTS CLEARED`)}},{key:`garage`,run:()=>gt(!0)},{key:`garage-back`,run:()=>gt(!1)},{key:`login`,run:()=>xg.open()},{key:`logout`,run:()=>void Gm.logout()},{key:`admin`,run:()=>{ct=!0,lt=0,Gm.refresh(g)}},{key:`admin-close`,run:()=>{ct=!1,lt=0}},{key:`admin-dashboard`,run:()=>window.open(`/dashboard.html`,`_blank`,`noopener`)},{key:`admin-upload`,run:()=>{let e=performance.now()/1e3;ut=`UPLOADING…`,dt=e+20,j.upload().then(e=>{ut=`SENT ${e.episodes} EPISODES`,dt=performance.now()/1e3+5}).catch(()=>{ut=`UPLOAD FAILED`,dt=performance.now()/1e3+5})}},{key:`admin-clear`,run:()=>{let e=performance.now()/1e3;e<lt?(lt=0,Gm.adminClearMap(g).then(e=>{e.ok||Ht(e.error??`CLEAR FAILED`)})):lt=e+3}},{key:`admin-del-`,prefix:!0,run:e=>{let t=Number(e.slice(10)),n=Gm.times[t]?.username;n&&Gm.adminDeleteTime(g,n).then(e=>{e.ok||Ht(e.error??`DELETE FAILED`)})}}];be.onAction=e=>{_t.find(t=>t.prefix?e.startsWith(t.key):e===t.key)?.run(e)};let H=new Ep;(t.has(`skip`)||t.has(`demo`))&&Ae();let vt=()=>{!Te&&!xg.isOpen()&&Gm.refresh(g)};addEventListener(`focus`,vt),document.addEventListener(`visibilitychange`,()=>{document.hidden||vt()});let yt;addEventListener(`pointerdown`,e=>{if(xg.isOpen()||vg.open)return;let t=be.hit(e.clientX,e.clientY);t&&(Te?t===`menu`&&en():t===`copy-invite`&&e.pointerType!==`mouse`?e.isPrimary&&(yt=e.pointerId):(t===`online`&&e.preventDefault(),be.onAction?.(t)))}),addEventListener(`pointerup`,e=>{e.pointerId===yt&&(yt=void 0,Te||xg.isOpen()||vg.open||be.hit(e.clientX,e.clientY)!==`copy-invite`||be.onAction?.(`copy-invite`))}),addEventListener(`pointercancel`,e=>{e.pointerId===yt&&(yt=void 0)}),addEventListener(`keydown`,e=>{if(xg.isOpen()||vg.open)return;let t=!e.repeat;if(t&&(e.code===`Escape`||e.code===`KeyP`)){if(e.code===`Escape`&&S.aiming&&!H.paused){S.cancelAim();return}if(Te||H.paused){H.paused=!H.paused,H.paused?Se.duck():Se.unduck();return}}if(H.paused){if(t&&e.code===`KeyR`){$t();return}if(t&&e.code===`KeyM`){en();return}}else if(S.aiming&&t){if(e.code===`Enter`){bt();return}}else if(t&&e.code===`KeyJ`&&!Te&&!i&&!We&&!qe&&!Ke&&!Ge)e.preventDefault(),ze();else if(t&&e.code===`KeyM`)en();else if(t&&e.code===`KeyC`&&!Mt&&!H.paused)Qt();else if(t&&e.code===`KeyT`&&Te&&!We&&!H.paused)fe=!fe,fe&&(de=S.heading);else if(!Te&&We){if(e.code===`Enter`){gt(!1);return}if(e.code===`ArrowUp`){Ue(1);return}if(e.code===`ArrowDown`){Ue(-1);return}}else if(!Te&&(e.code===`Space`||e.code===`Enter`||e.code===`ShiftLeft`||e.code===`ShiftRight`))Ae();else if(!Te){if(e.code===`ArrowLeft`){He(-1);return}if(e.code===`ArrowRight`){He(1);return}if(e.code.startsWith(`Digit`)){let t=Number(e.code.slice(5));if(t>=1&&t<=qf.length){Ve(t-1);return}}if(e.code===`ArrowUp`){Ue(1);return}if(e.code===`ArrowDown`){Ue(-1);return}}});let bt=()=>{if(!S.aiming)return;let e=ee(),t={x:+S.x.toFixed(2),z:+S.z.toFixed(2),h:+S.heading.toFixed(2),s:+S.slip.toFixed(2),t:Math.round(jt*1e3)};S.confirmAim(v,e.x,e.z)&&(o.markBlink(),xe.powerLand(),j.markPower(),j.noteEvent(`power`),lh(It,t,{x:+S.x.toFixed(2),z:+S.z.toFixed(2),h:+S.heading.toFixed(2),s:+S.slip.toFixed(2),t:t.t}))},xt=!1,St=0;hg.addEventListener(`pointerdown`,e=>{if(S.aiming){if(be.hit(e.clientX,e.clientY)===`menu`){S.cancelAim(),en();return}A(e.clientX,e.clientY),bt(),e.stopPropagation()}else xt=!0,St=e.clientX,hg.setPointerCapture(e.pointerId)}),hg.addEventListener(`pointerup`,()=>{xt=!1}),hg.addEventListener(`pointermove`,e=>{S.aiming?A(e.clientX,e.clientY):xt&&(fe=!1,de-=(e.clientX-St)*.008,St=e.clientX)});let Ct=document.createElement(`canvas`);Ct.width=Ct.height=16;{let e=Ct.getContext(`2d`),t=e.createRadialGradient(8,8,1,8,8,8);t.addColorStop(0,`rgba(255,255,255,0.85)`),t.addColorStop(.65,`rgba(255,255,255,0.3)`),t.addColorStop(1,`rgba(255,255,255,0)`),e.fillStyle=t,e.fillRect(0,0,16,16)}let wt=new Wi(Ct);wt.magFilter=r;let Tt=[];for(let e=0;e<56;e++){let e=new $r(new zr({map:wt,transparent:!0,depthWrite:!1,toneMapped:!1,opacity:0}));e.visible=!1,p.add(e),Tt.push({sprite:e,life:0,max:1,vx:0,vz:0,vy:0})}let Dt=0,Ot=(e,t,n,r,i)=>{let a=Tt[Dt++%Tt.length];a.life=a.max=.45+Math.random()*.4,a.vx=n+(Math.random()-.5)*1.3,a.vz=r+(Math.random()-.5)*1.3,a.vy=.3+Math.random()*.8,a.sprite.position.set(e,.15,t),a.sprite.visible=!0,a.sprite.scale.setScalar(.45+Math.random()*.35);let o=a.sprite.material;o.color.set(i?`#c8b98f`:`#b9b3a6`),o.opacity=.6},kt=v.track,G=0,At=0,jt=0,Mt=!1,Nt=0,Pt=qm(g,Tm[g]),Ft=st(g),It=[],Lt=[],Rt=``,zt=0,Bt=``,Vt=0,Ht=(e,t=2.8)=>{Rt=e,zt=performance.now()/1e3+t},Ut=(e,t=2.6)=>{Bt=e,Vt=performance.now()/1e3+t},Wt=null,Gt=0,Kt=()=>{Gm.flushPending().then(e=>{e>0&&Ut(`${e} LAP${e===1?``:`S`} SAVED LATE`)})},qt=()=>{It=[]},Jt=0,Yt=(e,t)=>{let n=0,r=1/0;for(let i=0;i<kt.length;i++){let a=(kt[i].x-e)**2+(kt[i].z-t)**2;a<r&&(r=a,n=i)}return n},Xt=(e,t,n)=>{let r=kt.length,i=n,a=1/0;for(let o=-60;o<=60;o++){let s=((n+o)%r+r)%r,c=(kt[s].x-e)**2+(kt[s].z-t)**2;c<a&&(a=c,i=s)}return a>900?Yt(e,t):i};Jt=Yt(v.start.x,v.start.z),G=Jt,Nt=(Yt(S.x,S.z)-Jt+kt.length)%kt.length/kt.length;let Zt=()=>{if(S.reset(v),i){let e=Zm(v.start,s);S.place(e.x,e.z,v.start.heading)}Oe=!1,De=0,v.clearSkid(),At=0,jt=0,Mt=!1,Ee=0,qt(),Rt=``,zt=0,Bt=``,Vt=0,G=Yt(S.x,S.z),Nt=(G-Jt+kt.length)%kt.length/kt.length};o.onWelcome=e=>{if(o.map!==g){let e=new URL(location.href);e.searchParams.set(`map`,o.map),a&&o.disconnect(),location.replace(e.toString())}else{if(a){a=!1;let e=new URL(location.href);e.searchParams.delete(`gpInvite`),history.replaceState(null,``,e)}s=e,We&&gt(!1),Zt(),Oe=o.finished,Oe&&!Te&&Ae(!0)}},o.onFinish=()=>{Oe=!0,Rt=``},o.onMap=e=>{e!==g&&Be(e)},o.onRematch=()=>Zt(),o.onStart=e=>{We&&gt(!1),Te||Ae(!0),H.paused=!1,Zt(),De=performance.now()+Math.max(0,e)},o.onDisconnect=()=>{Oe=!1,De=0},th(i)&&o.connect(i,p,v.start,g,a),addEventListener(`pagehide`,()=>{o.disconnect()});let Qt=()=>{Te&&!Mt&&(j.noteEvent(`car`,{x:S.x,z:S.z}),j.endLap(0,!1)),Ue(1),Te&&!Mt&&j.beginLap({...M(),launch:!0})},$t=()=>{o.resetRace(),j.noteEvent(`reset`),j.endLap(0,!1),Zt(),j.beginLap({...M(),launch:!0}),H.consumeReset(),H.forget(`ShiftLeft`,`ShiftRight`,`KeyF`,`KeyR`),H.paused=!1,ke=0},en=()=>{We&&gt(!1),(Te||Mt)&&(o.finished||o.resetRace(mg),j.noteEvent(`menu`),j.endLap(0,!1),Zt(),Te=!1,x(!1),ct=!1,H.paused=!1,H.look=0,fe=!1,ke=0,H.forget(`ShiftLeft`,`ShiftRight`,`KeyF`,`KeyC`,`KeyV`,`KeyX`,`KeyR`),Se.stop(),P(b?96:14),Gm.refresh(g))},tn=()=>{let e=kt.length,t=40+Math.round(Math.abs(S.speed)*2.2),n=kt[(G+t)%e],r=n.x-S.x,i=n.z-S.z,a=Math.atan2(-r,-i)-S.heading;a=Math.atan2(Math.sin(a),Math.cos(a));let o=Math.abs(a)>.55;return{steer:Et.clamp(a*2.4,-1,1),throttle:o?.55:1,handbrake:Math.abs(a)>.85&&Math.abs(S.speed)>14}},nn=Number(t.get(`fast`)||0);if(nn>0){let e=0;for(let n=0;n<nn*120;n++){G=Yt(S.x,S.z),S.update(1/120,t.has(`demo`)?tn():{throttle:1,steer:0,handbrake:!1},v);let n=Yt(S.x,S.z),r=n-G;r>kt.length/2&&(r-=kt.length),r<-kt.length/2&&(r+=kt.length),At+=r/kt.length,G=n,e+=1/120,At>=1&&(--At,Ee++,console.log(`SIM lap ${Ee}: ${e.toFixed(2)}s best ${Math.min(Ft||1e9,e).toFixed(2)}`),e=0)}jt=e}let rn=performance.now()/1e3,an=1/120,on=0,sn=eg({car:S,world:v,input:H,camera:oe,params:t,race:()=>({mapId:g,mapName:qf[y]?.name??g,lapTime:jt,bestTime:Ft,laps:Ee,started:Mt,running:Te,camYaw:de,viewHeight:ce,chase:fe,u:(S.trackIndex-Jt+kt.length)%kt.length/kt.length,trackIndex:S.trackIndex}),onTeleport:e=>{let t=kt.length,n=((Jt+Math.round(e*t))%t+t)%t,r=kt[n],i=kt[(n+1)%t];if(!r||!i)return;let a=Math.atan2(-(i.x-r.x),-(i.z-r.z));S.place(r.x,r.z,a,v.groundAt?v.groundAt(r.x,r.z,a,n):0),S.trackIndex=n,G=n,Nt=(n-Jt+t)%t/t,At=0,qt(),ke=0}}),cn=()=>{requestAnimationFrame(cn);let e=performance.now()/1e3,r=Math.min(.05,e-rn);rn=e;let a=sn?.frozen()??!1,s=a?sn?.takePending()??0:0,c=Math.max(0,(De-performance.now())/1e3),l=c>0||Oe,u=!Te||l?{throttle:0,steer:0,handbrake:!1}:t.has(`demo`)?tn():H.read();fe&&H.look!==0&&(fe=!1);let d=fe&&Te&&!We&&!b;if(d){let e=S.heading-de;e=Math.atan2(Math.sin(e),Math.cos(e));let t=1.7+3.1*Math.min(1,Math.abs(S.speed)/24);de+=e*(1-Math.exp(-r*t))}if(de+=H.look*r*1.8,H.zoom!==0){if(qe){let e=Je?.[qf[V]?.id]?.length??0;B=Math.max(0,Math.min(B+Math.round(H.zoom/.0015)*2,Math.max(0,e-22)))}else le=null,ce=Et.clamp(ce*(1+H.zoom),13,40),ge();H.zoom=0}if(le){le.t=Math.min(1,le.t+r/.45);let e=1-(1-le.t)**3;ce=le.from+(le.to-le.from)*e,ge(),le.t>=1&&(le=null)}if(!H.paused&&(!a||s>0)){if(We)S.group.rotation.y+=r*.65,S.group.position.set(S.x,.24,S.z);else if(l)ke=0,H.forget(`ShiftLeft`,`ShiftRight`,`KeyF`),H.consumeReset()&&$t();else if(S.aiming)H.forget(`ShiftLeft`,`ShiftRight`,`KeyF`,`KeyV`,`KeyX`,`KeyR`),T.place(S.x,S.z,S.heading),T.marker(k.x,k.z),T.show(!0);else{T.show(!1),ke+=r;let e=0,t=a?s:6,n=i?o.remoteBodies():[];for(;ke>=an&&e++<t;){S.update(an,u,v),n.length&&S.separate(n),ke-=an;let e=S.trackIndex,t=kt[e]??kt[0];j.tick(an,S,u,{progress:(e-Jt+kt.length)%kt.length/kt.length,trackDist:Math.hypot(S.x-t.x,S.z-t.z),timed:Mt&&!a})}if(a&&(ke=0),(H.consumeKey(`ShiftLeft`)||H.consumeKey(`ShiftRight`)||H.consumeKey(`KeyF`))&&Te){let e=S.activatePower(v);if(e&&xe.power(S.power.name),e&&!S.power.aim){j.markPower(),j.noteEvent(`power`);let e=Math.round(jt*1e3);if(Mt&&e<=18e5){let t=S.power.blink?`blink`:`power`;sh(It,{x:+S.x.toFixed(2),z:+S.z.toFixed(2),h:+S.heading.toFixed(2),s:+S.slip.toFixed(2),t:e,e:t})}}}H.consumeKey(`KeyV`)&&j.setEnabled(!j.on),H.consumeKey(`KeyL`)&&!Te&&!We&&Ze(),qe&&!Te&&(H.consumeKey(`KeyA`)&&(V=(V-1+qf.length)%qf.length,B=0),H.consumeKey(`KeyD`)&&(V=(V+1)%qf.length,B=0)),H.consumeKey(`KeyX`)&&j.download().then(e=>console.log(`runs exported: ${e} laps`)).catch(()=>console.warn(`run export failed`)),H.consumeReset()&&(o.resetRace(),j.noteEvent(`reset`),j.endLap(0,!1),Zt(),j.beginLap({...M(),launch:!0}))}}Gm.user&&Gm.user.role===`admin`||(ct=!1);let m=Xt(S.x,S.z,G),h=kt[m],_=Math.hypot(S.x-h.x,S.z-h.z);S.onKerb=S.onRoad&&_>v.roadHalf-1;let x=(m-Jt+kt.length)%kt.length/kt.length,w=m-G;w>kt.length/2&&(w-=kt.length),w<-(kt.length/2)&&(w+=kt.length);let E=Math.abs(w)<=60;E&&(At+=w/kt.length);let D=E&&Mt&&Nt>.8&&x<.2&&At>.85;if(Nt=x,G=m,S.trackIndex=m,!Mt&&Te&&!l&&(i?Math.abs(S.speed)>1:Math.hypot(S.x-v.start.x,S.z-v.start.z)>5)&&(Mt=!0,qt(),It.push({x:S.x,z:S.z,t:0,h:S.heading,s:+S.slip.toFixed(2)})),!Mt||l||S.aiming||H.paused||a||(jt+=r,j.beginLap(M())),Mt&&!l&&!H.paused&&!a&&ch(It,Math.round(jt*1e3),S.x,S.z,S.heading,S.slip),D&&!Oe&&c<=0&&Te){let e=Math.round(jt*1e3);sh(It,{x:S.x,z:S.z,t:e,h:S.heading,s:+S.slip.toFixed(2)}),Lt=It.slice();let t=Ap(kp(It,tf[S.variant])),n=Math.max(0,e-t),r=n/1e3,a=Ft;if(Wt={ms:n,pb:a===0||r<a,delta:a>0?Math.round((r-a)*1e3):null,driftMs:t},Gt=performance.now()/1e3+4,!i&&(Ft===0||r<Ft)){Ft=r;try{localStorage.setItem(Pt,String(Ft))}catch{}}let s=It.slice(),c=M(),l=j.lapProof();i||Gm.submitLap(e,s,g,{car:c.carName,variant:c.variant,proof:l,driftBonusMs:t}).then(e=>{Gm.user?e.ok?e.rank?Ut(`LAP SAVED · RANK ${e.rank}`):e.improved?Ut(`LAP SAVED`):Ut(`LAP SAVED · BEST KEPT`):Ht(e.error??`LAP NOT SAVED`):Ht(`SIGN IN TO SAVE LAPS`,2.2),e.ok&&Kt()}),o.sendLap(e,Ee+1,!0),Ee++,console.log(`lap ${Ee} ${(e/1e3).toFixed(2)}s`),jt=0,--At,qt(),j.endLap(e,!0),j.beginLap(M()),rt++,it+=e;let u=$d[S.variant]??`PEARL GT`;at[u]=(at[u]??0)+1;try{localStorage.setItem(nt,JSON.stringify({laps:rt,ms:it,cars:at}))}catch{}}if(o.update(r,{x:S.x,z:S.z,heading:S.heading,speed:S.speed,u:x,lap:Ee,variant:S.variant,groundY:S.groundY}),v.update(Te&&!b&&!We?S:void 0),on-=r,on<=0&&Math.abs(S.speed)>4&&(S.drifting||!S.onRoad&&Math.abs(S.speed)>7)){on=S.drifting?.035:.07;let e=-Math.sin(S.heading),t=-Math.cos(S.heading),n=Math.cos(S.heading),r=-Math.sin(S.heading);Ot(S.x-e*1.1+n*.6,S.z-t*1.1+r*.6,-S.vx*.1,-S.vz*.1,!S.onRoad),Ot(S.x-e*1.1-n*.6,S.z-t*1.1-r*.6,-S.vx*.1,-S.vz*.1,!S.onRoad)}for(let e of Tt)e.life<=0||(e.life-=r,e.life<=0?e.sprite.visible=!1:(e.sprite.position.x+=e.vx*r,e.sprite.position.z+=e.vz*r,e.sprite.position.y+=e.vy*r,e.sprite.scale.multiplyScalar(1+r*1.5),e.sprite.material.opacity=Math.max(0,e.life/e.max*.5)));let O=d?ig(kt,m,S.onRoad?S.speed:0):0,A=1+Math.min(.14,Math.abs(S.speed)*.0048)+O;ue+=(A-ue)*(1-Math.exp(-r*2.5)),ge(),me.set(b?0:S.x+S.vx*.3,b?0:S.groundY*.7,b?0:S.z+S.vz*.3),pe.lerp(me,1-Math.exp(-r*7));let ee=Math.sin(de)*Math.cos(se)*140,te=Math.cos(de)*Math.cos(se)*140;oe.position.set(pe.x+ee,Math.sin(se)*140,pe.z+te),oe.lookAt(pe.x,pe.y,pe.z),ae.position.set(S.x+.22,S.groundY+.016,S.z+.26),ae.rotation.set(0,S.heading,0),ae.scale.set(1,1,1.3),ae.updateMatrix(),ne.setMatrixAt(0,ae.matrix),ne.instanceMatrix.needsUpdate=!0;let N=!i&&Gm.map===g?Gm.ghost:null,P=!!N&&re()&&Te&&Mt&&!H.paused&&!We&&!S.aiming;ie.update(P?N:null,jt*1e3,r,(e,t)=>{let n=Xt(e,t,G),r=kt[n],i=kt[(n+1)%kt.length];return!r||!i?null:Math.atan2(-(i.x-r.x),-(i.z-r.z))},v.groundAt),f.render(p,oe),sn?.update(e*1e3,f.info.render.calls,f.info.render.triangles),be.draw({car:S,lapTime:Mt?jt:0,bestTime:Ft,started:Te,paused:H.paused,laps:o.connected?o.myLap:Ee,room:i||void 0,racers:o.count,roomCap:o.cap,roomPeers:i&&!Te?o.peerNames():void 0,roomError:i&&!th(i)?`INVALID ROOM CODE`:o.full?`ROOM IS FULL`:o.reconnecting?`CONNECTION LOST · RETRYING`:void 0,inviteFeedback:e<I?Ne:void 0,connected:o.connected,roomFull:o.full,roomStatus:o.roomError||void 0,gamePixRoom:!1,place:o.place,toast:o.notice&&e<o.noticeUntil?o.notice:void 0,remoteCars:i?o.remoteBodies():void 0,countdown:c,finished:Oe,results:o.finalStandings,lapsToFinish:o.lapsToFinish,winner:o.winner?.name,atLine:Te&&!Mt,camLocked:fe,aiming:S.aiming,maps:qf.map(e=>({id:e.id,name:e.name})),carNames:$d,carStatRows:df(S.variant),power:{name:S.power.name,active:S.powerActive,ready:S.powerReady,cd:S.powerCd,time:S.powerTime,duration:S.power.duration,cooldown:S.power.cooldown,color:nf(S.variant),charge:S.power.exitBoost?Math.min(1,S.powerCharge/40):void 0},warning:Rt&&e<zt?Rt:void 0,notice:Bt&&e<Vt?Bt:void 0,lapBar:n(`lapbar`)&&Wt&&e<Gt&&Mt?{...Wt,a:Math.max(0,Math.min(1,(Gt-e)/.5))}:void 0,lapProgress:Mt?At:0,lapDelta:Wt&&e<Gt?Wt.delta:void 0,offTrack:Mt&&_>v.roadHalf+1.2,mapIndex:y,mapName:qf[y]?.name,account:Gm,adminPanel:ct&&Gm.user?.role===`admin`,adminDashboard:!0,adminConfirm:e/1e3<lt,adminUpload:e/1e3<dt?ut:void 0,garage:We,settings:Ke,settingsRows:[{name:`sound`,label:`SOUND`,on:!xe.muted},{name:`music`,label:`MUSIC`,on:Se.enabled},{name:`ghost`,label:`GHOST CAR`,on:re()},{name:`board`,label:`LEADERBOARD`,on:tt},{name:`car`,label:`DEFAULT CAR`,on:!0,value:$d[C]??`PEARL GT`}],stats:(()=>{let e=qf.map(e=>{let t=Gm.bests?.[e.id],n=st(e.id);return{map:e.id.toUpperCase(),best:t==null?n:t/1e3}}),t=e.filter(e=>e.best>0).map(e=>e.best),n=Object.entries(at).sort((e,t)=>t[1]-e[1])[0];return{maps:e,pbAvg:t.length?t.reduce((e,t)=>e+t)/t.length:0,laps:rt,driveMs:it,favCar:n?.[0]??`—`}})(),board:tt,fullBoard:qe?{maps:qf.map(e=>({id:e.id,name:e.name,rows:Je?.[e.id]??[]})),scroll:B,page:V,offline:Gm.offline,loading:Ye,me:(Gm.user?.username??``).toUpperCase()}:void 0,powerInfo:Ge,powerBlurb:S.power.blurb,powerEffect:S.power.effect,powerDuration:S.power.duration,powerCooldown:S.power.cooldown},e),he=be.garageBandTop,xe.update(S,u.throttle,H.paused||a||!Te)};if(document.getElementById(`gamepix-loading`)?.remove(),cn(),_.then(()=>{Gm.user&&Kt()}),window.game={car:S,world:v,camera:oe,renderer:f,scene:p,net:o,account:Gm,recorder:j,ui:be,sound:xe,music:Se,get finished(){return Oe},get countdown(){return Math.max(0,(De-performance.now())/1e3)},get laps(){return Ee},get lapTime(){return jt},get started(){return Mt},get running(){return Te},get chase(){return fe},get trace(){return It},get lastTrace(){return Lt},get warning(){return Rt},get ghost(){return ie.model},get ghostOn(){return re()}},sn){let e=window.game;e.dump=()=>sn.dump(),e.freeze=()=>sn.toggleFreeze(),e.step=(e=1)=>sn.queueStep(e),e.teleport=e=>sn.teleport(e),e.frozen=()=>sn.frozen()}}Sg().catch(e=>{document.getElementById(`gamepix-loading`)?.remove(),console.error(e),gg.getContext(`2d`)?.clearRect(0,0,gg.width,gg.height),_g.textContent=e instanceof Error?e.stack??String(e):String(e),_g.style.display=`block`});