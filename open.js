'use strict'
addEventListener('hashchange',()=>location.reload())
;(async()=>{
 const status=document.querySelector('#state')
 const secret=location.hash.slice(1)
 if(!/^[a-zA-Z0-9_-]{43}$/.test(secret))return
 const enc=new TextEncoder(),dec=new TextDecoder()
 const bytes=x=>Uint8Array.from(atob(x),v=>v.charCodeAt(0))
 function to64(x){let s='';for(let i=0;i<x.length;i+=8192)s+=String.fromCharCode(...x.subarray(i,i+8192));return btoa(s)}
 const blob=(x,type)=>URL.createObjectURL(new Blob([x],{type}))
 try{
 status.textContent='正在開啟加密手冊…'
 const raw=bytes(secret.replaceAll('-','+').replaceAll('_','/')+'=')
 if(to64(raw).replaceAll('+','-').replaceAll('/','_').slice(0,-1)!==secret)throw Error()
 const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt','encrypt'])
 const opts=(iv,i)=>({name:'AES-GCM',iv,additionalData:enc.encode('atlas-'+i)})
 const open=(b,i)=>crypto.subtle.decrypt(opts(b.slice(0,12),i),key,b.slice(12))
 async function load(i){const res=await fetch('./'+i+'.bin?v=4302',{credentials:'omit',redirect:'error'});if(!res.ok)throw Error();return open(new Uint8Array(await res.arrayBuffer()),i)}
 const app=await load(0)
 const art=await load(8).catch(()=>null)
 if(art){const icon="data:image/png;base64,"+to64(new Uint8Array(art));for(const el of document.querySelectorAll("link[rel=apple-touch-icon],link[rel=icon]")){el.sizes.value="180x180";el.href=icon}}
 const [css,banner,...days]=await Promise.all([1,2,3,4,5,6,7].map(load))
 const style=document.createElement('style')
 style.textContent=dec.decode(css).replaceAll('./banner.webp',blob(banner,'image/webp'))
 document.head.append(style)
 let saved=null,failed=false
 try{const old=localStorage.getItem('atlas-v1');if(old)saved=dec.decode(await open(bytes(old),'edits'))}catch{failed=true}
 window.vault={images:days.map(x=>blob(x,'image/webp')),getItem(){if(failed)throw Error();return saved},async setItem(name,text){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const cipher=new Uint8Array(await crypto.subtle.encrypt(opts(iv,'edits'),key,enc.encode(text)))
 const b=new Uint8Array(12+cipher.length);b.set(iv);b.set(cipher,12)
 localStorage.setItem(name,to64(b));saved=text;failed=false
 }}
 const script=document.createElement('script')
 script.src=blob(app,'text/javascript')
 script.onerror=()=>status.textContent='載入失敗，請重新整理。'
 document.title='旅行手冊'
 document.body.append(script)
 }catch{status.textContent='無法開啟手冊，請檢查網絡並使用完整的專屬連結。'}
})()
