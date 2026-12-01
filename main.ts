// Tiny spreadsheet; errors are thrown as {e} and caught per cell.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const I0=process.env.MAKEFUN_INPUT_DIR??'/input',O0=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const X=e=>{throw {e};};
const T=v=>{if (v?.e) throw v; return v;};
const V=f=>{try {return f();} catch (e) {return e;}};
const fin=x=>isFinite(x)?x:X('#NUM!');
const N=v=>{let m; return typeof v=='number'?v:v===null?0:typeof v=='boolean'?+v
: (m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v))?m[2]?m[1] / 100:+m[1]:X('#VALUE!');};
const S=v=>typeof v=='string'?v:v===null?'':typeof v=='boolean'?(v?'TRUE':'FALSE'):v===0?'0':String(Number(v.toPrecision(15)));
const Bo=v=>typeof v=='boolean'?v:v===null?false:typeof v=='number'?v!==0:{TRUE: true,FALSE: false}[v.toUpperCase()]??X('#VALUE!');
const I=v=>Math.trunc(N(v));
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const z=v=>typeof v=='number'?0:typeof v=='string'?'':false;
const O=(a,b)=>{
if (a===null||b===null) {if (a===b) return 0; a===null?a=z(b):b=z(a);}
const x=rk(a),y=rk(b);
if (x!=y) return x<y?-1:1;
if (x==1) {a=a.toLowerCase(); b=b.toLowerCase();}
return a<b?-1:a>b?1:0;
};
const bn=(p,x,y)=>{
if (p=='&') {const s=S(x); return s+S(T(y));}
if ('=<>'.includes(p[0])) {
T(y); const o=O(x,y);
return {'=': o==0,'<>': o!=0,'<': o<0,'>': o>0,'<=': o <= 0,'>=': o >= 0}[p];
}
const a=N(x),b=N(T(y));
return p=='+'?fin(a+b):p=='-'?fin(a-b):p=='*'?fin(a*b)
: p=='/'?b===0?X('#DIV/0!'):fin(a / b)
: a===0&&b===0?X('#NUM!'):a===0&&b<0?X('#DIV/0!'):fin(Math.pow(a,b));
};
const R=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const cc=s=>[s.charCodeAt(0)-64,+s.slice(1)];

