// Differential test of the in-browser compiler against native gcc: scanf/printf conversions, integer edge cases,
// arrays, malloc. Run: node tests/compiler_diff.cjs [name-filter]. Exits 1 on any difference.
// Known and accepted differences are left out on purpose (see compiler/README.md).
const fs=require('fs'),path=require('path'),cp=require('child_process');
const os=require('os');
const W=require('../tools/wcc.js');
const D=fs.mkdtempSync(path.join(os.tmpdir(),'aloo-diff-')); const only=process.argv[2];
const progs=[]; // {name, src, inputs}
// ---- scanf
const decl=`#include <stdio.h>
int main(void){ int a=-7,b=-7; char c='?',d='?'; char s[64]="?",t[64]="?"; long long L=-7; double f=-7; float g=-7; unsigned x=7; short h=-7; signed char hh=-7; int i;
 for(i=0;i<5;i++){ int r=scanf(FMT, ARGS); printf("r=%d a=%d b=%d c=%d d=%d s=[%s] t=[%s] L=%lld f=%.6f g=%.4f x=%x h=%d hh=%d\\n",r,a,b,c,d,s,t,L,f,g,x,h,hh); if(r==EOF) break; }
 return 0;}`;
const sfmts=[['"%d"','&a'],['"%d %d"','&a,&b'],['"%d%d"','&a,&b'],['"%c"','&c'],['" %c"','&c'],['"%c%c"','&c,&d'],['" %c %c"','&c,&d'],['"%s"','s'],['"%s %s"','s,t'],['"%lld"','&L'],['"%lf"','&f'],['"%f"','&g'],['"%x"','&x'],['"%X"','&x'],['"%d,%d"','&a,&b'],['"%d %c"','&a,&c'],['"%d\\n"','&a'],['"%dx%d"','&a,&b'],['"abc%d"','&a'],['"%3d"','&a'],['"%5s"','s'],['"%u"','&x'],['"%i"','&a'],['"%*d %d"','&a'],['"%[a-z]"','s'],['"%[^\\n]"','s'],['"%d%%"','&a'],['"%hd"','&h'],['"%hhd"','&hh'],['"%d %s"','&a,s'],['" %d"','&a'],['"%c %d"','&c,&a'],['"%lf %lf"','&f,&f'],['"%2d%2d"','&a,&b'],['"%o"','&x'],['"%ld"','&a']];
const sin=['','\n',' ','   \n  ','12 34','12 34\n56 78\n','-5','+7','abc','12abc','ff','FF 10','1.5e3','.5','5.','a b','\n\n7','99999999999','2147483648','-2147483649','4294967295','007','1,2','3x4','abc12','x','xy z','12\n','12 \n','7 8 9 10 11','-0','3.14 2.71','1e5 2','  hello   world  ','a','ab','a b c d e','1 a','1\na\n2\nb','1.5','-1.5e-3','12345678901234567890','1,','1,2,3','%5','5%','\t7\t','\r\n8\r\n','abcdefghijklmnopqrstuvwxyz','ABC','a1','z9','1.','1.e2','.e2','00x1','08','0b1'];
sfmts.forEach(([f,a],k)=>progs.push({name:'scanf_'+k,src:decl.replace('FMT',f).replace('ARGS',a),inputs:sin}));
// ---- printf
const ints=['0','1','-1','42','-42','255','65535','123456789','2147483647','(-2147483647-1)','-2147483647'];
const lls=['0LL','1LL','-1LL','4294967296LL','9223372036854775807LL','(-9223372036854775807LL-1)','1234567890123LL'];
const dbls=['0.0','-0.0','0.5','1.5','2.5','0.1','0.2','0.1+0.2','3.14159265358979','1e10','1e-5','123456789.123','99999.5','999999.5','0.000123456','100000.0','1234567.0','1e15','1e16','1e21','-2.5','0.05','0.95','9.995','1.0/3','2.0/3','12345.6789','1e300*1e300','-1e300*1e300','0.5e-4','100.0','1.0','10.0','123456.0','1e6','1e5','0.0001','0.00001'];
const ifm=['%d','%5d','%-5d|','%05d','%+d','% d','%x','%X','%#x','%o','%#o','%u','%10u','%i','%8.3d','%.0d','%-8d|','%+5d','%hd','%hhd','%c'];
const lfm=['%lld','%llu','%llx','%20lld','%-20lld|','%+lld','%020lld','%lli'];
const dfm=['%f','%.0f','%.1f','%.2f','%.3f','%10.3f','%-10.2f|','%+.2f','%08.3f','% f','%#.0f','%e','%.0e','%.3e','%12.4e','%E','%g','%.0g','%.1g','%.3g','%.10g','%G','%10g','%-10g|','%+g','%#g','%5.1f','%.15f','%.20f','%.17g','%lf','%.2lf'];
let body='#include <stdio.h>\n#include <limits.h>\nint main(void){\n';
ints.forEach(v=>ifm.forEach(f=>{ if(f==='%c'){body+=`printf("${f}|\\n",(65+(${v}&15)));\n`} else if(/[xXou]/.test(f)&&v.startsWith('(-'))body+=`printf("${f}|\\n",(unsigned)${v});\n`; else body+=`printf("${f}|\\n",${/[xXou]/.test(f)?'(unsigned)':''}${v});\n`;}));
lls.forEach(v=>lfm.forEach(f=>body+=`printf("${f}|\\n",${/[xu]/.test(f)?'(unsigned long long)':''}${v});\n`));
dbls.forEach(v=>dfm.forEach(f=>body+=`printf("${f}|\\n",${v});\n`));
body+='return 0;}\n';
progs.push({name:'printf_numbers',src:body,inputs:['']});
let b2='#include <stdio.h>\nint main(void){\n';
const strs=['""','"a"','"hello"','"hello world"','"tab\\there"'];
const sf=['%s','%10s','%-10s|','%.3s','%10.3s','%-10.3s|','%.0s','%5s','%c%c%c'];
strs.forEach(v=>sf.forEach(f=>{ b2+= f==='%c%c%c'?`printf("${f}|\\n",${v}[0]?${v}[0]:'.','x','y');\n`:`printf("${f}|\\n",${v});\n`;}));
b2+='printf("%%|%d%%\\n",5);printf("no newline at end");printf("%c",0x41);printf("%5c|%-5c|\\n",\'a\',\'b\');printf("%*d|%-*d|%.*f\\n",6,42,6,42,2,3.14159);printf("%s\\n",(char*)0);printf("%d %d %d\\n",1,2,3);\nputs("puts");putchar(\'z\');putchar(10);printf("%zu %ld %lu\\n",(unsigned long)5,(long)-5,(unsigned long)7);\nreturn 0;}\n';
progs.push({name:'printf_strings',src:b2,inputs:['']});
// ---- integer edge cases / language
progs.push({name:'int_edges',inputs:[''],src:`#include <stdio.h>
#include <limits.h>
#include <stdbool.h>
int main(void){ int a=INT_MAX, b=INT_MIN; unsigned u=a; u+=1; long long big=(long long)a*a;
 printf("%u %lld %d\\n",u,big,(int)(unsigned)b);
 printf("%d %d %d %d\\n",-7/2,-7%2,7/-2,7%-2);
 printf("%d %d %d\\n",1<<30,-1>>1,(int)((unsigned)-1>>28));
 char c=200; unsigned char uc=200; signed char sc=-100; printf("%d %d %d %d\\n",c,uc,sc,(char)(sc*2));
 printf("%d %d\\n",(int)3.99,(int)-3.99); printf("%d\\n",(int)(0.1+0.2==0.3));
 short sh=(short)70000; printf("%d %d\\n",sh,(unsigned short)sh);
 printf("%lld %lld\\n",(long long)INT_MIN*-1,LLONG_MAX/3);
 printf("%d %d %d\\n",sizeof(int),sizeof(long long),sizeof(char));
 printf("%d %d\\n",'a'+1,'z'-'a'); bool t=5; printf("%d\\n",t);
 double d=1.0/3; float f=1.0f/3; printf("%.10f %.10f %f\\n",d,f,(double)f);
 printf("%d\\n",(int)(2.5+0.5)); printf("%d %d\\n",5/2*2,5*2/2); printf("%.3f\\n",(double)(7/2)); printf("%.3f\\n",7/2.0);
 int x=5; printf("%d\\n",x); printf("%d %d %d\\n",!5,~5,-(-5));
 printf("%lld\\n",(long long)1<<40); unsigned long long ull=18446744073709551615ULL; printf("%llu %lld\\n",ull,(long long)ull);
 printf("%d\\n",abs_like(-3)); return 0;}
int abs_like(int v){return v<0?-v:v;}`.replace('int main','int abs_like(int);\nint main')});
progs.push({name:'arrays_malloc',inputs:['5\n3 1 4 1 5\n','0\n','1\n9\n','8\n-1 -2 -3 -4 5 6 7 8\n'],src:`#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
int main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *a=(int*)malloc(sizeof(int)*(n>0?n:1)); int i,j;
 for(i=0;i<n;i++) scanf("%d",&a[i]);
 for(i=0;i<n;i++) for(j=0;j+1<n-i;j++) if(a[j]>a[j+1]){int t=a[j];a[j]=a[j+1];a[j+1]=t;}
 for(i=0;i<n;i++) printf("%d ",a[i]); printf("\\n");
 long long sum=0; for(i=0;i<n;i++) sum+=a[i]; printf("%lld\\n",sum);
 char *s=(char*)calloc(100,1); for(i=0;i<26;i++) s[i]='a'+i; printf("%s\\n",s);
 int *b=(int*)realloc(a,sizeof(int)*1000); b[999]=7; printf("%d\\n",b[999]); free(b); free(s);
 bool sieve[100]; for(i=0;i<100;i++) sieve[i]=true; sieve[0]=sieve[1]=false; for(i=2;i*i<100;i++) if(sieve[i]) for(j=i*i;j<100;j+=i) sieve[j]=false; int cnt=0; for(i=0;i<100;i++) cnt+=sieve[i]; printf("%d\\n",cnt);
 double *dd=(double*)malloc(8*10); for(i=0;i<10;i++) dd[i]=i*0.5; double m=0; for(i=0;i<10;i++) m+=dd[i]; printf("%.2f\\n",m); free(dd); return n>3?3:0;}`});
