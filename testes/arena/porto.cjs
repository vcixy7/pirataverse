const fs=require('fs'),vm=require('vm'),path=require('path'),{createCanvas,Path2D,Image,ImageData}=require('@napi-rs/canvas');
const html=fs.readFileSync('index.html','utf8'),js=html.replace(/\r\n/g,'\n').split('<script>')[1].split('</script>')[0];
const noop=()=>{},nodes={},map=createCanvas(1024,600),listeners={};
function el(id){
 const e=id==='#btCv'||id==='#map'||id==='canvas'||id==='#pvCook'||id==='#pvNews'?createCanvas(1024,600):{};
 return Object.assign(e,{focus:noop,scrollIntoView:noop,isConnected:true,hidden:['#isle','#me','#modal','#qt','#whPop'].includes(id),style:{setProperty:noop},dataset:{},classList:{toggle:noop,remove:noop,add:noop,contains:()=>false},querySelector:s=>node(s),querySelectorAll:()=>[],click:noop,appendChild:noop,addEventListener:(k,f)=>{listeners[id+k]=f},setPointerCapture:noop,setAttribute:noop,getBoundingClientRect:()=>({left:700,top:75,width:338,height:50,bottom:65,right:341})})
}
const node=s=>nodes[s]??=el(s);
const document={querySelector:node,getElementById:s=>node('#'+s),createElement:el,querySelectorAll:()=>[],documentElement:el('root'),addEventListener:noop,body:el('body')};
const store={getItem:()=>null,setItem:noop,removeItem:noop};
const c={Path2D,document,console,cancelAnimationFrame:noop,savePNG:(c,n)=>fs.writeFileSync(n+".png",c.toBuffer("image/png")),Image,ImageData,innerWidth:1024,innerHeight:600,location:new URL('http://localhost/'),URL,URLSearchParams,localStorage:store,sessionStorage:store,addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop}),requestAnimationFrame:noop,setTimeout:noop,setInterval:noop,clearTimeout:noop,clearInterval:noop,crypto,performance,navigator:{},devicePixelRatio:1,ResizeObserver:class{observe(){}},listeners};

if(process.argv[2]!=='desempenho'){
let body;
c.Blob=class{constructor(lines){body=lines.join('')}};
c.URL=class extends URL{static createObjectURL(){return 'blob:demo'}static revokeObjectURL(){}};
c.Worker=class {constructor(){this.ctx={postMessage:data=>this.onmessage({data})};vm.runInNewContext(body,this.ctx)}postMessage(data){this.ctx.onmessage({data})}terminate(){}};
}
Image.prototype.addEventListener=noop;c.window=c; vm.createContext(c);
function run(src){vm.runInContext(src,c,{timeout:110000})}
run(fs.readFileSync('assets/icons/icons.js','utf8'));
run(fs.readFileSync('combate/mare.js','utf8'));
run(js.replace('\nboot();',()=>'\nwindow.testRun=()=>{genWorld(MAR*1013);resize();buildOff();fit();window.testDraw=draw;window.testCode=async()=>{'+(fs.readFileSync(path.join(__dirname,'pirata.js'),'utf8')+fs.readFileSync(path.join(__dirname,(process.argv[2]||'sistemas')+'.js'),'utf8'))+'};};'));
for (let [,f] of html.matchAll(/src="(combate\/\w+.js)/g))if(!f.endsWith('mare.js'))run(fs.readFileSync(f,'utf8'));
console.time('init');c.testRun();console.timeEnd('init');c.testCode().catch(e=>{console.error(e);process.exitCode=1});

