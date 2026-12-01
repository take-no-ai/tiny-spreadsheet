import{mkdirSync as mk,readdirSync as ls,readFileSync as rf,writeFileSync as wf}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const R=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const ie=v=>v?.e!=null,Er=e=>({e}),V=Er('#VALUE!'),M=Er('#NUM!'),RF=Er('#REF!'),NA=Er('#N/A'),DZ=Er('#DIV/0!'),NM=Er('#NAME?'),ty=v=>typeof v;
const AR={IF:23,VLOOKUP:34,INDEX:23,MATCH:23,LEN:11,LEFT:12,RIGHT:12,DATE:33,YEAR:11,MONTH:11,DAY:11};
const cell=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src,D){
const T=[];let m,i=0;R.lastIndex=0;
while(m=R.exec(src))T.push(m[1]?[0,+m[1]]:m[2]?[0,m[2].slice(1,-1).replaceAll('""','"')]:m[3]?[1,m[3].replaceAll('$','')]:m[4]?[2,m[4].toUpperCase()]:[3,m[5]]);
const op=v=>T[i]?.[0]==3&&T[i][1]==v;
const B=(nx,ops)=>()=>{let a=nx();while(ops.includes(T[i]?.[0]==3&&T[i][1]))a={t:'b',op:T[i++][1],a,b:nx()};return a};
const pr=()=>{
const[k,v]=T[i++];
if(k<1)return{t:'l',v};
if(k==1){
const[p,q]=v.split(':'),a=cell(p),b=q?cell(q):a;
const n={t:q?'g':'r',c1:Math.min(a[0],b[0]),r1:Math.min(a[1],b[1]),c2:Math.max(a[0],b[0]),r2:Math.max(a[1],b[1])};
D.push(n);return n}
if(k==2){
if(op('(')){
i++;const a=[];
if(!op(')')){a.push(cm());while(op(',')){i++;a.push(cm())}}
i++;return{t:'f',n:v,a}}
return v=='TRUE'||v=='FALSE'?{t:'l',v:v=='TRUE'}:{t:'n'}}
const e=cm();i++;return e};
const un=()=>op('-')||op('+')?{t:'u',op:T[i++][1],a:un()}:pr();
const pc=()=>{let a=un();while(op('%')){i++;a={t:'p',a}}return a};
const cm=B(B(B(B(B(pc,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cm()}
function solve(txt){
const at=new Map,L=[];
for(const l of txt.split('\n')){
if(!l)continue;
const t=l.indexOf('\t'),ref=l.slice(0,t),s=l.slice(t+1),[c,r]=cell(ref),x={ref,c,r,f:s[0]=='='};
if(x.f){x.D=[];x.a=parse(s.slice(1),x.D)}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
at.set(r*32+c,x);L.push(x)}
const F=[...at.values()].filter(x=>x.f);
for(const f of F)f.d=F.filter(g=>f.D.some(q=>g.c>=q.c1&&g.c<=q.c2&&g.r>=q.r1&&g.r<=q.r2));
for(const f of F){
const s=new Set,k=[...f.d];
while(k.length){const g=k.pop();if(g==f){f.z=1;break}if(!s.has(g)){s.add(g);k.push(...g.d)}}}
const cv=(c,r)=>{
const x=at.get(r*32+c);
if(!x)return null;
if(!x.f)return x.v;
if(x.z)return Er('#CIRC!');
if(x.v===undefined)x.v=ev(x.a)??0;
return x.v};
const fi=v=>Number.isFinite(v)?v:M;
const N=v=>{
if(ty(v)=='number')return v;
if(v===null)return 0;
if(ie(v))return v;
if(ty(v)=='boolean')return+v;
const m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);
return m?m[2]?m[1]/100:+m[1]:V};
const S=v=>ty(v)=='string'?v:v===null?'':ie(v)?v:ty(v)=='boolean'?v?'TRUE':'FALSE':''+Number(v.toPrecision(15));
const Bo=v=>ty(v)=='boolean'||ie(v)?v:v===null?false:ty(v)=='number'?v!=0:{TRUE:true,FALSE:false}[v.toUpperCase()]??V;
const rk=v=>ty(v)=='number'?0:ty(v)=='string'?1:2;
const od=(a,b)=>{
if(a===null||b===null){
if(a===b)return 0;
if(a===null)a=[0,'',false][rk(b)];else b=[0,'',false][rk(a)]}
const x=rk(a),y=rk(b);
if(x!=y)return x<y?-1:1;
if(x==1){a=a.toLowerCase();b=b.toLowerCase()}else{a=+a;b=+b}
return a<b?-1:a>b?1:0};
const lk=(v,list,t)=>{
let f=-1;
for(let k=0;k<list.length;k++){
const x=list[k];
if(x===null||ie(x)||rk(x)!=rk(v))continue;
const o=od(x,v);
if(t==0){if(o==0)return k}
else if(t>0?o<=0:o>=0)f=k;
else break}
return f};
const iv=n=>{const x=N(ev(n));return ie(x)?x:Math.trunc(x)};
const rc=n=>n.c1?n:null;
const cs=q=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(cv(c,r));return o};
const ag=g=>a=>{
const o=[];
for(const n of a){
const q=rc(n);
for(const v of q?cs(q):[N(ev(n))]){if(ie(v))return v;if(ty(v)=='number')o.push(v)}}
return g(o)};
const sum=x=>x.reduce((s,v)=>s+v,0);
const sd=(a,l)=>{
const t=S(ev(a[0]));
if(ie(t))return t;
const n=a[1]?iv(a[1]):1;
if(ie(n))return n;
if(n<0)return V;
return l?t.slice(0,n):n?t.slice(-n):''};
const lu=(a,w)=>{
const v=ev(a[0]);
if(ie(v))return v;
if(v===null)return NA;
const q=rc(a[1]);
if(!q)return V;
let c,t=1;
if(w){
c=iv(a[2]);
if(ie(c))return c;
t=a[3]?Bo(ev(a[3])):true;
if(ie(t))return t;
if(c<1)return V;
if(c>q.c2-q.c1+1)return RF;
t=+t}
else{
if(a[2]){t=iv(a[2]);if(ie(t))return t;t=Math.sign(t)}
if(q.r1!=q.r2&&q.c1!=q.c2)return NA}
const k=lk(v,cs(w?{...q,c2:q.c1}:q),t);
return k<0?NA:w?cv(q.c1+c-1,q.r1+k):k+1};
const pt=(a,k)=>{
let n=N(ev(a[0]));
if(ie(n))return n;
n=Math.floor(n);
if(n<61||n>2958465)return M;
const d=new Date((n-25569)*864e5);
return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const FN={
SUM:ag(x=>fi(sum(x))),
AVERAGE:ag(x=>x.length?fi(sum(x)/x.length):DZ),
MIN:ag(x=>x.length?Math.min(...x):0),
MAX:ag(x=>x.length?Math.max(...x):0),
COUNT:a=>{
let n=0;
for(const g of a){
const q=rc(g);
if(q)n+=cs(q).filter(v=>ty(v)=='number').length;
else{const v=ev(g);if(v!==null&&!ie(v)&&!ie(N(v)))n++}}
return n},
IF:a=>{const c=Bo(ev(a[0]));return ie(c)?c:c?ev(a[1]):a[2]?ev(a[2]):false},
VLOOKUP:a=>lu(a,1),
MATCH:a=>lu(a,0),
INDEX:a=>{
const q=rc(a[0]);
if(!q)return V;
let r=iv(a[1]),c=1;
if(ie(r))return r;
if(a[2]){c=iv(a[2]);if(ie(c))return c}
else if(q.r1==q.r2&&q.c2>q.c1){c=r;r=1}
if(r<1||c<1)return V;
if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)return RF;
return cv(q.c1+c-1,q.r1+r-1)},
CONCAT:a=>{
let s='';
for(const n of a){
const q=rc(n);
for(const v of q?cs(q):[ev(n)]){const t=S(v);if(ie(t))return t;s+=t}}
return s},
LEFT:a=>sd(a,1),
RIGHT:a=>sd(a,0),
LEN:a=>{const t=S(ev(a[0]));return ie(t)?t:t.length},
DATE:a=>{
const p=[];
for(const n of a){const x=iv(n);if(ie(x))return x;p.push(x)}
const[y,m,d]=p;
if(y<1900||y>9999)return M;
const s=Date.UTC(y,m-1,d)/864e5+25569;
return s>=61&&s<=2958465?s:M},
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2)};
const bn=(o,a,b)=>{
if(o=='&'){const s=S(a);if(ie(s))return s;const t=S(b);return ie(t)?t:s+t}
if('+-*/^'.includes(o)){
const x=N(a);
if(ie(x))return x;
const y=N(b);
if(ie(y))return y;
if(o=='/'&&y===0)return DZ;
if(o=='^'){if(x===0&&y===0)return M;if(x===0&&y<0)return DZ}
return fi({'+':x+y,'-':x-y,'*':x*y,'/':x/y,'^':Math.pow(x,y)}[o])}
if(ie(a))return a;
if(ie(b))return b;
const c=od(a,b);
return{'=':c==0,'<>':c!=0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0}[o]};
const ev=n=>{
switch(n.t){
case'l':return n.v;
case'r':return cv(n.c1,n.r1);
case'g':return V;
case'n':return NM;
case'u':{const v=ev(n.a);if(n.op=='+')return v;const x=N(v);return ie(x)?x:x===0?0:-x}
case'p':{const x=N(ev(n.a));return ie(x)?x:x/100}
case'f':{
const f=FN[n.n],r=AR[n.n],l=n.a.length;
if(!f)return NM;
return r&&(l<~~(r/10)||l>r%10)?V:f(n.a)}
default:return bn(n.op,ev(n.a),ev(n.b))}};
const fmt=v=>ie(v)?v.e:ty(v)=='string'?JSON.stringify(v):ty(v)=='number'?''+(v||0):S(v);
return L.filter(x=>x.f).map(x=>x.ref+'\t'+fmt(cv(x.c,x.r))+'\n').join('')}
for(const id of ls(I)){
mk(`${O}/${id}`,{recursive:true});
wf(`${O}/${id}/values.txt`,solve(rf(`${I}/${id}/workbook.txt`,'utf8')))}