progs.push({name:'chars_loop',inputs:['hello world 123\n','abc\n',''],src:`#include <stdio.h>
int main(void){ int c, n=0, letters=0, digits=0; while((c=getchar())!=EOF){ n++; if(c>='a'&&c<='z') letters++; else if(c>='0'&&c<='9') digits++; putchar(c>='a'&&c<='z'?c-32:c);} printf("\\n%d %d %d\\n",n,letters,digits); char buf[20]; int k=0; for(k=0;k<19;k++) buf[k]='A'+k%26; buf[19]=0; printf("%s\\n",buf); return 0;}`});
progs.push({name:'exit_codes',inputs:[''],src:`#include <stdio.h>
#include <stdlib.h>
int main(void){ printf("before"); exit(3); }`});
progs.push({name:'scanf_ret_mix',inputs:['3\nabc 2.5 x\n','5 6\n7\n','x\n','','  \n'],src:`#include <stdio.h>
int main(void){ int n=0; char s[20]; double f=0; char c='?'; int r1=scanf("%d",&n); int r2=scanf("%19s",s); int r3=scanf("%lf",&f); int r4=scanf(" %c",&c); int r5=scanf("%d",&n); printf("%d %d %d %d %d | %d %s %.2f %c\\n",r1,r2,r3,r4,r5,n,r2>0?s:"-",f,c); return 0;}`});
const sel=progs.filter(p=>!only||p.name.includes(only));
let bad=0,ok=0; const diffs=[];
for(const p of sel){
  const cf=path.join(D,p.name+'.c'), ex=path.join(D,p.name+'.exe');
  fs.writeFileSync(cf,p.src);
  const g=cp.spawnSync('gcc',['-std=gnu99','-w','-o',ex,cf],{encoding:'utf8'});
  if(g.status!==0){console.log('GCC FAIL',p.name,g.stderr.slice(0,300));continue;}
  const w=W.compile(p.src);
  if(!w.ok){console.log('WCC FAIL',p.name,w.stderr.slice(0,400));bad++;continue;}
  for(const inp of p.inputs){
    const gr=cp.spawnSync(ex,[],{input:inp,encoding:'utf8',timeout:10000});
    const wr=W.exec(w.module,inp);
    const same=gr.stdout===wr.stdout&&(gr.status===wr.exitCode||wr.kind!=='ok');
    if(same)ok++;else{bad++;diffs.push({name:p.name,inp,g:gr.stdout,w:wr.stdout,gs:gr.status,ws:wr.exitCode,kind:wr.kind,trap:wr.trap});}
  }
}
// line-level diff report
const seen=new Set();
for(const d of diffs){
  const gl=d.g.split('\n'),wl=d.w.split('\n');
  let shown=0;
  for(let i=0;i<Math.max(gl.length,wl.length)&&shown<1;i++) if(gl[i]!==wl[i]){ const key=d.name+'|'+gl[i]+'|'+wl[i]; if(seen.has(key))continue; seen.add(key); shown++; console.log(`DIFF ${d.name} input=${JSON.stringify(d.inp)} line${i}\n  gcc: ${JSON.stringify(gl[i])}\n  wcc: ${JSON.stringify(wl[i])}`); }
  if(d.gs!==d.ws||d.kind!=='ok') console.log(`EXIT ${d.name} input=${JSON.stringify(d.inp)} gcc=${d.gs} wcc=${d.ws} ${d.kind} ${d.trap||''}`);
}
console.log(`same=${ok} different=${bad}`);
fs.rmSync(D,{recursive:true,force:true});
process.exit(bad?1:0);
