const fs=require("fs");const s=fs.readFileSync(process.argv[2],"utf8");
const a=s.indexOf("const texAtom"),b=s.indexOf("const tidy = t =>");eval(s.slice(a,b).replace(/^const /gm,"var "));
const cases=[[String.raw`\frac{\sqrt{3}}{2}`,"√3/2"],[String.raw`\frac13\times`,"1/3·"],[String.raw`\frac43\pi r^3`,"4/3π r³"],
 [String.raw`\cos\frac{5\pi}{3}+\sen\left(-\frac{5\pi}{6}\right)`,"cos 5π/3+sen(-5π/6)"],[String.raw`\cos\left(2\pi-\frac{\pi}{3}\right)=\frac12`,"cos(2π-π/3)=1/2"],
 [String.raw`x=\frac{-b\pm\sqrt{b^{2}-4ac}}{2a}`,"x=(-b±√(b²-4ac))/2a"],[String.raw`\sqrt{\frac{1}{2}}`,"√(1/2)"],[String.raw`\frac{\frac{1}{2}}{3}`,"(1/2)/3"],
 [String.raw`\text{VAB}=\text{VBP}-\text{CI}`,"VAB=VBP-CI"],[String.raw`e^{x+1}`,"e^(x+1)"]];
let bad=0;for(const [t,want] of cases){const got=texPlain(t);const ok=got===want;if(!ok)bad++;console.log(ok?"PASS":"FAIL",t.padEnd(44),"→",got,ok?"":"(esperado "+want+")")}
console.log("falhas:",bad);
