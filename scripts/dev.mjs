import http from 'node:http';
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
const env={};for(const file of ['../.env.local','.env.local'])try{for(const line of(await fs.readFile(file,'utf8')).split('\n')){const match=line.match(/^([A-Z_]+)=(.*)$/);if(match)env[match[1]]=match[2].trim().replace(/^['"]|['"]$/g,'');}}catch{}
for(const name of ['OPENAI_API_KEY','OPENAI_MODEL'])if(process.env[name]!==undefined)env[name]=process.env[name];
const port=Number(process.env.PORT||4173),host=process.env.HOST||'127.0.0.1';
const build=spawnSync(process.execPath,['scripts/build.mjs'],{stdio:'inherit'});if(build.status!==0)process.exit(build.status||1);const worker=(await import(pathToFileURL(process.cwd()+'/dist/server/index.js'))).default;
const server=http.createServer(async(req,res)=>{try{const chunks=[];for await(const c of req)chunks.push(c);const request=new Request('http://localhost:'+port+req.url,{method:req.method,headers:req.headers,...(!['GET','HEAD'].includes(req.method)?{body:Buffer.concat(chunks)}:{})});const response=await worker.fetch(request,env,{});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));}catch{res.writeHead(500);res.end('Local preview failed');}});server.listen(port,host,()=>console.log('AccessSaathi Local: http://localhost:'+port));