function run(text) {
const at={},cells=[];
for (const l of text.split('\n')) {
if (!l) continue;
const k=l.indexOf('\t'),s=l.slice(k+1),[c,r]=cc(l.slice(0,k));
const x={ref: l.slice(0,k),c,r,s};
if (s[0]=='=') {x.D=[]; x.f=parse(s.slice(1),x.D); x.F=true; cells.push(x);}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
at[x.ref]=x;
}
for (const f of cells) f.dep=cells.filter(g=>f.D.some(q=>g.c >= q.c1&&g.c <= q.c2&&g.r >= q.r1&&g.r <= q.r2));
for (const f of cells) {
const seen=new Set(),st=[...f.dep];
while (st.length) {const g=st.pop(); if (g==f) f.circ=true; if (!seen.has(g)) {seen.add(g); st.push(...g.dep);}}
}
const cell=(c,r)=>{
const x=at[String.fromCharCode(64+c)+r];
if (!x) return null;
if (!x.F) return x.v;
if (x.circ) return {e: '#CIRC!'};
if (x.v===undefined) x.v=V(()=>x.f()??0);
return x.v;
};
const cs=q=>{const o=[]; for (let r=q.r1; r <= q.r2; r++) for (let c=q.c1; c <= q.c2; c++) o.push(cell(c,r)); return o;};
const ns=a=>{
const o=[];
for (const g of a) if (g.q) {for (const v of cs(g.q)) {T(v); if (typeof v=='number') o.push(v);}} else o.push(N(g()));
return o;
};
const ar=(a,lo,hi)=>{if (a.length<lo||a.length>hi) X('#VALUE!');};
const lk=(v,l,t)=>{
let f=-1;
for (let k=0; k<l.length; k++) {
const x=l[k];
if (x===null||x.e||rk(x)!=rk(v)) continue;
const o=O(x,v);
if (t==0) {if (!o) return k;} else if (t>0?o <= 0:o >= 0) f=k; else break;
}
return f;
};
const sd=(a,l)=>{
ar(a,1,2);
const t=S(a[0]()),n=a.length>1?I(a[1]()):1;
if (n<0) X('#VALUE!');
return l?t.slice(0,n):n?t.slice(-n):'';
};
const pt=(a,k)=>{
ar(a,1,1);
const n=Math.floor(N(a[0]()));
if (n<61||n>2958465) X('#NUM!');
const d=new Date((n-25569)*864e5);
return [d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];
};
const FN={
SUM: a=>{let s=0; for (const x of ns(a)) s+=x; return fin(s);},
AVERAGE: a=>{const o=ns(a); if (!o.length) X('#DIV/0!'); return fin(FN.SUM(a) / o.length);},
MIN: a=>{const o=ns(a); return o.length?Math.min(...o):0;},
MAX: a=>{const o=ns(a); return o.length?Math.max(...o):0;},
COUNT: a=>{
let n=0;
for (const g of a) if (g.q) n+=cs(g.q).filter(v=>typeof v=='number').length;
else try {const v=g(); if (typeof v=='string') {N(v); n++;} else n+=typeof v=='number'||typeof v=='boolean';} catch {}
return n;
},
IF: a=>{ar(a,2,3); return Bo(a[0]())?a[1]():a.length>2?a[2]():false;},
VLOOKUP: a=>{
ar(a,3,4);
const v=a[0]();
if (v===null) X('#N/A');
const q=a[1].q;
if (!q) X('#VALUE!');
const c=I(a[2]()),ap=a.length>3?Bo(a[3]()):true;
if (c<1) X('#VALUE!');
if (c>q.c2-q.c1+1) X('#REF!');
const k=lk(v,cs({...q,c2: q.c1}),ap?1:0);
return k<0?X('#N/A'):cell(q.c1+c-1,q.r1+k);
},
INDEX: a=>{
ar(a,2,3);
const q=a[0].q;
if (!q) X('#VALUE!');
let r=I(a[1]()),c=1;
if (a.length>2) c=I(a[2]()); else if (q.r1==q.r2&&q.c2>q.c1) {c=r; r=1;}
if (r<1||c<1) X('#VALUE!');
if (r>q.r2-q.r1+1||c>q.c2-q.c1+1) X('#REF!');
return cell(q.c1+c-1,q.r1+r-1);
},
MATCH: a=>{
ar(a,2,3);
const v=a[0]();
if (v===null) X('#N/A');
const q=a[1].q;
if (!q) X('#VALUE!');
const t=a.length>2?Math.sign(I(a[2]())):1;
if (q.r1!=q.r2&&q.c1!=q.c2) X('#N/A');
const k=lk(v,cs(q),t);
return k<0?X('#N/A'):k+1;
},
CONCAT: a=>{let s=''; for (const g of a) for (const v of g.q?cs(g.q):[g()]) s+=S(T(v)); return s;},
LEFT: a=>sd(a,true),
RIGHT: a=>sd(a,false),
LEN: a=>{ar(a,1,1); return S(a[0]()).length;},
DATE: a=>{
ar(a,3,3);
const [y,m,d]=a.map(g=>I(g()));
if (y<1900||y>9999) X('#NUM!');
const s=Date.UTC(y,m-1,1) / 864e5+25569+d-1;
return s >= 61&&s <= 2958465?s:X('#NUM!');
},
YEAR: a=>pt(a,0),MONTH: a=>pt(a,1),DAY: a=>pt(a,2),
};
function parse(src,D) {
const t=[]; let i=0,m;
R.lastIndex=0;
while ((m=R.exec(src))) t.push(m);
const o=()=>t[i]?.[5];
const L=(n,ops)=>()=>{
let a=n();
while (ops.includes(o())) {const p=t[i++][5],x=a,y=n(); a=()=>bn(p,x(),V(y));}
return a;
};
const pr=()=>{
const m=t[i++];
if (m[1]) {const v=+m[1]; return ()=>v;}
if (m[2]) {const v=m[2].slice(1,-1).replaceAll('""','"'); return ()=>v;}
if (m[3]) {
const [p,q=p]=m[3].replaceAll('$','').split(':'),[c,r]=cc(p),[c2,r2]=cc(q);
const g={c1: Math.min(c,c2),r1: Math.min(r,r2),c2: Math.max(c,c2),r2: Math.max(r,r2)};
D.push(g);
const f=q!=p?()=>X('#VALUE!'):()=>T(cell(g.c1,g.r1));
f.q=g;
return f;
}
if (m[4]) {
const w=m[4].toUpperCase();
if (o()=='(') {
i++;
const a=[];
if (o()!=')') {a.push(cp()); while (o()==',') {i++; a.push(cp());}}
i++;
return ()=>FN[w]?T(FN[w](a)):X('#NAME?');
}
return w=='TRUE'||w=='FALSE'?()=>w=='TRUE':()=>X('#NAME?');
}
const e=cp();
i++;
return e;
};
const un=()=>{
if (o()=='-'||o()=='+') {
const p=t[i++][5],a=un();
return p=='+'?()=>a():()=>{const x=N(a()); return x?-x:0;};
}
return pr();
};
const pc=()=>{let a=un(); while (o()=='%') {i++; const b=a; a=()=>N(b()) / 100;} return a;};
const cp=L(L(L(L(L(pc,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cp();
}
return cells.map(x=>{
const v=cell(x.c,x.r);
return x.ref+'\t'+(v.e??(typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):String(v)))+'\n';
}).join('');
}
for (const id of readdirSync(I0).sort()) {
mkdirSync(`${O0}/${id}`,{recursive: true});
writeFileSync(`${O0}/${id}/values.txt`,run(readFileSync(`${I0}/${id}/workbook.txt`,'utf8')));
}
