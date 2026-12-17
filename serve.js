// 로컬 미리보기용 정적 서버: node serve.js → http://localhost:5174
const http=require("http"),fs=require("fs"),path=require("path");
const root=__dirname,types={".html":"text/html;charset=utf-8",".css":"text/css",".js":"text/javascript"};
http.createServer((q,s)=>{let p=q.url.split("?")[0];if(p==="/")p="/index.html";const f=path.join(root,path.normalize(p));
 if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end("404")}
 s.writeHead(200,{"Content-Type":types[path.extname(f)]||"text/plain"});fs.createReadStream(f).pipe(s)}).listen(5174,()=>console.log("http://localhost:5174"));
