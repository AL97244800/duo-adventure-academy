const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{chromium}=require('playwright');
const {actualCopyFlow}=require('./jan-transfer-flow.manual.cjs');
const oldFile=process.env.ACADEMY_D32_EXACT,newFile=process.env.ACADEMY_D33_EXACT;
if(!oldFile||!newFile)throw Error('Indiquer ACADEMY_D32_EXACT et ACADEMY_D33_EXACT (HTML autonomes).');
const oldHtml=fs.readFileSync(oldFile),newHtml=fs.readFileSync(newFile),hash=x=>crypto.createHash('sha256').update(x).digest('hex');
assert.equal(hash(oldHtml),'73c51a982f434019d69ebcf86519758ae50e308c55ab3727b1000a148535480a');
(async()=>{const browser=await chromium.launch({headless:true});try{const context=await browser.newContext({viewport:{width:1366,height:768}});console.log(JSON.stringify({oldSHA:hash(oldHtml),newSHA:hash(newHtml),...await actualCopyFlow(context,{oldHtml,newHtml})}));}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
