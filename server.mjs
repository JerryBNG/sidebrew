import http from 'node:http'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('./public/',import.meta.url)))
const arg=(flag,fallback)=>process.argv.includes(flag)?process.argv[process.argv.indexOf(flag)+1]:fallback
const mime={webp:'image/webp',css:'text/css',js:'text/javascript',html:'text/html',woff2:'font/woff2',ttf:'font/ttf',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',txt:'text/plain'}
http.createServer((req,res)=>{
  const pathname=req.url.split('?')[0]
  const file=pathname==='/'?'index.html':pathname.slice(1)
  if(!/^(?:(?:index|classic)\.html|(?:style|type|story|banner)\.css|(?:app|press|story|banner)\.js|content\.js|(?:fonts|images)\/[\w-]+\.(?:webp|png|svg|jpg|txt|ttf|woff2))$/.test(file) || !fs.existsSync(file))return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]})
  fs.createReadStream(file).pipe(res)
}).listen(+arg('--port',4173),arg('--host','127.0.0.1'))
