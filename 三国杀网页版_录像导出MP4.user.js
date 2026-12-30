// ==UserScript==
// @name         三国杀网页版 · 录像导出 MP4
// @namespace    sgs-mp4-exporter
// @version      1.5
// @author       @softbad123
// @description  作者 @softbad123。从当前登录账号的最近 30 局战绩或收藏对局选择一条对局，按官方引擎校准座次与先后手后导出带声音的录像（MP4 / AVI / MOV）：后台静默渲染 / 当前窗口实时渲染双模式，输出帧率可选 30/60 FPS（最低 30 FPS），画质、倍速（0.5~8×）、格式、编码、音频码率与结尾时长在设置页调节；成片不含回放操作条与插件浮层。
// @match        https://web.sanguosha.com/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==

/* 与浏览器扩展「浏览器插件_录像导出MP4」v1.5 完全等价：
 * 由 扩展目录 的 mp4-muxer.min.js + data.js + exporter.js 原样合并生成（不要手改本文件，改扩展源文件后重跑 生成油猴脚本.py）。
 * 油猴 @run-at document-start + @grant none 时脚本在页面主世界同步执行，与扩展 content_scripts(world: MAIN, document_start) 等价的时机挂钩
 * Laya.Timer / EventDispatcher / SoundManager / requestAnimationFrame / Date.now，因此同样能完成离线步进渲染。
 */

/* ==================== mp4-muxer.min.js ==================== */
/**
 * Minified by jsDelivr using Terser v5.39.0.
 * Original file: /npm/mp4-muxer@5.2.1/build/mp4-muxer.js
 *
 * Do NOT use SRI with dynamically generated files! More information: https://www.jsdelivr.com/using-sri-with-dynamic-files
 */
"use strict";var Mp4Muxer=(()=>{var e=Object.defineProperty,t=Object.getOwnPropertyDescriptor,i=Object.getOwnPropertyNames,s=Object.prototype.hasOwnProperty,a=(e,t,i)=>{if(!t.has(e))throw TypeError("Cannot "+i)},r=(e,t,i)=>(a(e,t,"read from private field"),i?i.call(e):t.get(e)),n=(e,t,i)=>{if(t.has(e))throw TypeError("Cannot add the same private member more than once");t instanceof WeakSet?t.add(e):t.set(e,i)},o=(e,t,i,s)=>(a(e,t,"write to private field"),s?s.call(e,i):t.set(e,i),i),h=(e,t,i)=>(a(e,t,"access private method"),i),l={};((t,i)=>{for(var s in i)e(t,s,{get:i[s],enumerable:!0})})(l,{ArrayBufferTarget:()=>Me,FileSystemWritableFileStreamTarget:()=>Oe,Muxer:()=>Rt,StreamTarget:()=>We});var d,f,u,m,p,c,w,g,b=new Uint8Array(8),y=new DataView(b.buffer),k=e=>[(e%256+256)%256],T=e=>(y.setUint16(0,e,!1),[b[0],b[1]]),C=e=>(y.setUint32(0,e,!1),[b[1],b[2],b[3]]),v=e=>(y.setUint32(0,e,!1),[b[0],b[1],b[2],b[3]]),S=e=>(y.setUint32(0,Math.floor(e/2**32),!1),y.setUint32(4,e,!1),[b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7]]),x=e=>(y.setInt16(0,256*e,!1),[b[0],b[1]]),z=e=>(y.setInt32(0,65536*e,!1),[b[0],b[1],b[2],b[3]]),E=e=>(y.setInt32(0,2**30*e,!1),[b[0],b[1],b[2],b[3]]),A=(e,t=!1)=>{let i=Array(e.length).fill(null).map(((t,i)=>e.charCodeAt(i)));return t&&i.push(0),i},M=e=>e&&e[e.length-1],W=e=>{let t;for(let i of e)(!t||i.presentationTimestamp>t.presentationTimestamp)&&(t=i);return t},O=(e,t,i=!0)=>{let s=e*t;return i?Math.round(s):s},B=e=>{let t=e*(Math.PI/180),i=Math.cos(t),s=Math.sin(t);return[i,s,0,-s,i,0,0,0,1]},U=B(0),D=e=>[z(e[0]),z(e[1]),E(e[2]),z(e[3]),z(e[4]),E(e[5]),z(e[6]),z(e[7]),E(e[8])],j=e=>e?"object"!=typeof e?e:Array.isArray(e)?e.map(j):Object.fromEntries(Object.entries(e).map((([e,t])=>[e,j(t)]))):e,R=e=>e>=0&&e<2**32,I=(e,t,i)=>({type:e,contents:t&&new Uint8Array(t.flat(10)),children:i}),N=(e,t,i,s,a)=>I(e,[k(t),C(i),s??[]],a),V=e=>({type:"mdat",largeSize:e}),F=(e,t,i=!1)=>I("moov",null,[L(t,e),...e.map((e=>$(e,t))),i?me(e):null]),L=(e,t)=>{let i=O(Math.max(0,...t.filter((e=>e.samples.length>0)).map((e=>{const t=W(e.samples);return t.presentationTimestamp+t.duration}))),Bt),s=Math.max(...t.map((e=>e.id)))+1,a=!R(e)||!R(i),r=a?S:v;return N("mvhd",+a,0,[r(e),r(e),v(Bt),r(i),z(1),x(1),Array(10).fill(0),D(U),Array(24).fill(0),v(s)])},$=(e,t)=>I("trak",null,[P(e,t),H(e,t)]),P=(e,t)=>{let i,s=W(e.samples),a=O(s?s.presentationTimestamp+s.duration:0,Bt),r=!R(t)||!R(a),n=r?S:v;return i="video"===e.info.type?"number"==typeof e.info.rotation?B(e.info.rotation):e.info.rotation:U,N("tkhd",+r,3,[n(t),n(t),v(e.id),v(0),n(a),Array(8).fill(0),T(0),T(0),x("audio"===e.info.type?1:0),T(0),D(i),z("video"===e.info.type?e.info.width:0),z("video"===e.info.type?e.info.height:0)])},H=(e,t)=>I("mdia",null,[_(e,t),q("video"===e.info.type?"vide":"soun"),G(e)]),_=(e,t)=>{let i=W(e.samples),s=O(i?i.presentationTimestamp+i.duration:0,e.timescale),a=!R(t)||!R(s),r=a?S:v;return N("mdhd",+a,0,[r(t),r(t),v(e.timescale),r(s),T(21956),T(0)])},q=e=>N("hdlr",0,0,[A("mhlr"),A(e),v(0),v(0),v(0),A("mp4-muxer-hdlr",!0)]),G=e=>I("minf",null,["video"===e.info.type?J():K(),Q(),Z(e)]),J=()=>N("vmhd",0,1,[T(0),T(0),T(0),T(0)]),K=()=>N("smhd",0,0,[T(0),T(0)]),Q=()=>I("dinf",null,[X()]),X=()=>N("dref",0,0,[v(1)],[Y()]),Y=()=>N("url ",0,1),Z=e=>{const t=e.compositionTimeOffsetTable.length>1||e.compositionTimeOffsetTable.some((e=>0!==e.sampleCompositionTimeOffset));return I("stbl",null,[ee(e),oe(e),he(e),le(e),de(e),fe(e),t?ue(e):null])},ee=e=>N("stsd",0,0,[v(1)],["video"===e.info.type?te(Se[e.info.codec],e):ne(ze[e.info.codec],e)]),te=(e,t)=>{return I(e,[Array(6).fill(0),T(1),T(0),T(0),Array(12).fill(0),T(t.info.width),T(t.info.height),v(4718592),v(4718592),v(0),T(1),Array(32).fill(0),T(24),(i=65535,y.setInt16(0,i,!1),[b[0],b[1]])],[xe[t.info.codec](t),t.info.decoderConfig.colorSpace?re(t):null]);var i},ie={bt709:1,bt470bg:5,smpte170m:6},se={bt709:1,smpte170m:6,"iec61966-2-1":13},ae={rgb:0,bt709:1,bt470bg:5,smpte170m:6},re=e=>I("colr",[A("nclx"),T(ie[e.info.decoderConfig.colorSpace.primaries]),T(se[e.info.decoderConfig.colorSpace.transfer]),T(ae[e.info.decoderConfig.colorSpace.matrix]),k((e.info.decoderConfig.colorSpace.fullRange?1:0)<<7)]),ne=(e,t)=>I(e,[Array(6).fill(0),T(1),T(0),T(0),v(0),T(t.info.numberOfChannels),T(16),T(0),T(0),z(t.info.sampleRate)],[Ee[t.info.codec](t)]),oe=e=>N("stts",0,0,[v(e.timeToSampleTable.length),e.timeToSampleTable.map((e=>[v(e.sampleCount),v(e.sampleDelta)]))]),he=e=>{if(e.samples.every((e=>"key"===e.type)))return null;let t=[...e.samples.entries()].filter((([,e])=>"key"===e.type));return N("stss",0,0,[v(t.length),t.map((([e])=>v(e+1)))])},le=e=>N("stsc",0,0,[v(e.compactlyCodedChunkTable.length),e.compactlyCodedChunkTable.map((e=>[v(e.firstChunk),v(e.samplesPerChunk),v(1)]))]),de=e=>N("stsz",0,0,[v(0),v(e.samples.length),e.samples.map((e=>v(e.size)))]),fe=e=>e.finalizedChunks.length>0&&M(e.finalizedChunks).offset>=2**32?N("co64",0,0,[v(e.finalizedChunks.length),e.finalizedChunks.map((e=>S(e.offset)))]):N("stco",0,0,[v(e.finalizedChunks.length),e.finalizedChunks.map((e=>v(e.offset)))]),ue=e=>N("ctts",0,0,[v(e.compositionTimeOffsetTable.length),e.compositionTimeOffsetTable.map((e=>[v(e.sampleCount),v(e.sampleCompositionTimeOffset)]))]),me=e=>I("mvex",null,e.map(pe)),pe=e=>N("trex",0,0,[v(e.id),v(1),v(0),v(0),v(0)]),ce=(e,t)=>I("moof",null,[we(e),...t.map(be)]),we=e=>N("mfhd",0,0,[v(e)]),ge=e=>{let t=0,i=0,s="delta"===e.type;return i|=+s,t|=s?1:2,t<<24|i<<16},be=e=>I("traf",null,[ye(e),ke(e),Te(e)]),ye=e=>{let t=0;t|=8,t|=16,t|=32,t|=131072;let i=e.currentChunk.samples[1]??e.currentChunk.samples[0],s={duration:i.timescaleUnitsToNextSample,size:i.size,flags:ge(i)};return N("tfhd",0,131128,[v(e.id),v(s.duration),v(s.size),v(s.flags)])},ke=e=>N("tfdt",1,0,[S(O(e.currentChunk.startTimestamp,e.timescale))]),Te=e=>{let t=e.currentChunk.samples.map((e=>e.timescaleUnitsToNextSample)),i=e.currentChunk.samples.map((e=>e.size)),s=e.currentChunk.samples.map(ge),a=e.currentChunk.samples.map((t=>O(t.presentationTimestamp-t.decodeTimestamp,e.timescale))),r=new Set(t),n=new Set(i),o=new Set(s),h=new Set(a),l=2===o.size&&s[0]!==s[1],d=r.size>1,f=n.size>1,u=!l&&o.size>1,m=h.size>1||[...h].some((e=>0!==e)),p=0;return p|=1,p|=4*+l,p|=256*+d,p|=512*+f,p|=1024*+u,p|=2048*+m,N("trun",1,p,[v(e.currentChunk.samples.length),v(e.currentChunk.offset-e.currentChunk.moofOffset||0),l?v(s[0]):[],e.currentChunk.samples.map(((e,r)=>{return[d?v(t[r]):[],f?v(i[r]):[],u?v(s[r]):[],m?(n=a[r],y.setInt32(0,n,!1),[b[0],b[1],b[2],b[3]]):[]];var n}))])},Ce=(e,t)=>N("tfra",1,0,[v(e.id),v(63),v(e.finalizedChunks.length),e.finalizedChunks.map((i=>[S(O(i.startTimestamp,e.timescale)),S(i.moofOffset),v(t+1),v(1),v(1)]))]),ve=()=>N("mfro",0,0,[v(0)]),Se={avc:"avc1",hevc:"hvc1",vp9:"vp09",av1:"av01"},xe={avc:e=>e.info.decoderConfig&&I("avcC",[...new Uint8Array(e.info.decoderConfig.description)]),hevc:e=>e.info.decoderConfig&&I("hvcC",[...new Uint8Array(e.info.decoderConfig.description)]),vp9:e=>{if(!e.info.decoderConfig)return null;let t=e.info.decoderConfig;if(!t.colorSpace)throw new Error("'colorSpace' is required in the decoder config for VP9.");let i=t.codec.split("."),s=Number(i[1]),a=Number(i[2]),r=0+(Number(i[3])<<4)+Number(t.colorSpace.fullRange);return N("vpcC",1,0,[k(s),k(a),k(r),k(2),k(2),k(2),T(0)])},av1:()=>I("av1C",[129,0,0,0])},ze={aac:"mp4a",opus:"Opus"},Ee={aac:e=>{let t=new Uint8Array(e.info.decoderConfig.description);return N("esds",0,0,[v(58753152),k(32+t.byteLength),T(1),k(0),v(75530368),k(18+t.byteLength),k(64),k(21),C(0),v(130071),v(130071),v(92307584),k(t.byteLength),...t,v(109084800),k(1),k(2)])},opus:e=>{let t=3840,i=0;const s=e.info.decoderConfig?.description;if(s){if(s.byteLength<18)throw new TypeError("Invalid decoder description provided for Opus; must be at least 18 bytes long.");const e=ArrayBuffer.isView(s)?new DataView(s.buffer,s.byteOffset,s.byteLength):new DataView(s);t=e.getUint16(10,!0),i=e.getInt16(14,!0)}return I("dOps",[k(0),k(e.info.numberOfChannels),T(t),v(e.info.sampleRate),x(i),k(0)])}},Ae=(Symbol("isTarget"),class{}),Me=class extends Ae{constructor(){super(...arguments),this.buffer=null}},We=class extends Ae{constructor(e){if(super(),this.options=e,"object"!=typeof e)throw new TypeError("StreamTarget requires an options object to be passed to its constructor.");if(e.onData){if("function"!=typeof e.onData)throw new TypeError("options.onData, when provided, must be a function.");if(e.onData.length<2)throw new TypeError("options.onData, when provided, must be a function that takes in at least two arguments (data and position). Ignoring the position argument, which specifies the byte offset at which the data is to be written, can lead to broken outputs.")}if(void 0!==e.chunked&&"boolean"!=typeof e.chunked)throw new TypeError("options.chunked, when provided, must be a boolean.");if(void 0!==e.chunkSize&&(!Number.isInteger(e.chunkSize)||e.chunkSize<1024))throw new TypeError("options.chunkSize, when provided, must be an integer and not smaller than 1024.")}},Oe=class extends Ae{constructor(e,t){if(super(),this.stream=e,this.options=t,!(e instanceof FileSystemWritableFileStream))throw new TypeError("FileSystemWritableFileStreamTarget requires a FileSystemWritableFileStream instance.");if(void 0!==t&&"object"!=typeof t)throw new TypeError("FileSystemWritableFileStreamTarget's options, when provided, must be an object.");if(t&&void 0!==t.chunkSize&&(!Number.isInteger(t.chunkSize)||t.chunkSize<=0))throw new TypeError("options.chunkSize, when provided, must be a positive integer")}},Be=class{constructor(){this.pos=0,n(this,d,new Uint8Array(8)),n(this,f,new DataView(r(this,d).buffer)),this.offsets=new WeakMap}seek(e){this.pos=e}writeU32(e){r(this,f).setUint32(0,e,!1),this.write(r(this,d).subarray(0,4))}writeU64(e){r(this,f).setUint32(0,Math.floor(e/2**32),!1),r(this,f).setUint32(4,e,!1),this.write(r(this,d).subarray(0,8))}writeAscii(e){for(let t=0;t<e.length;t++)r(this,f).setUint8(t%8,e.charCodeAt(t)),t%8==7&&this.write(r(this,d));e.length%8!=0&&this.write(r(this,d).subarray(0,e.length%8))}writeBox(e){if(this.offsets.set(e,this.pos),e.contents&&!e.children)this.writeBoxHeader(e,e.size??e.contents.byteLength+8),this.write(e.contents);else{let t=this.pos;if(this.writeBoxHeader(e,0),e.contents&&this.write(e.contents),e.children)for(let t of e.children)t&&this.writeBox(t);let i=this.pos,s=e.size??i-t;this.seek(t),this.writeBoxHeader(e,s),this.seek(i)}}writeBoxHeader(e,t){this.writeU32(e.largeSize?1:t),this.writeAscii(e.type),e.largeSize&&this.writeU64(t)}measureBoxHeader(e){return 8+(e.largeSize?8:0)}patchBox(e){let t=this.pos;this.seek(this.offsets.get(e)),this.writeBox(e),this.seek(t)}measureBox(e){if(e.contents&&!e.children){return this.measureBoxHeader(e)+e.contents.byteLength}{let t=this.measureBoxHeader(e);if(e.contents&&(t+=e.contents.byteLength),e.children)for(let i of e.children)i&&(t+=this.measureBox(i));return t}}};d=new WeakMap,f=new WeakMap;var Ue=class extends Be{constructor(e){super(),n(this,w),n(this,u,void 0),n(this,m,new ArrayBuffer(65536)),n(this,p,new Uint8Array(r(this,m))),n(this,c,0),o(this,u,e)}write(e){h(this,w,g).call(this,this.pos+e.byteLength),r(this,p).set(e,this.pos),this.pos+=e.byteLength,o(this,c,Math.max(r(this,c),this.pos))}finalize(){h(this,w,g).call(this,this.pos),r(this,u).buffer=r(this,m).slice(0,Math.max(r(this,c),this.pos))}};u=new WeakMap,m=new WeakMap,p=new WeakMap,c=new WeakMap,w=new WeakSet,g=function(e){let t=r(this,m).byteLength;for(;t<e;)t*=2;if(t===r(this,m).byteLength)return;let i=new ArrayBuffer(t),s=new Uint8Array(i);s.set(r(this,p),0),o(this,m,i),o(this,p,s)};var De,je,Re,Ie,Ne,Ve,Fe,Le,$e,Pe,He,_e,qe,Ge=class extends Be{constructor(e){super(),n(this,Ve),n(this,Le),n(this,Pe),n(this,_e),n(this,De,void 0),n(this,je,[]),n(this,Re,void 0),n(this,Ie,void 0),n(this,Ne,[]),o(this,De,e),o(this,Re,e.options?.chunked??!1),o(this,Ie,e.options?.chunkSize??16777216)}write(e){r(this,je).push({data:e.slice(),start:this.pos}),this.pos+=e.byteLength}flush(){if(0===r(this,je).length)return;let e=[],t=[...r(this,je)].sort(((e,t)=>e.start-t.start));e.push({start:t[0].start,size:t[0].data.byteLength});for(let i=1;i<t.length;i++){let s=e[e.length-1],a=t[i];a.start<=s.start+s.size?s.size=Math.max(s.size,a.start+a.data.byteLength-s.start):e.push({start:a.start,size:a.data.byteLength})}for(let t of e){t.data=new Uint8Array(t.size);for(let e of r(this,je))t.start<=e.start&&e.start<t.start+t.size&&t.data.set(e.data,e.start-t.start);r(this,Re)?(h(this,Ve,Fe).call(this,t.data,t.start),h(this,_e,qe).call(this)):r(this,De).options.onData?.(t.data,t.start)}r(this,je).length=0}finalize(){r(this,Re)&&h(this,_e,qe).call(this,!0)}};De=new WeakMap,je=new WeakMap,Re=new WeakMap,Ie=new WeakMap,Ne=new WeakMap,Ve=new WeakSet,Fe=function(e,t){let i=r(this,Ne).findIndex((e=>e.start<=t&&t<e.start+r(this,Ie)));-1===i&&(i=h(this,Pe,He).call(this,t));let s=r(this,Ne)[i],a=t-s.start,n=e.subarray(0,Math.min(r(this,Ie)-a,e.byteLength));s.data.set(n,a);let o={start:a,end:a+n.byteLength};if(h(this,Le,$e).call(this,s,o),0===s.written[0].start&&s.written[0].end===r(this,Ie)&&(s.shouldFlush=!0),r(this,Ne).length>2){for(let e=0;e<r(this,Ne).length-1;e++)r(this,Ne)[e].shouldFlush=!0;h(this,_e,qe).call(this)}n.byteLength<e.byteLength&&h(this,Ve,Fe).call(this,e.subarray(n.byteLength),t+n.byteLength)},Le=new WeakSet,$e=function(e,t){let i=0,s=e.written.length-1,a=-1;for(;i<=s;){let r=Math.floor(i+(s-i+1)/2);e.written[r].start<=t.start?(i=r+1,a=r):s=r-1}for(e.written.splice(a+1,0,t),(-1===a||e.written[a].end<t.start)&&a++;a<e.written.length-1&&e.written[a].end>=e.written[a+1].start;)e.written[a].end=Math.max(e.written[a].end,e.written[a+1].end),e.written.splice(a+1,1)},Pe=new WeakSet,He=function(e){let t={start:Math.floor(e/r(this,Ie))*r(this,Ie),data:new Uint8Array(r(this,Ie)),written:[],shouldFlush:!1};return r(this,Ne).push(t),r(this,Ne).sort(((e,t)=>e.start-t.start)),r(this,Ne).indexOf(t)},_e=new WeakSet,qe=function(e=!1){for(let t=0;t<r(this,Ne).length;t++){let i=r(this,Ne)[t];if(i.shouldFlush||e){for(let e of i.written)r(this,De).options.onData?.(i.data.subarray(e.start,e.end),i.start+e.start);r(this,Ne).splice(t--,1)}}};var Je,Ke,Qe,Xe,Ye,Ze,et,tt,it,st,at,rt,nt,ot,ht,lt,dt,ft,ut,mt,pt,ct,wt,gt,bt,yt,kt,Tt,Ct,vt,St,xt,zt,Et,At,Mt,Wt,Ot=class extends Ge{constructor(e){super(new We({onData:(t,i)=>e.stream.write({type:"write",data:t,position:i}),chunked:!0,chunkSize:e.options?.chunkSize}))}},Bt=1e3,Ut=["avc","hevc","vp9","av1"],Dt=["aac","opus"],jt=["strict","offset","cross-track-offset"],Rt=class{constructor(e){if(n(this,nt),n(this,ht),n(this,dt),n(this,ut),n(this,pt),n(this,wt),n(this,bt),n(this,kt),n(this,Ct),n(this,St),n(this,zt),n(this,At),n(this,Je,void 0),n(this,Ke,void 0),n(this,Qe,void 0),n(this,Xe,void 0),n(this,Ye,null),n(this,Ze,null),n(this,et,Math.floor(Date.now()/1e3)+2082844800),n(this,tt,[]),n(this,it,1),n(this,st,[]),n(this,at,[]),n(this,rt,!1),h(this,nt,ot).call(this,e),e.video=j(e.video),e.audio=j(e.audio),e.fastStart=j(e.fastStart),this.target=e.target,o(this,Je,{firstTimestampBehavior:"strict",...e}),e.target instanceof Me)o(this,Ke,new Ue(e.target));else if(e.target instanceof We)o(this,Ke,new Ge(e.target));else{if(!(e.target instanceof Oe))throw new Error(`Invalid target: ${e.target}`);o(this,Ke,new Ot(e.target))}h(this,ut,mt).call(this),h(this,ht,lt).call(this)}addVideoChunk(e,t,i,s){if(!(e instanceof EncodedVideoChunk))throw new TypeError("addVideoChunk's first argument (sample) must be of type EncodedVideoChunk.");if(t&&"object"!=typeof t)throw new TypeError("addVideoChunk's second argument (meta), when provided, must be an object.");if(void 0!==i&&(!Number.isFinite(i)||i<0))throw new TypeError("addVideoChunk's third argument (timestamp), when provided, must be a non-negative real number.");if(void 0!==s&&!Number.isFinite(s))throw new TypeError("addVideoChunk's fourth argument (compositionTimeOffset), when provided, must be a real number.");let a=new Uint8Array(e.byteLength);e.copyTo(a),this.addVideoChunkRaw(a,e.type,i??e.timestamp,e.duration,t,s)}addVideoChunkRaw(e,t,i,s,a,n){if(!(e instanceof Uint8Array))throw new TypeError("addVideoChunkRaw's first argument (data) must be an instance of Uint8Array.");if("key"!==t&&"delta"!==t)throw new TypeError("addVideoChunkRaw's second argument (type) must be either 'key' or 'delta'.");if(!Number.isFinite(i)||i<0)throw new TypeError("addVideoChunkRaw's third argument (timestamp) must be a non-negative real number.");if(!Number.isFinite(s)||s<0)throw new TypeError("addVideoChunkRaw's fourth argument (duration) must be a non-negative real number.");if(a&&"object"!=typeof a)throw new TypeError("addVideoChunkRaw's fifth argument (meta), when provided, must be an object.");if(void 0!==n&&!Number.isFinite(n))throw new TypeError("addVideoChunkRaw's sixth argument (compositionTimeOffset), when provided, must be a real number.");if(h(this,At,Mt).call(this),!r(this,Je).video)throw new Error("No video track declared.");if("object"==typeof r(this,Je).fastStart&&r(this,Ye).samples.length===r(this,Je).fastStart.expectedVideoChunks)throw new Error(`Cannot add more video chunks than specified in 'fastStart' (${r(this,Je).fastStart.expectedVideoChunks}).`);let o=h(this,wt,gt).call(this,r(this,Ye),e,t,i,s,a,n);if("fragmented"===r(this,Je).fastStart&&r(this,Ze)){for(;r(this,at).length>0&&r(this,at)[0].decodeTimestamp<=o.decodeTimestamp;){let e=r(this,at).shift();h(this,bt,yt).call(this,r(this,Ze),e)}o.decodeTimestamp<=r(this,Ze).lastDecodeTimestamp?h(this,bt,yt).call(this,r(this,Ye),o):r(this,st).push(o)}else h(this,bt,yt).call(this,r(this,Ye),o)}addAudioChunk(e,t,i){if(!(e instanceof EncodedAudioChunk))throw new TypeError("addAudioChunk's first argument (sample) must be of type EncodedAudioChunk.");if(t&&"object"!=typeof t)throw new TypeError("addAudioChunk's second argument (meta), when provided, must be an object.");if(void 0!==i&&(!Number.isFinite(i)||i<0))throw new TypeError("addAudioChunk's third argument (timestamp), when provided, must be a non-negative real number.");let s=new Uint8Array(e.byteLength);e.copyTo(s),this.addAudioChunkRaw(s,e.type,i??e.timestamp,e.duration,t)}addAudioChunkRaw(e,t,i,s,a){if(!(e instanceof Uint8Array))throw new TypeError("addAudioChunkRaw's first argument (data) must be an instance of Uint8Array.");if("key"!==t&&"delta"!==t)throw new TypeError("addAudioChunkRaw's second argument (type) must be either 'key' or 'delta'.");if(!Number.isFinite(i)||i<0)throw new TypeError("addAudioChunkRaw's third argument (timestamp) must be a non-negative real number.");if(!Number.isFinite(s)||s<0)throw new TypeError("addAudioChunkRaw's fourth argument (duration) must be a non-negative real number.");if(a&&"object"!=typeof a)throw new TypeError("addAudioChunkRaw's fifth argument (meta), when provided, must be an object.");if(h(this,At,Mt).call(this),!r(this,Je).audio)throw new Error("No audio track declared.");if("object"==typeof r(this,Je).fastStart&&r(this,Ze).samples.length===r(this,Je).fastStart.expectedAudioChunks)throw new Error(`Cannot add more audio chunks than specified in 'fastStart' (${r(this,Je).fastStart.expectedAudioChunks}).`);let n=h(this,wt,gt).call(this,r(this,Ze),e,t,i,s,a);if("fragmented"===r(this,Je).fastStart&&r(this,Ye)){for(;r(this,st).length>0&&r(this,st)[0].decodeTimestamp<=n.decodeTimestamp;){let e=r(this,st).shift();h(this,bt,yt).call(this,r(this,Ye),e)}n.decodeTimestamp<=r(this,Ye).lastDecodeTimestamp?h(this,bt,yt).call(this,r(this,Ze),n):r(this,at).push(n)}else h(this,bt,yt).call(this,r(this,Ze),n)}finalize(){if(r(this,rt))throw new Error("Cannot finalize a muxer more than once.");if("fragmented"===r(this,Je).fastStart){for(let e of r(this,st))h(this,bt,yt).call(this,r(this,Ye),e);for(let e of r(this,at))h(this,bt,yt).call(this,r(this,Ze),e);h(this,St,xt).call(this,!1)}else r(this,Ye)&&h(this,Ct,vt).call(this,r(this,Ye)),r(this,Ze)&&h(this,Ct,vt).call(this,r(this,Ze));let e=[r(this,Ye),r(this,Ze)].filter(Boolean);if("in-memory"===r(this,Je).fastStart){let t;for(let i=0;i<2;i++){let i=F(e,r(this,et)),s=r(this,Ke).measureBox(i);t=r(this,Ke).measureBox(r(this,Xe));let a=r(this,Ke).pos+s+t;for(let e of r(this,tt)){e.offset=a;for(let{data:i}of e.samples)a+=i.byteLength,t+=i.byteLength}if(a<2**32)break;t>=2**32&&(r(this,Xe).largeSize=!0)}let i=F(e,r(this,et));r(this,Ke).writeBox(i),r(this,Xe).size=t,r(this,Ke).writeBox(r(this,Xe));for(let e of r(this,tt))for(let t of e.samples)r(this,Ke).write(t.data),t.data=null}else if("fragmented"===r(this,Je).fastStart){let t=r(this,Ke).pos,i=(e=>I("mfra",null,[...e.map(Ce),ve()]))(e);r(this,Ke).writeBox(i);let s=r(this,Ke).pos-t;r(this,Ke).seek(r(this,Ke).pos-4),r(this,Ke).writeU32(s)}else{let t=r(this,Ke).offsets.get(r(this,Xe)),i=r(this,Ke).pos-t;r(this,Xe).size=i,r(this,Xe).largeSize=i>=2**32,r(this,Ke).patchBox(r(this,Xe));let s=F(e,r(this,et));if("object"==typeof r(this,Je).fastStart){r(this,Ke).seek(r(this,Qe)),r(this,Ke).writeBox(s);let e=t-r(this,Ke).pos;r(this,Ke).writeBox({type:"free",size:e})}else r(this,Ke).writeBox(s)}h(this,zt,Et).call(this),r(this,Ke).finalize(),o(this,rt,!0)}};return Je=new WeakMap,Ke=new WeakMap,Qe=new WeakMap,Xe=new WeakMap,Ye=new WeakMap,Ze=new WeakMap,et=new WeakMap,tt=new WeakMap,it=new WeakMap,st=new WeakMap,at=new WeakMap,rt=new WeakMap,nt=new WeakSet,ot=function(e){if("object"!=typeof e)throw new TypeError("The muxer requires an options object to be passed to its constructor.");if(!(e.target instanceof Ae))throw new TypeError("The target must be provided and an instance of Target.");if(e.video){if(!Ut.includes(e.video.codec))throw new TypeError(`Unsupported video codec: ${e.video.codec}`);if(!Number.isInteger(e.video.width)||e.video.width<=0)throw new TypeError(`Invalid video width: ${e.video.width}. Must be a positive integer.`);if(!Number.isInteger(e.video.height)||e.video.height<=0)throw new TypeError(`Invalid video height: ${e.video.height}. Must be a positive integer.`);const t=e.video.rotation;if("number"==typeof t&&![0,90,180,270].includes(t))throw new TypeError(`Invalid video rotation: ${t}. Has to be 0, 90, 180 or 270.`);if(Array.isArray(t)&&(9!==t.length||t.some((e=>"number"!=typeof e))))throw new TypeError(`Invalid video transformation matrix: ${t.join()}`);if(void 0!==e.video.frameRate&&(!Number.isInteger(e.video.frameRate)||e.video.frameRate<=0))throw new TypeError(`Invalid video frame rate: ${e.video.frameRate}. Must be a positive integer.`)}if(e.audio){if(!Dt.includes(e.audio.codec))throw new TypeError(`Unsupported audio codec: ${e.audio.codec}`);if(!Number.isInteger(e.audio.numberOfChannels)||e.audio.numberOfChannels<=0)throw new TypeError(`Invalid number of audio channels: ${e.audio.numberOfChannels}. Must be a positive integer.`);if(!Number.isInteger(e.audio.sampleRate)||e.audio.sampleRate<=0)throw new TypeError(`Invalid audio sample rate: ${e.audio.sampleRate}. Must be a positive integer.`)}if(e.firstTimestampBehavior&&!jt.includes(e.firstTimestampBehavior))throw new TypeError(`Invalid first timestamp behavior: ${e.firstTimestampBehavior}`);if("object"==typeof e.fastStart){if(e.video){if(void 0===e.fastStart.expectedVideoChunks)throw new TypeError("'fastStart' is an object but is missing property 'expectedVideoChunks'.");if(!Number.isInteger(e.fastStart.expectedVideoChunks)||e.fastStart.expectedVideoChunks<0)throw new TypeError("'expectedVideoChunks' must be a non-negative integer.")}if(e.audio){if(void 0===e.fastStart.expectedAudioChunks)throw new TypeError("'fastStart' is an object but is missing property 'expectedAudioChunks'.");if(!Number.isInteger(e.fastStart.expectedAudioChunks)||e.fastStart.expectedAudioChunks<0)throw new TypeError("'expectedAudioChunks' must be a non-negative integer.")}}else if(![!1,"in-memory","fragmented"].includes(e.fastStart))throw new TypeError("'fastStart' option must be false, 'in-memory', 'fragmented' or an object.");if(void 0!==e.minFragmentDuration&&(!Number.isFinite(e.minFragmentDuration)||e.minFragmentDuration<0))throw new TypeError("'minFragmentDuration' must be a non-negative number.")},ht=new WeakSet,lt=function(){var e;if(r(this,Ke).writeBox((e={holdsAvc:"avc"===r(this,Je).video?.codec,fragmented:"fragmented"===r(this,Je).fastStart}).fragmented?I("ftyp",[A("iso5"),v(512),A("iso5"),A("iso6"),A("mp41")]):I("ftyp",[A("isom"),v(512),A("isom"),e.holdsAvc?A("avc1"):[],A("mp41")])),o(this,Qe,r(this,Ke).pos),"in-memory"===r(this,Je).fastStart)o(this,Xe,V(!1));else if("fragmented"===r(this,Je).fastStart);else{if("object"==typeof r(this,Je).fastStart){let e=h(this,dt,ft).call(this);r(this,Ke).seek(r(this,Ke).pos+e)}o(this,Xe,V(!0)),r(this,Ke).writeBox(r(this,Xe))}h(this,zt,Et).call(this)},dt=new WeakSet,ft=function(){if("object"!=typeof r(this,Je).fastStart)return;let e=0,t=[r(this,Je).fastStart.expectedVideoChunks,r(this,Je).fastStart.expectedAudioChunks];for(let i of t)i&&(e+=8*Math.ceil(2/3*i),e+=4*i,e+=12*Math.ceil(2/3*i),e+=4*i,e+=8*i);return e+=4096,e},ut=new WeakSet,mt=function(){if(r(this,Je).video&&o(this,Ye,{id:1,info:{type:"video",codec:r(this,Je).video.codec,width:r(this,Je).video.width,height:r(this,Je).video.height,rotation:r(this,Je).video.rotation??0,decoderConfig:null},timescale:r(this,Je).video.frameRate??57600,samples:[],finalizedChunks:[],currentChunk:null,firstDecodeTimestamp:void 0,lastDecodeTimestamp:-1,timeToSampleTable:[],compositionTimeOffsetTable:[],lastTimescaleUnits:null,lastSample:null,compactlyCodedChunkTable:[]}),r(this,Je).audio&&(o(this,Ze,{id:r(this,Je).video?2:1,info:{type:"audio",codec:r(this,Je).audio.codec,numberOfChannels:r(this,Je).audio.numberOfChannels,sampleRate:r(this,Je).audio.sampleRate,decoderConfig:null},timescale:r(this,Je).audio.sampleRate,samples:[],finalizedChunks:[],currentChunk:null,firstDecodeTimestamp:void 0,lastDecodeTimestamp:-1,timeToSampleTable:[],compositionTimeOffsetTable:[],lastTimescaleUnits:null,lastSample:null,compactlyCodedChunkTable:[]}),"aac"===r(this,Je).audio.codec)){let e=h(this,pt,ct).call(this,2,r(this,Je).audio.sampleRate,r(this,Je).audio.numberOfChannels);r(this,Ze).info.decoderConfig={codec:r(this,Je).audio.codec,description:e,numberOfChannels:r(this,Je).audio.numberOfChannels,sampleRate:r(this,Je).audio.sampleRate}}},pt=new WeakSet,ct=function(e,t,i){let s=[96e3,88200,64e3,48e3,44100,32e3,24e3,22050,16e3,12e3,11025,8e3,7350].indexOf(t),a=i,r="";r+=e.toString(2).padStart(5,"0"),r+=s.toString(2).padStart(4,"0"),15===s&&(r+=t.toString(2).padStart(24,"0")),r+=a.toString(2).padStart(4,"0");let n=8*Math.ceil(r.length/8);r=r.padEnd(n,"0");let o=new Uint8Array(r.length/8);for(let e=0;e<r.length;e+=8)o[e/8]=parseInt(r.slice(e,e+8),2);return o},wt=new WeakSet,gt=function(e,t,i,s,a,r,n){let o=s/1e6,l=(s-(n??0))/1e6,d=a/1e6,f=h(this,kt,Tt).call(this,o,l,e);return o=f.presentationTimestamp,l=f.decodeTimestamp,r?.decoderConfig&&(null===e.info.decoderConfig?e.info.decoderConfig=r.decoderConfig:Object.assign(e.info.decoderConfig,r.decoderConfig)),{presentationTimestamp:o,decodeTimestamp:l,duration:d,data:t,size:t.byteLength,type:i,timescaleUnitsToNextSample:O(d,e.timescale)}},bt=new WeakSet,yt=function(e,t){"fragmented"!==r(this,Je).fastStart&&e.samples.push(t);const i=O(t.presentationTimestamp-t.decodeTimestamp,e.timescale);if(null!==e.lastTimescaleUnits){let s=O(t.decodeTimestamp,e.timescale,!1),a=Math.round(s-e.lastTimescaleUnits);if(e.lastTimescaleUnits+=a,e.lastSample.timescaleUnitsToNextSample=a,"fragmented"!==r(this,Je).fastStart){let t=M(e.timeToSampleTable);1===t.sampleCount?(t.sampleDelta=a,t.sampleCount++):t.sampleDelta===a?t.sampleCount++:(t.sampleCount--,e.timeToSampleTable.push({sampleCount:2,sampleDelta:a}));const s=M(e.compositionTimeOffsetTable);s.sampleCompositionTimeOffset===i?s.sampleCount++:e.compositionTimeOffsetTable.push({sampleCount:1,sampleCompositionTimeOffset:i})}}else e.lastTimescaleUnits=0,"fragmented"!==r(this,Je).fastStart&&(e.timeToSampleTable.push({sampleCount:1,sampleDelta:O(t.duration,e.timescale)}),e.compositionTimeOffsetTable.push({sampleCount:1,sampleCompositionTimeOffset:i}));e.lastSample=t;let s=!1;if(e.currentChunk){let i=t.presentationTimestamp-e.currentChunk.startTimestamp;if("fragmented"===r(this,Je).fastStart){let a=r(this,Ye)??r(this,Ze);const n=r(this,Je).minFragmentDuration??1;e===a&&"key"===t.type&&i>=n&&(s=!0,h(this,St,xt).call(this))}else s=i>=.5}else s=!0;s&&(e.currentChunk&&h(this,Ct,vt).call(this,e),e.currentChunk={startTimestamp:t.presentationTimestamp,samples:[]}),e.currentChunk.samples.push(t)},kt=new WeakSet,Tt=function(e,t,i){const s="strict"===r(this,Je).firstTimestampBehavior,a=-1===i.lastDecodeTimestamp;if(s&&a&&0!==t)throw new Error(`The first chunk for your media track must have a timestamp of 0 (received DTS=${t}).Non-zero first timestamps are often caused by directly piping frames or audio data from a MediaStreamTrack into the encoder. Their timestamps are typically relative to the age of thedocument, which is probably what you want.\n\nIf you want to offset all timestamps of a track such that the first one is zero, set firstTimestampBehavior: 'offset' in the options.\n`);if("offset"===r(this,Je).firstTimestampBehavior||"cross-track-offset"===r(this,Je).firstTimestampBehavior){let s;void 0===i.firstDecodeTimestamp&&(i.firstDecodeTimestamp=t),s="offset"===r(this,Je).firstTimestampBehavior?i.firstDecodeTimestamp:Math.min(r(this,Ye)?.firstDecodeTimestamp??1/0,r(this,Ze)?.firstDecodeTimestamp??1/0),t-=s,e-=s}if(t<i.lastDecodeTimestamp)throw new Error(`Timestamps must be monotonically increasing (DTS went from ${1e6*i.lastDecodeTimestamp} to ${1e6*t}).`);return i.lastDecodeTimestamp=t,{presentationTimestamp:e,decodeTimestamp:t}},Ct=new WeakSet,vt=function(e){if("fragmented"===r(this,Je).fastStart)throw new Error("Can't finalize individual chunks if 'fastStart' is set to 'fragmented'.");if(e.currentChunk)if(e.finalizedChunks.push(e.currentChunk),r(this,tt).push(e.currentChunk),0!==e.compactlyCodedChunkTable.length&&M(e.compactlyCodedChunkTable).samplesPerChunk===e.currentChunk.samples.length||e.compactlyCodedChunkTable.push({firstChunk:e.finalizedChunks.length,samplesPerChunk:e.currentChunk.samples.length}),"in-memory"!==r(this,Je).fastStart){e.currentChunk.offset=r(this,Ke).pos;for(let t of e.currentChunk.samples)r(this,Ke).write(t.data),t.data=null;h(this,zt,Et).call(this)}else e.currentChunk.offset=0},St=new WeakSet,xt=function(e=!0){if("fragmented"!==r(this,Je).fastStart)throw new Error("Can't finalize a fragment unless 'fastStart' is set to 'fragmented'.");let t=[r(this,Ye),r(this,Ze)].filter((e=>e&&e.currentChunk));if(0===t.length)return;let i=(s=this,a=it,{set _(e){o(s,a,e,n)},get _(){return r(s,a,l)}})._++;var s,a,n,l;if(1===i){let e=F(t,r(this,et),!0);r(this,Ke).writeBox(e)}let d=r(this,Ke).pos,f=ce(i,t);r(this,Ke).writeBox(f);{let e=V(!1),i=0;for(let e of t)for(let t of e.currentChunk.samples)i+=t.size;let s=r(this,Ke).measureBox(e)+i;s>=2**32&&(e.largeSize=!0,s=r(this,Ke).measureBox(e)+i),e.size=s,r(this,Ke).writeBox(e)}for(let e of t){e.currentChunk.offset=r(this,Ke).pos,e.currentChunk.moofOffset=d;for(let t of e.currentChunk.samples)r(this,Ke).write(t.data),t.data=null}let u=r(this,Ke).pos;r(this,Ke).seek(r(this,Ke).offsets.get(f));let m=ce(i,t);r(this,Ke).writeBox(m),r(this,Ke).seek(u);for(let e of t)e.finalizedChunks.push(e.currentChunk),r(this,tt).push(e.currentChunk),e.currentChunk=null;e&&h(this,zt,Et).call(this)},zt=new WeakSet,Et=function(){r(this,Ke)instanceof Ge&&r(this,Ke).flush()},At=new WeakSet,Mt=function(){if(r(this,rt))throw new Error("Cannot add new video or audio chunks after the file has been finalized.")},Wt=l,((a,r,n,o)=>{if(r&&"object"==typeof r||"function"==typeof r)for(let h of i(r))s.call(a,h)||h===n||e(a,h,{get:()=>r[h],enumerable:!(o=t(r,h))||o.enumerable});return a})(e({},"__esModule",{value:!0}),Wt)})();"object"==typeof module&&"object"==typeof module.exports&&Object.assign(module.exports,Mp4Muxer);

;try { if (typeof window.Mp4Muxer === "undefined") window.Mp4Muxer = Mp4Muxer; } catch (e) {}

/* ==================== data.js ==================== */
/* 三国杀网页版 · 录像导出 MP4 数据文件（由线上 GeneralConfiger 全名快照 + 解密配置 GameGeneralConfig/GeneralSkinInfoConfig/GameModeConfig 生成） */
window.__SGS_MP4_DATA__={"generals":{"2096":"于禁","1412":"界张松","5210":"尹氏","8515":"神吕布","20587":"董卓","1809":"寒冰剑少女","7264":"孙坚","6302":"亢金龙","1101":"刘虞","32081":"危月燕","5131":"牛辅","952":"曹性","1086":"孙狼","20411":"蜀探子","5345":"张昭","8006":"豹尾","7337":"SP马超","20334":"豹掠军","2078":"凌统","1332":"乐诸葛果","20280":"何太后","801":"蒲元","1323":"哪吒","20199":"潘凤","38":"卧龙诸葛","437":"文聘","7128":"忙牙长","20118":"袁绍","5138":"眭固","34":"于吉","7111":"文聘","20308":"韩遂","233":"武皇甫嵩","8103":"曹娥","957":"夏侯恩","6128":"夕兽大吴","2008":"张郃","31021":"猛虎","54":"刘禅","580":"SP甄姬","1740":"谋邓艾","5136":"于扶罗","20263":"刘宏","20548":"黑山军","20164":"嵇康","5078":"家丁","8514":"张角","9505":"李典","6004":"嘲风","1408":"界关兴张苞","1120":"秦宜禄","20296":"华歆","19":"张辽","5139":"白绕","928":"界郭图逢纪","7342":"张琪瑛","7366":"神诸葛亮","20143":"陶升","5346":"孙辅","5232":"杨奉","50201":"体验二号","8305":"虎贲军","20230":"董奉","1791":"星蒋琬","5344":"猛虎","7409":"赵襄","7009":"曹纯","20352":"韩龙","7220":"姜维","7526":"藤甲兵","1642":"谋司马师","5294":"戟","931":"界顾雍","1815":"菲菲公主","9009":"曹冲","9":"甘宁","853":"李肃","1144":"郤正","5003":"羌人","5261":"焦已","2501":"谋王平","9612":"军师","20402":"灵雎","7148":"廖化","5152":"马日磾","6122":"年兽魏群","5371":"神奇糖豆人","5270":"张鮍","20286":"甘夫人","9531":"张任","1807":"忍姜维","20455":"刘禅","8801":"李傕","7395":"神张辽","20533":"土匪","5363":"木鹿大王","1321":"朱铁雄","7436":"司马朗","7002":"曹操","20234":"司马朗","7429":"戏志才","7051":"蔡文姬","20306":"使节","7127":"忙牙长","1663":"谋胡车儿","1751":"爻袁术","20197":"头领","7260":"小乔","9602":"机盾","7205":"张恭","2503":"谋孟获·体验","805":"杜夔","6210":"玄女","20377":"张星彩","1194":"公孙修","9232":"土拨鼠","515":"鲍三娘","519":"SP马超","7393":"神张辽","5302":"梁纲","20255":"钟繇","20101":"赵忠","101":"陆抗","20152":"黄巾首领","9803":"蔡瑁张允","7334":"王允","2544":"张悌·体验","20599":"曹纯","1684":"谋程普","20341":"徐州军","7539":"富商","20261":"女侍从","7389":"神陆逊","530":"留赞","5330":"赖恭","7210":"马超","5017":"蛮族勇士","7279":"徐盛","5182":"翼德亲卫","31061":"女刺客","20709":"汉城","7035":"孙策","20707":"战舰","601":"郭汜","5135":"女侍从","5085":"佞臣","2300":"谋董承","32071":"日夜游神","7102":"蔡夫人","7536":"黄射","20121":"赵融","2030":"孙权","8156":"抉择之神","5169":"青州城","20437":"星日马","1119":"向宠","8001":"孟婆","20331":"龙骧军","7":"黄月英","446":"蹋顿","5173":"黄巾战姬","8513":"吕布","20291":"女侍从","6104":"辰龙","7067":"沮授","1953":"王烈","9506":"张绣","221":"神黄忠","5341":"胡综","2033":"黄盖","5190":"周昂","946":"界刘封","1335":"乐大乔","7103":"蔡夫人","20521":"铁匠","100":"周妃","20347":"青州兵","7166":"郭嘉","20114":"岑昏","7501":"黄巾将领","1907":"袁胤","1207":"孙綝","20113":"蜀侍从","5064":"头目乙","7078":"张角","2088":"陆郁生","20108":"夏恽","7071":"董卓","5102":"王叡","20708":"许仪","6118":"年兽大吴","7263":"周泰","20406":"卫温诸葛直","1650":"谋关平","20227":"术士","20203":"夏侯杰","7118":"贾诩","9517":"阎柔","412":"司马朗","20282":"郭照","913":"界徐盛","5141":"张燕","53":"姜维","1232":"滕芳兰","7245":"马云騄","5269":"朱灵","1327":"经典孙权","6311":"斗木獬","20272":"刘备","90":"严颜","66":"界黄月英","1741":"谋胡烈","5247":"叛兵","20252":"蔡夫人","503":"孙皓","20269":"孙亮","7307":"于吉","517":"大乔小乔","1329":"孙策","317":"虞翻","5359":"新野","7308":"于吉","8310":"华雄","222":"神庞统","7020":"关羽","5088":"羌女","704":"张琪瑛","20":"许褚","1225":"凌操","7380":"神赵云","1330":"乐蔡文姬","5151":"陈瑀","2010":"曹仁","1609":"星文丑","341":"公孙渊","7168":"甄姬","526":"皇甫嵩","431":"SP太史慈","9204":"虎","5352":"黑沙暴","20276":"亲卫","7017":"刘备","20472":"曹操","908":"界曹彰","7397":"夏侯渊","1072":"李采薇","20430":"张济","5071":"青州兵","5090":"守护兽","33011":"蒲元","434":"马忠","428":"SP蔡文姬","20432":"徐荣","5256":"周太公","1728":"荀勖","20215":"南华老仙","5265":"吴景","20446":"耕牛","227":"神貂蝉·体验","5121":"丁原","20429":"虎贲军","9548":"马岱","5205":"饥民","20342":"扬州军","567":"孙翎鸾","1734":"舒劭一号","1694":"奇巧马钧","9534":"刘备","7176":"曹丕","1078":"赵俨","1080":"穆顺","7258":"小乔","8547":"伍六七","7047":"公孙瓒","20555":"张辽","7029":"魏延","20575":"颜良文丑","9409":"乐进","1325":"经典曹操","322":"韩浩史涣","20413":"饥民","7010":"曹纯","9550":"乐进","1160":"张奋","8105":"于儿神","9806":"华佗","5272":"严夫人","7214":"黄月英","1265":"张仲景·体验","306":"王异","55002":"舒劭","9813":"战舰","94":"王基","7164":"许褚","2093":"王平","1239":"周处","9702":"左爪","7182":"张春华","9529":"张琪瑛","7316":"陈宫","20138":"眭固","2046":"吕布","1665":"谋刘表·体验","1673":"星太史慈","7289":"朱然","20123":"夏牟","8516":"潘","5273":"孙贲","7219":"姜维","20415":"张绣","1999":"卞夫人","7057":"袁绍","20129":"宦官侍从","20277":"曹节","7388":"神陆逊","8304":"龙骧军","32013":"豹掠军","20531":"唐周","9515":"夏侯渊","1534":"费祎","1057":"赵忠","1112":"黄权","7228":"关兴&张苞","955":"蔡阳","5031":"督邮","299":"关兴张苞","5045":"秦颉","1070":"邹氏","82":"界华佗","708":"张恭二号","432":"李严","20530":"富商","1195":"马腾","1087":"赵直","5157":"曹豹","922":"界法正","5356":"桃林","20711":"阳关","5127":"区星","1610":"星董允","5166":"侦察兵","8531":"曹叡","9538":"李严","7227":"法正","20444":"贾诩","550":"周夷","7138":"李儒","537":"朱儁","20467":"董卓","318":"朱然","1651":"谋吕蒙","5039":"白绕","7115":"张绣","209":"神刘备","5040":"于毒","2239":"体验三号","20478":"孙皓","20209":"孟坦","33071":"祝融","1331":"乐周妃","5060":"张角","20466":"严颜","1206":"岑昏","6203":"玄武","1705":"谋郭图·体验","1155":"韩龙","5087":"乔玄","1988":"陈武董袭","9206":"草丛","534":"韩遂","7437":"司马朗","8403":"樊稠","7515":"徐州军","20459":"曹操","7415":"程普","7184":"荀攸","5067":"醉客","9115":"曹操","300":"廖化","6":"马超","5367":"神奇时豆人","7013":"夏侯惇","2071":"陈武董袭","53001":"周夷·体验","1035":"秦朗","1019":"孙茹","20469":"刘宏","5013":"雷阵","7192":"陈群","20447":"周瑜","2095":"邓芝","5183":"程昱","1418":"界曹节","5098":"海盗","7341":"徐荣","20309":"陶谦","2083":"左慈","7256":"孙尚香","5311":"典军校尉","7282":"步练师","9017":"胡班","20278":"伏皇后","7292":"朱桓","9544":"杨任","2042":"鲁肃","1535":"罗宪·体验","20214":"叫阵兵","8307":"豹掠军","7294":"顾雍","1417":"界满宠","1110":"刘巴","7428":"鲍三娘","1134":"王濬","1159":"陈式","9007":"吕玲绮","6005":"蒲牢","31041":"蹇硕","1056":"曹嵩","20395":"周妃","5095":"冀州城","5019":"病疫","7550":"马铁","7287":"虞翻","5004":"南华老仙","5254":"樊能","2060":"何太后","20367":"诸葛瞻","32014":"飞熊军","20260":"新娘子","7100":"刘表","336":"夏侯氏","20333":"凤瑶军","308":"钟会","1601":"星董卓","7186":"曹彰","7534":"汉军","2301":"谋曹洪","20223":"于吉","1695":"传械马钧","5104":"胡轸","20463":"游牧民","9603":"机刃","802":"管辂","7359":"伊籍","1671":"星孙尚香","5224":"庸城","5231":"董承","1320":"李白","1604":"星袁绍","6307":"奎木狼","7406":"夏侯氏","20127":"汉校尉","655":"李娴·体验","561":"曹髦","5162":"袁逢","5262":"阎象","9234":"卡皮巴拉","521":"蒋干","20111":"侍从","409":"诸葛瑾","20403":"卑弥呼","315":"刘封","941":"界步练师","1133":"陈泰","103":"毌丘俭","20553":"狼骑兵","1852":"李昭仪","20598":"曹操","1016":"滕胤","7023":"张飞","8005":"马面","7267":"鲁肃","7320":"高顺","6100":"子鼠","7133":"周仓","7181":"张春华","956":"周善","442":"祖茂","7095":"汉献帝","7215":"黄月英","7026":"诸葛亮","8529":"曹操","20435":"奎木狼","7314":"卢植","2036":"陆逊","2094":"冯熙","7221":"姜维","1531":"张翼","5355":"马腾","20609":"高顺","2062":"李典","20323":"钟繇","8523":"周瑜","9807":"于禁","7209":"赵云","1987":"吕范","7129":"曹仁","31031":"左鼓","20188":"忙牙长","1158":"孙礼","5034":"何曼","7174":"曹丕","5008":"陈仓","568":"曹轶","319":"伏皇后","2001":"司马懿","7500":"黄巾小兵","7236":"吴懿","403":"步骘","1031":"尹夫人","5328":"张津","53006":"朱铄·体验","5227":"山贼","210":"神陆逊","1691":"司马孚","5073":"刺客","5055":"张梁","8544":"灵雎","6216":"曹操","8104":"河伯","20159":"陈琳","7225":"法正","20350":"曹操","424":"SP孙尚香","9537":"刘璋","1316":"小约翰可汗","5376":"神奇武豆人","1005":"荀谌","7101":"刘表","7281":"徐盛","20104":"曹节","5278":"蜜浆","7306":"于吉","7248":"吕凯","8210":"何进","9230":"超级无敌大开门","2043":"张昭张纮","582":"郭缇萦","2543":"张纮·体验","1034":"陈矫","5198":"鲜于辅","20373":"张任","7426":"鲍三娘","2044":"丁奉","32011":"龙骧军","2411":"星张松","7123":"公孙渊","1132":"吴兰","9532":"法正","5120":"韩馥","20109":"郭胜","20120":"曹操","20328":"张昭张纮","5025":"张让","20107":"程旷","1237":"诸葛京","1122":"胡班","20115":"吴侍从","523":"夏侯霸","2413":"星李儒·体验","1675":"星夏侯霸","20703":"界钟会","9810":"剑阁","1703":"谋淳于琼","20443":"青龙","1672":"星丁奉","5081":"山贼头领","7098":"伏皇后","7243":"马云騄","20359":"探子","20239":"貂蝉","20310":"王允","99":"诸葛瞻","20428":"樊稠","7433":"满宠","1150":"陆凯","2224":"威刘备","7277":"吴国太","1021":"庞山民","1108":"清河公主","2103":"羊祜","1085":"是仪","5156":"耕牛","7237":"张松","8545":"许贡","20245":"小乔","7278":"吴国太","9503":"张飞","20705":"吴国将领","5006":"长社","6121":"年兽魏吴","426":"SP庞统","20221":"许劭","20579":"淳于琼","2412":"星诸葛瑾","31011":"黄巾兵","6105":"巳蛇","1326":"经典刘备","5201":"胡封","1093":"杨彪","7365":"神吕蒙","7351":"张温","9524":"费曜","79":"界许褚","7008":"司马懿","21":"郭嘉","7063":"颜良文丑","501":"赵襄","20434":"司马懿","7212":"马超","20192":"带来洞主","1246":"马伶俐","5350":"妫览","2318":"谋张任","2521":"谋诸葛亮","5066":"城墙","2073":"曹洪","9998":"裴秀","20235":"名医学徒","5315":"袁绍使者","5312":"吴子兰","20527":"富商随从","7330":"SP太史慈","333":"曹休","2099":"荀谌","7443":"吕虔","20465":"张飞","20607":"马岱","8525":"神周瑜","289":"马谡","20106":"蹇硕","5144":"曹嵩","8102":"涛神","7402":"简雍","7262":"周泰","6000":"囚牛","7160":"张昌蒲","20543":"黄巾战姬","20517":"蒲元","7367":"神诸葛亮","20369":"胡昭","402":"孙登","514":"司马徽","7364":"神吕蒙","6115":"年兽仆从","7088":"孟获","7255":"孙尚香","7424":"郝昭","20519":"铁匠学徒","9301":"虞翻","5191":"胡人","337":"张嶷","20183":"右鼓","5199":"董老太后","9614":"罗宪","5222":"典韦","8534":"刘备","5301":"李丰","8537":"刘封","7059":"袁绍","5233":"张济","2076":"蒋干","9103":"于禁","20590":"马超","9202":"鹿","20222":"左慈","6301":"角木蛟","7155":"沙摩柯","8311":"陈宫","5":"赵云","20316":"蔡邕","1037":"马邈","1251":"唐咨","8522":"诸葛亮","2019":"赵云","5167":"使节","6211":"小杀","850":"辛毗","5253":"张英","1914":"王越","48":"孟获","7135":"凌统","5083":"叛军","5246":"张勋","20523":"铁匠","7108":"蹋顿","5197":"刘和","1922":"谋程昱·体验","1136":"文钦","1901":"张勋","1192":"SP孟获","7362":"神关羽","60":"界刘备","1123":"胡金定","20449":"陆逊","31081":"稚童","20154":"钟繇","20544":"玉人","5321":"监生","400":"张星彩","20424":"李傕","5290":"士兵","20438":"荀彧","20144":"裴元绍","7547":"山越","8158":"可爱之神","7081":"张梁","7201":"程昱","20149":"黄天尸魃","5062":"督邮","6310":"危月燕","9618":"西陵城","15":"孙尚香","2013":"曹丕","2055":"孔融","8533":"曹髦","1639":"谋庞统","52":"邓艾","208":"神司马懿","1161":"诸葛梦雪","7412":"韩当","20247":"孙权","7507":"游牧酋长","20116":"刘宏","5103":"张咨","1109":"曹芳","566":"卢弈","2054":"马腾","5100":"周朝","53007":"谋郭嘉·体验","5218":"李傕","7516":"扬州军","8308":"飞熊军","9407":"徐晃","7137":"凌统","5072":"青州将领","20557":"凌统","20268":"孙权","20187":"祝融","407":"曹节","9006":"万年公主","20301":"伊籍","510":"士燮","74":"界孙尚香","309":"刘表","20140":"波才","1248":"曹媛","7185":"荀攸","5209":"曹安民","6123":"年兽蜀吴","20279":"王荣","55001":"超人强","563":"吉平","9543":"张卫","7381":"神司马懿","1785":"谋潘璋·体验","7130":"曹仁","20304":"张温","7084":"张宝","7162":"许褚","20312":"华佗","529":"王双","7251":"甘宁","7414":"程普","7094":"汉献帝","2011":"典韦","2028":"祝融","5076":"北海","20238":"吕布","1113":"吴班","2018":"诸葛亮","20423":"谋士","2085":"法正","7000":"曹操","20400":"刘协","5184":"公孙康","924":"界公孙渊","5303":"乐就","32022":"孟坦","2090":"崔琰毛玠","7224":"刘禅","2332":"刘桢·体验","328":"朱桓","5337":"金乌","9520":"段煨","548":"阚泽","7114":"张绣","6200":"青龙","5015":"豹掠营","32031":"陈宫","9406":"文聘","7003":"张辽","9521":"王朗","20702":"钟会","20704":"界钟会","6119":"年兽大群","7042":"大乔","2070":"糜夫人","20237":"痊愈百姓","5235":"童渊","1126":"凌烈","32051":"庞德公","20371":"女侍从","2201":"威孙权","9003":"黄月英","5058":"张角","7445":"皇甫嵩","5335":"曹操使者","9539":"泠苞","7019":"关羽","1238":"任婉","8504":"圣护军","6008":"负屃","32012":"虎贲军","7189":"钟会","5118":"李旻","5123":"王荣","8549":"梅花十三","5180":"张邈","7231":"马岱","7113":"文聘","7207":"赵云","7112":"文聘","1634":"谋贾诩","6212":"小桃","20538":"赵云","2542":"桥公·体验","1407":"界陈群","5000":"豪强","7032":"孙权","7386":"神刘备","5360":"天水城","6101":"丑牛","20363":"曹髦","5178":"臧霸","20577":"高览","5124":"陶谦","20715":"司马昭","20133":"张宝","9410":"夏侯渊","2023":"魏延","7191":"钟会","7238":"张松","20290":"步练师","20356":"灵雎","5186":"公孙范","20603":"吕布","281":"神关羽·体验","5329":"史璜","1071":"曹安民","1228":"吉邈吉穆","1632":"谋司马懿","1781":"谋骆统","8202":"曹节","75":"界曹操","20298":"辛毗","1985":"崔琰毛玠","6003":"睚眦","8506":"圣捷军","806":"朱建平","1957":"吕伯奢·体验","943":"界杜畿","8011":"黑白无常","1340":"乐曹植","1955":"田畴","20246":"大小乔","2040":"太史慈","20213":"刀斧手","1905":"桥蕤","7027":"魏延","9510":"程昱","20569":"吴懿","20358":"吉平","5153":"术士","32021":"韩福","9509":"夏侯惇","909":"界张嶷","1696":"马钧","36":"荀彧","20137":"白绕","5300":"寿春城","9533":"严颜","1692":"令狐愚","1009":"蔡瑁张允","7449":"马忠","1143":"桓范","7532":"天师","1171":"费曜","1921":"谋周瑜·体验","7411":"韩当","1733":"于毒二号·体验","9504":"张辽","20461":"刘虞","20135":"张燕","9601":"木傀","7535":"刘勋","507":"杨修","20259":"吴国太","7143":"徐晃","20414":"张琪瑛","8535":"刘禅","20442":"卧龙诸葛","1605":"星张春华","20258":"郭皇后","6305":"星日马","1205":"孙资刘放","949":"界孙登","20407":"水军","7379":"神赵云","311":"郭淮","102":"郝昭","5160":"丹阳兵","5133":"田丰","314":"简雍","5091":"唐周","5188":"贪至王","1500":"朱佩兰","20212":"秦琪","7011":"曹纯","1261":"孙寒华","1003":"华歆","5331":"吴巨","303":"程普","7239":"张松","20419":"吕布","6127":"夕兽大蜀","1635":"谋郭嘉","1783":"谋朱然","1411":"界朱治","7545":"地痞","8541":"孙亮","7266":"孙坚","2068":"于吉","316":"潘璋马忠","5323":"宗贼","7134":"周仓","20319":"童渊","7431":"戏志才","1505":"夏侯徽","7319":"高顺","7358":"伊籍","325":"周仓","20211":"王植","7505":"叛军头目","20275":"护玺魂灵","5056":"朱儁","5228":"叛军","1008":"黄皓","20361":"女刺客","9616":"步阐","5264":"冯氏","72":"界大乔","705":"张琪瑛一号","9607":"木虎","7213":"黄月英","8400":"贾诩","7197":"钟繇","1697":"修爵裴秀","9511":"臧霸","410":"严畯","20132":"张角","1913":"史阿","8":"孙权","7188":"曹彰","1191":"孟优","7072":"吕布","5338":"婶娘","8316":"吕布(二)","7016":"刘备","9016":"王植","1337":"乐邹氏","5200":"侯汶","20573":"袁隗","69":"界吕蒙","20303":"阚泽","7165":"郭嘉","435":"周鲂","7234":"吴懿","5259":"陈瑀","1163":"曹宪","2101":"吴国太","7038":"周瑜","911":"界马谡","5043":"张燕","7368":"神诸葛亮","5276":"陈兰","335":"刘谌","2077":"马谡","1151":"李婉","20559":"关羽","1729":"荀勖","20243":"大乔","901":"界廖化","7058":"袁绍","1532":"诸葛均","313":"关平","5117":"吕家人","31022":"黑熊","20611":"神关羽","31":"小乔","7345":"卑弥呼","1700":"谋沮授","1209":"侯成","5287":"魏续","1986":"李傕郭汜","538":"郭照","20366":"张飞","7447":"马忠","7139":"李儒","20297":"满宠","1138":"蒋钦","20610":"张温","20102":"封谞","522":"文鸯","9512":"吕虔","5080":"山贼","5132":"宦官侍从","5106":"黄祖","1244":"田尚衣","20441":"朱雀","2082":"卞夫人","560":"冯妤","20584":"荀谌","1188":"张怀","7387":"神陆逊","6218":"董卓","8542":"孙休","8101":"右鼓","9014":"卞喜","9535":"诸葛亮","70":"界黄盖","5134":"富商","7303":"华雄","7274":"陆抗","1301":"羊祜","6133":"小金虎","7312":"卢植","999":"黄舞蝶","7265":"孙坚","7048":"左慈","7421":"郭淮","1140":"赵昂","6213":"小闪","7001":"曹操","1603":"星张昭","8207":"郭胜","20250":"黄月英","1674":"星颜良","1606":"星法正","2302":"谋刘协","20384":"张虎","6306":"白虎","20128":"车弩","605":"唐姬","5340":"谢灵毓","20608":"徐盛","20522":"铁匠","8153":"逆转之神","9233":"羊驼","5171":"黄天尸魃","7394":"神张辽","543":"杨婉","9516":"荀彧","6300":"青龙","6117":"年兽大蜀","603":"张济","1242":"芮姬","5036":"蛮族头领","1630":"谋周瑜","2072":"张任","7434":"满宠","20375":"群赵云","9500":"曹仁","20431":"龙骧军","20105":"侯览","1253":"鲍三娘·体验","7041":"吕蒙","9013":"普净和尚","8520":"蛮吉","320":"李儒","7551":"羽林军","5250":"小孙权","7241":"李严","418":"薛综","7290":"朱然","7175":"曹丕","20398":"孙权","20394":"花鬘","7152":"黄盖","20353":"范疆张达","7246":"吕凯","8501":"灵战军","298":"高顺","5308":"士兵","1995":"孔融","20175":"唐姬","1652":"谋关羽","6001":"狻猊","2004":"许褚","7126":"忙牙长","1801":"荀彧荀攸","1059":"牛金","9110":"程昱","7276":"吴国太","6002":"螭吻","1062":"糜芳傅士仁","20574":"袁逢","1050":"刘辩","20225":"朱建平","5035":"卜巳","14":"陆逊","5097":"旅人","7284":"步练师","2200":"威张辽","604":"梁兴","20181":"留赞","9104":"张郃","1249":"崔令仪","20288":"张星彩","1066":"曹豹","544":"何晏","430":"SP黄月英","7523":"董卓","7054":"张鲁","20150":"黄巾战姬","1190":"公孙度","7012":"夏侯惇","5236":"枪兵学徒","295":"张春华","230":"武诸葛亮","2237":"威关银屏","5204":"羽林军","8009":"黄蜂","9809":"钟会","1753":"爻袁术二号","1770":"星典韦·体验","5298":"强盗","7268":"鲁肃","516":"徐荣","527":"刘琦","5343":"贪官污吏","7173":"荀彧","7356":"李肃","1240":"李密","20142":"唐周","6304":"翼火蛇","2064":"马岱","404":"曹昂","1989":"臧霸","20167":"诸葛亮","20158":"蔡邕","562":"来莺儿","5189":"乌桓兵","1089":"笮融","20256":"张昌蒲","1998":"蒋琬费祎","1800":"刘协曹节","1333":"乐蔡邕","20421":"董卓","7272":"张昭&张纮","20713":"魏国士兵","8200":"封谞","3":"张飞","20299":"邓芝","8546":"伍六七","7442":"吕虔","5334":"袁绍使者","32042":"虎豹骑","7324":"王粲","1413":"界诸葛诞","20540":"关羽","1186":"柳婒","20182":"左鼓","7249":"甘宁","5101":"郭石","91":"王平","1808":"有诸葛亮","2006":"甄姬","7110":"蹋顿","7171":"荀彧","7183":"荀攸","6106":"午马","439":"刘繇","7092":"祝融","7336":"SP马超","9108":"王粲","1931":"鲍信·体验","7085":"张宝","20389":"张昌蒲","2531":"陆文漪","20448":"年兽阴","105":"张绣","20591":"马岱","1802":"卫青","5154":"稚童","1752":"爻于吉","1082":"伏完","9617":"步协","556":"庞德公","7261":"周泰","49":"贾诩","5369":"神奇文豆人","20534":"土匪","5364":"狼","5140":"刘岱","8152":"体重之神","20380":"马超","7327":"蔡邕","2102":"袁术","8548":"伍六七","8802":"郭汜","234":"武陆抗","1088":"周宣","5148":"靠山妇","9205":"草丛","9609":"虎尾","20552":"虎豹骑","20274":"袁术","5314":"追兵","5230":"污吏","536":"刘宏","417":"秦宓","1997":"曹洪","67":"界孙权","1810":"藤甲男孩","1":"刘备","564":"曹华","7179":"邓艾","24":"吕布","6107":"未羊","20417":"贾诩","9514":"张郃","553":"张宁","7187":"曹彰","7446":"皇甫嵩","1662":"谋典韦","7304":"华雄","5214":"大黑熊","20194":"阿会喃","7083":"张梁","207":"神赵云","7374":"神曹操","7399":"典韦","7321":"郭图&逢纪","5275":"雷薄","7404":"简雍","5310":"虎符","20357":"伍孚","436":"贺齐","326":"张松","528":"辛宪英","9549":"许褚","414":"刘焉","6007":"赑屃","5255":"于糜","7400":"典韦","939":"界公孙瓒","7141":"徐晃","6222":"王国","7014":"夏侯惇","9231":"宫百万","7147":"廖化","20232":"刘协","1315":"无名","31012":"黄巾女兵","7045":"公孙瓒","5161":"豫州城","20388":"刘禅","5172":"黄巾道姑","219":"神许褚","20586":"沮授","342":"郭图逢纪","7149":"廖化","1608":"星张让","9408":"李典","7525":"盗贼","7052":"蔡文姬","9116":"来莺儿","549":"吕玲绮","2202":"威吕布","7384":"神刘备","1094":"阮籍","5049":"督邮","8302":"樊稠","7432":"满宠","20200":"邢道荣","7040":"吕蒙","9611":"寿春城","902":"界郭淮","5115":"唐姬","7355":"李肃","8150":"香蕉端午","334":"钟繇","1118":"李丰","5219":"郭汜","5093":"赵忠","948":"界朱桓","9546":"韩遂","910":"界程普","7150":"黄盖","1851":"邓晚棠·体验","8511":"海问香","7190":"钟会","20351":"荀攸","20525":"富商随从","1065":"丘力居","7208":"赵云","5248":"玉玺","25":"貂蝉","6309":"玄武","1211":"孙峻","20433":"大鼎","7448":"马忠","701":"吕凯","5277":"袁谭","7401":"典韦","6108":"申猴","7259":"小乔","6006":"狴犴","9801":"颜良文丑","1621":"SP张郃","2047":"貂蝉","20368":"赵夫人","1104":"袁姬","7056":"张鲁","5216":"大旗","9405":"张郃","1103":"丁尚涴","5145":"张邈","7513":"豪强","5077":"刘虞","20122":"冯方","1017":"张嫙","1226":"刘理","1154":"武安国","1638":"谋陆逊","5373":"神奇糖豆人","1354":"阎象","2059":"邹氏","95":"蒯良蒯越","7510":"青州将领","5063":"卢植","321":"曹真","5354":"郭夫人","8550":"梅花十三","1912":"张裕","1903":"雷薄","9615":"杨肇","5125":"纪灵","552":"童渊","7146":"潘凤","8203":"侯览","53002":"谋陆逊·体验","9701":"右爪","20425":"贪狼军","5185":"公孙越","5050":"皇甫嵩","20524":"糜竺","1722":"张燕","7344":"张琪瑛","37":"庞统","310":"曹冲","7350":"辛毗","9210":"贾诩","8014":"鬼王","1641":"谋王凌","5084":"叛军头目","1139":"张任","7055":"张鲁","5069":"左丰","5114":"张杨","1406":"界曹植","7353":"张温","1633":"谋诸葛瑾","7392":"神甘宁","401":"吴苋","5021":"凶恶蛟","1793":"星王允·体验","20560":"马超","7154":"沙摩柯","441":"关银屏","525":"花鬘","20536":"曹纯","7322":"郭图&逢纪","20601":"孙策","20224":"张道陵","5018":"胡人","7075":"貂蝉","933":"界王异","2017":"张飞","20329":"耄耋平民","7053":"蔡文姬","20612":"程普","5126":"张勋","9522":"曹洪","20186":"孟获","1620":"SP孙策","85":"界华雄","64":"界赵云","5112":"玉人","2045":"华佗","7326":"王粲","7325":"王粲","9812":"摩菲斯托","9015":"刀斧手","232":"武关羽","7046":"公孙瓒","13":"大乔","5211":"杜氏","7036":"周瑜","1020":"蒯祺","9502":"关羽","10":"吕蒙","1401":"界司马朗","2561":"冥赵云","7517":"山贼","7105":"兀突骨","8313":"曹性","7211":"马超","104":"袁术","20119":"鲍鸿","2086":"华歆","7286":"虞翻","2545":"朱绩·体验","7169":"甄姬","7253":"陆逊","1051":"丁原","7106":"兀突骨","20558":"夏侯渊","8512":"于吉","9105":"夏侯渊","9107":"钟繇","1081":"李异谢旌","5146":"蝗灾","7299":"卫温&诸葛直","7378":"神赵云","5099":"北宫伯玉","6116":"年兽大魏","20537":"鲍三娘","32041":"虎豹骑","20264":"刘辩","83":"界吕布","6208":"旱魃","7385":"神刘备","7065":"颜良文丑","1036":"董昭","7531":"刺客","7018":"关羽","1607":"星荀彧","1227":"庞宏","7240":"李严","703":"卑弥呼","9004":"周妃","7441":"吕虔","330":"沮授","5016":"凉州军","5053":"张宝","7196":"钟繇","7109":"蹋顿","2002":"夏侯惇","7347":"卑弥呼","20207":"孔秀","951":"邢道荣","2061":"蒋琬费祎","20542":"马超","1058":"张邈","205":"神曹操","20412":"张鲁","20528":"富商","5257":"周小妹","1172":"夏侯楙","7226":"法正","9808":"庞德","20124":"淳于琼","1092":"程秉","7333":"王允","9113":"曹休","292":"凌统","444":"吕虔","32061":"张宁","1504":"刘衿刘佩","1336":"乐小乔","20457":"曹冲","921":"界伏皇后","312":"满宠","9613":"永安城","2050":"贾诩","5012":"石炮","5109":"俞涉","7178":"邓艾","20293":"李肃","1727":"SP蒲元二号","2091":"陆抗","2079":"李傕郭汜","20173":"祢衡","20216":"诸葛果","6125":"年兽吴群","20153":"黄巾兵","707":"张恭一号","608":"张横","7030":"孙权","433":"糜竺","20568":"马岱","5005":"蹇图","5089":"张奂","35":"典韦","7311":"许攸","7177":"邓艾","5032":"边章","20712":"关城","20354":"赵襄","5175":"徐州军","7021":"张飞","55":"孙策","20468":"女侍从","7540":"张扬","7093":"汉献帝","20233":"曹节","20547":"刺客","1079":"王威","7034":"孙策","5271":"董氏","20550":"凤瑶军","20470":"张让","7151":"黄盖","7087":"孟获","7346":"卑弥呼","2400":"侯昭宁","20585":"辛毗","7140":"李儒","520":"曹纯","945":"界马忠","1502":"徐馨","20370":"书童","1723":"张奂","9000":"鱼筝","1681":"谋程昱","1508":"环怀瑾","20576":"张郃","8159":"委屈之神","5281":"绝影","8500":"灵守军","1400":"界李儒","2074":"蒋钦","7430":"戏志才","7116":"张绣","5309":"刘璋","23":"华佗","20171":"嵇康","20307":"黄忠","20570":"李傕","43":"徐晃","2026":"刘禅","7335":"王允","20253":"司马懿","1221":"庞会","20292":"女兵","2037":"孙尚香","9547":"马超","20365":"杨修","1075":"严夫人","1951":"黄承彦","1007":"滕公主","20436":"郭嘉","20240":"刘协","20582":"田丰","1730":"勘律荀勖","7396":"夏侯渊","935":"界夏侯氏","5324":"陈生","5295":"陈珪","2092":"祢衡","1854":"王笙·体验","20320":"南华老仙","981":"吴兰","1102":"全惠解","20131":"张宁","1804":"田忌","20242":"孙策","1180":"管亥","1145":"田丰","5245":"纪灵","5317":"张俭","6111":"亥猪","20151":"黄巾道姑","20374":"张绣","9540":"邓贤","5322":"院长","20529":"富商","5119":"童渊","947":"界SP太史慈","9518":"满宠","1231":"董贵人","651":"忙牙长","905":"界于禁","20185":"花鬘","7323":"郭图&逢纪","609":"冯方","5285":"流民","7511":"羌人","20270":"孙休","2100":"吕玲绮","8527":"梅花十三","7527":"亲卫兵","9551":"马超","2021":"黄月英","5149":"周昕","20322":"王朗","5244":"宛城","8503":"灵乱军","1712":"陶璜","20600":"关羽","77":"界夏侯惇","1018":"夏侯令女","6110":"戌狗","551":"南华老仙","5268":"饥民","7361":"神关羽","6206":"水神共工","7419":"王基","2208":"威曹彰","5251":"小孙尚香","2551":"王元姬","7066":"沮授","1317":"孙悟空","5358":"孙坚英魂","201":"神关羽","5150":"陈温","20162":"阮瑀","1990":"丁奉","1183":"裴元绍","1235":"许靖","7062":"袁术","20157":"曹植","5155":"秦邵","702":"卫温诸葛直","20161":"王粲","1353":"马铁","5044":"裴元绍","2009":"徐晃","20202":"淳于琼","502":"诸葛果","5237":"穰城","7142":"徐晃","7006":"司马懿","1911":"苏越","5002":"痊愈百姓","7247":"吕凯","26":"华雄","6124":"年兽蜀群","1334":"乐祢衡","9610":"州泰","20220":"蒲元","1690":"徐琨","1813":"古锭刀少女","7343":"张琪瑛","20710":"乐城","9605":"隼翅","5079":"儒生","20340":"水军","20321":"程昱","20189":"兀突骨","7422":"郭淮","7250":"甘宁","9200":"草丛","20581":"郭图逄纪","425":"SP徐庶","9536":"黄权","8510":"海问香","1052":"王荣","2034":"周瑜","20141":"卜巳","7376":"神吕布","7548":"李术","1099":"陈祗","2052":"张角","7028":"魏延","293":"徐盛","20397":"吴国太","31032":"右鼓","1131":"雷铜","20201":"曹性","438":"吕岱","7300":"华佗","5028":"张举","20593":"韩遂","7132":"周仓","20596":"梁兴","92":"陆绩","5316":"刘表使者","5137":"于毒","20520":"铁匠学徒","20349":"许贡","9800":"袁绍","7273":"陆抗","7156":"许贡","1991":"甘夫人","20206":"潘璋马忠","5130":"新娘子","8536":"刘谌","9300":"张昭张纮","39":"太史慈","5240":"典韦","20700":"小钟会","202":"神吕蒙","1404":"界荀攸","7297":"卫温&诸葛直","1812":"香蕉猫","6130":"金牛","7015":"刘备","235":"武张飞","504":"诸葛恪","7025":"诸葛亮","2014":"乐进","583":"刘盼兮","5220":"刘协","304":"韩当","20251":"刘表","20355":"魏延","547":"杜夫人","290":"徐庶","5113":"种劭","1076":"朱灵","20606":"关兴张苞","420":"戏志才","7301":"华佗","20561":"甘宁","6131":"大金虎","20324":"严颜","20166":"薛综","20266":"曹叡","1501":"卞玥","20147":"邓茂","5289":"行军主簿","20409":"刘焉","2005":"郭嘉","33082":"于吉","12":"周瑜","28":"魏延","851":"伊籍","7383":"神司马懿","5047":"宗员","33051":"荀谌","7089":"孟获","1208":"贾充","20567":"贺齐","7288":"朱然","7223":"刘禅","9527":"张卫","8317":"吕布","297":"陈宫","903":"界吴懿","9111":"曹植","20284":"卞夫人","6113":"年兽阴","9804":"战舰","1157":"谯周","7254":"陆逊","20578":"麹义","20571":"梁兴","1338":"乐貂蝉","7524":"青州兵","17":"司马懿","20112":"黄皓","7357":"伊籍","2204":"威董卓","2502":"谋兀突骨·体验","7410":"赵襄","1234":"周不疑","1742":"体验二号","5163":"黑山军","5234":"许昌城","5375":"神奇武豆人","33081":"左慈","8100":"左鼓","1224":"乐綝","5048":"张温","8401":"李傕","20254":"张春华","7518":"黄巾军","20314":"左慈","20318":"司马徽","5111":"甘夫人","291":"吴国太","610":"牛辅","9001":"蝶筝","20326":"吕岱","2016":"关羽","5051":"张举张纯","8804":"张济","936":"界郭皇后","2032":"吕蒙","7076":"貂蝉","5239":"谋士","7217":"黄忠","7270":"张昭&张纮","45":"孙坚","2067":"董卓","20236":"疫气病人","7372":"神曹操","20337":"汉军","7125":"公孙渊","7242":"李严","1004":"万年公主","7403":"简雍","282":"神刘备·体验","20184":"玉人","20564":"王平","20453":"靠山妇","20228":"华佗","7509":"青州兵","20267":"曹髦","20426":"郭汜","9619":"诸葛诞","5286":"宋宪","7373":"神曹操","5221":"曹昂","32091":"旱魃","1152":"轲比能","9811":"超人强","1339":"乐周瑜","5165":"泸州军","9530":"刘璋","427":"SP庞德","1114":"霍峻","20338":"羽林军","1096":"吴质","2025":"卧龙诸葛","20155":"曹操","1185":"张曼成","20139":"张曼成","5326":"张怿","1137":"胡遵","9700":"木龙","20595":"李采薇","1250":"徐妏","56":"张昭张纮","5147":"杨弘","20580":"吕旷吕翔","7315":"陈宫","9303":"陆绩","1403":"界蔡邕","20481":"叛军","7305":"华雄","7145":"潘凤","2075":"姜维","2552":"羊徽瑜","7519":"叛军","307":"曹彰","8543":"孙皓","1241":"薛灵芸","1060":"董承","1806":"忍邓艾","1106":"孙瑜","9545":"王双","5142":"张闿","7331":"SP太史慈","7091":"祝融","20345":"藤甲兵","8155":"睡眠之神","20471":"左丰","231":"武陆逊","323":"陈群","1351":"车胄","20450":"刘备","20565":"夏侯霸","920":"界凌统","51":"张郃","1600":"星曹仁","1090":"骆统","7004":"张辽","7438":"杜畿","8162":"香蕉猫","9212":"神钟会","953":"淳于琼","1405":"界SP黄月英","20535":"土匪","5027":"鲍信","5096":"洛阳城","27":"黄忠","20336":"贪狼军","20198":"勇士","1724":"伍孚","8404":"张济","204":"神诸葛亮","2089":"宗预","7313":"卢植","1731":"于毒","78":"界张辽","8540":"孙策","1091":"王昶","7543":"张济","8160":"宫百万","7167":"郭嘉","518":"曹婴","7293":"朱桓","7398":"夏侯渊","5347":"孙暠","20335":"飞熊军","914":"界简雍","1077":"阎柔","2029":"甘夫人","7371":"神周瑜","1952":"胡昭","5094":"何太后","294":"曹植","5007":"广宗","1643":"谋曹爽","546":"潘淑","20381":"孙策","5260":"祖郎","5339":"恶仆","8551":"梅花十三","7073":"吕布","906":"界朱然","1732":"于毒","9519":"朱灵","8002":"黑无常","1994":"步骘","20311":"皇甫嵩","7520":"叛军头目","8318":"吕布","7193":"陈群","30":"曹仁","33032":"戏志才","4":"诸葛亮","611":"董翓","1698":"裴秀","6120":"年兽魏蜀","8532":"曹嵩","5353":"颍川城","5313":"王子服","7280":"徐盛","1792":"星张郃","5108":"张任","907":"界高顺","9526":"曹丕","1416":"界钟繇","8154":"变幻之神","7033":"孙策","1182":"刘辟","545":"张虎","540":"樊玉凤","1245":"柏灵筠","9002":"燕筝","1853":"崔芷","18":"夏侯惇","8505":"圣斗军","5164":"扬州军","5105":"护玺英灵","926":"界韩当","5333":"交州兵","20378":"马云騄","1409":"界文聘","7007":"司马懿","852":"张温","20244":"周瑜","20271":"孙皓","20193":"朵思大王","7538":"百姓","9414":"张辽","1107":"甘夫人糜夫人","2039":"小乔","31071":"刺客","7420":"郭淮","5122":"麴义","1015":"高览","5282":"梁习","7157":"许贡","7079":"张角","1276":"城孙权","5263":"妃嫔","6308":"参水猿","20205":"武安国","937":"界马岱","5068":"囚车","1414":"界曹冲","8315":"吕布(一)","44":"曹丕","1721":"怀刃伍孚","7005":"张辽","214":"神马超","6112":"年兽阳","1111":"杨仪","20248":"步练师","1097":"朱铄","541":"阮瑀","5348":"边鸿","7136":"凌统","5336":"韩嵩","2222":"威曹操","20545":"术士","7295":"顾雍","8502":"灵迅军","5362":"虎","5280":"百姓","9620":"羊祜","9203":"狼","7352":"张温","5249":"严白虎","6217":"司马懿","2053":"蔡文姬","41":"颜良文丑","1181":"张闿","5293":"乱兵","2007":"夏侯渊","7121":"田丰","8530":"曹丕","524":"SP赵云","7204":"张恭","6209":"夸父","9101":"徐晃","7144":"潘凤","7425":"郝昭","20706":"吴国小兵","447":"公孙瓒","2203":"威曹丕","98":"陈到","413":"杜畿","20602":"公孙瓒","5086":"王芬","33021":"刘辩","1223":"袁谭袁尚袁熙","20241":"曹节","8161":"玉米猫","7068":"沮授","2051":"庞德","1410":"界张梁·体验","7159":"张昌蒲","20249":"诸葛亮","7512":"南华老仙","8402":"郭汜","20460":"陶谦","6202":"朱雀","1022":"夏侯玄","20145":"管亥","203":"神周瑜","2098":"南华老仙","7370":"神周瑜","20383":"张辽","8528":"密探","5196":"阎柔","925":"界张春华","535":"何进","5238":"女侍从","20518":"铁匠学徒","7349":"辛毗","1162":"诸葛若雪","20348":"侦察兵","20385":"张郃","9112":"曹丕","7354":"李肃","29":"夏侯渊","8157":"美腿之神","411":"李典","9411":"夏侯惇","1402":"界陈宫","7317":"陈宫","1116":"向朗","9114":"曹真","33041":"秦宓","5143":"赵昱","5029":"张纯","20315":"葛玄","8509":"幽弥狂","1006":"陈登","1262":"郑浑","940":"界徐庶","9401":"曹操","938":"界吴国太","20231":"吉平","1312":"吴懿","76":"界司马懿","929":"界关平","8211":"何太后","9304":"严畯","8507":"圣助军","581":"庞凤衣","443":"徐氏","20418":"王允","1061":"胡车儿","338":"孙休","50601":"体验四号","2038":"孙坚","5023":"陶升","557":"SP贾诩","7502":"山贼","20125":"汉军","213":"神姜维","5010":"黄巾兵","9302":"薛综","7271":"张昭&张纮","5213":"大鼎","55000":"小呆呆","20420":"貂蝉","20440":"庞统","7244":"马云騄","7390":"神甘宁","5179":"沮授","508":"王朗","20439":"戌狗","5349":"戴员","5011":"汉军","9008":"杨婉","7528":"浪人","1196":"木鹿大王","415":"张鲁","1313":"屈原","20592":"杨婉","9999":"神庞统","20110":"左丰","20422":"女侍从","8206":"夏恽","20179":"神周瑜","211":"神张辽","5168":"胡人头目","280":"神张辽·体验","7309":"许攸","20210":"卞喜","5226":"公孙越","20219":"张琪瑛","7416":"程普","9513":"曹彰","1784":"谋徐盛","20148":"黄天雷枭","1805":"烈袁绍袁术","904":"界全琮","20604":"曹彰","5038":"波才","1996":"乐进","6126":"夕兽大魏","20360":"刺客","53004":"星太史慈·体验","542":"陆郁生","20305":"儒生","7508":"守关将军","220":"神华佗","5284":"大夫","9608":"虎爪","7522":"张角","1054":"韩馥","7031":"孙权","1803":"食岑昏","2236":"威孙尚香","5296":"韩胤","1011":"王悦","558":"祢衡","1121":"卞喜","20526":"富商随从","20180":"周妃","20229":"张仲景","1135":"杜预","1032":"吕旷吕翔","6220":"张角","7117":"贾诩","1187":"文鸳","1247":"莫琼树","20208":"韩福","20190":"孟优","509":"兀突骨","533":"张让","5243":"于禁","7439":"杜畿","2056":"纪灵","5041":"严政","20289":"潘淑","20168":"秦宓","416":"孙乾","11":"黄盖","1000":"孙鲁育","57":"左慈","20475":"徐荣","6132":"小金虎","8800":"贾诩","20456":"诸葛亮","73":"界陆逊","20287":"吴苋","8518":"镜心","5177":"高顺","7552":"朱儁","324":"吴懿","50":"鲁肃","96":"许攸","7529":"女兵","706":"张琪瑛二号","8309":"贪狼军","600":"李傕","7039":"吕蒙","555":"曹金玉","5052":"张宝","1098":"桓阶","5292":"桥蕤","7328":"蔡邕","7170":"甄姬","6109":"酉鸡","7296":"顾雍","53005":"谋刘协·体验","5283":"薛洪","7291":"朱桓","8519":"蛮吉","20330":"赵襄","5299":"豫章城","7544":"交州军","62":"界张飞","32032":"麹义","20476":"大鼎","5192":"段训","20401":"貂蝉","1263":"刘宠骆俊","20177":"师勖","565":"刘徽","1503":"孙霸","511":"张宝","20445":"鲁肃","8524":"神诸葛亮","2205":"威马超","305":"荀攸","1095":"钟毓","5092":"袁隗","20294":"祢衡","68":"界甘宁","8312":"高顺","33031":"沮授","423":"蔡邕","7318":"高顺","5258":"吕范","5374":"神奇武豆人","327":"孙鲁班","429":"SP姜维","216":"神张角","9802":"沮授","419":"潘濬","20283":"郭皇后","9604":"木隼","7122":"田丰","7049":"左慈","20295":"蒋干","5320":"太学生","5009":"南阳","1156":"苏飞","7407":"夏侯氏","20327":"程普","7180":"张春华","5288":"淮河","20372":"童渊","5297":"侯成","7044":"大乔","654":"崔烈","1814":"猪猪侠","2084":"吕范","2022":"黄忠","7360":"神关羽","1264":"吴普","5054":"张梁","1352":"韩嵩","20549":"稚童","7202":"程昱","8300":"李傕","7203":"程昱","944":"界刘谌","9404":"于禁","1318":"涛神","1725":"张奂","20204":"曹豹","1100":"张媱","31091":"黄天尸魃","1631":"谋鲁肃","5129":"村民","7218":"黄忠","934":"界虞翻","20273":"刘禅","296":"于禁","20172":"蔡文姬","559":"孙翊","20226":"卑弥呼","916":"界韩浩史涣","5026":"蹇硕","1210":"魏讽","1311":"神赵云","7043":"大乔","7329":"蔡邕","1637":"谋姜维","20572":"袁绍","1683":"谋蒋干","1275":"城典韦","2003":"张辽","20551":"白马义从","20539":"张飞","5318":"陈翔","7348":"辛毗","5305":"甘夫人","505":"程昱","2066":"孙策","5208":"段煨","7285":"虞翻","2500":"谋马谡","20399":"王荣","20195":"董荼那","20387":"甘夫人","20464":"关羽","7172":"荀彧","5059":"张角","7061":"袁术","408":"董允","2223":"威孙策","20191":"沙摩柯","7232":"马岱","20169":"SP蔡文姬","20408":"张恭","5325":"张羡","5181":"夏侯亲卫","2238":"威张星彩","218":"神典韦","7310":"许攸","7257":"孙尚香","7427":"鲍三娘","40":"庞德","9100":"锦袍","1319":"东海龙王","20396":"小乔","5372":"神奇糖豆人","8008":"鱼鳃","7074":"吕布","2303":"谋孔融·体验","7546":"游侠","2081":"沙摩柯","5065":"中山大商","2316":"谋法正","6221":"袁术","2024":"庞统","932":"界钟会","7235":"吴懿","5212":"李永","7097":"伏皇后","1701":"谋陈琳","653":"张昌蒲","9018":"秦琪","6102":"寅虎","5110":"胡人首领","6219":"吕布","2317":"谋吴懿","422":"王粲","7119":"贾诩","1693":"宣公主","5074":"黄巾将领","445":"张梁","339":"朱治","20386":"枪兵学徒","2207":"威马腾","1105":"谢灵毓","7338":"SP马超","7070":"董卓","20392":"曹叡","5357":"河流","7158":"许贡","7120":"田丰","9106":"王朗","20452":"百姓","9412":"曹洪","8314":"董翓","406":"刘协","20477":"李旻","2031":"甘宁","20100":"张让","80":"界郭嘉","7514":"督邮","7199":"李典","2048":"袁绍","1074":"郝萌","5225":"公孙瓒","7537":"陈记","8208":"张让","8301":"郭汜","1900":"马日磾","7161":"张昌蒲","2020":"马超","217":"神邓艾","20176":"SP蔡文姬","7269":"鲁肃","9528":"张鲁","405":"诸葛诞","20376":"赵云","7298":"卫温&诸葛直","5030":"程远志","2049":"颜良文丑","1233":"张瑾云","9005":"夏侯氏","9606":"隼爪","9805":"关羽","20405":"公孙渊","2057":"田丰","331":"蔡夫人","5037":"张曼成","5176":"陈宫","1954":"孟节","607":"段煨","5061":"关羽张飞","7153":"沙摩柯","1130":"黄祖","20344":"乌桓兵","7440":"杜畿","20300":"宗预","1850":"刘懿君","9102":"许褚","6103":"卯兔","1189":"董絮","8010":"阎罗王","2319":"谋刘璋","20174":"蔡邕","5319":"孔昱","33022":"唐姬","20262":"刘协","7377":"神吕布","5291":"郝萌","7037":"周瑜","20343":"丹阳兵","47":"祝融","20566":"曹休","225":"神张辽","20594":"庞德","5342":"治经博士","5366":"神奇时豆人","2320":"谋彭羕","5187":"丘力居","7541":"眭固","65":"界马超","915":"界潘璋马忠","20265":"曹丕","9011":"韩福","7413":"韩当","46":"董卓","8539":"孙权","32":"周泰","7444":"皇甫嵩","5158":"探子","506":"陈琳","1811":"玉米猫","20416":"胡车儿","5365":"神奇时豆人","5170":"黄天雷枭","7506":"游牧族","20117":"蹇硕","7198":"李典","5229":"羽林军","302":"步练师","20364":"荀勖","7080":"张角","1236":"关樾","16":"曹操","1660":"谋曹昂","1115":"傅肜傅佥","20480":"公孙渊","20332":"虎贲军","5042":"管亥","2331":"傅干","1012":"赵嫣","1222":"赵统赵广","1992":"糜夫人","20103":"段珪","7200":"李典","332":"曹叡","20317":"卢植","5368":"神奇文豆人","7230":"关兴&张苞","513":"王允","9012":"孟坦","1602":"星袁术","7090":"祝融","20325":"廖化","7104":"蔡夫人","84":"界貂蝉","7060":"袁术","5014":"车弩","20160":"孔融","31051":"程旷","33061":"朱建平","20339":"黄巾兵","8012":"牛头马面","20165":"张昭张纮","7229":"关兴&张苞","7050":"左慈","1670":"星孙坚","7530":"水军","81":"界甄姬","1713":"颜良·体验","5001":"疫气病人","5057":"韩遂","7363":"神吕蒙","20218":"管辂","20589":"马腾","7302":"华佗","1993":"灵雎","9413":"许褚","5332":"史璜","20588":"华雄","288":"法正","1073":"吴范","5070":"百姓","9541":"吴兰","20362":"曹不兴","20563":"邓艾","20473":"吕伯奢","9525":"郭淮","20285":"甄姬","223":"神钟会","2080":"荀攸","20613":"皇甫嵩","2015":"刘备","301":"马岱","8303":"张济","5215":"胡车儿","1958":"郑玄·体验","2087":"张绣","8521":"左慈","5361":"刀牌獠丁","5024":"吴桓","1010":"王桃","20163":"杨修","2012":"荀彧","20462":"尾敦","5266":"袁胤","7542":"车胄","1902":"纪灵","5193":"尾敦","6215":"小乐","421":"郭皇后","20562":"吕蒙","7124":"公孙渊","20313":"于吉","9201":"狐","53003":"向宠·体验","20136":"于毒","7096":"伏皇后","606":"何太后","33042":"曹昂","1014":"邓芝","5223":"护卫","8526":"伍六七","1906":"董绾","7233":"马岱","554":"刘永","2035":"大乔","1153":"诸葛尚","5307":"新买的马","8209":"赵忠","1252":"SP赵云·体验","20196":"金环三结","5174":"徐州城","7339":"徐荣","1636":"谋荀彧","5202":"杨奉","7408":"赵襄","63":"界诸葛亮","6205":"火神祝融","8003":"白无常","1055":"陶谦","20146":"程远志","7131":"曹仁","42":"袁绍","1084":"孟达","2065":"邓艾","5107":"蔡瑁","539":"董白","20479":"岑昏","5020":"马融","20156":"曹丕","33":"张角","1300":"宗预","7275":"陆抗","6214":"小酒","7099":"刘表","2027":"孟获","7423":"郝昭","7417":"王基","8306":"凤瑶军","1341":"乐曹植","20390":"钟会","7521":"黄巾首领","5241":"赵宠","7064":"颜良文丑","8517":"潘","8151":"波仔","20451":"饥民","7391":"神甘宁","500":"关索","1033":"陈珪","7549":"马腾","9403":"荀攸","7082":"张梁","5203":"董承","5242":"曹昂","20597":"王异","8007":"鸟嘴","912":"界孙鲁班","7086":"张宝","5304":"糜夫人","6134":"小金虎","93":"孙亮","20474":"陈宫","9211":"贾诩","215":"神张飞","930":"界蔡夫人","20382":"凌统","1533":"蒋琬","7069":"董卓","329":"顾雍","20605":"马超","7024":"诸葛亮","20556":"公孙瓒","5217":"白马义从","1124":"关宁","7022":"张飞","5267":"盗匪","9501":"于禁","20393":"祝融","917":"界曹休","5195":"公孙续","8803":"樊稠","6207":"少昊","97":"卢植","20281":"董老太后","20170":"胡昭","9235":"鸵鸟","512":"灵雎","1350":"严白虎","9508":"曹操","20532":"吕布","20541":"黄忠","7107":"兀突骨","803":"葛玄","5075":"酒家老板","2063":"徐盛","22":"甄姬","1083":"孙桓","2221":"威孙策","2":"关羽","20554":"密探","7503":"山贼头领","5033":"邓茂","7369":"神周瑜","7340":"徐荣","7216":"黄忠","1702":"谋许攸","1704":"谋杨奉","700":"张恭","1184":"张楚","532":"SP关羽","8004":"牛头","20458":"小吏","1243":"段巧笑","9523":"郝昭","5306":"莒城","8499":"吕布","20391":"甄姬","20583":"许攸","20257":"曹叡","927":"界周仓","61":"界关羽","7418":"王基","212":"神甘宁","20178":"诸葛亮","8508":"幽弥狂","2541":"张昭·体验","652":"许贡","206":"神吕布","1314":"孙权","8013":"日夜游神","7206":"张恭","1415":"界曹叡","7332":"SP太史慈","1711":"吕据","1661":"谋张绣","602":"樊稠","20126":"羽林军","5252":"袁军士兵","440":"马云騄","20217":"葛玄","7077":"貂蝉","954":"夏侯杰","1726":"SP蒲元","8205":"程旷","1193":"SP祝融","5206":"董贵人","7533":"将军","6303":"朱雀","2069":"臧霸","1950":"管宁","20346":"亲卫兵","1013":"冯熙","1664":"谋胡车儿·体验","7405":"夏侯氏","1506":"刘璿","20410":"吕凯","20379":"姜维","7375":"神吕布","6201":"白虎","2041":"周泰","919":"界刘表","9402":"程昱","950":"潘凤","1682":"谋黄盖","20302":"诸葛亮","1754":"爻袁术一号","9010":"孔秀","5159":"山民","5274":"舒邵","8201":"段珪","8204":"蹇硕","5116":"吕伯奢","7504":"叛军","9507":"庞德","7283":"步练师","5022":"头目","7222":"刘禅","9542":"张松","2058":"潘凤","2000":"曹操","1956":"张世平","58":"蔡文姬","7435":"司马朗","20130":"使节","7252":"陆逊","980":"雷铜","5370":"神奇文豆人","5327":"学者","20546":"新娘子","20714":"魏国将领","1053":"麴义","5279":"麦田","224":"神孙权","650":"沙摩柯","20134":"张梁","5046":"郭典","9109":"陈琳","942":"界沮授","1507":"孙和","33012":"童渊","20427":"飞熊军","5194":"邹丹","20404":"海盗","6114":"年兽仆从","226":"神曹丕","20454":"耕牛","1640":"谋蒋济","1117":"高翔","5207":"麹胜","1743":"谋钟会","5082":"游牧民","1735":"舒劭二号","918":"界孙休","20701":"钟会","2206":"威公孙瓒","7195":"钟繇","5128":"袁术","5351":"周谷","6204":"白起","8538":"刘永","804":"许劭","7382":"神司马懿","71":"界周瑜","7194":"陈群","1141":"刘晔","1904":"乐就","923":"界曹真","6129":"夕兽大群","340":"全琮","7163":"许褚","1142":"杨弘","1782":"谋黄权"},"skinRes":{"1505801":103301,"1505201":151101,"1505401":144501,"1506101":1505061,"1506201":1505062,"1506301":1505063,"1506401":1505064,"1506501":1500301,"1506601":1500901,"1506701":1500001,"1506801":1501201,"1507001":1500201,"1507101":1612601,"1507201":1612701,"1507401":1502201,"1507501":342501,"1507601":1500901,"1507701":1504501,"1507801":1503901,"1508001":1750201,"1508101":1750401,"1508201":1501701,"1508301":1750301,"1508401":1750501,"1508701":1502301,"1508801":205803,"1509001":1612201,"1509101":1503401,"1509401":120600101,"1509501":1500901,"1509601":1500901,"1510801":1207201,"1510901":1504701,"1511001":1503601,"1511101":1202901,"1511401":1504601,"1511501":630202,"1511701":1501901,"1511801":1502301,"1512501":1205601,"1512701":1504501,"1512801":110401,"1512901":1509701,"1513301":1205701,"1513401":1503101,"1513501":1208201,"1514401":1105601,"1515101":1504601,"1516101":1500901,"1516201":2205701,"1516601":1515801,"1516701":1508501,"1516801":1501801,"1516901":1500901,"1517401":1500901,"1517501":1516001,"1517601":129701,"1517701":129801,"1517801":1206901,"1517901":133001,"1518001":1514501,"1518301":150501,"1751701":1750201,"1751801":1501001,"1751901":1750401,"1752001":1750501,"1752101":1502201,"1752201":103301,"1752301":104601,"1752401":1750901,"1752501":1507301,"1752601":1501701,"1752701":1518101,"1752801":1504001,"1752901":1830601,"1753001":1509801,"1753101":1515701,"1753201":1500401,"1753301":1750801,"1753401":1501101,"1753501":1500001,"1753601":1500001,"1753701":1500001,"1753801":1500201,"1753901":1503101,"1754001":1504601,"1754101":1513801,"1754301":160301,"1754401":1501101,"1754501":1500001,"1754601":1516001,"1754701":1516001,"1754801":1508501,"1754901":1205401,"1755101":1520401,"1755201":1505601,"1980001":504201,"1980101":504101,"1980201":533001,"1980301":4100901,"1980501":200201,"1980601":208202,"1980701":529601,"1980801":442701,"1980901":530803,"1981301":1980401,"1612601":1612602,"1612701":1612702,"1120601":1201141,"156802":15680200,"1131401":1525001,"1131501":1515801,"1222101":1222301,"1134001":1134101,"1173401":15500201,"1173501":15500201,"15300301":1111901,"15300201":1163801,"15300101":155001,"15300501":1230201,"15300601":1109701,"15300701":1163501,"12070001":630801,"12070011":430802,"1207021":530803,"1207031":430801,"1207041":530802,"12070501":1518801,"12070601":1516001,"12070901":1500901,"12071001":1500901,"12071101":1500901,"12071201":1500901,"12071301":1520401,"12071401":1515001,"1131801":1810201,"1132102":1132101,"1860501":507501,"1860601":507601,"1860701":604602,"1860801":602401,"1860901":203302,"1861001":510401,"1830001":160001,"1830101":160101,"1830201":160201,"1830301":160301,"1831001":502601,"1831101":529701,"1831201":529801,"1831301":595201,"1831401":561101,"1831701":520602,"1831801":520602,"1841201":503401,"1841301":602401,"1841401":503301,"1841501":520602,"1842101":505701,"1842201":400401,"1842301":401201,"1842401":520401,"1842501":520301,"1852801":1507301,"1852901":501606,"1853001":504403,"1853101":533201,"1853201":4105601,"1853301":1202671,"1853401":506001,"1853501":505401,"1853601":533501,"1853701":531502,"1853801":155401,"1853901":500801,"1854001":505502,"1854101":509301,"1854201":533801,"1854301":550301,"1854401":551201,"1854501":565201,"1900301":500703,"1900401":610001,"1900501":433602,"1900601":4100401,"1900701":554902,"1900801":454301,"1900901":331002,"1901001":1202071,"1901101":1202081,"1901201":1202091,"1901401":1202102,"1901501":1202131,"1901601":1202111,"1901801":1202121,"1910101":504302,"1910201":502001,"1910301":529601,"1910401":505101,"1910501":502901,"1910601":550801,"1910701":533405,"1910901":550601,"1911001":550501,"1911101":529401,"1911201":504403,"1911301":533301,"1911401":532101,"1911501":501606,"1911601":556202,"1850301":1620201,"1850601":1620101,"1850901":1620301,"1851201":505601,"1851301":531701,"1851401":541801,"1851501":509201,"1851601":441001,"1851701":507501,"1851702":550501,"1851703":530502,"1851704":429601,"1851705":305101,"1851706":443701,"1851707":504302,"1851708":541101,"1851709":4201401,"1851710":402901,"1851711":401801,"1851712":4207301,"1851713":502001,"1851714":507801,"1950001":403001,"1950101":529601,"1950201":406101,"1950301":406201,"1950401":401903,"1950501":441101,"1950601":510501,"1950701":404001,"1950801":501601,"1950901":407701,"1951001":450501,"1951101":4206901,"1951201":444401,"1951301":430701,"1951401":405101,"1951501":402901,"1951601":403601,"1951701":4107701,"1951801":431201,"1951901":4107601,"1952001":560702,"1952101":150801,"1952201":5207301,"1952301":310201,"1952401":1830801,"1952501":531101,"1952601":504403,"1952701":1520401,"1952801":541501,"1952901":170401,"1953001":1507901,"1953101":4207201,"1953201":328802,"1953301":409001,"1953401":406001,"1953501":400401,"1953601":1111201,"1953701":1507901,"1953801":443201,"1953901":1201211,"1954001":1508501,"1954101":498101,"1954201":332601,"1954301":1520401,"1954401":1516301,"1954501":452901,"1954601":453401,"1954701":351902,"1954801":430101,"1954901":502001,"1955001":4201401,"1955101":351902,"1518701":1106501,"1520001":1508501,"1520101":1508901,"1520201":1523201,"1520301":1106001,"1520701":1750401,"1520801":160701,"1521201":1508501,"1521501":1106101,"1521701":1501601,"1521801":160001,"1521901":160101,"1522001":140601,"1522101":140401,"1522201":103501,"1522301":1501101,"1522401":1500901,"1522501":144701,"1522601":1518501,"1522701":1750201,"1522801":1750301,"1522901":1750401,"1523101":1106001,"1523301":160301,"1523401":1500901,"1523501":1511901,"1523601":1516301,"1523701":1500901,"1523901":1508501,"1524001":103501,"1524101":1502701,"1524201":140401,"1524301":129601,"1524401":1500901,"1524501":1205601,"1524601":1512601,"1524701":1750401,"1524901":1750401,"1525201":1501101,"1525301":1510101,"1525401":1510201,"1525501":1510301,"1525801":1208401,"1525901":1515101,"1526001":1514001,"1526101":1514101,"1526201":1508501,"1526301":1208201,"1526401":1511201,"1526601":2205701,"1526701":1501001,"1526801":1500101,"1527001":1515301,"1527201":1107501,"1527301":1500001,"1527501":1514201,"1527601":1500001,"1527701":1504601,"1528001":1500201,"1528201":1502301,"1528301":1508501,"1528401":1515301,"1528501":1520501,"1528601":1514101,"1528701":1514201,"1528901":1507901,"1529001":1501101,"1529101":1107401,"1529201":1504701,"1529301":1501001,"1529601":1504501,"1529701":1504501,"1529801":1509801,"1529901":1500901,"1530001":1500901,"1530101":1500001,"1530201":1514201,"1530301":1514301,"1530401":1207001,"1530501":1202901,"1530601":1500901,"1530701":1528101,"1530901":1510301,"1531101":1520401,"1531201":1514301,"1531301":1514001,"1531401":1501101,"1531501":1519201,"1531601":1509201,"1531701":1514901,"1531801":1510101,"1531901":1504501,"1532101":1510101,"1532201":1509201,"1532301":1503901,"1532401":1513801,"1532501":1514201,"1532601":1504601,"1532701":1509201,"1532801":1514901,"1532901":1504001,"1533001":1515001,"1533101":1513601,"1533201":1515901,"1533301":1516001,"1533401":1519201,"1533501":1509201,"1533801":1514801,"1533901":1523001,"1534101":1503901,"1534201":1509201,"1534301":1510101,"1534501":1525601,"1534601":1519401,"1534701":1519001,"1534801":1503901,"1534901":1504001,"1535001":1514901,"1535101":1510001,"1535301":1500901,"1535401":1521001,"1535501":1205401,"1535701":1528801,"1535801":104501,"1535901":1500901,"1536001":1500901,"1536101":1501701,"1536201":1621605,"1536301":1201931,"1536401":1621604,"1530801":1501101,"1840002":104901,"1840102":160001,"1840202":160101,"1840302":160201,"1840402":160301,"1849901":1831501,"1201001":1820801,"1201011":1105701,"1201021":1820001,"1201031":1820101,"1201041":1820201,"1201051":1820301,"1201061":1820401,"1201071":1820501,"1201081":1820601,"1201091":1820701,"1201101":1506901,"1201111":1513201,"1201131":1513201,"1201151":1513201,"1201161":153601,"1201171":1502601,"1201181":504201,"1201201":507501,"1201241":195301,"1201251":1501101,"1201261":1520401,"1201271":1520401,"1201281":1501401,"1201291":1513201,"1201302":1508501,"1201321":503303,"1201331":551101,"1201341":544501,"1201351":1514101,"1201361":1513701,"1201371":1513901,"1201381":1513801,"1201391":1503701,"1201402":1503801,"1201411":1503501,"1201421":1503401,"1201431":1502301,"1201441":1504401,"1201451":1504201,"1201461":1503001,"1201471":1503301,"1201481":1517001,"1201491":1517101,"1201501":1517301,"1201511":1517201,"1201521":1502201,"1201531":1501001,"1201541":533405,"1201551":501604,"1201561":404401,"1201571":529401,"1201581":542301,"1201591":550601,"1201601":5205501,"1201611":542201,"1201621":554101,"1201631":550701,"1201651":505601,"1201661":541801,"1201671":500401,"1201681":541701,"1201691":542801,"1201711":1201641,"1201721":505801,"1201731":1209201,"1201741":442301,"1201751":460501,"1201761":542802,"1201781":500401,"1201791":420301,"1201802":510002,"1201811":153001,"1201821":1810001,"1201831":1810101,"1201841":1511201,"1201851":552501,"1201861":504801,"1201871":504701,"1201881":365101,"1201891":350901,"1201911":565001,"1201971":1503601,"1201981":1501701,"1201991":4205802,"1202001":495101,"1202011":495201,"1202021":195301,"1202031":195401,"1202041":1515701,"1202061":431601,"1202141":1515101,"1202151":1500401,"1202161":450202,"1202171":480301,"1202181":380201,"1202191":570401,"1202201":580101,"1202211":180401,"1202221":505702,"1202231":503401,"1202251":180601,"1202261":570301,"1202271":1515301,"1202281":502302,"1202321":540602,"1202331":540701,"1202341":541201,"1202351":1501901,"1202361":1500101,"1202371":1500201,"1202381":602403,"1202391":602503,"1202401":540601,"1202411":540701,"1202421":505502,"1202431":501303,"1202441":501202,"1202451":503102,"1202461":551701,"1202471":600802,"1202481":630202,"1202491":500402,"1202501":500702,"1202511":630901,"1202521":633101,"1202531":501702,"1202541":529503,"1202551":633401,"1202561":665301,"1202571":533202,"1202581":542102,"1202591":429102,"1202601":1513001,"1202611":1523801,"1202621":540604,"1202631":553601,"1202641":5105002,"1202651":504401,"1202661":533201,"1202681":500801,"1202691":509301,"1202701":533801,"1202711":550301,"1202721":506001,"1202731":505401,"1202741":510401,"1202751":1510501,"1202761":1518101,"1202771":540701,"1202781":631901,"1202791":5105201,"1202801":5206001,"1202811":1519901,"1202821":553801,"1202831":542101,"1202841":4208201,"1202851":502203,"1202861":4202901,"1202871":540101,"1202881":540004,"1202891":154601,"1202902":530201,"1202911":1523801,"1202921":1830601,"1202931":185301,"1202941":1209201,"1202951":552101,"1202961":4208601,"1202971":531201,"1202981":185001,"1202991":1209501,"1203001":1208901,"1203011":485101,"1203021":400401,"1203041":485201,"1203051":1507901,"1203061":1508501,"1203071":202702,"1203081":153401,"1203091":5105501,"1203101":151301,"1203111":552601,"1203121":502301,"1203131":503401,"1203141":505701,"1203151":480301,"1203161":542301,"1203171":509701,"1203181":451401,"1203191":1511901,"1203201":1500401,"1203211":450501,"1203221":150801,"1203231":533405,"1203241":409001,"1203251":230001,"1203261":543801,"1203271":330301,"1203281":505601,"1203291":1520501,"1203301":550101,"1203311":1830401,"1203321":1830501,"1203331":1830601,"1203341":1830701,"1203351":1830801,"1203361":1830901,"1203371":1501101,"1203381":1520401,"1203391":1501001,"1203402":1509801,"1203411":1516001,"1203421":1516401,"1203431":1516001,"1203441":1518901,"1203451":1501701,"1203461":1518101,"1203471":1750901,"1203481":1515801,"1203491":565201,"1203501":201602,"1203511":530502,"1203541":550101,"1203551":402801,"1203561":551201,"1203581":1202311,"1203591":1515801,"1203602":1507301,"1203631":1202671,"1203651":550701,"1203661":500301,"1203671":509902,"1203691":1201701,"1203701":231001,"1203711":1523801,"1203721":1511901,"1203731":1207201,"1203741":510501,"1203751":552401,"1203761":506401,"1203771":540001,"1203781":444001,"1203791":505301,"1203801":506501,"1203811":505502,"1203821":529201,"1203831":507802,"1203841":154501,"1203851":505101,"1203861":1516301,"1203871":4202901,"1203881":405401,"1203891":665301,"1203902":630801,"1203911":502202,"1203921":533203,"1203931":504701,"1203941":552501,"1203951":610001,"1203961":503101,"1203971":529101,"1203981":200802,"1203991":5105202,"1204001":540601,"1204011":502501,"1204021":451201,"1204031":670301,"1204041":1509801,"1204051":634101,"1204061":670201,"1204071":1509801,"1204081":670001,"1204091":641401,"1204101":670101,"1204111":1515801,"1204121":641501,"1204131":1520501,"1204141":670401,"1204151":610501,"1204161":1106101,"1204171":604902,"1204181":651301,"1204191":608301,"1204201":602502,"1204211":604601,"1204221":1523801,"1204231":1508501,"1204241":660001,"1204251":1830901,"1204261":660101,"1204271":1830801,"1204281":660201,"1204291":1830501,"1204301":660301,"1204311":1830401,"1204321":651601,"1204331":1521301,"1204341":601701,"1204351":1850701,"1204361":602101,"1204371":1850501,"1204381":603601,"1204391":1611001,"1204402":603701,"1204411":1620201,"1204421":603801,"1204431":1620001,"1204441":604901,"1204451":605001,"1204461":1515601,"1204471":607101,"1204481":1611201,"1204491":607301,"1204501":500104,"1204511":1520501,"1204521":1500201,"1204531":1514801,"1204541":1515601,"1204551":505401,"1204561":200402,"1204571":431001,"1204581":1510101,"1204591":507501,"1204602":5105501,"1204611":1504501,"1204621":1519301,"1204631":1501701,"1204641":500203,"1204651":500302,"1204661":409001,"1204671":604602,"1204681":1523801,"1204691":553601,"1204702":1820801,"1204711":1506901,"1204721":501601,"1204731":1511601,"1204741":529701,"1204751":551601,"1204761":1521301,"1204771":1502301,"1204781":350301,"1204791":1201141,"1204801":534101,"1204811":1750401,"1205171":580101,"1205191":1205181,"1205201":1205181,"1205221":1205211,"1205231":1205211,"1205241":543301,"1205251":1500301,"1205261":1500301,"1205271":1500301,"1205291":1205281,"1205301":1205281,"1205311":1503401,"1205321":502401,"1205331":1750201,"1205341":1750201,"1205351":1750201,"1205361":552002,"1205371":651501,"1205381":600501,"1205391":600301,"1205402":600201,"1205411":602701,"1205421":600601,"1205431":1517301,"1205441":1511201,"1205451":1515301,"1205461":1513001,"1205471":1507301,"1205481":1516301,"1205491":1515401,"1205502":1830601,"1205511":1501601,"1205521":1612701,"1205531":1502201,"1205551":507803,"1205561":544701,"1205571":529201,"1205581":502901,"1205591":500201,"1205602":506501,"1205611":500901,"1205621":506902,"1205631":505201,"1205641":509101,"1205651":552301,"1205661":533301,"1205671":443601,"1205681":530102,"1205691":532401,"1205702":560003,"1205711":560401,"1205721":504201,"1205731":1509201,"1205741":2205701,"1205751":504101,"1205761":505101,"1205771":4101501,"1205781":5105304,"1205791":495301,"1205802":4103201,"1205811":534201,"1205821":5205701,"1205831":509602,"1205841":5100501,"1205851":485001,"1205861":533001,"1205871":504601,"1205881":502601,"1205891":4205401,"1205902":451901,"1205911":530101,"1205921":554301,"1205931":453401,"1205941":504001,"1205951":5107201,"1205961":660401,"1205971":530601,"1205981":507501,"1205991":552002,"1206002":600201,"1206011":505501,"1206021":544701,"1206031":508301,"1206041":530701,"1206051":600601,"1206061":529902,"1206071":530102,"1206081":529302,"1206091":529801,"1206102":1504801,"1206111":420101,"1206121":530301,"1206131":552601,"1231011":1503001,"1231012":1517301,"1231021":1534401,"1231022":1521401,"1231031":1810001,"1231032":1810101,"1231041":1820401,"1231051":1820501,"1231061":1203611,"1231071":1507301,"1231081":1515401,"1231091":1517101,"1232011":1830401,"1232012":1830501,"1232013":1830701,"1232014":1830801,"1232021":1202081,"1232022":1202091,"1232031":529702,"1232032":5105301,"1232041":1612701,"1232042":1612701,"1232051":655601,"1232061":555301,"1232071":1801301,"1232081":1851001,"1232091":1620801,"1233011":580101,"1233012":555201,"1233021":6105001,"1233022":660501,"1233031":533003,"1233032":542001,"1233041":441701,"1233042":540401,"1233051":5100502,"1233061":580601,"1233071":1620501,"1233081":505701,"1233082":503402,"1131101":620701,"1880001":604902,"1880101":660001,"1880201":660101,"1880301":660201,"1880401":660301,"1921001":1163401,"1921101":1163402,"1961001":1504701,"1961101":1500901,"1961201":1510101,"1961301":1500901,"1961401":1519401,"1961501":1504601,"1961601":1510201,"1961701":1514901,"1961801":1500901,"1961901":140501,"1962001":1130101,"1622201":1514901},"genHead":{"1":100101,"2015":100101,"60":100101,"7015":100101,"7016":100101,"7017":100101,"2":100201,"2016":100201,"61":100201,"7018":100201,"7019":100201,"7020":100201,"3":100301,"2017":100301,"62":100301,"7021":100301,"7022":100301,"7023":100301,"4":100401,"63":100401,"7024":100401,"7025":100401,"7026":100401,"5":100501,"2019":100501,"64":100501,"7207":100501,"7208":100501,"7209":100501,"6":100601,"2020":100601,"65":100601,"7210":100601,"7211":100601,"7212":100601,"7":100701,"66":100701,"7213":100701,"7214":100701,"7215":100701,"8":100801,"2030":100801,"67":100801,"7030":100801,"7031":100801,"7032":100801,"9":100901,"2031":100901,"68":100901,"7249":100901,"7250":100901,"7251":100901,"10":101001,"2032":101001,"69":101001,"7039":101001,"7040":101001,"7041":101001,"11":101101,"2033":101101,"70":101101,"7150":101101,"7151":101101,"7152":101101,"12":101201,"71":101201,"7036":101201,"7037":101201,"7038":101201,"13":101301,"2035":101301,"72":101301,"7042":101301,"7043":101301,"7044":101301,"14":101401,"73":101401,"7252":101401,"7253":101401,"7254":101401,"15":101501,"2037":101501,"74":101501,"7255":101501,"7256":101501,"7257":101501,"16":101601,"2000":101601,"75":101601,"7000":101601,"7001":101601,"7002":101601,"17":101701,"2001":101701,"76":101701,"7006":101701,"7007":101701,"7008":101701,"18":101801,"2002":101801,"77":101801,"7012":101801,"7013":101801,"7014":101801,"19":101901,"2003":101901,"78":101901,"7003":101901,"7004":101901,"7005":101901,"20":102001,"2004":102001,"79":102001,"7162":102001,"7163":102001,"7164":102001,"21":102101,"2005":102101,"80":102101,"7165":102101,"7166":102101,"7167":102101,"22":102201,"81":102201,"7168":102201,"7169":102201,"7170":102201,"23":102301,"2045":102301,"82":102301,"7300":102301,"7301":102301,"7302":102301,"24":102401,"83":102401,"7072":102401,"7073":102401,"7074":102401,"25":102501,"84":102501,"7075":102501,"7076":102501,"7077":102501,"26":102601,"85":102601,"7303":102601,"7304":102601,"7305":102601,"27":102701,"2022":102701,"7216":102701,"7217":102701,"7218":102701,"28":102801,"2023":102801,"7027":102801,"7028":102801,"7029":102801,"29":102901,"2007":102901,"7396":102901,"7397":102901,"7398":102901,"30":103001,"2010":103001,"7129":103001,"7130":103001,"7131":103001,"31":103101,"7258":103101,"7259":103101,"7260":103101,"32":103201,"2041":103201,"7261":103201,"7262":103201,"7263":103201,"33":103301,"2052":103301,"7078":103301,"7079":103301,"7080":103301,"34":103401,"7306":103401,"7307":103401,"7308":103401,"35":103501,"2011":103501,"7399":103501,"7400":103501,"7401":103501,"36":103601,"2012":103601,"7171":103601,"7172":103601,"7173":103601,"37":103701,"2024":103701,"38":103801,"2025":103801,"39":103901,"2040":103901,"40":104001,"2051":104001,"41":104101,"2049":104101,"7063":104101,"7064":104101,"7065":104101,"42":104201,"2048":104201,"7057":104201,"7058":104201,"7059":104201,"43":104301,"2009":104301,"7141":104301,"7142":104301,"7143":104301,"44":104401,"7174":104401,"7175":104401,"7176":104401,"45":104501,"2038":104501,"7264":104501,"7265":104501,"7266":104501,"46":104601,"7069":104601,"7070":104601,"7071":104601,"47":104701,"2028":104701,"7090":104701,"7091":104701,"7092":104701,"48":104801,"2027":104801,"7087":104801,"7088":104801,"7089":104801,"49":104901,"2050":104901,"7117":104901,"7118":104901,"7119":104901,"50":105001,"2042":105001,"7267":105001,"7268":105001,"7269":105001,"51":105101,"2008":105101,"52":105201,"7177":105201,"7178":105201,"7179":105201,"53":105301,"7219":105301,"7220":105301,"7221":105301,"54":105401,"2026":105401,"7222":105401,"7223":105401,"7224":105401,"55":105501,"7033":105501,"7034":105501,"7035":105501,"56":105601,"2043":105601,"7270":105601,"7271":105601,"7272":105601,"57":105701,"7048":105701,"7049":105701,"7050":105701,"58":105801,"2053":105801,"7051":105801,"7052":105801,"7053":105801,"90":109001,"91":109101,"92":109201,"93":109301,"94":109401,"7417":109401,"7418":109401,"7419":109401,"95":109501,"96":109601,"7309":109601,"7310":109601,"7311":109601,"97":109701,"7312":109701,"7313":109701,"7314":109701,"98":109801,"99":109901,"100":110001,"101":110101,"7273":110101,"7274":110101,"7275":110101,"102":110201,"7423":110201,"7424":110201,"7425":110201,"103":110301,"104":110401,"7060":110401,"7061":110401,"7062":110401,"2102":1210201,"105":110501,"7114":110501,"7115":110501,"7116":110501,"201":120101,"7360":120101,"7361":120101,"7362":120101,"281":120101,"202":120201,"7363":120201,"7364":120201,"7365":120201,"203":120301,"7369":120301,"7370":120301,"7371":120301,"204":120401,"7366":120401,"7367":120401,"7368":120401,"205":120501,"7372":120501,"7373":120501,"7374":120501,"206":120601,"7375":120601,"7376":120601,"7377":120601,"207":120701,"7378":120701,"7379":120701,"7380":120701,"208":120801,"7381":120801,"7382":120801,"7383":120801,"209":120901,"7384":120901,"7385":120901,"7386":120901,"282":120901,"210":121001,"7387":121001,"7388":121001,"7389":121001,"211":121101,"7393":121101,"7394":121101,"7395":121101,"225":121101,"280":121101,"212":121201,"7390":121201,"7391":121201,"7392":121201,"213":121301,"214":121401,"288":128801,"7225":128801,"7226":128801,"7227":128801,"922":128801,"289":128901,"911":128901,"290":129001,"940":129001,"291":129101,"7276":129101,"7277":129101,"7278":129101,"938":129101,"2101":1210101,"292":129201,"7135":129201,"7136":129201,"7137":129201,"920":129201,"293":129301,"913":129301,"7279":129301,"7280":129301,"7281":129301,"294":129401,"1406":129401,"295":129501,"7180":129501,"7181":129501,"7182":129501,"925":129501,"296":129601,"905":129601,"297":129701,"1402":129701,"7315":129701,"7316":129701,"7317":129701,"298":129801,"7318":129801,"7319":129801,"7320":129801,"907":129801,"299":129901,"7228":129901,"7229":129901,"7230":129901,"1408":129901,"300":130001,"7147":130001,"7148":130001,"7149":130001,"901":130001,"301":130101,"7231":130101,"7232":130101,"7233":130101,"937":130101,"302":130201,"7282":130201,"7283":130201,"7284":130201,"941":130201,"303":130301,"910":130301,"7414":130301,"7415":130301,"7416":130301,"304":130401,"926":130401,"7411":130401,"7412":130401,"7413":130401,"305":130501,"1404":130501,"7183":130501,"7184":130501,"7185":130501,"306":130601,"933":130601,"307":130701,"7186":130701,"7187":130701,"7188":130701,"908":130701,"308":130801,"7189":130801,"7190":130801,"7191":130801,"932":130801,"309":130901,"7099":130901,"7100":130901,"7101":130901,"919":130901,"310":131001,"1414":131001,"311":131101,"902":131101,"7420":131101,"7421":131101,"7422":131101,"312":131201,"7432":131201,"7433":131201,"7434":131201,"1417":131201,"313":131301,"929":131301,"314":131401,"914":131401,"7402":131401,"7403":131401,"7404":131401,"315":131501,"946":131501,"316":131601,"915":131601,"317":131701,"934":131701,"7285":131701,"7286":131701,"7287":131701,"318":131801,"906":131801,"7288":131801,"7289":131801,"7290":131801,"319":131901,"7096":131901,"7097":131901,"7098":131901,"921":131901,"320":132001,"7138":132001,"7139":132001,"7140":132001,"1400":132001,"321":132101,"923":132101,"322":132201,"916":132201,"323":132301,"1407":132301,"7192":132301,"7193":132301,"7194":132301,"324":132401,"903":132401,"7234":132401,"7235":132401,"7236":132401,"325":132501,"7132":132501,"7133":132501,"7134":132501,"927":132501,"326":132601,"7237":132601,"7238":132601,"7239":132601,"1412":132601,"327":132701,"912":132701,"948":132801,"328":132801,"7291":132801,"7292":132801,"7293":132801,"329":132901,"7294":132901,"7295":132901,"7296":132901,"931":132901,"330":133001,"7066":133001,"7067":133001,"7068":133001,"942":133001,"331":133101,"7102":133101,"7103":133101,"7104":133101,"930":133101,"332":133201,"1415":133201,"333":133301,"917":133301,"334":133401,"7195":133401,"7196":133401,"7197":133401,"1416":133401,"335":133501,"944":133501,"336":133601,"7405":133601,"7406":133601,"7407":133601,"935":133601,"337":133701,"909":133701,"338":133801,"918":133801,"339":133901,"1411":133901,"340":134001,"904":134001,"341":134101,"7123":134101,"7124":134101,"7125":134101,"924":134101,"342":134201,"928":134201,"7321":134201,"7322":134201,"7323":134201,"400":140001,"401":140101,"402":140201,"949":140201,"403":140301,"1994":140301,"404":140401,"405":140501,"1413":140501,"406":140601,"7093":140601,"7094":140601,"7095":140601,"407":140701,"408":140801,"409":140901,"410":141001,"411":141101,"2062":141101,"7198":141101,"7199":141101,"7200":141101,"412":141201,"7435":141201,"7436":141201,"7437":141201,"1401":141201,"413":141301,"7438":141301,"7439":141301,"7440":141301,"943":141301,"414":141401,"415":141501,"7054":141501,"7055":141501,"7056":141501,"416":141601,"417":141701,"418":141801,"419":141901,"420":142001,"7429":142001,"7430":142001,"7431":142001,"421":142101,"936":142101,"422":142201,"7324":142201,"7325":142201,"7326":142201,"423":142301,"7327":142301,"7328":142301,"7329":142301,"1403":142301,"424":142401,"425":142501,"426":142601,"427":142701,"428":142801,"429":142901,"430":143001,"1405":143001,"431":143101,"7330":143101,"7331":143101,"7332":143101,"947":143101,"432":143201,"7240":143201,"7241":143201,"7242":143201,"433":143301,"434":143401,"7447":143401,"7448":143401,"7449":143401,"945":143401,"435":143501,"436":143601,"437":143701,"7111":143701,"7112":143701,"7113":143701,"1409":143701,"438":143801,"439":143901,"440":144001,"7243":144001,"7244":144001,"7245":144001,"441":144101,"442":144201,"443":144301,"444":144401,"7441":144401,"7442":144401,"7443":144401,"445":144501,"7081":144501,"7082":144501,"7083":144501,"1410":144501,"446":144601,"7108":144601,"7109":144601,"7110":144601,"447":144701,"7045":144701,"7046":144701,"7047":144701,"939":144701,"500":150001,"501":150101,"7408":150101,"7409":150101,"7410":150101,"502":150201,"503":150301,"504":150401,"505":150501,"7201":150501,"7202":150501,"7203":150501,"506":150601,"507":150701,"508":150801,"509":150901,"7105":150901,"7106":150901,"7107":150901,"510":151001,"511":151101,"7084":151101,"7085":151101,"7086":151101,"512":151201,"1993":151201,"513":151301,"7333":151301,"7334":151301,"7335":151301,"514":151401,"515":151501,"7426":151501,"7427":151501,"7428":151501,"1253":151501,"516":151601,"7339":151601,"7340":151601,"7341":151601,"517":151701,"518":151801,"519":151901,"7336":151901,"7337":151901,"7338":151901,"600":160001,"601":160101,"602":160201,"603":160301,"604":160401,"605":160501,"606":160601,"607":160701,"608":160801,"700":170001,"7204":170001,"7205":170001,"7206":170001,"707":170001,"708":170001,"701":170101,"7246":170101,"7247":170101,"7248":170101,"702":170201,"7297":170201,"7298":170201,"7299":170201,"703":170301,"7345":170301,"7346":170301,"7347":170301,"704":170401,"7342":170401,"7343":170401,"7344":170401,"705":170401,"706":170401,"2006":1200601,"2013":1201301,"2014":1201401,"2018":1201801,"2021":1202101,"2029":1202901,"2034":1203401,"2036":1203601,"2039":1203901,"2044":1204401,"2046":1204601,"2047":1204701,"2054":1205401,"2055":1205501,"2056":1205601,"2057":1205701,"7120":1205701,"7121":1205701,"7122":1205701,"2058":1205801,"2059":1205901,"2060":1206001,"2061":1206101,"2063":1206301,"2064":1206401,"2065":1206501,"2066":1206601,"2067":1206701,"2068":1206801,"2069":1206901,"2070":1207001,"2071":1207101,"2072":1207201,"2073":1207301,"2074":1207401,"2075":1207501,"2077":1207701,"2078":1207801,"2079":1207901,"2080":1208001,"2081":1208101,"2082":1208201,"2083":1208301,"2084":1208401,"2085":1208501,"2086":1208601,"1003":1208601,"2087":1208701,"2088":1208801,"542":1208801,"2089":1208901,"1300":1208901,"2090":1209001,"2091":1209101,"2092":1209201,"558":1209201,"2093":1209301,"2094":1209401,"1013":1209401,"2095":1209501,"1014":1209501,"2096":1209601,"5058":103301,"5059":103301,"5060":103301,"5052":151101,"5053":151101,"5054":144501,"5055":144501,"5000":1500001,"7513":1500001,"5001":1500101,"5002":1500201,"5003":1500301,"7511":1500301,"5004":1500401,"7512":1500401,"5005":1500501,"5006":1500601,"5007":1500701,"5008":1500801,"5009":1500901,"5066":1500901,"5010":1501001,"7500":1501001,"5011":1501101,"5012":1501201,"5013":1501301,"5014":1501401,"5015":1501501,"5016":1501601,"5017":1501701,"5082":1501701,"5018":1501801,"5019":1501901,"5020":1502001,"5021":1502101,"5022":1502201,"7501":1502201,"5023":1502301,"5024":1502401,"5025":1502501,"5026":1502601,"5027":1502701,"5028":1502801,"5029":1502901,"5030":1503001,"5031":1503101,"7514":1503101,"5032":1503201,"5033":1503301,"5034":1503401,"5091":1503401,"5035":1503501,"5036":1503601,"5037":1503701,"5038":1503801,"5039":1503901,"5040":1504001,"5041":1504101,"5042":1504201,"5043":1504301,"5044":1504401,"5045":1504501,"5046":1504601,"5047":1504701,"5048":1504801,"5049":1504901,"5050":1505001,"5051":1505101,"5056":1505601,"5057":1505701,"5061":1505061,"5062":1505062,"5063":1505063,"5064":1505064,"5065":1500301,"5067":1500001,"5068":1501201,"5069":1506901,"5070":1500201,"5071":1612601,"5072":1612701,"5073":1507301,"5074":1502201,"5075":342501,"5076":1500901,"5077":1504501,"5078":1503901,"5079":1507901,"5080":1750201,"5081":1750401,"5083":1750301,"5084":1750501,"5085":1508501,"5086":1508601,"5087":1502301,"5088":205803,"5089":1508901,"5090":1612201,"5092":1509201,"5093":1509301,"5094":120600101,"5095":1500901,"5096":1500901,"5097":1509701,"5098":1509801,"5099":1509901,"5100":1510001,"5101":1510101,"5102":1510201,"5103":1510301,"5104":1510401,"5105":1510501,"5106":1510601,"5107":1510701,"5108":1207201,"5109":1504701,"5110":1503601,"5111":1202901,"5112":1511201,"5113":1511301,"5114":1504601,"5115":630202,"5116":1511601,"5117":1501901,"5118":1502301,"5119":1511901,"5120":1512001,"5121":1512101,"5122":1512201,"5123":1512301,"5124":1512401,"5125":1205601,"5126":1512601,"5127":1504501,"5128":110401,"5129":1509701,"5130":1513001,"5131":1513101,"5132":1513201,"5133":1205701,"5134":1503101,"5135":1208201,"5136":1513601,"5137":1513701,"5138":1513801,"5139":1513901,"5140":1514001,"5141":1514101,"5142":1514201,"5143":1514301,"5144":1105601,"5145":1514501,"5146":1514601,"5147":1514701,"5148":1514801,"5149":1514901,"5150":1515001,"5151":1504601,"5152":1515201,"5153":1515301,"5154":1515401,"5155":1515501,"5156":1515601,"5157":1515701,"5158":1515801,"5159":1515901,"5160":1516001,"5161":1500901,"5162":2205701,"5163":1516301,"5164":1516401,"7516":1516401,"5165":1516501,"5166":1515801,"5167":1508501,"5168":1501801,"5169":1500901,"5170":1517001,"5171":1517101,"5172":1517201,"5173":1517301,"5174":1500901,"5175":1516001,"7515":1516001,"5176":129701,"5177":129801,"5178":1206901,"5179":133001,"5180":1514501,"5181":1518101,"5182":1518201,"5183":150501,"6000":1600001,"6001":1600101,"6002":1600201,"6003":1600301,"6004":1600401,"6005":1600501,"6006":1600601,"6007":1600701,"6008":1600801,"7502":1750201,"7503":1750301,"7504":1750401,"7505":1750501,"7506":1750601,"7507":1750701,"7508":1750801,"7509":1750901,"7510":1751001,"7517":1750201,"7518":1501001,"7519":1750401,"7520":1750501,"7521":1502201,"7522":103301,"7523":104601,"7524":1750901,"7525":1507301,"7526":1501701,"7527":1518101,"7528":1504001,"7529":1830601,"7530":1509801,"7531":1515701,"7532":1500401,"7533":1750801,"7534":1501101,"7535":1500001,"7536":1500001,"7537":1500001,"7538":1500201,"7539":1503101,"7540":1504601,"7541":1513801,"7542":1754201,"7543":160301,"7544":1501101,"7545":1500001,"7546":1516001,"7547":1516001,"7548":1508501,"7549":1205401,"7550":1755001,"7551":1520401,"7552":1505601,"9800":504201,"9801":504101,"9802":533001,"9803":4100901,"9804":1980401,"9805":200201,"9806":208202,"9807":529601,"9808":442701,"9809":530803,"9810":1981001,"9811":1981101,"9812":1981201,"9813":1980401,"1902":1190201,"6100":1610001,"6101":1610101,"6102":1610201,"6103":1610301,"6104":1610401,"6105":1610501,"6106":1610601,"6107":1610701,"6108":1610801,"6109":1610901,"6110":1611001,"6111":1611101,"6112":1611201,"6113":1611301,"6114":1611401,"6115":1611501,"520":152001,"7009":152001,"7010":152001,"7011":152001,"650":165001,"7153":165001,"7154":165001,"7155":165001,"651":165101,"7126":165101,"7127":165101,"7128":165101,"652":165201,"7156":165201,"7157":165201,"7158":165201,"653":165301,"7159":165301,"7160":165301,"7161":165301,"521":152101,"2076":152101,"522":152201,"524":152401,"1252":152401,"802":180201,"803":180301,"523":152301,"801":180101,"850":185001,"7348":185001,"7349":185001,"7350":185001,"851":185101,"7357":185101,"7358":185101,"7359":185101,"852":185201,"7351":185201,"7352":185201,"7353":185201,"853":185301,"7354":185301,"7355":185301,"7356":185301,"6116":1611601,"6117":1611701,"6118":1611801,"6119":1611901,"6120":1612001,"6121":1612101,"6122":1612201,"6123":1612301,"6124":1612401,"6125":1612501,"6126":1612602,"6127":1612702,"6128":1612801,"6129":1612901,"6130":1613001,"6131":1613101,"6132":1613201,"6133":1613301,"6134":1613401,"525":152501,"526":152601,"7444":152601,"7445":152601,"7446":152601,"527":152701,"528":152801,"8001":1800101,"8002":1800201,"8003":1800301,"8004":1800401,"8005":1800501,"8006":1800601,"8007":1800701,"8008":1800801,"8009":1800901,"8010":1801001,"8011":1801101,"8012":1801201,"8013":1801301,"8014":1801401,"529":152901,"530":153001,"1050":1105001,"533":153301,"535":153501,"534":153401,"536":153601,"537":153701,"538":153801,"539":153901,"540":154001,"541":154101,"543":154301,"544":154401,"545":154501,"546":154601,"547":154701,"548":154801,"549":154901,"2100":154901,"550":155001,"551":155101,"2098":155101,"552":155201,"553":155301,"554":155401,"555":155501,"556":155601,"557":155701,"559":155901,"560":156001,"561":156101,"562":156201,"563":156301,"1120":1112001,"1101":1110101,"1018":1101801,"1130":1113001,"1017":1101701,"564":156401,"1301":1130101,"2103":1130101,"804":180401,"1051":1105101,"1052":1105201,"1053":1105301,"1054":1105401,"1055":1105501,"1056":1105601,"1057":1105701,"1058":1105801,"1059":1105901,"1060":1106001,"1061":1106101,"1062":1106201,"1065":1106501,"1070":1107001,"1071":1107101,"1072":1107201,"1073":1107301,"1900":1190001,"1950":1195001,"1951":1195101,"1110":1111001,"980":198001,"1131":198001,"981":198101,"1132":198101,"1074":1107401,"1075":1107501,"1076":1107601,"1077":1107701,"1090":1109001,"1016":1101601,"1100":1110001,"1901":1190101,"1091":1109101,"1111":1111101,"609":160901,"1151":1115101,"1121":1112101,"1019":1101901,"1140":1114001,"1150":1115001,"1032":1103201,"1952":1195201,"610":161001,"1112":1111201,"1102":1110201,"805":180501,"1031":1103101,"1152":1115201,"1160":1116001,"955":195501,"1079":1107901,"1078":1107801,"565":156501,"1103":1110301,"1180":1118001,"806":180601,"1122":1112201,"1033":1103301,"1153":1115301,"1141":1114101,"1080":1108001,"215":121501,"1903":1190301,"1904":1190401,"1081":1108101,"1082":1108201,"1953":1195301,"1034":1103401,"566":156601,"1954":1195401,"1190":1119001,"1181":1118101,"1113":1111301,"1083":1108301,"1104":1110401,"1087":1108701,"1221":1122101,"1123":1112301,"1206":1201141,"1085":1108501,"1086":1108601,"1231":1123101,"1124":1112401,"1241":1124101,"1182":1118201,"1154":1115401,"1092":1109201,"1261":1126101,"1222":1122201,"1223":1122301,"1114":1111401,"1251":1125101,"1155":1115501,"1084":1108401,"1205":1120501,"216":121601,"1093":1109301,"1088":1108801,"1115":1111501,"1262":1126201,"1142":1114201,"1905":1190501,"1035":1103501,"1116":1111601,"1183":1118301,"1184":1118401,"1906":1190601,"956":195601,"1117":1111701,"1105":1110501,"1907":1190701,"1232":1123201,"1089":1108901,"1350":1135001,"1242":1124201,"1143":1114301,"1191":1119101,"1133":1113301,"1207":1120701,"1106":1110601,"1144":1114401,"1263":1126301,"1224":1122401,"1233":1123301,"532":153201,"1094":1109401,"1243":1124301,"1244":1124401,"611":161101,"1185":1118501,"1245":1124501,"1135":1113501,"1134":1113401,"1225":1122501,"1275":1127501,"1276":1127601,"230":123001,"217":121701,"567":156701,"1991":1199101,"1992":1199201,"1107":1110701,"1330":1133001,"1234":1123401,"1136":1113601,"1108":1110801,"1161":1116101,"1162":1116201,"1353":1135301,"1351":1135101,"1352":1135201,"1331":1133101,"1036":1103601,"1208":1120801,"1246":1124601,"1020":1102001,"1021":1102101,"1333":1133301,"1332":1133201,"1156":1115601,"1334":1133401,"218":121801,"1600":1160001,"1192":1119201,"1235":1123501,"1193":1119301,"231":123101,"1157":1115701,"568":156801,"1171":1117101,"1159":1115901,"580":158001,"1601":1160101,"1158":1115801,"1602":1160201,"1172":1117201,"1335":1133501,"1336":1133601,"1630":1163001,"1921":1163001,"1631":1163101,"1163":1116301,"1603":1160301,"1604":1160401,"1605":1160501,"1226":1122601,"1118":1111801,"219":121901,"1995":1199501,"1996":1199601,"1997":1199701,"1990":1199001,"1998":1199801,"1999":1199901,"1137":1113701,"1194":1119401,"1641":1164101,"1642":1164201,"1640":1164001,"1989":1198901,"1988":1198801,"1987":1198701,"1986":1198601,"1985":1198501,"1632":1163201,"1643":1164301,"1620":1162001,"1109":1110901,"232":123201,"1312":1131201,"1314":1525001,"1313":1131301,"1315":1515801,"220":122001,"1264":1126401,"1670":1167001,"1633":1163301,"1634":1163401,"1236":1123601,"1500":1150001,"1650":1165001,"1337":1133701,"1661":1166101,"1690":1169001,"1660":1166001,"1691":1169101,"1186":1118601,"1662":1166201,"1663":1166301,"1664":1166301,"1501":1150101,"1692":1169201,"1681":1168101,"1922":1168101,"1671":1167101,"1700":1170001,"221":122101,"1701":1170101,"1606":1160601,"999":199901,"1187":1118701,"1237":1123701,"1800":1180001,"1635":1163501,"1195":1119501,"1145":1114501,"1138":1113801,"1607":1160701,"1693":1169301,"1119":1111901,"233":123301,"581":158101,"1801":1180101,"1247":1124701,"1621":1162101,"1139":1113901,"1682":1168201,"1672":1167201,"1694":1169401,"1695":1169401,"1696":1169601,"1188":1118801,"1338":1133801,"2200":1220001,"9999":1999901,"1698":1999801,"1697":1999801,"9998":1999801,"1711":1171101,"1227":1122701,"2201":1220101,"1339":1133901,"1502":1150201,"1503":1150301,"2202":1220201,"234":123401,"2300":1230001,"1636":1163601,"2203":1220301,"1248":1124801,"1209":1120901,"1608":1160801,"1504":1150401,"2301":1230101,"222":122201,"1609":1160901,"1531":1153101,"2204":1220401,"1022":1102201,"1505":1150501,"1095":1109501,"1724":1172101,"1722":1172201,"1723":1172301,"1096":1109601,"223":122301,"2302":1230201,"1097":1109701,"1532":1153201,"1228":1122801,"1249":1124901,"1637":1163701,"1238":1123801,"1741":1174101,"1740":1174001,"2205":1220501,"1725":1172501,"1751":1175101,"1753":1175101,"1754":1175101,"1752":1175201,"2221":1222301,"1638":1163801,"1673":1167301,"1781":1178101,"1782":1178201,"1189":1118901,"1791":1179101,"582":158201,"1911":1191101,"2222":1222201,"1098":1109801,"1250":1125001,"1726":1172601,"1727":1172601,"1712":1171201,"1783":1178301,"2236":1223601,"1126":1112601,"2223":1222301,"1674":1167401,"1784":1178401,"1955":1195501,"654":165401,"224":122401,"1850":1185001,"2400":1240001,"1956":1195601,"1037":1103701,"1651":1165101,"2316":1231601,"2317":1231701,"1702":1170201,"1639":1163901,"1354":1135401,"1703":1170301,"1683":1168301,"2206":1220601,"2224":1222401,"1099":1109901,"1792":1179201,"2411":1241101,"2319":1231901,"1210":1121001,"1912":1191201,"1506":1150601,"2237":1223701,"1913":1191301,"1914":1191401,"1652":1165201,"1851":1185101,"1852":1185201,"1340":1134101,"1742":1174201,"2561":1256101,"50201":15020101,"2239":1223901,"1066":1106601,"2238":1223801,"1853":1185301,"1675":1167501,"2318":1231801,"235":123501,"226":122601,"2207":1220701,"2521":1252101,"1341":1134101,"2331":1233101,"2501":1250101,"1610":1161001,"1196":1119601,"2500":1250001,"1508":1150801,"1704":1170401,"1705":1170501,"2412":1241201,"1684":1168401,"2531":1253101,"1507":1150701,"2208":1220801,"2551":1255101,"2552":1255201,"1211":1121101,"2542":1254201,"1743":1174301,"2541":1254101,"1813":1181301,"55000":15500001,"55001":15500101,"55002":15500201,"1734":15500201,"1735":15500201,"1732":1173201,"1733":1173201,"1731":1173201,"1265":1126501,"2332":1233201,"1534":1153401,"1533":1153301,"957":195701,"227":122701,"1535":1153501,"1239":1123901,"1957":1195701,"2320":1232001,"655":165501,"1854":1185401,"583":158301,"2502":1250201,"1240":1124001,"2543":1254301,"1815":1181501,"1814":1181401,"1793":1179301,"2413":1241301,"50601":15060101,"2303":1230301,"2503":1250301,"53003":1111901,"53002":1163801,"53001":155001,"1665":1166501,"1958":1195801,"1713":1171301,"1931":1193101,"53004":15300401,"53005":1230201,"53006":1109701,"53007":1163501,"2544":1254401,"1770":1177001,"2545":1254501,"1785":1178501,"8153":1815301,"8154":1815401,"8152":1815201,"8158":1815801,"8156":1815601,"8159":1815901,"8155":1815501,"8157":1815701,"8160":1816001,"8161":1816101,"1811":1816101,"8162":1816201,"1812":1816201,"1729":1172801,"1728":1172801,"1730":1172801,"20700":630801,"20701":430802,"20702":530803,"20703":430801,"20704":530802,"20707":1207071,"20715":1207151,"20705":1518801,"20706":1516001,"20709":1500901,"20710":1500901,"20711":1500901,"20712":1500901,"20713":1520401,"20714":1515001,"20708":1207081,"1805":1180501,"1802":1180201,"1803":1180301,"1804":1180401,"1806":1180601,"1807":1180701,"1808":1180801,"8150":1815001,"8151":1815101,"1809":1180901,"1810":1181001,"950":195001,"7144":195001,"7145":195001,"7146":195001,"8100":1810001,"8101":1810101,"8102":1810201,"8103":1810301,"8104":1810401,"8105":1810501,"951":195101,"1000":1100001,"1004":1100401,"1005":1100501,"2099":1100501,"1006":1100601,"1007":1100701,"1008":1100801,"1009":1100901,"1010":1101001,"1011":1101101,"1012":1101201,"1015":1101501,"1317":1131701,"1319":1131901,"1318":1810201,"1316":1131601,"1320":1132001,"1321":1132101,"1325":1132501,"1326":1132601,"1327":1132701,"5374":1537401,"5375":1537401,"5376":1537401,"5368":1536801,"5369":1536801,"5370":1536801,"5365":1536501,"5366":1536501,"5367":1536501,"5371":1537101,"5372":1537101,"5373":1537101,"1323":1132301,"1329":1132901,"6200":1620001,"6201":1620101,"6202":1620201,"6203":1620301,"6204":1620401,"6205":1620501,"6206":1620601,"6209":1620901,"6210":1621001,"6211":1860001,"6212":1860101,"6213":1860201,"6214":1860301,"6215":1860401,"6216":507501,"6217":507601,"6218":604602,"6219":602401,"6220":203302,"6221":510401,"6207":1620701,"6208":1620801,"8200":1820001,"8201":1820101,"8202":1820201,"8203":1820301,"8204":1820401,"8205":1820501,"8206":1820601,"8207":1820701,"8208":1820801,"8209":1820901,"8210":1821001,"8211":1821101,"952":195201,"953":195301,"954":195401,"8300":160001,"8301":160101,"8302":160201,"8303":160301,"8304":1830401,"8305":1830501,"8306":1830601,"8307":1830701,"8308":1830801,"8309":1830901,"8310":502601,"8311":529701,"8312":529801,"8313":595201,"8314":561101,"8317":1831501,"8316":1831601,"8318":520602,"8500":1840001,"8501":1840101,"8502":1840201,"8503":1840301,"8504":1840401,"8505":1840501,"8506":1840601,"8507":1840701,"8508":1840801,"8509":1840901,"8510":1841001,"8511":1841101,"8512":503401,"8513":602401,"8514":503301,"8515":520602,"8516":1841601,"8517":1841701,"8518":1841801,"8519":1841901,"8520":1842001,"8521":505701,"8522":400401,"8523":401201,"8524":520401,"8525":520301,"8526":1852601,"8546":1852601,"8547":1852601,"8548":1852601,"8527":1852701,"8549":1852701,"8550":1852701,"8551":1852701,"8528":1507301,"8529":501606,"8530":504403,"8531":533201,"8532":4105601,"8533":1202671,"8534":506001,"8535":505401,"8536":533501,"8537":531502,"8538":155401,"8539":500801,"8540":505502,"8541":509301,"8542":533801,"8543":550301,"8544":551201,"8545":565201,"9000":1900001,"9001":1900101,"9002":1900201,"9003":500703,"9004":610001,"9005":433602,"9006":4100401,"9007":554902,"9008":454301,"9009":331002,"9010":1202071,"9011":1202081,"9012":1202091,"9013":1901301,"9014":1202102,"9015":1202131,"9016":1202111,"9017":1901701,"9018":1202121,"9100":1910001,"9101":504302,"9102":502001,"9103":529601,"9104":505101,"9105":502901,"9106":550801,"9107":533405,"9108":1910801,"9109":550601,"9110":550501,"9111":529401,"9112":504403,"9113":533301,"9114":532101,"9115":501606,"9116":556202,"6300":1850001,"6301":1850101,"6302":1850201,"6303":1620201,"6304":1850401,"6305":1850501,"6306":1620101,"6307":1850701,"6308":1850801,"6309":1620301,"6310":1851001,"6311":1851101,"9300":505601,"9301":531701,"9302":541801,"9303":509201,"9304":441001,"9401":507501,"9402":550501,"9403":530502,"9404":429601,"9405":305101,"9406":443701,"9407":504302,"9408":541101,"9409":4201401,"9410":402901,"9411":401801,"9412":4207301,"9413":502001,"9414":507801,"9500":403001,"9501":529601,"9502":406101,"9503":406201,"9504":401903,"9505":441101,"9506":510501,"9507":404001,"9508":501601,"9509":407701,"9510":450501,"9511":4206901,"9512":444401,"9513":430701,"9514":405101,"9515":402901,"9516":403601,"9517":4107701,"9518":431201,"9519":4107601,"9520":560702,"9521":150801,"9522":5207301,"9523":310201,"9524":1830801,"9525":531101,"9526":504403,"9527":1520401,"9528":541501,"9529":170401,"9530":1507901,"9531":4207201,"9532":328802,"9533":409001,"9534":406001,"9535":400401,"9536":1111201,"9537":1507901,"9538":443201,"9539":1201211,"9540":1508501,"9541":498101,"9542":332601,"9543":1520401,"9544":1516301,"9545":452901,"9546":453401,"9547":351902,"9548":430101,"9549":502001,"9550":4201401,"9551":351902,"5184":1518401,"5185":1518501,"5186":1518601,"5187":1106501,"5188":1518801,"5189":1518901,"5190":1519001,"5191":1519101,"5192":1519201,"5193":1519301,"5194":1519401,"5195":1519501,"5196":1519601,"5197":1519701,"5198":1519801,"5199":1519901,"5200":1508501,"5201":1508901,"5202":1523201,"5203":1106001,"5204":1520401,"5205":1520501,"5206":1520601,"5207":1750401,"5208":160701,"5209":1520901,"5210":1521001,"5211":1521101,"5212":1508501,"5213":1521301,"5214":1521401,"5215":1106101,"5216":1521601,"5217":1501601,"5218":160001,"5219":160101,"5220":140601,"5221":140401,"5222":103501,"5223":1501101,"5224":1500901,"5225":144701,"5226":1518501,"5227":1750201,"5228":1750301,"5229":1750401,"5230":1523001,"5231":1106001,"5232":1523201,"5233":160301,"5234":1500901,"5235":1511901,"5236":1516301,"5237":1500901,"5238":1523801,"5239":1508501,"5240":103501,"5241":1502701,"5242":140401,"5243":129601,"5244":1500901,"5245":1205601,"5246":1512601,"5247":1750401,"5248":1524801,"5249":1750401,"5250":1525001,"5251":1525101,"5252":1501101,"5253":1510101,"5254":1510201,"5255":1510301,"5256":1525601,"5257":1525701,"5258":1208401,"5259":1515101,"5260":1514001,"5261":1514101,"5262":1508501,"5263":1208201,"5264":1511201,"5265":1526501,"5266":2205701,"5267":1501001,"5268":1500101,"5269":1526901,"5270":1515301,"5271":1527101,"5272":1107501,"5273":1500001,"5274":1527401,"5275":1514201,"5276":1500001,"5277":1504601,"5278":1527801,"5279":1527901,"5280":1500201,"5281":1528101,"5282":1502301,"5283":1508501,"5284":1515301,"5285":1520501,"5286":1514101,"5287":1514201,"5288":1528801,"5289":1507901,"5290":1501101,"5291":1107401,"5292":1504701,"5293":1501001,"5294":1529401,"5295":1529501,"5296":1504501,"5297":1504501,"5298":1509801,"5299":1500901,"5300":1500901,"5301":1500001,"5302":1514201,"5303":1514301,"5304":1207001,"5305":1202901,"5306":1500901,"5307":1528101,"5309":1510301,"5310":1531001,"5311":1520401,"5312":1514301,"5313":1514001,"5314":1501101,"5315":1519201,"5316":1509201,"5317":1514901,"5318":1510101,"5319":1504501,"5320":1532001,"5321":1510101,"5322":1509201,"5323":1503901,"5324":1513801,"5325":1514201,"5326":1504601,"5327":1509201,"5328":1514901,"5329":1504001,"5330":1515001,"5331":1513601,"5332":1515901,"5333":1516001,"5334":1519201,"5335":1509201,"5336":1533601,"5337":1533701,"5338":1514801,"5339":1523001,"5340":1534001,"5341":1503901,"5342":1509201,"5343":1510101,"5344":1534401,"5345":1525601,"5346":1519401,"5347":1519001,"5348":1503901,"5349":1504001,"5350":1514901,"5351":1510001,"5352":1535201,"5353":1500901,"5354":1521001,"5355":1205401,"5356":1535601,"5357":1528801,"5358":104501,"5359":1500901,"5360":1500901,"5361":1501701,"5362":1621605,"5363":1201931,"5364":1621604,"5308":1501101,"8400":104901,"8401":160001,"8402":160101,"8403":160201,"8404":160301,"8499":1831501,"20100":1820801,"20101":1105701,"20102":1820001,"20103":1820101,"20104":1820201,"20105":1820301,"20106":1820401,"20107":1820501,"20108":1820601,"20109":1820701,"20110":1506901,"20111":1513201,"20112":1201121,"20113":1513201,"20114":1201141,"20115":1513201,"20116":153601,"20117":1502601,"20118":504201,"20119":1201191,"20120":507501,"20121":1201211,"20122":1201221,"20123":1201231,"20124":195301,"20125":1501101,"20126":1520401,"20127":1520401,"20128":1501401,"20129":1513201,"20130":1508501,"20131":1201311,"20132":503303,"20133":551101,"20134":544501,"20135":1514101,"20136":1513701,"20137":1513901,"20138":1513801,"20139":1503701,"20140":1503801,"20141":1503501,"20142":1503401,"20143":1502301,"20144":1504401,"20145":1504201,"20146":1503001,"20147":1503301,"20148":1517001,"20149":1517101,"20150":1517301,"20151":1517201,"20152":1502201,"20153":1501001,"20154":533405,"20155":501604,"20156":404401,"20157":529401,"20158":542301,"20159":550601,"20160":5205501,"20161":542201,"20162":554101,"20163":550701,"20164":1201641,"20165":505601,"20166":541801,"20167":500401,"20168":541701,"20169":542801,"20170":1201701,"20171":1201641,"20172":505801,"20173":1209201,"20174":442301,"20175":460501,"20176":542802,"20177":1201771,"20178":500401,"20179":420301,"20180":510002,"20181":153001,"20182":1810001,"20183":1810101,"20184":1511201,"20185":552501,"20186":504801,"20187":504701,"20188":365101,"20189":350901,"20190":1201901,"20191":565001,"20192":1201921,"20193":1201931,"20194":1201941,"20195":1201951,"20196":1201961,"20197":1503601,"20198":1501701,"20199":4205802,"20200":495101,"20201":495201,"20202":195301,"20203":195401,"20204":1515701,"20205":1202051,"20206":431601,"20207":1202071,"20208":1202081,"20209":1202091,"20210":1202102,"20211":1202111,"20212":1202121,"20213":1202131,"20214":1515101,"20215":1500401,"20216":450202,"20217":480301,"20218":380201,"20219":570401,"20220":580101,"20221":180401,"20222":505702,"20223":503401,"20224":1202241,"20225":180601,"20226":570301,"20227":1515301,"20228":502302,"20229":1202291,"20230":1202301,"20231":1202311,"20232":540602,"20233":540701,"20234":541201,"20235":1501901,"20236":1500101,"20237":1500201,"20238":602403,"20239":602503,"20240":540601,"20241":540701,"20242":505502,"20243":501303,"20244":501202,"20245":503102,"20246":551701,"20247":600802,"20248":630202,"20249":500402,"20250":500702,"20251":630901,"20252":633101,"20253":501702,"20254":529503,"20255":633401,"20256":665301,"20257":533202,"20258":542102,"20259":429102,"20260":1513001,"20261":1523801,"20262":540604,"20263":553601,"20264":5105002,"20265":504401,"20266":533201,"20267":1202671,"20268":500801,"20269":509301,"20270":533801,"20271":550301,"20272":506001,"20273":505401,"20274":510401,"20275":1510501,"20276":1518101,"20277":540701,"20278":631901,"20279":5105201,"20280":5206001,"20281":1519901,"20282":553801,"20283":542101,"20284":4208201,"20285":502203,"20286":4202901,"20287":540101,"20288":540004,"20289":154601,"20290":530201,"20291":1523801,"20292":1830601,"20293":185301,"20294":1209201,"20295":552101,"20296":4208601,"20297":531201,"20298":185001,"20299":1209501,"20300":1208901,"20301":485101,"20302":400401,"20303":1203031,"20304":485201,"20305":1507901,"20306":1508501,"20307":202702,"20308":153401,"20309":5105501,"20310":151301,"20311":552601,"20312":502301,"20313":503401,"20314":505701,"20315":480301,"20316":542301,"20317":509701,"20318":451401,"20319":1511901,"20320":1500401,"20321":450501,"20322":150801,"20323":533405,"20324":409001,"20325":230001,"20326":543801,"20327":330301,"20328":505601,"20329":1520501,"20330":550101,"20331":1830401,"20332":1830501,"20333":1830601,"20334":1830701,"20335":1830801,"20336":1830901,"20337":1501101,"20338":1520401,"20339":1501001,"20340":1509801,"20341":1516001,"20342":1516401,"20343":1516001,"20344":1518901,"20345":1501701,"20346":1518101,"20347":1750901,"20348":1515801,"20349":565201,"20350":201602,"20351":530502,"20352":1203521,"20353":1203531,"20354":550101,"20355":402801,"20356":551201,"20357":1203571,"20358":1202311,"20359":1515801,"20360":1507301,"20361":1203611,"20362":1203621,"20363":1202671,"20364":1203641,"20365":550701,"20366":500301,"20367":509902,"20368":1203681,"20369":1201701,"20370":231001,"20371":1523801,"20372":1511901,"20373":1207201,"20374":510501,"20375":552401,"20376":506401,"20377":540001,"20378":444001,"20379":505301,"20380":506501,"20381":505502,"20382":529201,"20383":507802,"20384":154501,"20385":505101,"20386":1516301,"20387":4202901,"20388":405401,"20389":665301,"20390":630801,"20391":502202,"20392":533203,"20393":504701,"20394":552501,"20395":610001,"20396":503101,"20397":529101,"20398":200802,"20399":5105202,"20400":540601,"20401":502501,"20402":451201,"20403":670301,"20404":1509801,"20405":634101,"20406":670201,"20407":1509801,"20408":670001,"20409":641401,"20410":670101,"20411":1515801,"20412":641501,"20413":1520501,"20414":670401,"20415":610501,"20416":1106101,"20417":604902,"20418":651301,"20419":608301,"20420":602502,"20421":604601,"20422":1523801,"20423":1508501,"20424":660001,"20425":1830901,"20426":660101,"20427":1830801,"20428":660201,"20429":1830501,"20430":660301,"20431":1830401,"20432":651601,"20433":1521301,"20434":601701,"20435":1850701,"20436":602101,"20437":1850501,"20438":603601,"20439":1611001,"20440":603701,"20441":1620201,"20442":603801,"20443":1620001,"20444":604901,"20445":605001,"20446":1515601,"20447":607101,"20448":1611201,"20449":607301,"20450":500104,"20451":1520501,"20452":1500201,"20453":1514801,"20454":1515601,"20455":505401,"20456":200402,"20457":431001,"20458":1510101,"20459":507501,"20460":5105501,"20461":1504501,"20462":1519301,"20463":1501701,"20464":500203,"20465":500302,"20466":409001,"20467":604602,"20468":1523801,"20469":553601,"20470":1820801,"20471":1506901,"20472":501601,"20473":1511601,"20474":529701,"20475":551601,"20476":1521301,"20477":1502301,"20478":350301,"20479":1201141,"20480":534101,"20481":1750401,"20517":580101,"20518":1205181,"20519":1205181,"20520":1205181,"20521":1205211,"20522":1205211,"20523":1205211,"20524":543301,"20525":1500301,"20526":1500301,"20527":1500301,"20528":1205281,"20529":1205281,"20530":1205281,"20531":1503401,"20532":502401,"20533":1750201,"20534":1750201,"20535":1750201,"20536":552002,"20537":651501,"20538":600501,"20539":600301,"20540":600201,"20541":602701,"20542":600601,"20543":1517301,"20544":1511201,"20545":1515301,"20546":1513001,"20547":1507301,"20554":1507301,"20548":1516301,"20549":1515401,"20550":1830601,"20551":1501601,"20552":1612701,"20553":1502201,"20555":507803,"20556":544701,"20557":529201,"20558":502901,"20559":500201,"20560":506501,"20561":500901,"20562":506902,"20563":505201,"20564":509101,"20565":552301,"20566":533301,"20567":443601,"20568":530102,"20569":532401,"20570":560003,"20571":560401,"20572":504201,"20573":1509201,"20574":2205701,"20575":504101,"20576":505101,"20577":4101501,"20578":5105304,"20579":495301,"20580":4103201,"20581":534201,"20582":5205701,"20583":509602,"20584":5100501,"20585":485001,"20586":533001,"20587":504601,"20588":502601,"20589":4205401,"20590":451901,"20591":530101,"20592":554301,"20593":453401,"20594":504001,"20595":5107201,"20596":660401,"20597":530601,"20598":507501,"20599":552002,"20600":600201,"20601":505501,"20602":544701,"20603":508301,"20604":530701,"20605":600601,"20606":529902,"20607":530102,"20608":529302,"20609":529801,"20610":1504801,"20611":420101,"20612":530301,"20613":552601,"9200":1621601,"9205":1621601,"9206":1621601,"9201":1621602,"9202":1621603,"9203":1621604,"9204":1621605,"9235":1923501,"9234":1923401,"9232":1923201,"9233":1923301,"9230":1923001,"9231":1923101,"31011":1503001,"31012":1517301,"31021":1534401,"31022":1521401,"31031":1810001,"31032":1810101,"31041":1820401,"31051":1820501,"31061":1203611,"31071":1507301,"31081":1515401,"31091":1517101,"32011":1830401,"32012":1830501,"32013":1830701,"32014":1830801,"32021":1202081,"32022":1202091,"32031":529702,"32032":5105301,"32041":1612701,"32042":1612701,"32051":655601,"32061":555301,"32071":1801301,"32081":1851001,"32091":1620801,"33011":580101,"33012":555201,"33021":6105001,"33022":660501,"33031":533003,"33032":542001,"33041":441701,"33042":540401,"33051":5100502,"33061":580601,"33071":1620501,"33081":505701,"33082":503402,"1311":620701,"8800":604902,"8801":660001,"8802":660101,"8803":660201,"8804":660301,"9601":1960101,"9602":1960201,"9603":1960301,"9604":1960401,"9605":1960501,"9606":1960601,"9607":1960701,"9608":1960801,"9609":1960901,"9700":1970001,"9701":1970101,"9702":1970201,"9210":1163401,"9211":1163402,"9212":1921201,"9610":1504701,"9611":1500901,"9612":1510101,"9613":1500901,"9614":1519401,"9615":1504601,"9616":1510201,"9617":1514901,"9618":1500901,"9619":140501,"9620":1130101,"6222":1514901},"genTestHead":{"1265":1202291,"53001":155001,"1535":1519401,"53006":1109701,"1922":1168101,"53007":1163501,"281":120101,"1957":1511601,"1921":1163001,"1253":151501,"1931":1502701,"53002":1163801,"282":120901,"280":121101,"53004":1167301,"53005":1230201,"53003":1111901,"1252":152401,"2541":1525601,"1664":1166301},"modes":{"5":{"n":"六人新手","r":1,"c":"新手"},"1":{"n":"军争自由","r":1,"c":"自由"},"2":{"n":"军争至尊","r":1,"c":"至尊"},"4":{"n":"身份匹配","r":1,"c":"竞技"},"40":{"n":"身份匹配","r":1,"c":"竞技"},"41":{"n":"身份匹配","r":1,"c":"竞技"},"7":{"n":"国战休闲","r":2,"c":"自由"},"6":{"n":"国战竞技","r":2,"c":""},"9":{"n":"2v2休闲","r":5,"c":"自由"},"8":{"n":"2v2排位","r":5,"c":""},"42":{"n":"2v2排位","r":5,"c":""},"43":{"n":"2v2排位","r":5,"c":""},"44":{"n":"2v2排位","r":5,"c":""},"45":{"n":"2v2排位","r":5,"c":""},"49":{"n":"2v2排位","r":5,"c":""},"54":{"n":"2v2排位","r":5,"c":""},"11":{"n":"统率休闲","r":3,"c":"自由"},"10":{"n":"统率竞技","r":3,"c":""},"15":{"n":"新手模式","r":1,"c":"引导"},"16":{"n":"新手模式","r":5,"c":"引导"},"17":{"n":"新手模式","r":5,"c":"引导"},"18":{"n":"军争演武","r":1,"c":"演武"},"19":{"n":"国战演武","r":2,"c":"演武"},"20":{"n":"2v2演武","r":5,"c":"演武"},"21":{"n":"身份匹配","r":1,"c":"竞技"},"22":{"n":"2v2排位","r":5,"c":"竞技"},"13":{"n":"武将列传","r":10,"c":""},"14":{"n":"武将突破","r":12,"c":""},"57":{"n":"残局解谜","r":74,"c":"开黑季预约残局"},"130":{"n":"公会争霸","r":13,"c":"公会争霸战"},"31":{"n":"烽火连天","r":34,"c":"烽火连天"},"23":{"n":"驱赶年兽","r":15,"c":"年兽模式"},"27":{"n":"武将模式","r":15,"c":"武将模式"},"140":{"n":"文和乱武","r":14,"c":"文和乱武"},"141":{"n":"乱武模式","r":14,"c":"乱武模式"},"142":{"n":"文和乱武","r":27,"c":"文和乱武"},"71":{"n":"驱鬼逐邪","r":20,"c":"驱鬼逐邪"},"80":{"n":"龙舟争渡","r":22,"c":"龙舟争渡"},"81":{"n":"天书乱斗","r":24,"c":"天书乱斗"},"82":{"n":"戚宦之争","r":25,"c":"戚宦之争"},"83":{"n":"戚宦之争","r":25,"c":"戚宦之争"},"84":{"n":"征战虎牢","r":6,"c":"征战虎牢"},"85":{"n":"魁拔之战","r":28,"c":"魁拔"},"86":{"n":"魁拔之战","r":28,"c":"群英"},"87":{"n":"仲夜观星","r":29,"c":"仲夜观星"},"88":{"n":"百战天书","r":31,"c":"百战天书"},"89":{"n":"守卫校花","r":32,"c":"守卫校花"},"90":{"n":"青青子衿","r":33,"c":"青青子衿"},"91":{"n":"超时空密探","r":35,"c":"超时空密探"},"92":{"n":"血战到底","r":43,"c":"血战到底"},"93":{"n":"三英战吕布","r":44,"c":"三英战吕布"},"150":{"n":"老逐鹿天下","r":16,"c":"逐鹿天下"},"151":{"n":"逐鹿天下","r":18,"c":"新逐鹿天下"},"160":{"n":"自走棋","r":17,"c":"基础场"},"161":{"n":"自走棋高级场","r":17,"c":"高级场"},"162":{"n":"自走棋竞技","r":17,"c":"高级场"},"163":{"n":"自走棋自定义小队","r":17,"c":"高级场"},"164":{"n":"自走棋赛SCL","r":17,"c":"高级场"},"170":{"n":"上兵伐谋","r":19,"c":"上兵伐谋"},"171":{"n":"黄巾入侵","r":19,"c":"黄巾入侵"},"180":{"n":"主播争霸赛","r":26,"c":"主播争霸赛"},"24":{"n":"身份匹配","r":1,"c":""},"25":{"n":"2v2排位","r":5,"c":""},"26":{"n":"2v2排位","r":5,"c":""},"28":{"n":"兵临城下","r":30,"c":""},"29":{"n":"兵临城下中级场","r":30,"c":""},"30":{"n":"兵临城下高级场","r":30,"c":""},"72":{"n":"武将列传","r":21,"c":"新武将列传"},"73":{"n":"武将列传","r":21,"c":"自由"},"74":{"n":"武将列传","r":21,"c":"自由"},"75":{"n":"武将列传","r":21,"c":"自由"},"76":{"n":"武将列传","r":21,"c":"高级场"},"77":{"n":"武将列传","r":21,"c":"自由"},"201":{"n":"SCL22","r":23,"c":"SCL2v2"},"203":{"n":"赛事国战","r":2,"c":"SCL国战"},"204":{"n":"赛事六人身份","r":1,"c":"SCL身份6人"},"205":{"n":"赛事身份","r":1,"c":"SCL身份8人"},"206":{"n":"赛事斗地主","r":50,"c":"SCL个人斗地主"},"207":{"n":"团队斗地主","r":65,"c":"SCL团队斗地主"},"208":{"n":"王者之战","r":69,"c":"SCL王者之战"},"301":{"n":"SCL练习","r":23,"c":"欢乐成双"},"303":{"n":"练习国战","r":2,"c":"国战"},"304":{"n":"练习六人身份","r":1,"c":"六人身份"},"305":{"n":"练习身份","r":1,"c":"八人身份"},"306":{"n":"练习国战-WG专属","r":2,"c":"国战"},"307":{"n":"赛事斗练习","r":50,"c":"斗地主"},"308":{"n":"团队斗练习","r":65,"c":"团队斗地主"},"312":{"n":"王战-练习","r":69,"c":"王者之战"},"190":{"n":"身份天梯","r":36,"c":"竞技"},"191":{"n":"2v2巅峰","r":37,"c":"竞技"},"192":{"n":"国战天梯","r":38,"c":"竞技"},"193":{"n":"身份天梯","r":36,"c":"竞技"},"194":{"n":"2v2巅峰","r":37,"c":"竞技"},"195":{"n":"国战天梯","r":38,"c":"竞技"},"32":{"n":"新春年兽","r":39,"c":"新春年兽"},"33":{"n":"金虎贺岁","r":40,"c":"金虎贺岁"},"34":{"n":"春风放纸鸢","r":41,"c":"春风放纸鸢"},"35":{"n":"千里走单骑","r":42,"c":"千里走单骑"},"36":{"n":"斗地主","r":45,"c":"斗地主"},"37":{"n":"斗地主","r":45,"c":"激斗场"},"38":{"n":"斗地主","r":45,"c":"倍率场"},"172":{"n":"斗地主","r":45,"c":"名将斗地主"},"39":{"n":"匡扶汉室","r":54,"c":"匡扶汉室"},"94":{"n":"武将试用","r":46,"c":""},"95":{"n":"1v1面杀练习场","r":47,"c":"1v1面杀练习场"},"96":{"n":"将灵塔防","r":48,"c":"将灵塔防"},"97":{"n":"三国·闪","r":49,"c":"三国·闪"},"98":{"n":"铜雀夺袍","r":51,"c":"铜雀夺袍"},"99":{"n":"上林御兽","r":52,"c":"上林御兽"},"100":{"n":"六出祁山","r":55,"c":"六出祁山"},"101":{"n":"武庙列传","r":21,"c":"武庙列传"},"102":{"n":"将灵运动会","r":57,"c":"将灵运动会"},"221":{"n":"全民赛","r":53,"c":"全民赛"},"222":{"n":"全民赛","r":53,"c":"全民赛"},"223":{"n":"全民赛","r":23,"c":"电竞赛事"},"224":{"n":"赏金赛","r":56,"c":"赏金赛"},"103":{"n":"赤壁之战","r":62,"c":"赤壁之战"},"104":{"n":"舌战群儒","r":62,"c":"赤壁之战"},"105":{"n":"火烧赤壁","r":62,"c":"赤壁之战"},"106":{"n":"赤壁小游戏","r":62,"c":"赤壁之战"},"107":{"n":"抚琴益州","r":63,"c":"抚琴益州"},"48":{"n":"2v2排位","r":5,"c":""},"78":{"n":"2v2排位","r":5,"c":""},"108":{"n":"机关造物","r":64,"c":"机关造物"},"109":{"n":"击鼓进舟","r":70,"c":"击鼓进舟"},"401":{"n":"三国杀自走棋","r":71,"c":"三国杀自走棋"},"59":{"n":"残局解谜","r":74,"c":"创玩节预约残局"},"58":{"n":"2v2排位","r":5,"c":""},"60":{"n":"残局解谜","r":74,"c":"无中生有残局"},"111":{"n":"妙妙杀","r":75,"c":"开黑妙妙杀"},"501":{"n":"创建比赛斗地主","r":77,"c":"创建比赛斗地主"},"601":{"n":"喵喵杀","r":78,"c":"喵喵杀"},"402":{"n":"马上来财","r":79,"c":"马上来财"},"403":{"n":"马上来财","r":79,"c":"马上来财开房间"},"701":{"n":"2v2匹配","r":80,"c":"2v2匹配"},"702":{"n":"2v2夺金","r":81,"c":"2v2夺金"},"113":{"n":"神威大乱斗","r":82,"c":"神威大乱斗"},"114":{"n":"攻城演异","r":83,"c":"攻城演异"},"115":{"n":"猪猪侠闯三国","r":84,"c":"猪猪侠闯三国"},"801":{"n":"黄豆乱斗","r":85,"c":"黄豆乱斗"},"802":{"n":"黄豆乱斗","r":85,"c":"黄豆乱斗"},"313":{"n":"武将练习","r":86,"c":"武将练习"}},"words":{"fig1":"主公","fig2":"忠臣","fig3":"反贼","fig4":"内奸","happyXian":"先手","happyHou":"后手","landlord":"地主","farmer":"农民","win":"胜利","lose":"失败","tie":"平局","zhTip17":"地主胜利","zhTip18":"农民胜利","zhTip19":"地主失败","zhTip20":"农民失败","zhTip23":"挑战成功","zhTip24":"挑战失败","warm":"暖方","cool":"冷方","seat":"{0}号位","figNone":"身份"},"rules":{"identity":[1,36,58,66,73],"happy":[5,37,59,68,72,23,75,78,81,85],"landlord":[45,50,60,65,67],"team3v3":[3],"challenge":[74,11],"country":[2,38]}};

/* ==================== exporter.js ==================== */
/* 三国杀网页版 · 录像导出 MP4（v1.5）
 * 作者：@softbad123（GitHub）
 *
 * 运行环境：网页版游戏页面主世界（Chrome / Edge 扩展 content script，world: MAIN，document_start）。
 * 依赖同目录 mp4-muxer.min.js（MP4 封装）与 data.js（武将 / 模式 / 官方身份文案）。
 *
 * v1.5 修复（同一浏览器多账号时某窗口一直显示“正在连接游戏服务…”，但实际已能读到战绩）：
 *   ① 根因：boot() 的 started 门要求 zjMgr() 与 rmMgr() 同时存在，缺一个就持续显示“正在连接游戏服务…”；
 *      “刷新”按钮走 loadRecords(true) 只依赖 zjMgr()，所以战绩已能读出，状态又被 600ms 轮询覆写回去。
 *      而 rmMgr()（官方 GameReplayManager 单例）只靠 installHooks 的 10ms 轮询钩 ED.on 捕获：官方在进入
 *      LoginScene 时（构造函数内）就向 WBMgr 注册 onRespGetVideoData 监听，早于登录后 ZhanJiManager 的注册；
 *      窗口被节流/错峰时钩子可能晚于该注册安装，rm 抓不到而 zj 仍能抓到 → zj 有、rm 空 → 卡在“正在连接游戏服务…”；
 *   ② 修法：recoverMgrsFromNet() 从官方 WBMgr 的 _events 监听表（Laya Handler.caller）按形状回收
 *      GameReplayManager / ZhanJiManager，WBMgr 缺失时用官方访问器 zj.proxy（ManagerBase.get proxy =
 *      WBMgr.GetInstance()）；rmMgr()/zjMgr()/wbMgr() 缺失时懒回收；
 *   ③ boot() 的 started 门只要求 zjMgr()，回放管理器不再阻塞面板就绪；
 *   ④ __SGS_MP4_APP__.api 增 mgrFlags / recoverMgrs 供诊断脚本核对。
 *
 * v1.4 修复（多账号共用同一浏览器配置时战绩与视角串号）：
 *   ① 根因：userId() 旧实现枚举 localStorage 里以 lastLoginTime 结尾的键取第一个的数字前缀；官方键名是
 *      `<ClientId>lastLoginTime`，同一浏览器配置登录过多个账号后多个键同时存在，两个窗口会取到同一个账号，
 *      战绩列表、我选取的录像（player_id）与后台渲染视角（__sgsMp4WatchUid）全部落到那一个账号上；
 *   ② 修法：selfUidFromGame() 向当前窗口官方代码取“此刻内存里的登录账号”——ZhanJiManager.GetIsRecordKeepedByGameID
 *      内部固定读 UserData.Self.ClientId 并调用 userRecordData.getNumberKey(该值)，临时包住该实例方法调用一次
 *      只读接口，取官方自己传入的 uid 后立即还原；失败才回落到旧的 localStorage 枚举；
 *   ③ 附带：__SGS_MP4_APP__.api.currentUid 暴露当前窗口解析出的账号 uid，供诊断脚本核对。
 *
 * v1.3 修复（回放视角归属 / 后台渲染启动偶发卡住）：
 *   ① 回放视角归属：官方按 GameReplayManager.WatchPlayerID 选“我”的座位；隐藏渲染实例没有大厅登录态，
 *      WatchPlayerID 恒为 0，落到“首个非机器人座位”（斗地主即 1 号位）。现把登录账号 uid 写入隐藏窗口
 *      __sgsMp4WatchUid，帧钩子在 StartReplay 捕获时设置 WatchPlayerID，官方归属即按“我”的座位；
 *   ② 启动轮询不受隐藏页定时器节流：隐藏 ≥5 分钟的标签页定时器降到约每分钟一次，新增 waitTick（隐藏态用
 *      MessageChannel 计时），引擎载入 / 进入回放场景 / 退出旧场景 / 暂停稳定等待全部改用 waitTick；
 *   ③ “进入游戏”按钮按 1.5 秒间隔重试点击（旧实现只点一次，首次落空就停在登录页直到 150 秒超时）；
 *      停在登录页超过 30 秒给出可操作提示；
 *   ④ boot 加代际号与取消判定：取消立即中止并销毁实例；ensureBgEngine 丢弃已脱离文档的失效 boot；
 *   ⑤ 实例载入失败、进入回放场景 45 秒超时各自销毁并冷启动重试一次；预热失败 30 秒后再试（最多两次）。
 *
 * v1.2 修复（后台导出 1× 截断 / 静默保存不完整视频 / 假超时 / 空白帧）：
 *   ① 回放时钟解耦：旧实现把 GameReplayManager.speed 设为 dt/loop 补偿 Laya.Timer 的 100 ms 定时器，
 *      但该定时器在虚拟时钟下 1× 每 3 帧（2× 每 2 帧）才触发一次且每帧最多补发一次，playedTime 只走成片时间的 1/3，
 *      回放到不了终局，撞上 maxFrames 后被静默截断保存；现清掉回放定时器，每帧把 playedTime 设为确定媒体时间并调用
 *      checkAndPlayNext 下发到期记录；
 *   ② 触顶即报错：maxFrames 触顶而 replayStatus 尚未到 STOP 时抛错中止导出，不再静默保存不完整视频；
 *   ③ 本地录制（录像头无 totalTime）回退扫描记录区最后一条 startTime 估算总时长，进度与上限不再失真；
 *   ④ 隐藏标签页驱动：标签页隐藏时 setInterval/rAF 被节流，帧泵改由 MessageChannel 自驱（约 60fps），
 *      引擎预热与进入回放场景不再因节流误报“导出超时”；复用实例退不出上一局场景时销毁并冷启动干净实例；
 *   ⑤ 空白帧守卫：整幅画面纯黑时先冻结回放时钟驱动帧循环等待恢复，仍未恢复则用最近一帧正常画面替代并计数，
 *      绝不把纯黑帧写进成片，超过上限则中止导出。
 *
 * v1.1 更新（版本号自 v3.4.3 起统一重置为 v1.1）：
 *   ① 帧率保障：输出帧率最低 30 FPS，设置页可选 30 FPS / 60 FPS；后台渲染与当前窗口实时渲染
 *      的帧时间戳、编码器 framerate、MP4 封装 frameRate 与结尾宽限帧全部按所选帧率换算；
 *   ② 设置页：把渲染模式、画质、帧率、编码偏好、倍速、结尾停留、声音、音频码率收纳进专属设置页，
 *      主面板仅保留战绩列表、当前参数摘要、导出按钮与结果区，战绩展示占比提高；
 *   ③ 结果区固定高度：导出完成/失败提示不会改变面板高度，显示后重新执行边锚点布局夹取，
 *      面板位于页面底部时不再被结果提示撑出视口；
 *   ④ 保留 v3.4.3 实时导出防截断机制：以 GameReplayManager.playedTime 为媒体时钟，按 replayStatus===3
 *      的终局帧数加结算宽限帧收尾，20 秒进度停滞看门狗与预计时长 +60 秒硬上限触发即取消导出且不下载。
 *   ⑤ 多格式导出：设置页“格式”行可选 MP4 / AVI / MOV；MP4 走 mp4-muxer（H.264/VP9/AV1 + AAC/Opus），
 *      MOV 复用 MP4 封装并把 ftyp 主品牌改为 qt（H.264 + AAC），AVI 由内置 RIFF/AVI 封装器生成
 *      （H.264 Annex B + AAC WAVEFORMATEX）。AVI/MOV 限定 H.264 + AAC 以保证播放器兼容性。
 *   ⑥ 视图同高：主面板与“导出设置”页高度完全一致（320×566，或视口不足时压缩到同一高度），
 *      切换视图时面板不跳位；设置页卡片间纵向均分剩余空间，作者栏贴底且底部无大块留白。
 *
 * 架构：
 *   1. 读取当前登录账号的战绩列表（最近 30 局 / 收藏对局），用户直接选择对局导出；
 *   2. 后台渲染：隐藏同源 iframe 加载游戏实例，虚拟时钟逐帧步进 Laya 舞台，抓取画布编码为 MP4，
 *      不切换主页面场景；支持大厅预热与导出后停泊复用；
 *   3. 当前窗口：在主窗口播放回放并抓取画布，以 playedTime 为媒体时钟，结束后自动回到大厅；
 *   4. 视频走 WebCodecs VideoEncoder（H.264 优先，可切换 VP9），音频走 OfflineAudioContext 离线混音 +
 *      AAC/Opus 编码，mp4-muxer 封装（fastStart）；
 *   5. 座次与身份由回放记录快速解析，Index 为 0-based 内部编号，按引擎 FixedViewId 校准为官方号位。
 *
 * 长效防线：工作区/录像格式/测试/实时导出防截断门禁.py（静态锁定媒体时钟、结束帧、看门狗、
 * 队列背压、rAF 驱动、最低 30 FPS 与结果区固定高度），打包脚本会先运行该门禁。
 */
(function () {
  'use strict';

  if (window.top !== window) return;
  if (window.__SGS_MP4_EXPORTER__) return;
  window.__SGS_MP4_EXPORTER__ = true;

  var DATA = window.__SGS_MP4_DATA__ || { generals: {}, modes: {}, words: {}, rules: {} };
  var MAGIC = 0x7a736773;          // "sgsz" 小端
  var DEFAULT_FPS = 30;             // 默认输出帧率，也是允许的最低帧率
  var FPS_OPTIONS = [30, 60];       // 可选输出帧率：最低 30 FPS
  // 导出视频格式：MP4（兼容性最佳）/ AVI（Windows 常见封装）/ MOV（剪辑与 QuickTime 常用）
  // AVI 与 MOV 限定 H.264 + AAC：VP9 / AV1 无法规范装入 AVI，QuickTime 生态对 H.264 的兼容性也最稳。
  var FORMATS = [
    { key: 'mp4', label: 'MP4', ext: 'mp4', mime: 'video/mp4', canAvc: true, canVp9: true, tip: 'MP4：兼容性最佳，H.264 + AAC' },
    { key: 'avi', label: 'AVI', ext: 'avi', mime: 'video/x-msvideo', canAvc: true, canVp9: false, tip: 'AVI：Windows 常见格式，H.264 + AAC' },
    { key: 'mov', label: 'MOV', ext: 'mov', mime: 'video/quicktime', canAvc: true, canVp9: false, tip: 'MOV：剪辑 / QuickTime 常用，H.264 + AAC' }
  ];
  var DEFAULT_FORMAT = 'mp4';
  function normalizeFormat(v) { return (v === 'avi' || v === 'mov') ? v : 'mp4'; }
  function formatInfo(v) {
    var k = normalizeFormat(v);
    for (var i = 0; i < FORMATS.length; i++) if (FORMATS[i].key === k) return FORMATS[i];
    return FORMATS[0];
  }
  var CODEC_PREFS = [
    { key: 'auto', label: '自动' },
    { key: 'avc', label: 'H.264' },
    { key: 'vp9', label: 'VP9' }
  ];
  var TAIL_OPTIONS = [1.8, 3.6, 5.4];       // 回放结束后保留结算画面的时长（秒）
  var DEFAULT_TAIL_SEC = 3.6;
  var AUDIO_KBPS_OPTIONS = [128, 192, 256]; // 音频码率（kbps）
  var DEFAULT_AUDIO_KBPS = 128;
  var END_GRACE_MS = 3600;          // 尾帧缺省值兜底（优先读取设置中的结尾停留时长）
  var AUDIO_KBPS = 128;             // 音频码率缺省值兜底（优先读取设置中的音频码率）
  function normalizeFps(v) { return Number(v) === 60 ? 60 : 30; }
  var AUDIO_SR = 48000;
  // 画质档位：目标视频码率（H.264 High）。WebCodecs 编码器按目标码率输出，实测系数见 EST_FACTOR 注释。
  var QUALITY = {
    ultra: { label: '极致', hint: 'H.264 · 12 Mbps', mbps: 12 },
    high:  { label: '高清', hint: 'H.264 · 8 Mbps',  mbps: 8 },
    std:   { label: '标准', hint: 'H.264 · 4 Mbps',  mbps: 4 },
    small: { label: '小体积', hint: 'H.264 · 2 Mbps', mbps: 2 }
  };
  var SPEEDS = [0.5, 1, 2, 4, 8];   // 与 GameReplayManager.speedArr 一致
  // Blender 5.3.1 建模渲染的插件 Logo v8「回放归档 → 视频导出」（128×128 透明底 PNG：黑曜石底座 + 三层本地录像归档卡 + 钛铬出口环 + 齿孔极光胶片箭头 + VIDEO 黑铬铭牌；见 工作区/录像格式/logo_v8/）
  var LOGO_URL = 'data:image/png;base64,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';
  // 预计大小系数：WebCodecs H.264 编码器 VBR 实测平均码率约为目标码率的 0.89（2026-12-24 实测 12.4 MB / 预估 13.4 MB，std·4×）。
  var EST_FACTOR = 0.89;

  var state = {
    busy: false,
    cancel: false,
    phase: 'idle',               // idle | preparing | rendering | mixing | muxing | done | error
    phaseText: '',
    progress: 0,
    progressDetail: '',
    lastResult: null,
    lastError: null,
    lastErrorStack: '',
    lobbyKids: null,
    lobbySig: '',
    idleSig: '',
    matchSig: ''
  };

  var ui = {
    ready: false,
    loading: false,
    loadError: '',
    records: [],                 // 当前选单的视图模型数组
    recordsByTab: { recent: [], keep: [] },   // recent=最近 30 局战绩；keep=收藏对局
    tab: 'recent',               // recent | keep
    selectedId: null,
    selBuf: null,                // 选中录像的 ArrayBuffer
    selInfo: null,               // { rec, vm, head, seatLabel }
    quality: 'high',
    speed: 1,
    audio: true,
    fps: 30,
    format: DEFAULT_FORMAT,     // mp4 | avi | mov
    codecPref: 'auto',          // auto | avc | vp9
    audioKbps: DEFAULT_AUDIO_KBPS,
    tailSec: DEFAULT_TAIL_SEC,
    view: 'main',               // main | settings
    collapsed: false,
    hidden: false,
    renderMode: 'background',   // background | live（当前窗口实时渲染）
    codecLabel: ''
  };
  ui.recordsByTab.recent = ui.records;
  // 面板布局与状态持久化（位置 / 收起 / 隐藏）
  // v3.4.2：布局偏好升到 v2，升级后首次加载统一落在右下角（初始位置）；v1 仅迁移非位置选项，之后拖动仍持久化在 v2。
  var UI_PREF_KEY = 'sgs_mp4_ui_pref_v2';
  var UI_PREF_LEGACY_KEY = 'sgs_mp4_ui_pref_v1';
  function loadUiPref() {
    try {
      var raw = localStorage.getItem(UI_PREF_KEY);
      var legacy = false;
      if (!raw) { raw = localStorage.getItem(UI_PREF_LEGACY_KEY); legacy = !!raw; }
      var p = JSON.parse(raw || '{}');
      if (!p || typeof p !== 'object') return;
      if (typeof p.collapsed === 'boolean') ui.collapsed = p.collapsed;
      if (typeof p.hidden === 'boolean') ui.hidden = p.hidden;
      if (p.renderMode === 'live' || p.renderMode === 'background') ui.renderMode = p.renderMode;
      if (p.tab === 'recent' || p.tab === 'keep') ui.tab = p.tab;
      if (p.quality && QUALITY[p.quality]) ui.quality = p.quality;
      if (SPEEDS.indexOf(Number(p.speed)) >= 0) ui.speed = Number(p.speed);
      if (typeof p.audio === 'boolean') ui.audio = p.audio;
      if (FPS_OPTIONS.indexOf(Number(p.fps)) >= 0) ui.fps = normalizeFps(p.fps);
      if (p.format === 'mp4' || p.format === 'avi' || p.format === 'mov') ui.format = p.format;
      if (p.codecPref === 'auto' || p.codecPref === 'avc' || p.codecPref === 'vp9') ui.codecPref = p.codecPref;
      var fmtPref = formatInfo(ui.format);
      if (ui.codecPref === 'avc' && !fmtPref.canAvc) ui.codecPref = 'auto';
      if (ui.codecPref === 'vp9' && !fmtPref.canVp9) ui.codecPref = 'auto';
      if (AUDIO_KBPS_OPTIONS.indexOf(Number(p.audioKbps)) >= 0) ui.audioKbps = Number(p.audioKbps);
      if (TAIL_OPTIONS.indexOf(Number(p.tailSec)) >= 0) ui.tailSec = Number(p.tailSec);
      if (!legacy) {
        if ((p.ax === 'left' || p.ax === 'right') && (p.ay === 'top' || p.ay === 'bottom') &&
            typeof p.ox === 'number' && typeof p.oy === 'number' && isFinite(p.ox) && isFinite(p.oy)) {
          ui.ax = p.ax; ui.ay = p.ay; ui.ox = p.ox; ui.oy = p.oy;
        }
        if (typeof p.x === 'number' && typeof p.y === 'number' && isFinite(p.x) && isFinite(p.y)) { ui.px = p.x; ui.py = p.y; }
      }
    } catch (e) { /* ignore */ }
  }
  function saveUiPref() {
    try {
      var p = {
        collapsed: !!ui.collapsed, hidden: !!ui.hidden, renderMode: ui.renderMode, tab: ui.tab, layout: 2,
        quality: ui.quality, speed: ui.speed, audio: !!ui.audio,
        fps: normalizeFps(ui.fps), format: normalizeFormat(ui.format), codecPref: ui.codecPref,
        audioKbps: ui.audioKbps, tailSec: ui.tailSec
      };
      if (ui.ax && ui.ay) { p.ax = ui.ax; p.ay = ui.ay; p.ox = Math.round(ui.ox); p.oy = Math.round(ui.oy); }
      else if (typeof ui.px === 'number' && typeof ui.py === 'number') { p.x = Math.round(ui.px); p.y = Math.round(ui.py); }
      localStorage.setItem(UI_PREF_KEY, JSON.stringify(p));
    } catch (e) { /* ignore */ }
  }

  // ================================================================ 基础工具
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  // v1.3 不受隐藏标签页定时器节流影响的等待：隐藏页的 setTimeout 最慢被节流到每分钟执行一次（Chrome 深度节流），
  // 用 setTimeout 做轮询会让“引擎载入 / 进入回放场景 / 退出旧场景”的检查停摆而误报超时；隐藏态改用 MessageChannel 计时。
  function waitTick(ms) {
    var d = Math.max(1, Number(ms) || 1);
    if (!isPageHidden()) return new Promise(function (r) { setTimeout(r, d); });
    return new Promise(function (resolve) {
      var mc = null, t0 = performance.now(), cap = Math.min(d, 15);
      function loop() {
        if (performance.now() - t0 >= cap) { try { mc.port1.close(); } catch (e1) { /* ignore */ } resolve(); return; }
        try { mc.port2.postMessage(0); } catch (e2) { try { mc.port1.close(); } catch (e3) { /* ignore */ } resolve(); }
      }
      try { mc = new MessageChannel(); mc.port1.onmessage = loop; mc.port2.postMessage(0); }
      catch (e0) { setTimeout(resolve, d); }
    });
  }
  function isPageHidden() {
    try { return document.visibilityState === 'hidden'; } catch (e) { return false; }
  }
  // v1.2 空白帧检测：把画布按 64×30 采样，RGB 全通道 ≤6 视为纯黑（纯黑帧编码后为 Y=16 的恒定帧）
  var blankProbeCanvas = null, blankProbeCtx = null;
  function isBlankCanvas(cv) {
    try {
      if (!blankProbeCtx) {
        blankProbeCanvas = document.createElement('canvas');
        blankProbeCanvas.width = 64; blankProbeCanvas.height = 30;
        blankProbeCtx = blankProbeCanvas.getContext('2d', { willReadFrequently: true });
      }
      if (!blankProbeCtx) return false;
      blankProbeCtx.drawImage(cv, 0, 0, 64, 30);
      var d = blankProbeCtx.getImageData(0, 0, 64, 30).data;
      for (var i = 0; i < d.length; i += 4) {
        if (d[i] > 6 || d[i + 1] > 6 || d[i + 2] > 6) return false;
      }
      return true;
    } catch (e) { return false; }
  }
  // 不受后台标签页定时器节流影响的让出：MessageChannel 属于任务调度而非 setTimeout
  function yieldTask() {
    return new Promise(function (resolve) {
      try {
        var mc = new MessageChannel();
        mc.port1.onmessage = function () { try { mc.port1.close(); } catch (e) { /* ignore */ } resolve(); };
        mc.port2.postMessage(0);
      } catch (e) { setTimeout(resolve, 0); }
    });
  }
  // 记录用户最近一次操作时间：后台渲染据此判断「边玩边导」还是「挂机导出」
  var lastUserInputAt = 0;
  try {
    var __sgsMarkInput = function () { lastUserInputAt = performance.now(); };
    ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) {
      window.addEventListener(ev, __sgsMarkInput, { passive: true, capture: true });
    });
  } catch (eInput) { /* ignore */ }

  // 后台渲染节拍器（v3.4.0）：
  //   用户正在操作页面（最近 2 秒内有输入）时，把单帧步进周期拉长到「单帧耗时 / 0.45」，
  //   保证后台渲染最多占用主线程约 45%，剩余时间留给主页面游戏与界面响应；
  //   用户没有操作或页面切到后台时，每帧只让出一个显示帧，尽快导出完成。
  function createBackgroundPacer() {
    var stepStart = 0;
    var idleWork = 0;
    function pageHidden() { return isPageHidden(); }
    function nextFrame(timeoutMs) {
      return new Promise(function (resolve) {
        var done = false;
        function fin() { if (done) return; done = true; resolve(); }
        try { window.requestAnimationFrame(fin); } catch (e) { setTimeout(fin, 4); }
        setTimeout(fin, timeoutMs || 70);
      });
    }
    return {
      begin: function () { stepStart = performance.now(); },
      end: async function (costMs) {
        var cost = Math.max(0.5, Number(costMs) || 0.5);
        // 浏览器最小化 / 切到后台时 rAF 停止、setTimeout 会被节流到 1 秒：虚拟时钟步进本身不等显示帧，
        // 这里用不受节流的 MessageChannel 让出任务队列，保证隐藏态下仍按连续帧时间戳快速渲染完。
        if (pageHidden()) {
          // 隐藏态没有界面需要响应：累计约 32ms 步进工作再让出一次（编码队列积压时由 encodeQueueSize 循环负责让出），
          // 避免每帧 MessageChannel 切换开销把最小化导出拖慢。
          idleWork += cost;
          if (idleWork >= 32) { idleWork = 0; await yieldTask(); }
          return;
        }
        var active = (performance.now() - lastUserInputAt) < 2000;
        if (!active) {
          // 挂机导出：累计约 8ms 步进工作后只让出一次任务队列（每帧让出一次 MessageChannel 的任务切换开销约 10ms，
          // 会把 1235 帧的离线步进从 6 秒拖到 17 秒）；用户一旦有输入，下一帧立即切回逐帧让出的活跃节拍
          idleWork += cost;
          if (idleWork >= 8) { idleWork = 0; await yieldTask(); }
          return;
        }
        idleWork = 0;
        var period = Math.min(120, Math.max(1000 / 60, cost / 0.45));
        var guard = performance.now() + 450;
        for (var i = 0; i < 8; i++) {
          await nextFrame(70);
          if (pageHidden()) break;
          if (performance.now() - stepStart >= period - 1) break;
          if (performance.now() > guard) break;
        }
      }
    };
  }
  function realNow() { return (window.__sgsRealDateNow || Date.now)(); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function errText(e) { return (e && e.message) ? e.message : String(e); }
  function decodeUtf8(u8) { try { return new TextDecoder('utf-8').decode(u8); } catch (e) { var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return s; } }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtClock(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return pad2(m) + ':' + pad2(s);
  }
  function fmtSize(bytes) {
    if (bytes >= 1000000000) return (bytes / 1000000000).toFixed(2) + ' GB';
    if (bytes >= 1000000) return (bytes / 1000000).toFixed(1) + ' MB';
    return Math.max(1, Math.round(bytes / 1000)) + ' KB';
  }
  function safeName(s) { return String(s || '').replace(/[\\/:*?"<>|\s]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60); }
  async function waitFor(fn, timeoutMs, errMsg, step) {
    var t0 = performance.now();
    while (performance.now() - t0 < timeoutMs) {
      var v = false;
      try { v = fn(); } catch (e) { v = false; }
      if (v) return v;
      await waitTick(step || 100);
    }
    throw new Error(errMsg || '等待超时');
  }

  // ================================================================ 页面对象访问
  function sgs() { try { return (typeof window.Sgs === 'function') ? window.Sgs : null; } catch (e) { return null; } }
  // v1.5：管理器实例的兜底回收。installHooks 靠 setInterval 轮询安装（隐藏标签页定时器会被浏览器节流，可能晚于官方注册），
  // 一旦错过 GameReplayManager 在 LoginScene 构造时的注册，__SGS_RM2__ 就缺项。官方所有协议监听都登记在 WBMgr 实例的
  // _events 表里（Laya.EventDispatcher.on 存入 Handler{caller, method}，单条为对象、多条为数组），按 caller 形状即可回收：
  //   caller 含 reqGetVideoData / onRespGetVideoData → 官方 GameReplayManager 单例；
  //   caller 含 ReqGetNewGameRecord + GetRecordDataByUserID → 官方 ZhanJiManager 单例。
  // WBMgr 实例优先取 __SGS_WB__，缺失时走官方访问器 zj.proxy（ManagerBase.get proxy 即 WBMgr.GetInstance()）。
  function recoverMgrsFromNet() {
    try {
      var wb = window.__SGS_WB__ || null;
      if (!wb) {
        var z0 = window.__SGS_ZJ__ || null;
        if (z0) { try { wb = z0.proxy || null; } catch (e0) { wb = null; } }
        if (wb) window.__SGS_WB__ = wb;
      }
      if (!wb) return;
      var ev = wb._events;
      if (!ev || typeof ev !== 'object') return;
      var keys = Object.keys(ev);
      for (var i = 0; i < keys.length; i++) {
        var h = null;
        try { h = ev[keys[i]]; } catch (eK) { continue; }
        if (!h || typeof h !== 'object') continue;
        var list = Array.isArray(h) ? h : [h];
        for (var j = 0; j < list.length; j++) {
          var one = list[j];
          if (!one || typeof one !== 'object') continue;
          var c = one.caller;
          if (!c || typeof c !== 'object') continue;
          try {
            if (!window.__SGS_RM2__ && (typeof c.reqGetVideoData === 'function' || typeof c.onRespGetVideoData === 'function')) window.__SGS_RM2__ = c;
          } catch (e1) { /* ignore */ }
          try {
            if (!window.__SGS_ZJ__ && typeof c.ReqGetNewGameRecord === 'function' && typeof c.GetRecordDataByUserID === 'function') window.__SGS_ZJ__ = c;
          } catch (e2) { /* ignore */ }
        }
      }
    } catch (e) { /* ignore */ }
  }
  function rmMgr() {
    try {
      var r = window.__SGS_MP4_RM__ || window.__SGS_RM2__ || null;
      if (r) return r;
      recoverMgrsFromNet();
      return window.__SGS_MP4_RM__ || window.__SGS_RM2__ || null;
    } catch (e) { return null; }
  }
  function zjMgr() {
    try {
      var z = window.__SGS_ZJ__ || null;
      if (z) return z;
      recoverMgrsFromNet();
      return window.__SGS_ZJ__ || null;
    } catch (e) { return null; }
  }
  function wbMgr() {
    try {
      var w = window.__SGS_WB__ || null;
      if (w) return w;
      var z = zjMgr();
      if (z) { try { w = z.proxy || null; } catch (e0) { w = null; } if (w) window.__SGS_WB__ = w; }
      return w;
    } catch (e) { return null; }
  }
  // 游戏运行时的 GeneralConfiger 实例（由 installHooks 在 EventDispatcher.prototype.on 处捕获）：
  // 其 GetGeneralByID(id).GeneralFullNameText 就是官方全名（NamePrefix.join('') + GeneralName），
  // 与线上配置同步，后续新增/改名武将无需更新插件即可正确显示。
  function gcMgr() { try { return window.__SGS_GC__ || null; } catch (e) { return null; } }
  function generalNameOf(gid) {
    var key = String(gid == null ? '' : gid);
    if (!key || key === '0' || key === 'undefined' || key === 'null') return '未知武将';
    try {
      var gc = gcMgr();
      if (gc && typeof gc.GetGeneralByID === 'function') {
        var vo = gc.GetGeneralByID(Number(gid));
        if (vo) {
          var raw = String(vo.generalName || vo.general_name || '').trim();
          var full = String(vo.GeneralFullNameText || '').trim();
          // 仅当基础名为实质内容时采用（排除只由前缀拼出的残缺名，如「界」「谋」「SP」）
          if (raw && full) return full;
        }
      }
    } catch (e) { /* ignore */ }
    var sn = (DATA.generals || {})[key];
    if (sn) return sn;
    return '未知武将';
  }
  // 官方武将头像（联网实时读取，不落本地存储）：与游戏内一致
  //   res/assets/runtime/general/head/<Resource>.png
  // Resource 取自本局使用的皮肤（characterSkins[0] → GeneralSkinInfoConfig.Resource），
  // 没有皮肤信息时退回该武将经典形象的 Resource（data.js 的 genHead）。
  function resBase() {
    try {
      var p = location.pathname || '';
      var i = p.toLowerCase().indexOf('/pc/');
      if (i >= 0) return location.origin + p.slice(0, i + 4);
      return location.origin + '/10/pc/';
    } catch (e) { return 'https://web.sanguosha.com/10/pc/'; }
  }
  // 头像资源文件名候选：与官方战绩条目一致（GeneralID → SkinResource，GeneralSkinID → 皮肤 Resource）。
  // 先取该条战绩实际使用的皮肤资源；皮肤缺省（characterSkins 为 0）或皮肤资源不可用时，回退到
  // 官方经典形象头像（GenHead，来自 GeneralSkinInfoConfig 中 SkinGradeType=1 的皮肤 Resource）。
  function headResList(vm) {
    var raw = vm.raw || {};
    var gid = String(vm.generalId != null ? vm.generalId : (raw.usingCharacters && raw.usingCharacters[0]) || '');
    var skins = raw.characterSkins || [];
    var out = [];
    function addRes(r) {
      var s = (r == null) ? '' : String(r);
      if (!s || s === '0' || s === 'undefined') return;
      if (out.indexOf(s) < 0) out.push(s);
    }
    var sid = skins.length ? String(skins[0] == null ? '' : skins[0]) : '';
    if (sid && sid !== '0') {
      addRes((DATA.skinRes || {})[sid]);
      if (sid === String(Number(sid))) addRes(sid);
    }
    // 体验/测试武将（如 星太史慈·体验 53004）：专用头像资源可能未上线，回退到同名正式武将的经典形象头像
    addRes((DATA.genTestHead || {})[gid]);
    addRes((DATA.genHead || {})[gid]);
    return out;
  }
  function headUrlsOf(vm) {
    try {
      var list = headResList(vm), out = [], base = resBase() + 'res/assets/runtime/general/head/';
      for (var i = 0; i < list.length; i++) out.push(base + encodeURIComponent(list[i]) + '.png');
      return out;
    } catch (e) { return []; }
  }
  function headUrlOf(vm) {
    var u = headUrlsOf(vm);
    return u.length ? u[0] : '';
  }
  function headFallbackUrlOf(vm) {
    var u = headUrlsOf(vm);
    return u.length > 1 ? u.slice(1).join('|') : '';
  }

  function pickCanvas() {
    var c = document.getElementById('layaCanvas');
    if (c && c.width >= 640 && c.height >= 360) return c;
    var best = null, bestArea = 0;
    var list = document.querySelectorAll('canvas');
    for (var i = 0; i < list.length; i++) {
      var x = list[i];
      if (!x.isConnected || x.width < 640 || x.height < 360) continue;
      var cs = window.getComputedStyle(x);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      var area = x.width * x.height;
      if (area > bestArea) { best = x; bestArea = area; }
    }
    return best;
  }

  function gameReady() {
    var S = sgs();
    if (!S || typeof S.PlayLocalRecord !== 'function') return false;
    if (!S.preloaded || !S.parseConfiged) return false;
    return !!pickCanvas();
  }

  // v1.4：当前窗口“我的账号 uid”。多账号共用同一浏览器配置时，localStorage 会同时保留多个 <uid>lastLoginTime 键，
  // 按键枚举取第一个会让所有窗口都读到同一个账号；这里优先向当前窗口官方代码取其内存中的 UserData.Self.ClientId：
  // 官方 ZhanJiManager.GetIsRecordKeepedByGameID 固定以 UserData.Self.ClientId 调用 userRecordData.getNumberKey，
  // 临时包住该实例方法调用一次只读接口，取官方自己传入的值后立即还原（不改任何战绩状态）。
  function selfUidFromGame() {
    try {
      var zj = zjMgr();
      if (!zj || typeof zj.GetIsRecordKeepedByGameID !== 'function') return 0;
      var store = zj.userRecordData;
      if (!store || typeof store.getNumberKey !== 'function') return 0;
      var orig = store.getNumberKey, got = 0;
      store.getNumberKey = function (k) {
        var n = Number(k) || 0;
        if (n > 0 && !got) got = n;
        return orig.apply(this, arguments);
      };
      try { zj.GetIsRecordKeepedByGameID(-1); } catch (eCall) { /* ignore */ } finally { store.getNumberKey = orig; }
      return got;
    } catch (e) { return 0; }
  }
  function userId() {
    var live = selfUidFromGame();
    if (live > 0) return live;
    try {
      var keys = Object.keys(localStorage);
      var k = keys.filter(function (x) { return /lastLoginTime$/.test(x); })[0];
      if (k) { var n = Number(k.replace(/\D/g, '')); if (n > 0) return n; }
      for (var i = 0; i < keys.length; i++) {
        var m = /^(\d{12,})/.exec(keys[i]);
        if (m) return Number(m[1]);
      }
    } catch (e) { /* ignore */ }
    return 0;
  }

  function snapshotKids() {
    try {
      var st = window.Laya.stage; var a = [];
      for (var i = 0; i < st.numChildren; i++) a.push(st.getChildAt(i));
      return a;
    } catch (e) { return null; }
  }
  function kidsEqual(a, b) {
    if (!a || !b || a.length === 0 || a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  // 场景签名：stage 各子节点的构造函数名拼接。回到大厅后对象会重建，不能用引用比较。
  function sceneSigOf(k) {
    if (!k) return '';
    try {
      var s = [];
      for (var i = 0; i < k.length; i++) s.push((k[i] && k[i].constructor && k[i].constructor.name) || '?');
      return s.join('|');
    } catch (e) { return ''; }
  }
  function snapshotSig() { return sceneSigOf(snapshotKids()); }
  // SceneLayer 下当前场景的构造函数名（大厅 / 模式大厅 / TableGameScene 等）
  function sceneLayerName() {
    var k = snapshotKids() || [];
    for (var i = 0; i < k.length; i++) {
      var c = k[i];
      var nm = (c && c.constructor && c.constructor.name) || '';
      if (nm === 'SceneLayer' || nm === 'WindowLayer') {
        try {
          for (var j = 0; j < (c.numChildren || 0); j++) {
            var x = c.getChildAt(j);
            var cn = (x && x.constructor && x.constructor.name) || '';
            if (cn === 'TableGameScene') return cn;
          }
        } catch (e) { /* ignore */ }
      }
    }
    return '';
  }
  function inTableScene() { return sceneLayerName() === 'TableGameScene'; }
  // SceneLayer 当前挂载的类名（YJModeScene / HallScene / ModeScene / TableGameScene 等）
  function currentSceneName() {
    var k = snapshotKids() || [];
    for (var i = 0; i < k.length; i++) {
      var c = k[i];
      var nm = (c && c.constructor && c.constructor.name) || '';
      if (nm === 'SceneLayer' || nm === 'WindowLayer') {
        try {
          for (var j = 0; j < (c.numChildren || 0); j++) {
            var x = c.getChildAt(j);
            var cn = (x && x.constructor && x.constructor.name) || '';
            if (cn) return cn;
          }
        } catch (e) { /* ignore */ }
      }
    }
    return '';
  }
  // 画面缩略指纹（16×9 灰度均值差）：用于剔除重复导出时开局残留的上一局结尾画面
  var thumbCv = null, thumbCtx = null;
  function thumbOf(cv) {
    if (!thumbCv) {
      thumbCv = document.createElement('canvas'); thumbCv.width = 16; thumbCv.height = 9;
      thumbCtx = thumbCv.getContext('2d', { willReadFrequently: true });
    }
    thumbCtx.drawImage(cv, 0, 0, 16, 9);
    return thumbCtx.getImageData(0, 0, 16, 9).data;
  }
  function thumbDiff(a, b) {
    if (!a || !b) return 999;
    var n = Math.min(a.length, b.length), s = 0;
    for (var i = 0; i < n; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    return s / Math.max(1, n / 4) / 3;
  }

  // 在 stage 节点树里寻找对局场景对象（带 confirmQuitReplay 方法，内部会调 GameContext.LeaveGameScene）
  function findSceneExit() {
    var seen = 0;
    function visit(node, depth) {
      if (!node || depth > 16) return null;
      seen++;
      if (seen > 20000) return null;
      try {
        if (typeof node.confirmQuitReplay === 'function') return node;
        var n = node.numChildren || 0;
        for (var i = 0; i < n; i++) {
          var r = visit(node.getChildAt(i), depth + 1);
          if (r) return r;
        }
      } catch (e) { /* ignore */ }
      return null;
    }
    var k = snapshotKids() || [];
    for (var i = 0; i < k.length; i++) {
      var r = visit(k[i], 0);
      if (r) return r;
    }
    return null;
  }

  function inLobby() {
    var rm = null;
    try { rm = rmMgr(); } catch (e) { /* ignore */ }
    if (rm && (rm.replayStatus === 1 || rm.isReplaying)) return false;
    // 优先按 SceneLayer 当前场景判定：回到大厅后 stage 会多出 BackgroundLayer 等节点，签名不再稳定
    var cur = currentSceneName();
    if (cur) {
      if (cur === 'TableGameScene' || cur === 'TavernChessGameScene') return false;
      return true;
    }
    var sig = snapshotSig();
    if (state.matchSig && sig === state.matchSig) return false;
    if (state.lobbySig && sig === state.lobbySig) return true;
    if (state.idleSig && sig === state.idleSig) return true;
    // 兜底：没有对局场景的退出入口、回放也未在播放，视作已回到大厅
    try {
      if (!rm || rm.replayStatus === 0) {
        if (!findSceneExit()) return true;
      }
    } catch (e2) { /* ignore */ }
    return false;
  }
  function leaveGame() {
    try {
      var ex = findSceneExit();
      if (ex) {
        state.leaveInfo = { by: 'confirmQuitReplay', cls: (ex.constructor && ex.constructor.name) || '?' };
        ex.confirmQuitReplay();
        return true;
      }
    } catch (e) { state.leaveInfo = { err: errText(e) }; }
    try { var r = rmMgr(); if (r && r.ClearReplay) r.ClearReplay(); } catch (e2) { /* ignore */ }
    state.leaveInfo = state.leaveInfo || { by: 'clearReplayOnly' };
    return false;
  }
  async function waitLobby(timeoutMs) {
    try {
      await waitFor(function () { return inLobby(); }, timeoutMs || 9000, 'lobby', 150);
      return true;
    } catch (e) { return false; }
  }

  // ================================================================ 挂钩安装（document_start）
  // 1) Laya.Timer.prototype.loop 的调用者里带 replayStatus 的对象 = GameReplayManager；
  // 2) Laya.EventDispatcher.prototype.on 的 caller 里识别 ZhanJiManager / GameReplayManager / WBMgr；
  // 3) Laya.SoundManager.playSound 包装，回放步进期间把声音事件记入 audioRec。
  var audioRec = { active: false, vt0: 0, events: [], seq: 0, busy: false };

  function installSoundHook() {
    if (window.__SGS_SND_HOOK__) return true;
    var L = window.Laya;
    var SM = L && L.SoundManager;
    if (!SM || typeof SM.playSound !== 'function') return false;
    var orig = SM.playSound;
    SM.playSound = function (url, loops, complete, soundClass, offset) {
      var rec = audioRec;
      var tracking = rec.active && !rec.busy;
      var ch = null;
      try {
        ch = orig.apply(this, arguments);
      } finally {
        // 注意：后台渲染运行在隐藏 iframe 内，静音只作用于 iframe 的那一份 Laya.SoundManager；
        // 主页面必须保持原有声音，不能在这里把主页面的播放通道音量清零（v3.2.2 曾因此让用户游戏页失声）。
        if (tracking) {
          rec.busy = true;
          try {
            var abs = (ch && ch.url) ? ch.url : String(url);
            var vol = (ch && typeof ch.volume === 'number') ? ch.volume : 1;
            var lp = (typeof loops === 'number') ? loops : 1;
            if (abs && abs !== 'undefined') {
              rec.events.push({ kind: 'play', t: Math.max(0, window.__vt - rec.vt0), url: abs, vol: clamp(vol, 0, 1.5), loops: lp });
              if (ch && typeof ch.stop === 'function' && !ch.__sgsStopHooked) {
                ch.__sgsStopHooked = true;
                try { Object.defineProperty(ch, '__sgsStopHooked', { value: true, writable: false, configurable: true, enumerable: false }); } catch (e2) { /* ignore */ }
                var oStop = ch.stop;
                var chUrl = abs;
                ch.stop = function () {
                  if (audioRec.active) {
                    audioRec.events.push({ kind: 'stop', t: Math.max(0, window.__vt - audioRec.vt0), url: chUrl });
                  }
                  return oStop.apply(ch, arguments);
                };
              }
            }
          } catch (e) { /* ignore */ }
          rec.busy = false;
        }
      }
      return ch;
    };
    window.__SGS_SND_HOOK__ = true;
    return true;
  }

  (function installHooks() {
    if (window.__SGS_MP4_RM_HOOK__) return;
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var L = window.Laya;
      var TP = L && L.Timer && L.Timer.prototype;
      var ED = L && L.EventDispatcher && L.EventDispatcher.prototype;
      var ok = true;
      if (!TP || typeof TP.loop !== 'function') ok = false;
      if (!ED || typeof ED.on !== 'function') ok = false;
      if (!ok) {
        if (tries > 9000) clearInterval(timer);
        return;
      }
      try {
        var origLoop = TP.loop;
        TP.loop = function (delay, caller, method) {
          try {
            if (caller && typeof caller.replayStatus === 'number' &&
                typeof caller.onTimer === 'function' && typeof caller.StartReplay === 'function') {
              window.__SGS_MP4_RM__ = caller;
            }
          } catch (e) { /* ignore */ }
          return origLoop.apply(this, arguments);
        };
        var origOn = ED.on;
        ED.on = function (type, caller, listener, args) {
          try {
            if (caller && typeof caller === 'object') {
              if (typeof caller.ReqGetNewGameRecord === 'function' && typeof caller.GetRecordDataByUserID === 'function') {
                window.__SGS_ZJ__ = caller;
              }
              if (typeof caller.reqGetVideoData === 'function' || typeof caller.onRespGetVideoData === 'function') {
                window.__SGS_RM2__ = caller;
              }
            }
            if (this && typeof this.SendProto === 'function' && typeof this.GetArrayBufferByPbObj === 'function') {
              window.__SGS_WB__ = this;
            }
            if (this && typeof this === 'object' && this.configName === 'GameGeneralConfig_json' && typeof this.GetGeneralByID === 'function') {
              window.__SGS_GC__ = this;
            }
          } catch (e) { /* ignore */ }
          return origOn.apply(this, arguments);
        };
        window.__SGS_MP4_RM_HOOK__ = true;
      } catch (e) { /* ignore */ }
      if (installSoundHook()) clearInterval(timer);
      else if (tries > 9000) clearInterval(timer);
    }, 10);
  })();

  // ================================================================ .sgs 文件头解析
  // 字段顺序与网页版 ReplayHeadInfo.Read 一致（小端）：
  // mark(u32) isEncrypt(u8) startStamp(u32) gameId(u32) version(UTF16) author(UTF16)
  // vipLevel(u32) serverId(u32) modeId(u32) startRecordStamp(u32) isView(u8) isMatch(u8)
  // clientType(u32) mvpSeatID(u32) reserved(u32) tableInfoLen(u32) tableInfo[...]
  // 若 clientType 为 SERVER(2)/HIGH_LIGHT(3)：keyFrameStr(UTF32) totalTime(u32) highLightStr(UTF32)
  function parseHead(buf) {
    if (!buf || buf.byteLength < 64) throw new Error('文件过小，不是有效的 .sgs 录像');
    var dv = new DataView(buf), p = 0;
    function u32() { var v = dv.getUint32(p, true); p += 4; return v; }
    function u8() { return dv.getUint8(p++); }
    function utf16() { var n = dv.getUint16(p, true); p += 2; var s = decodeUtf8(new Uint8Array(buf, p, n)); p += n; return s; }
    function utf32() { var n = dv.getUint32(p, true); p += 4; var s = decodeUtf8(new Uint8Array(buf, p, n)); p += n; return s; }

    var mark = u32();
    if (mark !== MAGIC) throw new Error('不是有效的 .sgs 录像（缺少 sgsz 文件头）');
    var info = {};
    info.isEncrypt = u8();
    info.startStamp = u32();
    info.gameId = u32();
    info.version = utf16();
    info.author = utf16();
    info.vipLevel = u32();
    info.serverId = u32();
    info.modeId = u32();
    info.startRecordStamp = u32();
    info.isView = u8();
    info.isMatch = u8();
    info.clientType = u32();
    info.mvpSeatID = u32();
    u32();                                  // 保留字段
    var tbLen = u32();
    info.tableOffset = p;
    info.tableLen = tbLen;
    p += tbLen;                             // gamedef.ReplayTableInfo
    info.totalTime = 0;
    info.keyframes = [];
    if (info.clientType === 2 || info.clientType === 3) {
      var ks = utf32();
      info.keyframes = ks.split(';').filter(Boolean).map(function (x) {
        var a = x.split('|');
        return { offset: Number(a[0]) || 0, time: Number(a[1]) || 0 };
      });
      info.totalTime = u32();
      info.highlights = utf32();
    }
    info.recordOffset = p;                   // 记录区起点：后续逐条记录为 startTime(u32) tag(u32) pid(u32) len(u32) + msg
    return info;
  }

  // v1.2：录像头没有 totalTime（clientType 为 PC/MOBILE 等本地录制）时，扫描记录区取最后一条记录的 startTime。
  // 记录格式 startTime(u32) tag(u32) pid(u32) len(u32) + msg；MOBILE(1) 的 startTime 为毫秒，其余按秒处理
  // （与 GameReplayManager.checkAndPlayNext 的换算一致）。
  function scanReplayTotalMs(buf, head) {
    try {
      if (!buf || !head || typeof head.recordOffset !== 'number' || head.isEncrypt) return 0;
      var dv = new DataView(buf), p = head.recordOffset, last = 0, n = 0, L = buf.byteLength;
      while (p + 16 <= L) {
        var st = dv.getUint32(p, true), ln = dv.getUint32(p + 12, true);
        p += 16;
        if (ln > L - p) break;
        p += ln; last = st; n++;
      }
      if (!n || !(last > 0)) return 0;
      var ct = Number(head.clientType) || 0;
      return Math.max(0, (ct === 1 || last > 100000) ? last : last * 1000);
    } catch (eScanT) { return 0; }
  }
  function replayTotalMs(head, buf) {
    var ms = Math.max(0, (Number(head && head.totalTime) || 0) * 1000);
    return ms > 0 ? ms : scanReplayTotalMs(buf, head);
  }

  // 解码 tableInfo 的座位表：返回 { seats:[{seatId,userId,nickname,isRobot}], modeId }
  function decodeTableInfo(buf, head) {
    try {
      var wb = wbMgr();
      if (!wb || !wb.root || typeof wb.root.lookupType !== 'function') return null;
      var T = wb.root.lookupType('gamedef.ReplayTableInfo');
      var msg = T.decode(new Uint8Array(buf, head.tableOffset, head.tableLen));
      var list = msg.seatInfo || [];
      var seats = [];
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        seats.push({
          seatId: (typeof s.seatId === 'number') ? s.seatId : 0,
          userId: String(s.userId || ''),
          nickname: s.nickname || '',
          isRobot: !!s.isRobot
        });
      }
      return { seats: seats, modeId: msg.modeId || 0 };
    } catch (e) { return null; }
  }

  // ================================================================ 战绩列表
  async function fetchRecords() {
    var zj = zjMgr();
    if (!zj) throw new Error('战绩模块尚未就绪');
    var uid = userId();
    if (!uid) throw new Error('无法识别登录账号');
    var prev = null;
    try { prev = zj.GetRecordDataByUserID(uid); } catch (e) { prev = null; }
    try { zj.ReqGetNewGameRecord(uid); } catch (e) { throw new Error('请求战绩失败：' + errText(e)); }
    var data = null;
    var t0 = performance.now();
    while (performance.now() - t0 < 8000) {
      await sleep(200);
      var d = null;
      try { d = zj.GetRecordDataByUserID(uid); } catch (e2) { d = null; }
      if (d && d !== prev) { data = d; break; }
      if (d && !prev) { data = d; break; }
    }
    if (!data) {
      try { data = zj.GetRecordDataByUserID(uid); } catch (e3) { data = null; }
    }
    if (!data) throw new Error('未获取到战绩数据');
    // 服务端返回顺序不固定：按开局时间倒序（新 → 旧），同一时间戳再按 gameID 稳定排序
    function sortList(arr) {
      var list = (arr || []).slice();
      list.sort(function (a, b) {
        var ta = Number(a && a.gameStartTime) || 0, tb = Number(b && b.gameStartTime) || 0;
        if (tb !== ta) return tb - ta;
        var ga = String((a && a.gameID) || ''), gb = String((b && b.gameID) || '');
        return ga < gb ? -1 : (ga > gb ? 1 : 0);
      });
      return list;
    }
    // saveRecordList = 最近 30 局战绩；keepRecordList = 用户在游戏内收藏的对局（可能不在最近 30 局内）
    return {
      recent: sortList(data.saveRecordList),
      keep: sortList(data.keepRecordList)
    };
  }

  // 拉取指定战绩的录像字节：reqGetVideoData(gameID, playerId) → downLoadComplete(resp) → fetch(filename)
  function fetchReplayBytes(gameID, playerId) {
    return new Promise(function (resolve, reject) {
      var r = rmMgr();
      if (!r || typeof r.reqGetVideoData !== 'function') return reject(new Error('回放模块尚未就绪'));
      var done = false;
      var hadDC = Object.prototype.hasOwnProperty.call(r, 'downLoadComplete');
      var hadDCS = Object.prototype.hasOwnProperty.call(r, 'downLoadCompleteSave');
      var prevDC = r.downLoadComplete, prevDCS = r.downLoadCompleteSave;
      var timer = setTimeout(function () { finish(new Error('获取录像地址超时')); }, 20000);
      function restore() {
        try {
          if (hadDC) r.downLoadComplete = prevDC; else delete r.downLoadComplete;
          if (hadDCS) r.downLoadCompleteSave = prevDCS; else delete r.downLoadCompleteSave;
        } catch (e) { /* ignore */ }
      }
      function finish(err, buf) {
        if (done) return; done = true;
        clearTimeout(timer); restore();
        if (err) reject(err); else resolve(buf);
      }
      function handle(resp) {
        if (done) return;
        try {
          if (!resp || resp.code !== 0 || !resp.data || !resp.data.filename) {
            return finish(new Error((resp && resp.msg) || '获取录像地址失败'));
          }
          var url = resp.data.filename;
          fetch(url).then(function (res) {
            if (!res.ok) throw new Error('下载录像失败 HTTP ' + res.status);
            return res.arrayBuffer();
          }).then(function (ab) { finish(null, ab); }).catch(function (e) { finish(e); });
        } catch (e) { finish(e); }
      }
      r.downLoadComplete = handle;
      r.downLoadCompleteSave = handle;
      try { r.reqGetVideoData(gameID, playerId); } catch (e) { finish(e); }
    });
  }

  // ================================================================ 战绩视图模型（官方叫法）
  function words() { return DATA.words || {}; }
  function rules() { return DATA.rules || {}; }
  function ruleHas(arr, rule) { return (arr || []).indexOf(rule) >= 0; }

  // 与官方战绩页 getModeResultStr / 身份文案一致（main.min.js）：
  // 斗地主类（RUTFightLandlord 等）里 figure == PlayerSeatFigure.ZhongChen(2) 表示地主，其余为农民
  // （官方代码：result==WIN ? (figure==ZhongChen ? ZHANJI_TIP17「地主胜利」 : ZHANJI_TIP18「农民胜利」)）。
  // RuleType 数值与官方 main.min.js 的 RuleType 枚举一致（不是自定义分组）。
  // 官方 getModeResultStr / GetFigureNamebyRule / MSFIgureType.GetHappyFigureBySeatIndex 的分支：
  //   身份类(RUTShenFenGuiZe=1, RUTShenFenPeak=36, RUTShenFenGeneralTest=58, RUTVideoShenFen=66, RUTShenFenPractice=73)：
  //     figure 1/2/3/4 → 主公/忠臣/反贼/内奸；结果文案 = 身份 + 胜利/失败
  //   斗地主类(RUTFightLandlord=45, RUTSCLFightLord=50, RUTFightLordGeneralTest=60, RUTSCLTeamFightLord=65, RUTVideoFightLandlord=67)：
  //     figure == PlayerSeatFigure.ZhongChen(2) → 地主，其余 → 农民；结果 = 地主/农民 + 胜利/失败
  //   欢乐 2v2 类(RUTHappy=5, RUTHappyPeak=37, RUTHappyGeneralTest=59, RUTVideo2v2=68, RUTHappyPractice=72, RUTSCL2v2=23 等)：
  //     figure 是座位号(FixedViewId 1~4)：1、4 → 先手，2、3 → 后手（官方 MSFIgureType.GetHappyFigureBySeatIndex）
  //   3v3(RUT3V3=3)：figure 1/2 → 暖方，3/4 → 冷方
  //   残局/活动(RUTHappyCanJu=74, RUTActivity=11)：结果文案 = 挑战成功/挑战失败
  var RULE_GROUPS = {
    identity: [1, 36, 58, 66, 73],
    landlord: [45, 50, 60, 65, 67],
    happy: [5, 37, 59, 68, 72, 23, 75, 78, 81, 85],
    team3v3: [3],
    challenge: [74, 11]
  };
  function inGroup(name, rule) { return (RULE_GROUPS[name] || []).indexOf(Number(rule)) >= 0; }
  function identityOf(rule, figure, seatInfo) {
    var W = words();
    figure = Number(figure) || 0;
    if (inGroup('identity', rule)) return W['fig' + figure] || '';
    if (inGroup('landlord', rule)) return figure === 2 ? W.landlord : W.farmer;
    if (inGroup('happy', rule)) {
      // 警惕：欢乐 2v2 的 raw.figure 是座位阵营 Figure（如 2/3 / 5/6），不是座次号！
      // 官方 MSFIgureType.GetHappyFigureBySeatIndex(e) 的入参是 FixedViewId（1~4，1/4 先手，2/3 后手），
      // 必须使用回放引擎校准出的 FixedViewId，否则会把先手 1/4 号位误判成后手。
      var fv = (seatInfo && Number(seatInfo.fixedViewId)) || 0;
      var cnt = (seatInfo && Number(seatInfo.seatCount)) || 0;
      if (fv > 0 && (!cnt || cnt === 4)) {
        if (fv === 1 || fv === 4) return W.happyXian || '先手';
        if (fv === 2 || fv === 3) return W.happyHou || '后手';
      }
      return '';
    }
    if (inGroup('team3v3', rule)) {
      if (figure === 1 || figure === 2) return W.warm || '暖方';
      if (figure === 3 || figure === 4) return W.cool || '冷方';
      return '';
    }
    return '';
  }
  function resultOf(rule, figure, res) {
    var W = words();
    if (res !== 1 && res !== 2) return W.tie || '平局';
    var win = res === 1;
    if (inGroup('landlord', rule)) {
      var isLandlord = Number(figure) === 2;
      return win ? (isLandlord ? W.zhTip17 : W.zhTip18) : (isLandlord ? W.zhTip19 : W.zhTip20);
    }
    if (inGroup('identity', rule)) {
      var nm = W['fig' + (Number(figure) || 0)] || '';
      return nm + (win ? W.win : W.lose);
    }
    if (inGroup('challenge', rule)) {
      return win ? (W.zhTip23 || '挑战成功') : (W.zhTip24 || '挑战失败');
    }
    return win ? (W.win || '胜利') : (W.lose || '失败');
  }
  function buildVM(r) {
    var modeId = r.modeID;
    var mode = (DATA.modes || {})[String(modeId)] || { n: '模式 ' + modeId, r: 0 };
    var rule = mode.r || 0;
    var chars = r.usingCharacters || [];
    var gid = chars.length ? chars[0] : 0;
    var gname = generalNameOf(gid);
    var d = new Date((Number(r.gameStartTime) || 0) * 1000);
    var timeText = pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    var fullTime = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    var identity = inGroup('happy', rule) ? '' : identityOf(rule, r.figure, null);   // 欢乐 2v2 的先后手必须等回放座次校准后再填
    var result = resultOf(rule, r.figure, r.gameResult);
    return {
      raw: r, gameID: String(r.gameID || ''), modeId: modeId, rule: rule, modeName: mode.n || '',
      generalId: gid, generalName: gname, timeText: timeText, fullTime: fullTime,
      identity: identity, result: result, resultCode: r.gameResult, figure: r.figure,
      seatLabel: '', totalTime: 0
    };
  }

  // ================================================================ 状态管理 & 面板渲染
  var dom = {};

  function $(id) { return document.getElementById(id); }
  function setStatus(text, tone) {
    if (!dom.status) return;
    dom.status.textContent = text;
    dom.dot.setAttribute('data-tone', tone || 'idle');
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // 结果区固定高度占位：成功/失败/占位三种状态只换内容，不改变面板高度；显示后重新按边锚点夹取，避免贴底时被撑出视口
  function setResultIdle(text) {
    if (!dom.result) return;
    dom.result.hidden = false;
    dom.result.className = 'sgs-result idle';
    dom.result.textContent = text || '导出完成后在此显示结果';
  }
  function setResultMessage(ok, text) {
    if (!dom.result) return;
    dom.result.hidden = false;
    dom.result.className = 'sgs-result ' + (ok ? 'ok' : 'err');
    dom.result.textContent = text;
    if (dom.relayout) { try { dom.relayout(); } catch (eRl) {} }
  }

  function selectedVM() {
    for (var i = 0; i < ui.records.length; i++) if (ui.records[i].gameID === ui.selectedId) return ui.records[i];
    return null;
  }
  function totalRecordCount() {
    return ui.recordsByTab.recent.length + ui.recordsByTab.keep.length;
  }
  function syncTabUI() {
    var rn = ui.recordsByTab.recent.length, kn = ui.recordsByTab.keep.length;
    if (dom.tabRecentN) dom.tabRecentN.textContent = ui.loading ? '…' : String(rn);
    if (dom.tabKeepN) dom.tabKeepN.textContent = ui.loading ? '…' : String(kn);
    var tabs = document.querySelectorAll('#sgs-mp4-tabs button[data-tab]');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-tab') === ui.tab;
      tabs[i].classList.toggle('on', on);
      tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
  }
  function setTab(tab, persist) {
    if (tab !== 'keep') tab = 'recent';
    if (state.busy || ui.loading || ui.selBusy || ui.tab === tab) return;
    ui.tab = tab;
    ui.records = ui.recordsByTab[tab] || [];
    ui.selectedId = null;
    ui.selInfo = null;
    ui.selBuf = null;
    setResultIdle('导出完成后在此显示结果');
    if (persist !== false) saveUiPref();
    renderList();
    updateControls();
    updateEstimate();
  }

  function estimateInfo() {
    var vm = selectedVM();
    var q = QUALITY[ui.quality] || QUALITY.high;
    var speed = ui.speed || 1;
    var totalSec = 0;
    if (vm && vm.totalTime > 0) totalSec = vm.totalTime;
    var outSec = totalSec > 0 ? Math.max(1, (totalSec + 1.8) / speed) : 0;
    var vBps = q.mbps * 1000000 * EST_FACTOR;
    var aBps = ui.audio ? (Number(ui.audioKbps) || DEFAULT_AUDIO_KBPS) * 1000 : 0;
    var bytes = outSec > 0 ? outSec * (vBps + aBps) / 8 : 0;
    return { outSec: outSec, bytes: bytes, known: totalSec > 0 };
  }

  function updateEstimate() {
    if (!dom.est) return;
    var vm = selectedVM();
    if (!vm) { dom.est.textContent = '选择一条战绩后显示预计大小'; return; }
    if (ui.selBusy) { dom.est.textContent = '正在读取录像信息…'; return; }
    var ei = estimateInfo();
    if (ei.known) dom.est.textContent = '预计 ' + fmtSize(ei.bytes) + ' · 时长 ' + fmtClock(ei.outSec);
    else dom.est.textContent = '读取录像后显示预计大小';
  }

  function renderList() {
    var box = dom.list;
    if (!box) return;
    syncTabUI();
    if (ui.loading) {
      box.innerHTML = '<div class="sgs-skel"></div><div class="sgs-skel"></div><div class="sgs-skel"></div><div class="sgs-skel"></div><div class="sgs-skel"></div><div class="sgs-skel"></div>';
      if (dom.count) dom.count.textContent = '读取中…';
      return;
    }
    if (ui.loadError) {
      box.innerHTML = '<div class="sgs-empty">' + esc(ui.loadError) + '</div>';
      if (dom.count) dom.count.textContent = '';
      return;
    }
    if (!ui.records.length) {
      var emptyText = ui.tab === 'keep'
        ? '暂无收藏对局<br>在游戏内战绩页收藏对局后点「刷新」'
        : '暂无可导出的战绩记录';
      box.innerHTML = '<div class="sgs-empty">' + emptyText + '</div>';
      if (dom.count) dom.count.textContent = '0 条';
      return;
    }
    if (dom.count) dom.count.textContent = ui.records.length + ' 条';
    var html = '';
    for (var i = 0; i < ui.records.length; i++) {
      var vm = ui.records[i];
      var sel = vm.gameID === ui.selectedId;
      var resCls = vm.resultCode === 1 ? 'win' : (vm.resultCode === 2 ? 'lose' : 'tie');
      var first = (vm.generalName || '?').slice(0, 1);
      var busy = sel && ui.selBusy;
      var hurl = headUrlOf(vm);
      var hfb = headFallbackUrlOf(vm);
      html += '<div class="sgs-rec' + (sel ? ' sel' : '') + '" data-gid="' + esc(vm.gameID) + '" role="button" tabindex="0" aria-pressed="' + (sel ? 'true' : 'false') + '">' +
        '<div class="sgs-rec-av ' + resCls + '">' +
          (hurl ? '<img class="sgs-rec-face" src="' + esc(hurl) + '"' + (hfb ? ' data-fallback="' + esc(hfb) + '"' : '') + ' alt="" loading="eager" decoding="async" referrerpolicy="no-referrer">' : '') +
          '<span class="sgs-rec-ch">' + esc(first) + '</span>' +
        '</div>' +
        '<div class="sgs-rec-main">' +
          '<div class="sgs-rec-line1"><span class="sgs-rec-name">' + esc(vm.generalName) + '</span><span class="sgs-rec-mode">' + esc(vm.modeName) + '</span></div>' +
          '<div class="sgs-rec-line2"><span class="sgs-rec-time">' + esc(vm.timeText) + '</span>' +
            (vm.seatLabel ? '<span class="sgs-badge sgs-badge-seat">' + esc(vm.seatLabel) + '</span>' : '') +
            (busy ? '<span class="sgs-badge sgs-badge-load">读取中…</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="sgs-rec-right">' +
          '<span class="sgs-rec-res ' + resCls + '">' + esc(vm.result) + '</span>' +
          (vm.identity ? '<span class="sgs-rec-id">' + esc(vm.identity) + '</span>' : '') +
        '</div>' +
      '</div>';
    }
    box.innerHTML = html;
    // 头像加载状态：成功则隐藏首字（真实头像完整覆盖，不再叠字）；失败先尝试经典头像兜底，再失败才露出首字
    function markFace(img, ok) {
      var av = img && img.parentNode;
      if (!av || !av.classList) return;
      if (ok) av.classList.add('has-face'); else av.classList.remove('has-face');
    }
    function bindFace(img) {
      function fail() {
        var fb = img.getAttribute('data-fallback') || '';
        if (fb) {
          var parts = fb.split('|');
          img.setAttribute('data-fallback', parts.slice(1).join('|'));
          img.src = parts[0];
          return;
        }
        markFace(img, false);
        try { img.remove(); } catch (e) { img.style.display = 'none'; }
      }
      img.addEventListener('load', function () {
        if (img.naturalWidth > 0) markFace(img, true); else fail();
      });
      img.addEventListener('error', fail);
      if (img.complete) {
        if (img.naturalWidth > 0) markFace(img, true);
        else if (img.getAttribute('src')) fail();
      }
    }
    var faces = box.querySelectorAll('.sgs-rec-face');
    for (var f = 0; f < faces.length; f++) bindFace(faces[f]);
    var nodes = box.querySelectorAll('.sgs-rec');
    for (var j = 0; j < nodes.length; j++) {
      (function (node) {
        var gid = node.getAttribute('data-gid');
        node.addEventListener('click', function () { onSelectRecord(gid); });
        node.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onSelectRecord(gid); } });
      })(nodes[j]);
    }
  }

  function updateControls() {
    if (dom.exportBtn) dom.exportBtn.disabled = !(ui.selInfo && !state.busy && ui.ready);
    if (dom.refreshBtn) dom.refreshBtn.disabled = state.busy || ui.loading;
    if (dom.audioInput) dom.audioInput.checked = !!ui.audio;
    var qs = document.querySelectorAll('#sgs-mp4-quality button');
    for (var i = 0; i < qs.length; i++) qs[i].classList.toggle('on', qs[i].getAttribute('data-q') === ui.quality);
    var ss = document.querySelectorAll('#sgs-mp4-speed button');
    for (var j = 0; j < ss.length; j++) ss[j].classList.toggle('on', Number(ss[j].getAttribute('data-s')) === ui.speed);
    var rs = document.querySelectorAll('#sgs-mp4-render button');
    for (var k = 0; k < rs.length; k++) rs[k].classList.toggle('on', rs[k].getAttribute('data-rm') === ui.renderMode);
    var tabs = document.querySelectorAll('#sgs-mp4-tabs button[data-tab]');
    for (var t = 0; t < tabs.length; t++) {
      var on = tabs[t].getAttribute('data-tab') === ui.tab;
      tabs[t].classList.toggle('on', on);
      tabs[t].setAttribute('aria-selected', on ? 'true' : 'false');
      tabs[t].disabled = !!(state.busy || ui.loading || ui.selBusy);
    }
    var qNow = QUALITY[ui.quality] || QUALITY.high;
    var fpsBtns = document.querySelectorAll('#sgs-mp4-fps button');
    for (var fi = 0; fi < fpsBtns.length; fi++) {
      fpsBtns[fi].classList.toggle('on', Number(fpsBtns[fi].getAttribute('data-fps')) === normalizeFps(ui.fps));
    }
    var fmtNow = formatInfo(ui.format);
    var fbtns = document.querySelectorAll('#sgs-mp4-format button');
    for (var fbi = 0; fbi < fbtns.length; fbi++) {
      fbtns[fbi].classList.toggle('on', fbtns[fbi].getAttribute('data-format') === fmtNow.key);
      fbtns[fbi].disabled = !!state.busy;
    }
    var codecShown = ui.codecPref;
    if (codecShown === 'avc' && !fmtNow.canAvc) codecShown = 'auto';
    if (codecShown === 'vp9' && !fmtNow.canVp9) codecShown = 'auto';
    var codecBtns = document.querySelectorAll('#sgs-mp4-codec button');
    for (var ci = 0; ci < codecBtns.length; ci++) {
      var ck = codecBtns[ci].getAttribute('data-codec');
      var ckAllowed = (ck === 'auto') || (ck === 'avc' && fmtNow.canAvc) || (ck === 'vp9' && fmtNow.canVp9);
      codecBtns[ci].classList.toggle('on', ck === codecShown);
      codecBtns[ci].disabled = !ckAllowed;
    }
    if (dom.formatTip) dom.formatTip.textContent = fmtNow.tip;
    if (dom.exportBtn) dom.exportBtn.textContent = '导出 ' + fmtNow.label + ' 视频';
    var tailBtns = document.querySelectorAll('#sgs-mp4-tail button');
    for (var ti = 0; ti < tailBtns.length; ti++) {
      tailBtns[ti].classList.toggle('on', Number(tailBtns[ti].getAttribute('data-tail')) === Number(ui.tailSec));
    }
    var kbpsBtns = document.querySelectorAll('#sgs-mp4-akbps button');
    for (var ki = 0; ki < kbpsBtns.length; ki++) {
      kbpsBtns[ki].classList.toggle('on', Number(kbpsBtns[ki].getAttribute('data-akbps')) === Number(ui.audioKbps));
      kbpsBtns[ki].disabled = !ui.audio || !!state.busy;
    }
    if (dom.akbpsRow) dom.akbpsRow.classList.toggle('is-disabled', !ui.audio || !!state.busy);
    if (dom.summaryFlow) {
      dom.summaryFlow.textContent = (ui.renderMode === 'live' ? '当前窗口' : '后台渲染') + ' · ' + qNow.label +
        ' · ' + (ui.speed || 1) + '× · ' + normalizeFps(ui.fps) + ' FPS' + (ui.audio ? ' · 含声音' : ' · 静音');
    }
    if (dom.body) dom.body.classList.toggle('is-busy', !!state.busy);
  }

  function setProgress(pct, text) {
    state.progress = clamp(pct, 0, 100);
    state.progressDetail = text || '';
    var w = clamp(pct, 0, 100).toFixed(1) + '%';
    if (dom.progressFill) dom.progressFill.style.width = w;
    if (dom.progressText) dom.progressText.textContent = text || '';
    if (dom.maskPct) dom.maskPct.textContent = String(Math.round(clamp(pct, 0, 100)));
    if (dom.maskFill) dom.maskFill.style.width = w;
    if (dom.maskDetail) dom.maskDetail.textContent = text || '';
  }
  function showStageMask(info) {
    if (!dom.mask) return;
    try {
      var title = info ? [info.modeName, info.generalName, info.timeText].filter(Boolean).join(' · ') : '';
      if (dom.maskSub) dom.maskSub.textContent = title;
      if (dom.maskPhase) dom.maskPhase.textContent = '正在导出 ' + formatInfo(ui.format).label + ' 录像';
      if (dom.maskPct) dom.maskPct.textContent = '0';
      if (dom.maskFill) dom.maskFill.style.width = '0%';
      if (dom.maskDetail) dom.maskDetail.textContent = '准备中…';
      if (dom.maskNote) dom.maskNote.textContent = '导出完成后会自动开始下载，无需看着回放';
      if (dom.maskCancel) dom.maskCancel.disabled = false;
      dom.mask.classList.add('show');
    } catch (e) { /* ignore */ }
  }
  function hideStageMask() {
    if (dom.mask) dom.mask.classList.remove('show');
  }
  function showPhase(phase, text) {
    state.phase = phase;
    state.phaseText = text || '';
    var busy = phase === 'preparing' || phase === 'rendering' || phase === 'mixing' || phase === 'muxing';
    if (dom.exportBtn) dom.exportBtn.hidden = busy;
    if (dom.progressWrap) dom.progressWrap.hidden = !busy;
    if (busy) setResultIdle('导出进行中，完成后在此显示结果');
    else if (!state.lastResult) setResultIdle('导出完成后在此显示结果');
    if (dom.body) dom.body.classList.toggle('is-busy', busy);
    if (busy) setStatus(text || '正在导出…', 'busy');
  }
  function finishExportUI(ok, text) {
    if (dom.exportBtn) dom.exportBtn.hidden = false;
    if (dom.progressWrap) dom.progressWrap.hidden = true;
    state.phase = 'idle';
    state.phaseText = '';
    setResultMessage(ok, text);
    setStatus(ok ? '就绪' : '导出失败', ok ? 'ok' : 'err');
    updateControls();
    if (dom.relayout) { try { dom.relayout(); } catch (eRl) {} }
  }

  // ================================================================ 选择战绩：读取录像 + 解析座位
  var bufCache = {};   // gameID -> { buf, head, seatLabel, totalTime }

  async function onSelectRecord(gid) {
    if (state.busy || ui.loading) return;
    if (ui.selectedId === gid && ui.selInfo) return;
    var vm = null;
    for (var i = 0; i < ui.records.length; i++) if (ui.records[i].gameID === gid) vm = ui.records[i];
    if (!vm) return;
    ui.selectedId = gid;
    ui.selInfo = null;
    ui.selBuf = null;
    var cached = bufCache[gid];
    if (cached) {
      vm.seatLabel = cached.seatLabel || '';
      if (cached.identity) vm.identity = cached.identity;
      vm.fixedViewId = cached.fixedViewId || 0;
      vm.seatCount = cached.seatCount || 0;
      vm.seatSource = cached.seatSource || '';
      vm.totalTime = cached.totalTime || 0;
      ui.selInfo = { rec: vm, buf: cached.buf, head: cached.head };
      ui.selBuf = cached.buf;
      ui.selBusy = false;
      renderList(); updateControls(); updateEstimate();
      return;
    }
    ui.selBusy = true;
    renderList();
    updateEstimate();
    updateControls();
    try {
      var uid = userId();
      var buf = await fetchReplayBytes(gid, uid);
      var head = parseHead(buf);
      var tb = decodeTableInfo(buf, head);
      var totalTime = head.totalTime || 0;
      var seats = null, probeErr = '';
      // 先走回放二进制快速解析（毫秒级）；只有两条证据都缺失时才启动隐藏引擎探针兜底
      var fast = resolveSeatsFast(buf, head, tb, uid);
      if (!fast) {
        try {
          seats = await probeSeatsForBuffer(buf, uid);
        } catch (eProbe) {
          probeErr = errText(eProbe);
        }
      }
      if (ui.selectedId !== gid) return;
      vm.seatLabel = '';
      vm.totalTime = totalTime;
      vm.seatSource = fast ? fast.method : '';
      if (fast) {
        applyFastSeatInfo(vm, fast);
        state.seatResolve = { method: fast.method, scanned: fast.scanned, fv: fast.fixedViewId, seatCount: fast.seatCount };
      } else if (seats && seats.length) {
        applySeatInfoToVM(vm, seats, uid);
        vm.seatSource = 'engine';
        state.seatResolve = { method: 'engine', fv: vm.fixedViewId || 0, seatCount: vm.seatCount || 0 };
      } else if (tb && tb.seats && tb.seats.length) {
        // 兜底：只在座次校准失败时退回 tableInfo；Index 是 0-based 内部编号，不等于官方号位，且欢乐 2v2 不猜先后手
        var self = null;
        for (var k = 0; k < tb.seats.length; k++) if (String(tb.seats[k].userId) === String(uid)) self = tb.seats[k];
        if (self) { vm.seatLabel = ((Number(self.seatId) || 0) + 1) + '号位'; vm.seatSource = 'tableFallback'; }
      }
      bufCache[gid] = { buf: buf, head: head, seatLabel: vm.seatLabel, identity: vm.identity, totalTime: totalTime, fixedViewId: vm.fixedViewId || 0, seatCount: vm.seatCount || 0, seatSource: vm.seatSource || '' };
      ui.selInfo = { rec: vm, buf: buf, head: head };
      ui.selBuf = buf;
      if (probeErr) {
        state.seatProbeError = probeErr;
        setStatus('座次校准失败，已使用备用解析', 'err');
      } else {
        state.seatProbeError = '';
      }
    } catch (e) {
      if (ui.selectedId === gid) {
        ui.loadError = '';
        setStatus('读取录像失败：' + errText(e), 'err');
        setResultMessage(false, '读取该条录像失败：' + errText(e));
      }
    } finally {
      ui.selBusy = false;
      renderList();
      updateControls();
      updateEstimate();
    }
  }

  // ================================================================ 音频采集与离线混音
  async function loadAudioBuffer(oac, url, cache) {
    if (cache[url] !== undefined) return cache[url];
    var p = (async function () {
      try {
        var res = await fetch(url);
        if (!res.ok) return null;
        var ab = await res.arrayBuffer();
        var buf = await oac.decodeAudioData(ab);
        return buf;
      } catch (e) { return null; }
    })();
    cache[url] = p;
    return p;
  }

  async function buildAudioTrack(events, outDurSec, speed, onProgress) {
    var len = Math.max(1, Math.ceil(outDurSec * AUDIO_SR));
    var oac = new OfflineAudioContext(2, len, AUDIO_SR);
    // 事件按时间排序（同一时刻先处理 play 再处理 stop，便于 FIFO 配对）
    var evs = events.slice().sort(function (a, b) {
      if (a.t !== b.t) return a.t - b.t;
      if (a.kind === b.kind) return 0;
      return a.kind === 'play' ? -1 : 1;
    });
    // 配对停止事件：每个 stop 配给同 url 最早的未停止 play
    var active = {};
    for (var i = 0; i < evs.length; i++) {
      var ev = evs[i];
      if (ev.kind === 'play') {
        (active[ev.url] = active[ev.url] || []).push(ev);
      } else if (ev.kind === 'stop') {
        var q = active[ev.url];
        if (q && q.length) { var p = q.shift(); p.stopT = ev.t; }
      }
    }
    var urlCache = {};
    var plays = [];
    for (var j = 0; j < evs.length; j++) if (evs[j].kind === 'play') plays.push(evs[j]);
    // 先加载并解码全部音频
    var uniq = [];
    var seen = {};
    for (var k = 0; k < plays.length; k++) {
      var u = plays[k].url;
      if (!seen[u]) { seen[u] = 1; uniq.push(u); }
    }
    var decoded = {};
    var doneCount = 0;
    var results = await Promise.all(uniq.map(function (u) {
      return loadAudioBuffer(oac, u, urlCache).then(function (b) { decoded[u] = b; doneCount++; if (onProgress) onProgress(doneCount / Math.max(1, uniq.length)); return b; });
    }));
    var okCount = 0;
    for (var m = 0; m < plays.length; m++) {
      var pl = plays[m];
      var buf = decoded[pl.url];
      if (!buf) continue;
      var tOut = pl.t / 1000 / speed;
      if (tOut >= outDurSec) continue;
      var loop = pl.loops === 0;
      var src = oac.createBufferSource();
      src.buffer = buf;
      src.loop = loop;
      var g = oac.createGain();
      g.gain.value = pl.vol;
      src.connect(g);
      g.connect(oac.destination);
      var when = Math.max(0, tOut);
      var stopOut = (typeof pl.stopT === 'number') ? (pl.stopT / 1000 / speed) : Infinity;
      try {
        if (loop) {
          src.start(when);
          if (stopOut < outDurSec) src.stop(Math.max(when + 0.01, stopOut));
        } else {
          var naturalEnd = when + buf.duration;
          if (stopOut < naturalEnd) {
            src.start(when);
            src.stop(Math.max(when + 0.01, stopOut));
          } else {
            src.start(when);
          }
        }
        okCount++;
      } catch (e2) { /* ignore single failure */ }
    }
    var rendered = await oac.startRendering();
    return { buffer: rendered, sourceCount: okCount, totalSources: plays.length };
  }

  async function addAudioToMuxer(muxer, audioBuffer, outDurSec, acfg) {
    var sr = audioBuffer.sampleRate;
    var chs = audioBuffer.numberOfChannels;
    var L = audioBuffer.getChannelData(0);
    var R = chs > 1 ? audioBuffer.getChannelData(1) : L;
    var codec = (acfg && acfg.codec) || 'mp4a.40.2';
    var br = (acfg && acfg.bitrate) || (AUDIO_KBPS * 1000);
    var encErr = null;
    var enc = new AudioEncoder({
      output: function (chunk, meta) {
        try { muxer.addAudioChunk(chunk, meta); } catch (e) { encErr = e; }
      },
      error: function (e) { encErr = e; }
    });
    enc.configure({ codec: codec, sampleRate: sr, numberOfChannels: 2, bitrate: br });
    // Opus 要求 20ms 帧（48 kHz 下 960 采样）；AAC 用 1024 采样
    var FR = (acfg && acfg.mux === 'opus') ? 960 : 1024;
    var total = Math.min(L.length, Math.round(outDurSec * sr));
    for (var off = 0; off < total; off += FR) {
      if (encErr) throw encErr;
      var n = Math.min(FR, total - off);
      var data = new Float32Array(FR * 2);
      data.set(L.subarray(off, off + n), 0);
      data.set(R.subarray(off, off + n), FR);
      var ad = new AudioData({
        format: 'f32-planar', sampleRate: sr, numberOfFrames: FR, numberOfChannels: 2,
        timestamp: Math.round(off * 1e6 / sr), data: data
      });
      enc.encode(ad);
      ad.close();
      if (enc.encodeQueueSize > 8) {
        if (isPageHidden()) await yieldTask();
        else await new Promise(function (r) { setTimeout(r, 1); });
      }
    }
    await enc.flush();
    enc.close();
    if (encErr) throw encErr;
  }

  // ================================================================ 视频/音频编码器配置探测
  // H.264 依赖平台编码器（Windows 上走 Media Foundation），部分浏览器/关闭硬件加速时不提供；
  // 按 H.264 → VP9 → AV1 顺序探测，任一可用即可封装 MP4（mp4-muxer 5.x 支持 avc/vp9/av1 + aac/opus）。
  var VIDEO_FAMILIES = [
    { key: 'avc', label: 'H.264', cands: ['avc1.640028', 'avc1.640033', 'avc1.4D4028', 'avc1.4D4033', 'avc1.420028', 'avc1.42E028'] },
    { key: 'vp9', label: 'VP9', cands: ['vp09.00.10.08', 'vp09.00.31.08', 'vp09.00.20.08', 'vp09.00.40.08'] },
    { key: 'av1', label: 'AV1', cands: ['av01.0.08M.08', 'av01.0.04M.08', 'av01.0.05M.08'] }
  ];
  var AUDIO_FAMILIES = [
    { mux: 'aac', codec: 'mp4a.40.2', label: 'AAC' },
    { mux: 'opus', codec: 'opus', label: 'Opus' }
  ];
  async function pickVideoConfig(w, h, bitrate, fps, pref, format) {
    if (typeof VideoEncoder === 'undefined' || typeof VideoEncoder.isConfigSupported !== 'function') {
      throw new Error('当前浏览器不支持 WebCodecs 视频编码，请使用最新版 Chrome 或 Edge');
    }
    var fpsOut = normalizeFps(fps);
    var force = '';
    try { force = String(window.__SGS_MP4_FORCE_CODEC__ || '').toLowerCase(); } catch (e) { force = ''; }
    var fmt = normalizeFormat(format);
    var order = VIDEO_FAMILIES.slice();
    if (fmt === 'webm') {
      order = order.filter(function (f) { return f.key !== 'avc'; });
      if (pref === 'avc') pref = 'vp9';
    } else if (fmt === 'avi' || fmt === 'mov') {
      order = order.filter(function (f) { return f.key === 'avc'; });
      if (pref === 'vp9') pref = 'avc';
    }
    if (!force && (pref === 'avc' || pref === 'vp9')) {
      order.sort(function (a, b) { return a.key === pref ? -1 : (b.key === pref ? 1 : 0); });
    }
    for (var fi = 0; fi < order.length; fi++) {
      var fam = order[fi];
      if (force && force !== fam.key) continue;
      for (var ci = 0; ci < fam.cands.length; ci++) {
        var base = { codec: fam.cands[ci], width: w, height: h, bitrate: bitrate, framerate: fpsOut };
        var variants = fam.key === 'avc'
          ? [Object.assign({}, base, { avc: { format: 'avc' } }), base]
          : [base];
        for (var vi = 0; vi < variants.length; vi++) {
          try {
            var r = await VideoEncoder.isConfigSupported(variants[vi]);
            if (r && r.supported) {
              var cfg = Object.assign({}, variants[vi], r.config || {});
              cfg.width = w; cfg.height = h; cfg.bitrate = bitrate; cfg.framerate = fpsOut;
              return { config: cfg, family: fam.key, label: fam.label, codec: fam.cands[ci] };
            }
          } catch (e) { /* try next */ }
        }
      }
    }
    if (force) throw new Error('当前浏览器不支持 ' + force.toUpperCase() + ' WebCodecs 编码');
    if (fmt === 'avi' || fmt === 'mov') {
      throw new Error('当前浏览器不支持 H.264 编码，无法导出 ' + fmt.toUpperCase() + '；请改用 MP4（VP9 / AV1）或开启硬件加速');
    }
    throw new Error('当前浏览器不支持 WebCodecs 视频编码（H.264 / VP9 / AV1 均不可用），请使用最新版 Chrome 或 Edge 并开启硬件加速');
  }
  async function pickAudioConfig(kbps, format) {
    if (typeof AudioEncoder === 'undefined' || typeof AudioEncoder.isConfigSupported !== 'function') return null;
    var br = Math.max(64000, Math.round((Number(kbps) || DEFAULT_AUDIO_KBPS) * 1000));
    var fmt = normalizeFormat(format);
    for (var i = 0; i < AUDIO_FAMILIES.length; i++) {
      var a = AUDIO_FAMILIES[i];
      if (fmt === 'webm' && a.mux !== 'opus') continue;   // WebM 只允许 Opus 音轨
      if ((fmt === 'avi' || fmt === 'mov') && a.mux !== 'aac') continue;   // AVI / MOV 只允许 AAC 音轨
      try {
        var r = await AudioEncoder.isConfigSupported({ codec: a.codec, sampleRate: AUDIO_SR, numberOfChannels: 2, bitrate: br });
        if (r && r.supported) return { mux: a.mux, codec: a.codec, label: a.label, bitrate: br };
      } catch (e) { /* try next */ }
    }
    return null;
  }


  // ================================================================ Matroska / WebM 封装器（EBML）
  // MP4 使用同目录 mp4-muxer；WebM 与 MKV 共用本封装器：缓冲全部编码块后在 finalize 中按时间戳交错排序，
  // 每遇视频关键帧开一个 Cluster，并写入 Info / Tracks / Cues（可拖动进度条）。
  // 视频：H.264（V_MPEG4/ISO/AVC + avcC）或 VP9（V_VP9）或 AV1（V_AV01）；音频：AAC（A_AAC + AudioSpecificConfig）或 Opus（A_OPUS + OpusHead）。
  var EBML_ID = {
    EBML: [0x1A, 0x45, 0xDF, 0xA3], EBMLVersion: [0x42, 0x86], EBMLReadVersion: [0x42, 0xF7],
    EBMLMaxIDLength: [0x42, 0xF2], EBMLMaxSizeLength: [0x42, 0xF3], DocType: [0x42, 0x82],
    DocTypeVersion: [0x42, 0x87], DocTypeReadVersion: [0x42, 0x85],
    Segment: [0x18, 0x53, 0x80, 0x67],
    Info: [0x15, 0x49, 0xA9, 0x66], TimestampScale: [0x2A, 0xD7, 0xB1], Duration: [0x44, 0x89],
    MuxingApp: [0x4D, 0x80], WritingApp: [0x57, 0x41],
    Tracks: [0x16, 0x54, 0xAE, 0x6B], TrackEntry: [0xAE], TrackNumber: [0xD7], TrackUID: [0x73, 0xC5],
    TrackType: [0x83], FlagLacing: [0x9C], CodecID: [0x86], CodecPrivate: [0x63, 0xA2],
    CodecDelay: [0x56, 0xAA], SeekPreRoll: [0x56, 0xBB], DefaultDuration: [0x23, 0xE3, 0x83],
    Video: [0xE0], PixelWidth: [0xB0], PixelHeight: [0xBA],
    Audio: [0xE1], SamplingFrequency: [0xB5], Channels: [0x9F],
    Cluster: [0x1F, 0x43, 0xB6, 0x75], Timecode: [0xE7], SimpleBlock: [0xA3],
    Cues: [0x1C, 0x53, 0xBB, 0x6B], CuePoint: [0xBB], CueTime: [0xB3], CueTrackPositions: [0xB7],
    CueTrack: [0xF7], CueClusterPosition: [0xF1]
  };
  function ebmlSizeBytes(n) {
    var len = 1;
    while (n >= Math.pow(2, 7 * len) - 1) len++;
    var out = new Uint8Array(len), v = n;
    for (var i = len - 1; i >= 0; i--) { out[i] = v % 256; v = Math.floor(v / 256); }
    out[0] |= (0x80 >> (len - 1));
    return out;
  }
  function ebmlConcat(parts) {
    var total = 0, i;
    for (i = 0; i < parts.length; i++) total += parts[i].length;
    var out = new Uint8Array(total), off = 0;
    for (i = 0; i < parts.length; i++) { out.set(parts[i], off); off += parts[i].length; }
    return out;
  }
  function ebmlEl(id, payload) {
    return ebmlConcat([new Uint8Array(id), ebmlSizeBytes(payload.length), payload]);
  }
  function ebmlUintBytes(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var arr = [];
    do { arr.unshift(n % 256); n = Math.floor(n / 256); } while (n > 0);
    return new Uint8Array(arr);
  }
  function ebmlElUint(id, n) { return ebmlEl(id, ebmlUintBytes(n)); }
  function ebmlElStr(id, s) {
    var b = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 0x7F;
    return ebmlEl(id, b);
  }
  function ebmlElFloat(id, v) {
    var b = new Uint8Array(8), dv = new DataView(b.buffer);
    dv.setFloat64(0, Number(v) || 0, false);
    return ebmlEl(id, b);
  }
  function toU8(x) {
    if (!x) return null;
    if (x instanceof Uint8Array) return new Uint8Array(x);
    if (x instanceof ArrayBuffer) return new Uint8Array(x.slice(0));
    if (x.buffer) return new Uint8Array(x.buffer.slice(x.byteOffset || 0, (x.byteOffset || 0) + x.byteLength));
    return null;
  }
  function makeOpusHead() {
    var b = new Uint8Array(19);
    b.set([0x4F, 0x70, 0x75, 0x73, 0x48, 0x65, 0x61, 0x64], 0);   // "OpusHead"
    b[8] = 1;                    // version
    b[9] = 2;                    // channels
    b[10] = 0x38; b[11] = 0x01;  // pre-skip 312 @48k
    b[12] = 0x80; b[13] = 0xBB; b[14] = 0x00; b[15] = 0x00; // input sample rate 48000
    return b;
  }
  function createMatroskaMuxer(docType, fps, W, H, vpick, acfg) {
    var vChunks = [], aChunks = [];
    var vDesc = null, aDesc = null;
    var vDurUs = 1e6 / (Number(fps) || 30);
    var aDurUs = acfg ? ((acfg.mux === 'opus') ? 20000 : (1024 / AUDIO_SR * 1e6)) : 0;
    function takeDesc(meta) {
      try {
        if (meta && meta.decoderConfig && meta.decoderConfig.description) {
          var u = toU8(meta.decoderConfig.description);
          if (u && u.length) return u;
        }
      } catch (e) { /* ignore */ }
      return null;
    }
    return {
      addVideoChunk: function (chunk, meta) {
        if (!vDesc) vDesc = takeDesc(meta);
        var data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        var dur = (typeof chunk.duration === 'number' && chunk.duration > 0) ? chunk.duration : vDurUs;
        vChunks.push({ track: 1, tsUs: Math.max(0, chunk.timestamp || 0), durUs: dur, key: chunk.type === 'key', data: data });
      },
      addAudioChunk: function (chunk, meta) {
        if (!aDesc) aDesc = takeDesc(meta);
        var data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        var dur = (typeof chunk.duration === 'number' && chunk.duration > 0) ? chunk.duration : aDurUs;
        aChunks.push({ track: 2, tsUs: Math.max(0, chunk.timestamp || 0), durUs: dur, key: true, data: data });
      },
      finalize: function () {
        if (!vChunks.length) throw new Error('没有可封装的视频帧');
        var family = vpick.family;
        var vCodecID = family === 'avc' ? 'V_MPEG4/ISO/AVC' : (family === 'vp9' ? 'V_VP9' : 'V_AV01');
        var vPriv = null;
        if (family === 'avc') {
          if (!vDesc) throw new Error('H.264 编码器未返回 avcC 配置，无法封装 ' + docType);
          vPriv = vDesc;
        } else if (family === 'av1' && vDesc) {
          vPriv = vDesc;
        }
        var aCodecID = '', aPriv = null, codecDelayNs = 0;
        if (acfg) {
          if (acfg.mux === 'aac') {
            aCodecID = 'A_AAC';
            aPriv = aDesc || new Uint8Array([0x11, 0x90]);   // AAC-LC 48kHz 双声道 AudioSpecificConfig
          } else {
            aCodecID = 'A_OPUS';
            aPriv = (aDesc && aDesc.length >= 12) ? aDesc : makeOpusHead();
            var preSkip = 312;
            if (aPriv.length >= 12 && aPriv[0] === 0x4F && aPriv[1] === 0x70 && aPriv[2] === 0x75 && aPriv[3] === 0x73) {
              preSkip = aPriv[10] | (aPriv[11] << 8);
            }
            codecDelayNs = Math.round(preSkip * 1e9 / 48000);
          }
        }

        // EBML 头
        var ebml = ebmlEl(EBML_ID.EBML, ebmlConcat([
          ebmlElUint(EBML_ID.EBMLVersion, 1), ebmlElUint(EBML_ID.EBMLReadVersion, 1),
          ebmlElUint(EBML_ID.EBMLMaxIDLength, 4), ebmlElUint(EBML_ID.EBMLMaxSizeLength, 8),
          ebmlElStr(EBML_ID.DocType, docType), ebmlElUint(EBML_ID.DocTypeVersion, 4),
          ebmlElUint(EBML_ID.DocTypeReadVersion, 2)
        ]));

        // 轨道
        var vChildren = [
          ebmlElUint(EBML_ID.TrackNumber, 1), ebmlElUint(EBML_ID.TrackUID, 1), ebmlElUint(EBML_ID.TrackType, 1),
          ebmlElUint(EBML_ID.FlagLacing, 0), ebmlElStr(EBML_ID.CodecID, vCodecID),
          ebmlElUint(EBML_ID.DefaultDuration, Math.round(1e9 / (Number(fps) || 30))),
          ebmlEl(EBML_ID.Video, ebmlConcat([ebmlElUint(EBML_ID.PixelWidth, W), ebmlElUint(EBML_ID.PixelHeight, H)]))
        ];
        if (vPriv) vChildren.splice(4, 0, ebmlEl(EBML_ID.CodecPrivate, vPriv));
        var tracksList = [ebmlEl(EBML_ID.TrackEntry, ebmlConcat(vChildren))];
        if (acfg) {
          var aChildren = [
            ebmlElUint(EBML_ID.TrackNumber, 2), ebmlElUint(EBML_ID.TrackUID, 2), ebmlElUint(EBML_ID.TrackType, 2),
            ebmlElUint(EBML_ID.FlagLacing, 0), ebmlElStr(EBML_ID.CodecID, aCodecID),
            ebmlEl(EBML_ID.CodecPrivate, aPriv),
            ebmlEl(EBML_ID.Audio, ebmlConcat([ebmlElFloat(EBML_ID.SamplingFrequency, AUDIO_SR), ebmlElUint(EBML_ID.Channels, 2)]))
          ];
          if (aCodecID === 'A_OPUS') {
            aChildren.push(ebmlElUint(EBML_ID.CodecDelay, codecDelayNs));
            aChildren.push(ebmlElUint(EBML_ID.SeekPreRoll, 80000000));
          }
          tracksList.push(ebmlEl(EBML_ID.TrackEntry, ebmlConcat(aChildren)));
        }
        var tracks = ebmlEl(EBML_ID.Tracks, ebmlConcat(tracksList));

        // 时间戳：按时间排序（同时间戳视频优先），遇视频关键帧开启新 Cluster
        var frames = vChunks.concat(aChunks);
        frames.sort(function (a, b) { return (a.tsUs - b.tsUs) || (a.track - b.track); });
        var clusters = [], cur = null, maxEndUs = 0;
        for (var fi = 0; fi < frames.length; fi++) {
          var f = frames[fi];
          var ms = Math.round(f.tsUs / 1000);
          if (!cur || (f.track === 1 && f.key) || (ms - cur.timeMs) > 30000) {
            cur = { timeMs: ms, frames: [] };
            clusters.push(cur);
          }
          cur.frames.push(f);
          var endUs = f.tsUs + f.durUs;
          if (endUs > maxEndUs) maxEndUs = endUs;
        }
        var durationMs = Math.round(maxEndUs / 100) / 10;
        var info = ebmlEl(EBML_ID.Info, ebmlConcat([
          ebmlElUint(EBML_ID.TimestampScale, 1000000),
          ebmlElFloat(EBML_ID.Duration, durationMs),
          ebmlElStr(EBML_ID.MuxingApp, 'SGS Replay Exporter 1.1'),
          ebmlElStr(EBML_ID.WritingApp, 'SGS Replay Exporter 1.1')
        ]));

        var clusterEls = [], cuePoints = [], offsetInClusters = 0;
        for (var ci = 0; ci < clusters.length; ci++) {
          var cl = clusters[ci];
          var blocks = [ebmlElUint(EBML_ID.Timecode, cl.timeMs)];
          var hasVideoKey = false;
          for (var bi = 0; bi < cl.frames.length; bi++) {
            var fr = cl.frames[bi];
            var rel = Math.round(fr.tsUs / 1000) - cl.timeMs;
            if (rel < -32768 || rel > 32767) continue;
            var blk = new Uint8Array(4 + fr.data.length);
            blk[0] = fr.track === 1 ? 0x81 : 0x82;
            blk[1] = (rel >> 8) & 0xFF; blk[2] = rel & 0xFF;
            blk[3] = fr.key ? 0x80 : 0x00;
            blk.set(fr.data, 4);
            blocks.push(ebmlEl(EBML_ID.SimpleBlock, blk));
            if (fr.track === 1 && fr.key) hasVideoKey = true;
          }
          var clusterEl = ebmlEl(EBML_ID.Cluster, ebmlConcat(blocks));
          clusterEls.push(clusterEl);
          if (hasVideoKey) {
            cuePoints.push(ebmlEl(EBML_ID.CuePoint, ebmlConcat([
              ebmlElUint(EBML_ID.CueTime, cl.timeMs),
              ebmlEl(EBML_ID.CueTrackPositions, ebmlConcat([
                ebmlElUint(EBML_ID.CueTrack, 1),
                ebmlElUint(EBML_ID.CueClusterPosition, info.length + tracks.length + offsetInClusters)
              ]))
            ])));
          }
          offsetInClusters += clusterEl.length;
        }
        var cues = ebmlEl(EBML_ID.Cues, ebmlConcat(cuePoints));
        var segPayload = ebmlConcat([info, tracks].concat(clusterEls).concat([cues]));
        var segment = ebmlEl(EBML_ID.Segment, segPayload);
        return ebmlConcat([ebml, segment]).buffer;
      }
    };
  }
  // ================================================================ AVI（RIFF）封装器
  // 浏览器 WebCodecs 仅提供 H.264 + AAC：视频样本按 AVI 约定转为 Annex B（每个关键帧前写入 SPS/PPS），
  // 音频写入 WAVE_FORMAT_RAW_AAC1 + AudioSpecificConfig；movi 按时间戳交错排序并写 idx1 索引。
  function aviU32(n) { var b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, (Number(n) || 0) >>> 0, true); return b; }
  function aviAscii(s) { var b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 0x7F; return b; }
  function aviConcat(parts) {
    var total = 0, i;
    for (i = 0; i < parts.length; i++) total += parts[i].length;
    var out = new Uint8Array(total), p = 0;
    for (i = 0; i < parts.length; i++) { out.set(parts[i], p); p += parts[i].length; }
    return out;
  }
  function aviChunk(id, body) {
    var pad = (body.length & 1) ? new Uint8Array(1) : new Uint8Array(0);
    return aviConcat([aviAscii(id), aviU32(body.length), body, pad]);
  }
  function aviList(type, body) { return aviChunk('LIST', aviConcat([aviAscii(type), body])); }
  function aviParseAvcC(desc) {
    if (!desc || desc.length < 7) return null;
    var p = 4, nalLen = (desc[p] & 3) + 1; p++;
    var nsps = desc[p] & 0x1F; p++;
    var nals = [];
    for (var i = 0; i < nsps; i++) {
      if (p + 2 > desc.length) return null;
      var ln = (desc[p] << 8) | desc[p + 1]; p += 2;
      if (ln <= 0 || p + ln > desc.length) return null;
      nals.push(desc.subarray(p, p + ln)); p += ln;
    }
    if (p >= desc.length) return null;
    var npps = desc[p]; p++;
    for (var j = 0; j < npps; j++) {
      if (p + 2 > desc.length) return null;
      var ln2 = (desc[p] << 8) | desc[p + 1]; p += 2;
      if (ln2 <= 0 || p + ln2 > desc.length) return null;
      nals.push(desc.subarray(p, p + ln2)); p += ln2;
    }
    if (!nals.length) return null;
    return { nalLen: nalLen, nals: nals };
  }
  function aviToAnnexB(data, info, withPrefix) {
    if (!info) return data;
    var out = [], i;
    var sc = new Uint8Array([0, 0, 0, 1]);
    if (withPrefix) {
      for (i = 0; i < info.nals.length; i++) { out.push(sc); out.push(info.nals[i]); }
    }
    var p = 0, n = info.nalLen;
    while (p + n <= data.length) {
      var len = 0;
      for (var k = 0; k < n; k++) len = (len * 256) + data[p + k];
      p += n;
      if (len <= 0 || p + len > data.length) break;
      out.push(sc); out.push(data.subarray(p, p + len)); p += len;
    }
    return aviConcat(out);
  }
  function createAviMuxer(fps, W, H, vpick, acfg) {
    if (!vpick || vpick.family !== 'avc') throw new Error('AVI 仅支持 H.264 视频编码，请切换格式为 MP4 或选择 H.264 编码');
    if (acfg && acfg.mux !== 'aac') throw new Error('AVI 仅支持 AAC 音频编码');
    var vChunks = [], aChunks = [], vDesc = null, aDesc = null;
    return {
      addVideoChunk: function (chunk, meta) {
        try {
          if (meta && meta.decoderConfig && meta.decoderConfig.description && !vDesc) vDesc = toU8(meta.decoderConfig.description);
        } catch (e) { /* ignore */ }
        var u = new Uint8Array(chunk.byteLength || 0);
        if (u.length && typeof chunk.copyTo === 'function') chunk.copyTo(u);
        if (u.length) vChunks.push({ tsUs: Math.max(0, Number(chunk.timestamp) || 0), key: chunk.type === 'key', data: u });
      },
      addAudioChunk: function (chunk, meta) {
        try {
          if (meta && meta.decoderConfig && meta.decoderConfig.description && !aDesc) aDesc = toU8(meta.decoderConfig.description);
        } catch (e) { /* ignore */ }
        var u = new Uint8Array(chunk.byteLength || 0);
        if (u.length && typeof chunk.copyTo === 'function') chunk.copyTo(u);
        if (u.length) aChunks.push({ tsUs: Math.max(0, Number(chunk.timestamp) || 0), data: u });
      },
      finalize: function () {
        if (!vChunks.length) throw new Error('AVI 封装失败：没有可写入的视频帧');
        var avc = aviParseAvcC(vDesc);
        var first = vChunks[0].data;
        var isAnnexB = first.length >= 4 && ((first[0] === 0 && first[1] === 0 && first[2] === 0 && first[3] === 1) || (first[0] === 0 && first[1] === 0 && first[2] === 1));
        if (!avc && !isAnnexB) throw new Error('AVI 封装失败：H.264 编码器未返回 avcC 或 Annex B 码流');
        var items = [], i;
        for (i = 0; i < vChunks.length; i++) {
          var vc = vChunks[i];
          items.push({ kind: 'v', tsUs: vc.tsUs, key: vc.key, data: avc ? aviToAnnexB(vc.data, avc, vc.key) : vc.data });
        }
        for (i = 0; i < aChunks.length; i++) items.push({ kind: 'a', tsUs: aChunks[i].tsUs, key: false, data: aChunks[i].data });
        items.sort(function (x, y) { return x.tsUs !== y.tsUs ? x.tsUs - y.tsUs : (x.kind === y.kind ? 0 : (x.kind === 'v' ? -1 : 1)); });
        var vCount = vChunks.length, aCount = aChunks.length, streamCount = acfg ? 2 : 1;
        var maxChunk = 0, mediaBytes = 0;
        for (i = 0; i < items.length; i++) { if (items[i].data.length > maxChunk) maxChunk = items[i].data.length; mediaBytes += items[i].data.length; }
        var durSec = Math.max(vCount / Math.max(1, fps), acfg ? (aCount * 1024 / AUDIO_SR) : 0, 0.001);
        var maxBps = Math.min(0xFFFFFFFF, Math.round(mediaBytes / durSec));
        var avih = new Uint8Array(56), dv = new DataView(avih.buffer);
        dv.setUint32(0, Math.max(1, Math.round(1000000 / Math.max(1, fps))), true);
        dv.setUint32(4, maxBps, true);
        dv.setUint32(12, 0x910, true);
        dv.setUint32(16, vCount >>> 0, true);
        dv.setUint32(24, streamCount, true);
        dv.setUint32(28, maxChunk >>> 0, true);
        dv.setUint32(32, W >>> 0, true);
        dv.setUint32(36, H >>> 0, true);
        function strh(type, handlerBytes, scale, rate, length, suggested, sampleSize, right, bottom) {
          var b = new Uint8Array(56), d = new DataView(b.buffer);
          b.set(aviAscii(type), 0); b.set(handlerBytes, 4);
          d.setUint32(20, scale >>> 0, true); d.setUint32(24, rate >>> 0, true);
          d.setUint32(32, length >>> 0, true); d.setUint32(36, suggested >>> 0, true);
          d.setUint32(40, 0xFFFFFFFF, true); d.setUint32(44, sampleSize >>> 0, true);
          d.setInt16(48, 0, true); d.setInt16(50, 0, true); d.setInt16(52, right, true); d.setInt16(54, bottom, true);
          return b;
        }
        var vstrh = strh('vids', aviAscii('H264'), 1, Math.max(1, Math.round(fps)), vCount, maxChunk, 0, W, H);
        var vstrf = new Uint8Array(40), vd = new DataView(vstrf.buffer);
        vd.setUint32(0, 40, true); vd.setInt32(4, W, true); vd.setInt32(8, H, true);
        vd.setUint16(12, 1, true); vd.setUint16(14, 24, true);
        vstrf.set(aviAscii('H264'), 16);
        vd.setUint32(20, (W * H * 3) >>> 0, true);
        var hdrlParts = [aviChunk('avih', avih), aviList('strl', aviConcat([aviChunk('strh', vstrh), aviChunk('strf', vstrf)]))];
        if (acfg) {
          var asc = (aDesc && aDesc.length) ? aDesc : new Uint8Array([0x11, 0x90]);
          var astrh = strh('auds', new Uint8Array([1, 0, 0, 0]), 1024, AUDIO_SR, aCount, 4096, 0, 0, 0);
          var astrf = new Uint8Array(18 + asc.length), ad = new DataView(astrf.buffer);
          ad.setUint16(0, 0x00FF, true); ad.setUint16(2, 2, true); ad.setUint32(4, AUDIO_SR, true);
          ad.setUint32(8, Math.max(1, Math.round((acfg.bitrate || 128000) / 8)), true);
          ad.setUint16(12, 1, true); ad.setUint16(14, 0, true); ad.setUint16(16, asc.length, true);
          astrf.set(asc, 18);
          hdrlParts.push(aviList('strl', aviConcat([aviChunk('strh', astrh), aviChunk('strf', astrf)])));
        }
        var hdrl = aviList('hdrl', aviConcat(hdrlParts));
        var chunkParts = [], idxParts = [], rel = 4;
        for (i = 0; i < items.length; i++) {
          var it = items[i], cid = it.kind === 'v' ? '00dc' : '01wb';
          var blk = aviChunk(cid, it.data);
          idxParts.push(aviAscii(cid), aviU32(it.key ? 0x10 : 0), aviU32(rel), aviU32(it.data.length));
          chunkParts.push(blk); rel += blk.length;
        }
        var movi = aviList('movi', aviConcat(chunkParts));
        var idx1 = aviChunk('idx1', aviConcat(idxParts));
        var body = aviConcat([aviAscii('AVI '), hdrl, movi, idx1]);
        return aviConcat([aviAscii('RIFF'), aviU32(4 + body.length), body]).buffer;
      }
    };
  }
  // MOV（QuickTime）复用 MP4 的 ISO BMFF 布局：把 ftyp 主品牌与首个兼容品牌改为 qt，播放器与剪辑软件按 QuickTime 识别。
  function patchMovFtyp(buf) {
    var u = new Uint8Array(buf);
    if (u.length >= 20 && u[4] === 0x66 && u[5] === 0x74 && u[6] === 0x79 && u[7] === 0x70) {
      u[8] = 0x71; u[9] = 0x74; u[10] = 0x20; u[11] = 0x20;
      u[16] = 0x71; u[17] = 0x74; u[18] = 0x20; u[19] = 0x20;
    }
    return buf;
  }
  // 统一输出封装：返回 { addVideoChunk, addAudioChunk, finalize()->ArrayBuffer }
  function createOutputMuxer(fmt, fps, W, H, vpick, acfg) {
    if (fmt.key === 'mp4' || fmt.key === 'mov') {
      if (typeof window.Mp4Muxer === 'undefined' || !window.Mp4Muxer.Muxer) throw new Error('MP4 封装模块未加载');
      var target = new window.Mp4Muxer.ArrayBufferTarget();
      var mcfg = { target: target, video: { codec: vpick.family, width: W, height: H, frameRate: fps }, fastStart: 'in-memory' };
      if (acfg) mcfg.audio = { codec: acfg.mux, sampleRate: AUDIO_SR, numberOfChannels: 2 };
      var muxer = new window.Mp4Muxer.Muxer(mcfg);
      return {
        addVideoChunk: function (chunk, meta) {
          if (vpick.family === 'vp9' && meta && meta.decoderConfig && !meta.decoderConfig.colorSpace) {
            meta = { decoderConfig: Object.assign({}, meta.decoderConfig, { colorSpace: { primaries: 1, transfer: 1, matrix: 1, fullRange: false } }) };
          }
          muxer.addVideoChunk(chunk, meta);
        },
        addAudioChunk: function (chunk, meta) { muxer.addAudioChunk(chunk, meta); },
        finalize: function () {
          muxer.finalize();
          return fmt.key === 'mov' ? patchMovFtyp(target.buffer) : target.buffer;
        }
      };
    }
    if (fmt.key === 'avi') {
      var av = createAviMuxer(fps, W, H, vpick, acfg);
      return {
        addVideoChunk: function (chunk, meta) { av.addVideoChunk(chunk, meta); },
        addAudioChunk: function (chunk, meta) { av.addAudioChunk(chunk, meta); },
        finalize: function () { return av.finalize(); }
      };
    }
    var mk = createMatroskaMuxer(fmt.key === 'webm' ? 'webm' : 'matroska', fps, W, H, vpick, acfg);
    return {
      addVideoChunk: function (chunk, meta) { mk.addVideoChunk(chunk, meta); },
      addAudioChunk: function (chunk, meta) { mk.addAudioChunk(chunk, meta); },
      finalize: function () { return mk.finalize(); }
    };
  }

  // ================================================================ 导出主流程
  function makeCancelError() { var e = new Error('已取消'); e.__cancel = true; return e; }

  function restoreClock(saved) {
    if (!saved) return;
    try { Date.now = saved.realNow; } catch (e) { /* ignore */ }
    try { window.requestAnimationFrame = saved.nativeRAF; } catch (e) { /* ignore */ }
    try {
      var pend = saved.rafStub && saved.rafStub.pending;
      // 必须作为 window 方法调用：直接 saved.nativeRAF(pend) 会因 this=undefined 抛 Illegal invocation 导致引擎帧循环停止
      if (typeof pend === 'function') window.requestAnimationFrame(pend);
    } catch (e) { /* ignore */ }
    try { delete window.__vt; } catch (e) { /* ignore */ }
  }

  // ================================================================ 后台静默渲染（隐藏 iframe 游戏实例）
  // 主页面保持在大厅不动；导出时新建一个移出视口的同源 iframe 加载同一游戏（共享登录态），
  // 回放只在这个隐藏 iframe 的 Laya 舞台上离线步进，抓取 iframe 画布编码为 MP4。
  // 这样不会切换主页面场景、不需要全屏遮罩，也不会让用户看到对局回放画面。
  function sceneNameInWin(w) {
    try {
      var st = w.Laya && w.Laya.stage;
      if (!st) return '';
      for (var i = 0; i < st.numChildren; i++) {
        var c = st.getChildAt(i);
        var nm = (c && c.constructor && c.constructor.name) || '';
        if (nm === 'SceneLayer' || nm === 'WindowLayer') {
          for (var j = 0; j < (c.numChildren || 0); j++) {
            var x = c.getChildAt(j);
            var cn = (x && x.constructor && x.constructor.name) || '';
            if (cn) return cn;
          }
        }
      }
    } catch (e) { /* ignore */ }
    return '';
  }
  function frameReady(w) {
    try {
      return !!(w && typeof w.Sgs === 'function' && w.Sgs.preloaded && w.Sgs.parseConfiged &&
        w.Laya && w.Laya.stage && w.document && w.document.getElementById('layaCanvas'));
    } catch (e) { return false; }
  }
  function createSilentFrame() {
    var mc = pickCanvas();
    var vw = (mc && mc.clientWidth) || window.innerWidth || 1440;
    var vh = (mc && mc.clientHeight) || window.innerHeight || 810;
    var f = document.createElement('iframe');
    f.id = 'sgs-mp4-render-frame';
    f.setAttribute('aria-hidden', 'true');
    f.setAttribute('allow', "autoplay 'none'; fullscreen 'none'");
    f.tabIndex = -1;
    // 必须留在视口内且 visibility:visible：完全离屏/visibility:hidden 的 iframe 会被浏览器节流甚至暂停
    // requestAnimationFrame，导致游戏实例长时间无法完成预加载（用户侧曾报“后台渲染引擎载入超时”）。
    // 这里放到主画面下层（z-index:-1）并以 1% 不透明度透出，视觉上不可见，但仍是活跃渲染文档。
    f.style.cssText = 'position:fixed;left:0;top:0;width:' + Math.round(vw) + 'px;height:' + Math.round(vh) +
      'px;border:0;z-index:-1;opacity:0.01;pointer-events:none;visibility:visible';
    f.src = location.href;
    (document.body || document.documentElement).appendChild(f);
    return f;
  }

  // 冻结隐藏实例的 rAF：把当前在途的 Laya 主循环回调存入 stub，供下次恢复时重新入队（否则复用实例无法推进场景切换）
  function freezeFrameRaf(w) {
    var pend = [];
    try {
      if (w.__sgsRafPump && w.__sgsRafPump.q) {
        for (var i = 0; i < w.__sgsRafPump.q.length; i++) if (w.__sgsRafPump.q[i] && w.__sgsRafPump.q[i].cb) pend.push(w.__sgsRafPump.q[i].cb);
        w.__sgsRafPump.q.length = 0;
      }
    } catch (e0) {}
    try {
      var old = w.requestAnimationFrame;
      if (old && old.__sgsStubPending && old.__sgsStubPending.length) pend = old.__sgsStubPending.concat(pend);
    } catch (e1) {}
    // Laya 主循环在启动时缓存了第一版 rAF 包装器，后续冻结/离线步进期间它仍会持续向 w.__sgsRafPump.q 入队；
    // 这里只保留最新一个挂起回调，避免离线步进 1000+ 帧后队列堆积并在恢复时一次性重放。
    var stub = function (cb) { stub.__sgsStubPending = [cb]; return 0; };
    stub.__sgsStubPending = pend;
    var sink = { q: { length: 0, push: function (item) { if (item && item.cb) stub.__sgsStubPending = [item.cb]; return 0; }, splice: function () { return []; } }, id: 1 };
    try { w.__sgsRafPump = sink; w.requestAnimationFrame = stub; w.cancelAnimationFrame = function () {}; } catch (e2) {}
  }

  // 父页面持有 rAF 泵：即使浏览器对后台 iframe 节流，也能稳定以约 60fps 驱动隐藏实例的启动与回放场景加载
  function createFramePump(frame) {
    var pump = { stopped: false, paused: false, win: null, last: 0, raf: 0, timer: 0, lastCb: null };
    function attach() {
      var w = null;
      try { w = frame.contentWindow; } catch (e) { w = null; }
      if (!w) return;
      try {
        if (w === pump.win) return;
        if (w.location && w.location.href === 'about:blank') return;
      } catch (e) { return; }
      pump.win = w;
      try {
        var prevRaf = w.requestAnimationFrame;
        w.__sgsRafPump = { q: [], id: 1 };
        // 复用的隐藏实例在冻结期间把 Laya 主循环的下一帧回调挂在 stub 上；恢复时重新入队以重启主循环
        if (prevRaf && prevRaf.__sgsStubPending && prevRaf.__sgsStubPending.length) {
          var pendList = prevRaf.__sgsStubPending.slice();
          prevRaf.__sgsStubPending.length = 0;
          for (var pi = 0; pi < pendList.length; pi++) w.__sgsRafPump.q.push({ id: w.__sgsRafPump.id++, cb: pendList[pi] });
        }
        w.requestAnimationFrame = function (cb) {
          var st = w.__sgsRafPump;
          if (!st) { try { return setTimeout(function () { cb(w.performance ? w.performance.now() : performance.now()); }, 16); } catch (e) { return 0; } }
          var id = st.id++;
          st.q.push({ id: id, cb: cb });
          return id;
        };
        w.cancelAnimationFrame = function (id) {
          var st = w.__sgsRafPump;
          if (!st) return;
          for (var i = 0; i < st.q.length; i++) if (st.q[i].id === id) { st.q.splice(i, 1); return; }
        };
      } catch (e) { /* ignore */ }
    }
    function tick() {
      if (pump.stopped) return;
      attach();
      var now = performance.now();
      if (pump.paused || !pump.win || now - pump.last < 12) return;
      pump.last = now;
      var win = pump.win, q = null;
      try { q = win.__sgsRafPump ? win.__sgsRafPump.q.splice(0) : null; } catch (e) { q = null; }
      if (q && q.length) {
        for (var i = 0; i < q.length; i++) {
          pump.lastCb = q[i].cb;
          try { q[i].cb(now); } catch (e) { /* ignore */ }
        }
      }
    }
    pump.timer = setInterval(tick, 16);
    function rafLoop() { if (pump.stopped) return; tick(); try { pump.raf = window.requestAnimationFrame(rafLoop); } catch (e) { /* ignore */ } }
    try { pump.raf = window.requestAnimationFrame(rafLoop); } catch (e) { /* ignore */ }
    // v1.2：标签页隐藏时浏览器暂停 requestAnimationFrame 并把 setInterval 节流到 1 秒（长时间隐藏进一步降到 1 分钟）一次，
    // 隐藏实例的 Laya 主循环随之降到 1fps，引擎预热与“进入回放场景”会远超 150 秒 / 45 秒上限而误报“导出超时”。
    // 标签页隐藏期间改用不受节流的 MessageChannel 自驱 tick（约 60fps）；恢复可见或泵暂停/停止时立即退出该驱动。
    pump.chan = null; pump.chanOn = false;
    try {
      if (typeof MessageChannel === 'function') {
        pump.chan = new MessageChannel();
        pump.chan.port1.onmessage = function () {
          if (pump.stopped || !pump.chanOn) return;
          try { tick(); } catch (eCh0) { /* ignore */ }
          if (pump.stopped || !pump.chanOn) return;
          try { pump.chan.port2.postMessage(0); } catch (eCh1) { pump.chanOn = false; }
        };
      }
    } catch (eChan) { pump.chan = null; }
    pump.syncChan = function () {
      var want = !!(pump.chan && !pump.stopped && !pump.paused && isPageHidden());
      if (want === pump.chanOn) return;
      pump.chanOn = want;
      if (want) { try { pump.chan.port2.postMessage(0); } catch (eCh2) { pump.chanOn = false; } }
    };
    try { document.addEventListener('visibilitychange', function () { if (pump.stopped) return; try { pump.syncChan(); } catch (eCh3) {} }); } catch (eVis) {}
    try { pump.syncChan(); } catch (eCh4) {}
    pump.attach = attach;
    pump.stop = function () {
      pump.stopped = true; pump.chanOn = false;
      try { clearInterval(pump.timer); } catch (e) { /* ignore */ }
      try { window.cancelAnimationFrame(pump.raf); } catch (e) { /* ignore */ }
      try { if (pump.chan) { pump.chan.port1.onmessage = null; pump.chan.port1.close(); pump.chan.port2.close(); pump.chan = null; } } catch (eCh5) { /* ignore */ }
    };
    return pump;
  }

  // 隐藏后台渲染实例里的回放操作条（ReplayOptBar / MatchReplayOptBar）与叠加的插件面板。
  // 导出画面只取游戏画布，DOM 面板本不会进视频；这里仍然清理 DOM，避免其它扩展/脚本在 iframe 中的浮层干扰游戏逻辑。
  // Laya 画布内的 ReplayOptBar、MatchReplayOptBar 属于游戏舞台节点，必须显式置 visible=false，否则会被画进成片。
  function sanitizeFrameDom(w) {
    try {
      var doc = w && w.document;
      if (!doc || !doc.head) return 0;
      var cv = doc.getElementById('layaCanvas');
      if (!cv) return 0;
      if (!doc.getElementById('__sgs-mp4-clean-style')) {
        var st = doc.createElement('style');
        st.id = '__sgs-mp4-clean-style';
        st.textContent = '.__sgs-mp4-hide{display:none!important}';
        doc.head.appendChild(st);
      }
      var hidden = 0;
      var kids = doc.body ? doc.body.children : [];
      for (var i = 0; i < kids.length; i++) {
        var k = kids[i];
        if (!k || k === cv || k.contains(cv)) continue;
        var tag = (k.tagName || '').toUpperCase();
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'META' || tag === 'CANVAS') continue;
        if (!k.classList.contains('__sgs-mp4-hide')) { k.classList.add('__sgs-mp4-hide'); hidden++; }
      }
      // 画布所在容器内部的 fixed 浮层同样按插件面板处理
      if (doc.body) {
        var all = doc.body.querySelectorAll('div,section,aside');
        for (var j = 0; j < all.length && j < 2000; j++) {
          var el = all[j];
          if (el === cv || el.contains(cv) || cv.contains(el)) continue;
          var cs = null;
          try { cs = w.getComputedStyle(el); } catch (eCs) { cs = null; }
          if (!cs) continue;
          if (cs.position === 'fixed' && cs.display !== 'none' && cs.visibility !== 'hidden') {
            var z = parseInt(cs.zIndex, 10) || 0;
            if (z >= 100) { if (!el.classList.contains('__sgs-mp4-hide')) { el.classList.add('__sgs-mp4-hide'); hidden++; } }
          }
        }
      }
      return hidden;
    } catch (e) { return 0; }
  }
  // 后台隐藏实例未登录大厅，回放时 UserData.Self 会回落到内置的 replaySelf；其 userBrief 字段未初始化，
  // 部分对局在渲染卡牌标记 / 任务提示时会读取 UserData.Self.UserBrief.registerTime 并抛错。
  // 此处仅在隐藏实例的 Object.prototype 上提供按实例特征匹配的兜底 getter，不影响已有 userBrief 的对象。
  function primeReplayUserData(w) {
    try {
      if (!w || w.__sgsMp4BriefGuard) return w && w.__sgsMp4BriefGuard;
      var Obj = w.Object || Object;
      var Proto = w.Proxy || Proxy;
      var base = { registerTime: 0, userID: 0, nickname: '', level: 0, vipLevel: 0, dressItemIDs: {}, modeID2AthleticSeasonNum: {}, officialRankSimpleData: null };
      var stub = new Proto(base, {
        get: function (t, k) {
          if (k in t) return t[k];
          if (typeof k === 'symbol') return undefined;
          return 0;
        }
      });
      var guard = { hits: 0 };
      w.__sgsMp4BriefGuard = guard;
      Obj.defineProperty(Obj.prototype, 'userBrief', {
        configurable: true,
        enumerable: false,
        get: function () {
          try {
            if (this && Object.prototype.hasOwnProperty.call(this, 'clientId') && typeof this.event === 'function') {
              guard.hits++;
              return stub;
            }
          } catch (eG) { /* ignore */ }
          return undefined;
        },
        set: function (v) {
          try { Obj.defineProperty(this, 'userBrief', { value: v, writable: true, configurable: true, enumerable: true }); } catch (eS) { /* ignore */ }
        }
      });
      return guard;
    } catch (e) { return null; }
  }
  function findReplayUiInWin(w) {
    var refs = { nodes: [], scene: null, count: 0 };
    try {
      var st = w.Laya && w.Laya.stage;
      if (!st) return refs;
      function visit(node, depth) {
        if (!node || depth > 8) return;
        var cn = '';
        try { cn = (node.constructor && node.constructor.name) || ''; } catch (e) {}
        if (cn === 'ReplayOptBar' || cn === 'MatchReplayOptBar' || cn === 'AssistantWindow' ||
            cn === 'PromptLayer' || cn === 'TextPromptUI' || /Plugin/i.test(cn)) {
          refs.nodes.push(node);
        }
        if (cn === 'TableGameScene') refs.scene = node;
        var n = 0;
        try { n = node.numChildren || 0; } catch (e2) {}
        for (var i = 0; i < n; i++) {
          var c = null;
          try { c = node.getChildAt(i); } catch (e3) { c = null; }
          if (c) visit(c, depth + 1);
        }
      }
      visit(st, 0);
      if (refs.scene) {
        try { if (refs.scene.replayOptBar) refs.nodes.push(refs.scene.replayOptBar); } catch (e4) {}
        try { if (refs.scene.matchReplayOptBar) refs.nodes.push(refs.scene.matchReplayOptBar); } catch (e5) {}
      }
    } catch (e) {}
    return refs;
  }
  function hideReplayUiInWin(refs) {
    if (!refs) return 0;
    var changed = 0;
    try {
      for (var i = 0; i < refs.nodes.length; i++) {
        var n = refs.nodes[i];
        try { if (n && n.visible !== false) { n.visible = false; changed++; } } catch (e2) {}
      }
      if (refs.scene) {
        try { if (typeof refs.scene.HideReplayOptBar === 'function') refs.scene.HideReplayOptBar(); } catch (e0) {}
        try { if (refs.scene.optBarClickArea) refs.scene.optBarClickArea.visible = false; } catch (e1) {}
        try { if (refs.scene.replayOptBar) { if (refs.scene.replayOptBar.visible !== false) { changed++; } refs.scene.replayOptBar.visible = false; } } catch (e6) {}
        try { if (refs.scene.matchReplayOptBar) { if (refs.scene.matchReplayOptBar.visible !== false) { changed++; } refs.scene.matchReplayOptBar.visible = false; } } catch (e7) {}
      }
    } catch (e) {}
    refs.count += changed;
    return changed;
  }
  function muteFrameMedia(w) {
    try {
      var doc = w && w.document;
      if (doc) {
        var ms = doc.querySelectorAll('audio,video');
        for (var i = 0; i < ms.length; i++) { try { ms[i].muted = true; ms[i].volume = 0; } catch (e) {} }
      }
      if (w && w.Laya && w.Laya.SoundManager) w.Laya.SoundManager.muted = true;
    } catch (e) {}
  }

  function installFrameHooks(w, snd) {
    try { w.__sgsMp4Snd = snd; } catch (eSetSnd) { /* ignore */ }
    // 捕获 iframe 内的 GameReplayManager（与主页面 installHooks 同一判据）
    try {
      var TP = w.Laya.Timer && w.Laya.Timer.prototype;
      if (TP && !TP.__sgsMp4Hooked) {
        var oLoop = TP.loop;
        TP.loop = function (delay, caller, method) {
          try {
            if (caller && typeof caller.replayStatus === 'number' &&
                typeof caller.onTimer === 'function' && typeof caller.StartReplay === 'function') {
              w.__SGS_MP4_RM__ = caller;
              // 隐藏实例无登录态：官方视角归属会退回“首个非机器人座位”（斗地主即 1 号位）。
              // 此处（StartReplay 内、首条记录下发前）把 WatchPlayerID 设为登录账号 uid，让官方归属选中“我”的座位。
              try { var wu = Number(w.__sgsMp4WatchUid) || 0; if (wu && Number(caller.WatchPlayerID) !== wu) caller.WatchPlayerID = wu; } catch (eWu) { /* ignore */ }
            }
          } catch (e) { /* ignore */ }
          return oLoop.apply(this, arguments);
        };
        TP.__sgsMp4Hooked = true;
      }
    } catch (e) { /* ignore */ }
    // 记录 iframe 内的音效事件（离线混音用），同时把实际播放音量压到 0
    try {
      var SM = w.Laya.SoundManager;
      if (SM && !SM.__sgsMp4SoundHooked) {
        var oPlay = SM.playSound;
        SM.playSound = function (url, loops, complete, soundClass, offset) {
          var ch = null;
          try { ch = oPlay.apply(this, arguments); } catch (e1) { ch = null; }
          try {
            if (ch) ch.volume = 0;
            var cur = w.__sgsMp4Snd || snd;
            if (cur && cur.logging) {
              var abs = (ch && ch.url) ? ch.url : String(url);
              var vol = (ch && typeof ch.volume === 'number') ? ch.volume : 1;
              var lp = (typeof loops === 'number') ? loops : 1;
              if (abs && abs !== 'undefined') {
                cur.events.push({ kind: 'play', t: Math.max(0, (w.__vt || 0) - cur.vt0), url: abs, vol: clamp(vol, 0, 1.5), loops: lp });
                if (ch && typeof ch.stop === 'function' && !ch.__sgsMp4StopHooked) {
                  ch.__sgsMp4StopHooked = true;
                  var oStop = ch.stop, chUrl = abs;
                  ch.stop = function () {
                    var cur2 = w.__sgsMp4Snd || cur;
                    if (cur2 && cur2.logging) cur2.events.push({ kind: 'stop', t: Math.max(0, (w.__vt || 0) - cur2.vt0), url: chUrl });
                    return oStop.apply(ch, arguments);
                  };
                }
              }
            }
          } catch (e2) { /* ignore */ }
          return ch;
        };
        SM.__sgsMp4SoundHooked = true;
      }
    } catch (e) { /* ignore */ }
  }

  // ================================================================ 座次校准（用回放引擎的真实 FixedViewId）
  // 游戏内部 Seat.Index 是 0-based 的服务器座位编号，而官方界面与规则判定使用的是 FixedViewId（1-based，按首座/行动顺序轮转）。
  // 例如 22 模式中 Seat.Index=0 的玩家可能是 FixedViewId=4（四号位/先手），直接用 Index+1 会错标成 1 号位/后手。
  // 这里在隐藏的同源游戏实例里加载一次回放，读取引擎结算出的 Seats[].FixedViewId（与官方 UI「X号位」完全一致）。
  // 快速路径（v3.4.0）：座次与先后手在回放记录里已有直接证据，无需启动隐藏游戏实例：
  //   1) logicmsg.ModeGameActionOrderListNotify（ProtoBufId 200485954，2v2 欢乐、军争等对局开局后都会下发）：
  //      gameUserActionOrderList[].actionOrderIndex 是 0-based 行动顺序，引擎 onModeGameActionorderListNotify
  //      据此写入 Seat.FixedViewId = actionOrderIndex + 1（并在该局内不再被普通轮转覆盖），是最高优先级证据。
  //   2) logicmsg.MsgFirstPhaseRole（ProtoBufId 2500360928）：仅给首座 seatId，按引擎 UpdateSeatFixedViewID 的规则
  //      从首座起按 Seat.Index 升序循环，依次给全场 N 个座位赋 FixedViewId=1..N。
  // 两条证据都缺失时才回退到隐藏引擎探针（probeSeatsForBuffer），保证冷门模式仍有兜底。
  var PID_ACTION_ORDER_NOTIFY = 200485954;
  var PID_FIRST_PHASE_ROLE = 2500360928;
  var SEAT_EVIDENCE_SCAN_RECORDS = 400;

  function scanReplaySeatEvidence(buf, head) {
    var out = { actionList: null, firstSeat: -1, scanned: 0 };
    if (!buf || !head || typeof head.recordOffset !== 'number') return out;
    var dv = new DataView(buf);
    var p = head.recordOffset, n = 0;
    while (p + 16 <= buf.byteLength && n < SEAT_EVIDENCE_SCAN_RECORDS) {
      var pid = dv.getUint32(p + 8, true);
      var ln = dv.getUint32(p + 12, true);
      p += 16;
      if (p + ln > buf.byteLength) break;
      n++;
      try {
        if (pid === PID_ACTION_ORDER_NOTIFY && !out.actionList) {
          var wb = wbMgr();
          if (wb && wb.root && typeof wb.root.lookupType === 'function') {
            var T = wb.root.lookupType('logicmsg.ModeGameActionOrderListNotify');
            var o = T.toObject(T.decode(new Uint8Array(buf, p, ln)), { long: false, defaults: true });
            var list = o && o.gameUserActionOrderList;
            if (list && list.length) {
              var arr = [];
              for (var i = 0; i < list.length; i++) {
                arr.push({
                  seatId: Number(list[i].actionSeatId) || 0,
                  fixedViewId: (Number(list[i].actionOrderIndex) || 0) + 1
                });
              }
              out.actionList = arr;
            }
          }
        } else if (pid === PID_FIRST_PHASE_ROLE && out.firstSeat < 0) {
          var wb2 = wbMgr();
          if (wb2 && wb2.root && typeof wb2.root.lookupType === 'function') {
            var TF = wb2.root.lookupType('logicmsg.MsgFirstPhaseRole');
            var of = TF.toObject(TF.decode(new Uint8Array(buf, p, ln)), { long: false, defaults: true });
            out.firstSeat = Number(of && of.seatId) || 0;
          }
        }
      } catch (eScan) { /* 单条消息解析失败不影响继续扫描 */ }
      p += ln;
      if (out.actionList) break;             // 行动顺序通知优先级最高，命中即可结束扫描
    }
    out.scanned = n;
    return out;
  }

  function resolveSeatsFast(buf, head, tb, uid) {
    try {
      if (!tb || !tb.seats || !tb.seats.length || !uid) return null;
      var self = null;
      for (var i = 0; i < tb.seats.length; i++) {
        if (String(tb.seats[i].userId) === String(uid)) { self = tb.seats[i]; break; }
      }
      if (!self) return null;
      var selfSeat = Number(self.seatId) || 0;
      var ev = scanReplaySeatEvidence(buf, head);
      if (ev.actionList && ev.actionList.length) {
        var fv = 0;
        for (var j = 0; j < ev.actionList.length; j++) {
          if (ev.actionList[j].seatId === selfSeat) { fv = ev.actionList[j].fixedViewId; break; }
        }
        if (fv > 0) {
          return { fixedViewId: fv, seatCount: ev.actionList.length, seatIndex: selfSeat, method: 'actionOrder', scanned: ev.scanned };
        }
      }
      if (ev.firstSeat >= 0) {
        var sorted = tb.seats.map(function (s) { return Number(s.seatId) || 0; }).sort(function (a, b) { return a - b; });
        var pos = sorted.indexOf(ev.firstSeat), selfPos = sorted.indexOf(selfSeat);
        if (pos >= 0 && selfPos >= 0) {
          return {
            fixedViewId: ((selfPos - pos + sorted.length) % sorted.length) + 1,
            seatCount: sorted.length, seatIndex: selfSeat, method: 'firstPhaseRole', scanned: ev.scanned
          };
        }
      }
      return null;
    } catch (e) { return null; }
  }

  function applyFastSeatInfo(vm, info) {
    if (!vm || !info || !(info.fixedViewId > 0)) return null;
    vm.seatLabel = info.fixedViewId + '号位';
    if (inGroup('happy', vm.rule)) vm.identity = identityOf(vm.rule, vm.figure, info);
    vm.fixedViewId = info.fixedViewId;
    vm.seatCount = info.seatCount || 0;
    vm.engineFigure = 0;
    return info;
  }

  var seatProbe = { frame: null, pump: null, win: null, ready: null, lastErr: '', warmed: false };

  function frameFindByCtor(w, name) {
    try {
      var st = w && w.Laya && w.Laya.stage;
      if (!st) return null;
      var found = null;
      function visit(node, depth) {
        if (!node || depth > 9 || found) return;
        var cn = '';
        try { cn = (node.constructor && node.constructor.name) || ''; } catch (e) { cn = ''; }
        if (cn === name) { found = node; return; }
        var n = 0;
        try { n = node.numChildren || 0; } catch (e2) { n = 0; }
        for (var i = 0; i < n; i++) {
          var c = null;
          try { c = node.getChildAt(i); } catch (e3) { c = null; }
          if (c) visit(c, depth + 1);
        }
      }
      visit(st, 0);
      return found;
    } catch (e) { return null; }
  }
  function frameFindExit(w) {
    try {
      var st = w && w.Laya && w.Laya.stage;
      if (!st) return null;
      var found = null, seen = 0;
      function visit(node, depth) {
        if (!node || depth > 12 || found) return;
        seen++; if (seen > 15000) return;
        try { if (typeof node.confirmQuitReplay === 'function') { found = node; return; } } catch (e) {}
        var n = 0; try { n = node.numChildren || 0; } catch (e2) { n = 0; }
        for (var i = 0; i < n; i++) { var c = null; try { c = node.getChildAt(i); } catch (e3) { c = null; } if (c) visit(c, depth + 1); }
      }
      visit(st, 0);
      return found;
    } catch (e) { return null; }
  }
  function readFrameSeats(w) {
    try {
      var scene = frameFindByCtor(w, 'TableGameScene');
      if (!scene) return null;
      var ctx = scene.gameManager || null;
      var list = (ctx && ctx.Seats) || scene.seats || null;
      if (!list || !list.length) return null;
      var out = [];
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (!s) continue;
        var uid = '';
        try { uid = s.PlayerInfo ? String(s.PlayerInfo.ClientId || '') : ''; } catch (e) {}
        out.push({
          Index: Number(s.Index) || 0,
          FixedViewId: Number(s.FixedViewId) || 0,
          Figure: Number(s.Figure) || 0,
          uid: uid,
          isSelf: !!s.IsSelf
        });
      }
      return out;
    } catch (e) { return null; }
  }
  function frameStopReplay(w) {
    try {
      var rm = w && w.__SGS_MP4_RM__;
      if (rm && rm.replayStatus === 1 && typeof rm.StopReplay === 'function') rm.StopReplay();
    } catch (e) {}
    try {
      var ex = frameFindExit(w);
      if (ex && typeof ex.confirmQuitReplay === 'function') { ex.confirmQuitReplay(); return true; }
    } catch (e1) {}
    try {
      var sc = frameFindByCtor(w, 'TableGameScene');
      var ctx = sc && sc.gameManager;
      if (ctx && typeof ctx.LeaveGameScene === 'function') { ctx.LeaveGameScene(); return true; }
    } catch (e2) {}
    return false;
  }
  function destroySeatProbe() {
    try { if (seatProbe.pump) seatProbe.pump.stop(); } catch (e) {}
    try { if (seatProbe.frame && seatProbe.frame.parentNode) seatProbe.frame.parentNode.removeChild(seatProbe.frame); } catch (e2) {}
    seatProbe.frame = null; seatProbe.pump = null; seatProbe.win = null; seatProbe.ready = null;
  }
  async function ensureSeatProbe() {
    if (seatProbe.win && seatProbe.frame && seatProbe.frame.isConnected && frameReady(seatProbe.win)) return seatProbe.win;
    if (seatProbe.ready) return seatProbe.ready;
    seatProbe.ready = (async function () {
      var f = createSilentFrame();
      f.id = 'sgs-mp4-probe-frame';
      var pump = createFramePump(f);
      seatProbe.frame = f; seatProbe.pump = pump;
      var w = null, t0 = performance.now(), lastGoClick = 0;
      for (;;) {
        try {
          w = f.contentWindow;
          if (w && w.Laya && w.Laya.SoundManager) w.Laya.SoundManager.muted = true;
          if (frameReady(w)) break;
          // v1.3：与后台渲染实例一致，“进入游戏”按钮按 1.5 秒间隔重试点击（首次点击可能早于页面脚本绑定而落空）
          if (w && w.document && performance.now() - t0 > 1200 && performance.now() - lastGoClick > 1500) {
            var b = w.document.getElementById('goInGameBtn');
            if (b && b.offsetParent !== null) { lastGoClick = performance.now(); try { b.click(); } catch (eB) {} }
          }
        } catch (e0) {}
        if (performance.now() - t0 > 150000) throw new Error('座次校准引擎载入超时');
        await waitTick(100);
      }
      muteFrameMedia(w);
      primeReplayUserData(w);
      installFrameHooks(w, { events: [], vt0: 0, logging: false });
      await waitTick(600);
      muteFrameMedia(w);
      seatProbe.win = w;
      return w;
    })().catch(function (e) {
      seatProbe.lastErr = errText(e);
      destroySeatProbe();
      throw e;
    });
    return seatProbe.ready;
  }
  function warmSeatProbe() {
    if (seatProbe.warmed || seatProbe.win || seatProbe.ready) return;
    if (!gameReady() || state.busy) return;
    try { if (currentSceneName() === 'TableGameScene') return; } catch (e) { return; }
    // 页面生命周期内只自动预热一次；失败则等用户选择战绩时按需重试，避免后台无限重试
    seatProbe.warmed = true;
    ensureSeatProbe().catch(function () {});
  }
  async function probeSeatsForBuffer(buf, uid) {
    var lastErr = null;
    for (var attempt = 0; attempt < 2; attempt++) {
      try {
        var w = await ensureSeatProbe();
        muteFrameMedia(w);
        if (sceneNameInWin(w) === 'TableGameScene') {
          frameStopReplay(w);
          try { await waitFor(function () { return sceneNameInWin(w) !== 'TableGameScene'; }, 6000, 'leave', 100); } catch (eL) {}
        }
        var dst = new w.Uint8Array(buf.byteLength);
        dst.set(new Uint8Array(buf));
        try { w.__sgsMp4WatchUid = Number(uid) || 0; } catch (eWu1) { /* ignore */ }
        try { w.Sgs.PlayLocalRecord(dst.buffer); } catch (ePlay) { throw new Error('启动座次校准回放失败：' + errText(ePlay)); }
        var t0 = performance.now(), seats = null;
        for (;;) {
          muteFrameMedia(w);
          if (sceneNameInWin(w) === 'TableGameScene') {
            var st = readFrameSeats(w);
            if (st && st.length) {
              var self = null;
              for (var i = 0; i < st.length; i++) if (String(st[i].uid) === String(uid)) { self = st[i]; break; }
              if (!self) for (var j = 0; j < st.length; j++) if (st[j].isSelf) { self = st[j]; break; }
              if (self && self.FixedViewId > 0) { seats = st; break; }
              // 个别模式没有 FixedViewId（如特殊活动），等 2.5 秒仍为 0 时也返回座位表，避免卡死
              if (performance.now() - t0 > 2500) { seats = st; break; }
            }
          }
          if (performance.now() - t0 > 18000) break;
          await sleep(70);
        }
        try { frameStopReplay(w); } catch (eS) {}
        try { await waitFor(function () { return sceneNameInWin(w) !== 'TableGameScene'; }, 5000, 'leave', 100); } catch (eL2) {}
        if (seats && seats.length) {
          // 用完即销毁隐藏实例，避免常驻占用 CPU；下次选择时按需重新载入（约数秒）
          seatProbe.warmed = true;
          destroySeatProbe();
          return seats;
        }
        throw new Error('未能从回放引擎读取到座次');
      } catch (e) {
        lastErr = e;
        destroySeatProbe();
      }
    }
    throw lastErr || new Error('座次校准失败');
  }
  function seatInfoFromList(seats, uid) {
    if (!seats || !seats.length) return null;
    var self = null;
    for (var i = 0; i < seats.length; i++) if (String(seats[i].uid) === String(uid)) { self = seats[i]; break; }
    if (!self) for (var j = 0; j < seats.length; j++) if (seats[j].isSelf) { self = seats[j]; break; }
    if (!self) return null;
    // Seats 数组可能包含空座位（2v2 牌桌有 8 个座位槽），FixedViewId 只分配给本局实际入座的 N 个玩家（1..N）
    var active = 0;
    for (var k = 0; k < seats.length; k++) if (Number(seats[k].FixedViewId) > 0) active++;
    return { fixedViewId: Number(self.FixedViewId) || 0, seatCount: active || seats.length, seatIndex: Number(self.Index) || 0, engineFigure: Number(self.Figure) || 0 };
  }
  function applySeatInfoToVM(vm, seats, uid) {
    var info = seatInfoFromList(seats, uid);
    if (!info) return null;
    if (info.fixedViewId > 0) vm.seatLabel = info.fixedViewId + '号位';
    if (inGroup('happy', vm.rule)) vm.identity = identityOf(vm.rule, vm.figure, info);
    vm.fixedViewId = info.fixedViewId;
    vm.seatCount = info.seatCount;
    vm.engineFigure = info.engineFigure;
    return info;
  }

  // ================================================================ 后台渲染实例池（预热 / 停泊 / 复用）
  // v3.4.0：隐藏实例的冷启动（载入完整游戏客户端）本身会带来数秒主线程卡顿，是「边玩边导」卡顿的主要来源。
  // 因此在大厅空闲时提前载入一次隐藏实例，载入完成后立即停泊：停止 rAF 泵、还原时钟、静音、冻结回放，
  // 停泊期间不驱动 Laya 帧循环，只保留内存；开始后台导出时直接唤醒复用，省去冷启动等待与卡顿。
  // 导出完成后同样停泊 90 秒供连续导出复用，超时释放内存。
  var bgEngine = { frame: null, win: null, pump: null, parked: false, booting: null, prewarmTried: false, destroyTimer: 0, onProgress: null, lastCb: null, recordsSeenAt: 0, gen: 0, bootAbort: null, prewarmFails: 0, prewarmRetryAt: 0 };

  function bgEngineAlive() {
    return !!(bgEngine.frame && bgEngine.frame.isConnected && bgEngine.win && bgEngine.win.document && frameReady(bgEngine.win));
  }
  function destroyBgEngine() {
    try { if (bgEngine.destroyTimer) clearTimeout(bgEngine.destroyTimer); } catch (e0) {}
    bgEngine.destroyTimer = 0;
    try { if (bgEngine.pump) bgEngine.pump.stop(); } catch (e1) {}
    try {
      if (bgEngine.win) {
        bgEngine.win.requestAnimationFrame = function () { return 0; };
        if (bgEngine.win.__sgsOrigDateNow) bgEngine.win.Date.now = bgEngine.win.__sgsOrigDateNow;
      }
    } catch (e2) {}
    try { if (bgEngine.frame && bgEngine.frame.parentNode) bgEngine.frame.parentNode.removeChild(bgEngine.frame); } catch (e3) {}
    bgEngine.gen++;
    bgEngine.frame = null; bgEngine.win = null; bgEngine.pump = null; bgEngine.parked = false; bgEngine.booting = null; bgEngine.onProgress = null; bgEngine.lastCb = null; bgEngine.bootAbort = null;
  }
  function parkBgEngine(reason) {
    if (!bgEngineAlive()) { destroyBgEngine(); return; }
    var w = bgEngine.win;
    try { if (bgEngine.pump && bgEngine.pump.lastCb) bgEngine.lastCb = bgEngine.pump.lastCb; } catch (eCb) {}
    try { if (bgEngine.pump) bgEngine.pump.stop(); } catch (e0) {}
    try {
      // 冻结 rAF 队列与虚拟时钟：没有帧驱动后舞台不再渲染/推进逻辑，只保留静态内存；
      // 挂起的 Laya 主循环回调由 freezeFrameRaf 保存，唤醒时重新入队以推进「退出上一局回放 → 进入新回放」的场景切换
      freezeFrameRaf(w);
      if (w.__sgsOrigDateNow) w.Date.now = w.__sgsOrigDateNow;
      muteFrameMedia(w);
      if (w.Laya && w.Laya.SoundManager) w.Laya.SoundManager.muted = true;
      if (w.__sgsMp4Snd) w.__sgsMp4Snd.logging = false;
    } catch (e1) {}
    bgEngine.parked = true;
    if (bgEngine.destroyTimer) { try { clearTimeout(bgEngine.destroyTimer); } catch (e2) {} bgEngine.destroyTimer = 0; }
    if (reason === 'afterExport') {
      bgEngine.destroyTimer = setTimeout(function () { destroyBgEngine(); }, 90000);
    }
  }
  function resumeBgEngine() {
    if (!bgEngineAlive()) return null;
    if (bgEngine.destroyTimer) { try { clearTimeout(bgEngine.destroyTimer); } catch (e0) {} bgEngine.destroyTimer = 0; }
    var w = bgEngine.win, f = bgEngine.frame;
    try { if (w.__sgsOrigDateNow) w.Date.now = w.__sgsOrigDateNow; } catch (e1) {}
    var pump = createFramePump(f);
    pump.attach();
    // 离线步进结束后 Laya 不会再主动登记下一帧；用停泊前记录的主循环回调重新点火，恢复隐藏实例的场景推进
    try {
      var wq = w.__sgsRafPump;
      if (wq && wq.q && wq.q.length === 0 && bgEngine.lastCb) wq.q.push({ id: wq.id++, cb: bgEngine.lastCb });
    } catch (eSeed) {}
    bgEngine.pump = pump;
    bgEngine.parked = false;
    return w;
  }
  async function ensureBgEngine(onProgress, bootAbort) {
    if (onProgress) bgEngine.onProgress = onProgress;
    if (bootAbort) bgEngine.bootAbort = bootAbort;
    if (bgEngineAlive()) {
      if (bgEngine.parked) resumeBgEngine();
      else if (bgEngine.pump) { bgEngine.pump.paused = false; try { bgEngine.pump.syncChan(); } catch (eSync0) {} }
      muteFrameMedia(bgEngine.win);
      sanitizeFrameDom(bgEngine.win);
      primeReplayUserData(bgEngine.win);
      return { frame: bgEngine.frame, win: bgEngine.win, pump: bgEngine.pump, reused: true };
    }
    if (bgEngine.booting) {
      // v1.3：boot 还在等，但对应 iframe 已被移出文档（取消收尾等）→ 该 boot 已失效，不能把它的 promise 交给调用方空等到超时
      if (bgEngine.frame && bgEngine.frame.isConnected) return bgEngine.booting;
      bgEngine.booting = null;
      try { if (bgEngine.frame && bgEngine.frame.parentNode) bgEngine.frame.parentNode.removeChild(bgEngine.frame); } catch (eOldF) {}
      bgEngine.frame = null; bgEngine.pump = null;
    }
    var myGen = ++bgEngine.gen;
    bgEngine.booting = (async function () {
      var f = createSilentFrame();
      f.id = 'sgs-mp4-render-frame';
      var pump = createFramePump(f);
      bgEngine.frame = f; bgEngine.pump = pump; bgEngine.parked = false;
      var w = null, t0 = performance.now(), lastUi = 0, lastGoClick = 0, loginSince = 0;
      function bootAborted() {
        if (bgEngine.gen !== myGen) return true;
        try { if (bgEngine.bootAbort && bgEngine.bootAbort()) return true; } catch (eAb) { /* ignore */ }
        return false;
      }
      for (;;) {
        if (bootAborted()) throw makeCancelError();
        try {
          w = f.contentWindow;
          if (w && w.Laya && w.Laya.SoundManager) w.Laya.SoundManager.muted = true;
          if (frameReady(w)) break;
          var el0 = performance.now() - t0;
          // v1.3：“进入游戏”按钮不再只点一次——页面脚本尚未绑定点击处理时首次点击会落空，
          // 旧实现点击一次后即不再重试，实例会一直停在登录页直到 150 秒超时。改为每 1.5 秒重试点击。
          if (w && w.document && el0 > 1200 && performance.now() - lastGoClick > 1500) {
            var gbtn = w.document.getElementById('goInGameBtn');
            if (gbtn && gbtn.offsetParent !== null) { lastGoClick = performance.now(); try { gbtn.click(); } catch (eBtn) { /* ignore */ } }
          }
          if (w && w.document && el0 > 5000) {
            var inLogin = false;
            try { inLogin = String(w.location.href).indexOf('/login/') >= 0; } catch (eLoc) { inLogin = false; }
            if (inLogin) loginSince = loginSince || performance.now(); else loginSince = 0;
            // 停在登录页超过 30 秒（期间已多次点击“进入游戏”）：自动登录未生效，给出可操作提示，不再空等 150 秒
            if (loginSince && performance.now() - loginSince > 30000) {
              var eLogin = new Error('后台渲染实例无法自动登录：请先在游戏页面退出登录并重新登录，再重试导出');
              eLogin.__noRetry = true;
              throw eLogin;
            }
          }
        } catch (e0) {
          if (e0 && (e0.__cancel || e0.__noRetry)) throw e0;
          /* 跨导航瞬间可能抛错 */
        }
        var el = performance.now() - t0;
        if (el > 150000) {
          var diag = '';
          try {
            diag = '（地址 ' + String(w.location.href).slice(-48) + '，Sgs=' + (typeof w.Sgs) +
              '，preloaded=' + !!(w.Sgs && w.Sgs.preloaded) + '，parseConfiged=' + !!(w.Sgs && w.Sgs.parseConfiged) +
              '，canvas=' + !!(w.document && w.document.getElementById('layaCanvas')) + '）';
          } catch (eDiag) { /* ignore */ }
          throw new Error('后台渲染引擎载入超时，请刷新页面后重试' + diag);
        }
        if (el - lastUi > 500) {
          lastUi = el;
          if (bgEngine.onProgress) { try { bgEngine.onProgress(el); } catch (ePg) {} }
        }
        // 隐藏标签页的 setTimeout 会被节流（长时间隐藏后降为每分钟一次），轮询改用 waitTick（MessageChannel 计时）
        await waitTick(100);
      }
      muteFrameMedia(w);
      sanitizeFrameDom(w);
      primeReplayUserData(w);
      try { w.Laya.SoundManager.muted = true; } catch (e1) { /* ignore */ }
      try { w.__sgsOrigDateNow = w.Date.now; } catch (e2) { /* ignore */ }
      bgEngine.win = w;
      await waitTick(500);
      if (bootAborted()) throw makeCancelError();
      muteFrameMedia(w);
      if (bgEngine.gen === myGen) bgEngine.booting = null;
      return { frame: f, win: w, pump: pump, reused: false };
    })().catch(function (e) {
      if (bgEngine.gen === myGen) {
        bgEngine.booting = null;
        bgEngine.bootAbort = null;
        destroyBgEngine();
      }
      throw e;
    });
    return bgEngine.booting;
  }
  function maybePrewarmBgEngine() {
    if (bgEngineAlive() || bgEngine.booting || state.busy) return;
    var now0 = performance.now();
    if (bgEngine.prewarmTried) {
      // v1.3：预热失败（超时 / 未登录等）后 30 秒允许再预热，最多两次；仍然失败则不再自动预热，导出时按需冷启动
      if (!bgEngine.prewarmRetryAt || now0 < bgEngine.prewarmRetryAt || bgEngine.prewarmFails >= 2) return;
      bgEngine.prewarmRetryAt = 0;
    }
    if (!gameReady() || !inLobby() || totalRecordCount() <= 0) return;
    if (ui.loading || ui.selBusy) return;
    var now = now0;
    if (!bgEngine.recordsSeenAt) bgEngine.recordsSeenAt = now;
    // 列表出现后的前 3 秒是用户最可能在面板里连续点选战绩的时段，此时不启动隐藏实例预热，避免冷启动抢占主线程；
    // 另外要求至少 2 秒没有键鼠输入，用户正在操作时一律让路。前台空闲后预热，载入完成即停泊（不占 CPU）。
    if (now - bgEngine.recordsSeenAt < 3000) return;
    if (lastUserInputAt && now - lastUserInputAt < 2000) return;
    bgEngine.prewarmTried = true;
    ensureBgEngine(null).then(function () {
      if (!state.busy) parkBgEngine('prewarm');
    }).catch(function () {
      // 预热失败不影响正常使用，导出时会重新按需载入；记录失败次数并安排一次冷却后的重试
      bgEngine.prewarmFails = (bgEngine.prewarmFails || 0) + 1;
      bgEngine.prewarmRetryAt = performance.now() + 30000;
    });
  }

  async function doExportBackground() {
    if (state.busy) return;
    if (!ui.selInfo || !ui.selInfo.buf) return;
    var opt = {
      quality: (QUALITY[ui.quality] ? ui.quality : 'high'),
      speed: (SPEEDS.indexOf(Number(ui.speed)) >= 0 ? Number(ui.speed) : 1),
      audio: !!ui.audio,
      fps: normalizeFps(ui.fps),
      format: normalizeFormat(ui.format),
      codecPref: (ui.codecPref === 'avc' || ui.codecPref === 'vp9') ? ui.codecPref : 'auto',
      audioKbps: (AUDIO_KBPS_OPTIONS.indexOf(Number(ui.audioKbps)) >= 0 ? Number(ui.audioKbps) : DEFAULT_AUDIO_KBPS),
      tailMs: Math.round((TAIL_OPTIONS.indexOf(Number(ui.tailSec)) >= 0 ? Number(ui.tailSec) : DEFAULT_TAIL_SEC) * 1000)
    };
    var fmtPre = formatInfo(opt.format);
    if (opt.codecPref === 'avc' && !fmtPre.canAvc) opt.codecPref = 'auto';
    if (opt.codecPref === 'vp9' && !fmtPre.canVp9) opt.codecPref = 'auto';
    var fmt = formatInfo(opt.format);
    var rec = ui.selInfo.rec;
    var buf = ui.selInfo.buf;
    state.busy = true;
    state.cancel = false;
    state.lastResult = null;
    state.lastError = null;
    state.lastErrorStack = '';
    setResultIdle('正在导出，完成后在此显示结果');
    updateControls();
    var frame = null;
    var pump = null;
    var venc = null;
    var audioOn = false;
    var exportOk = false;
    var w = null;
    var snd = { events: [], vt0: 0, logging: false };
    try {
      var tWall0 = performance.now();
      showPhase('preparing', '正在载入后台渲染引擎…');
      setProgress(2, '正在载入后台渲染引擎…');
      var head = ui.selInfo.head || parseHead(buf);
      var totalMs = replayTotalMs(head, buf);

      // 1) 取用后台渲染实例：优先唤醒大厅预热的停泊实例（秒开、无冷启动卡顿）；没有预热实例时才按需冷启动
      var bootProgress = function (bootEl) {
        if (state.cancel) return;
        var pct = 2 + Math.min(6, bootEl / 1000 * 0.4);
        setProgress(pct, '正在载入后台渲染引擎… ' + Math.round(bootEl / 1000) + ' 秒');
      };
      var cancelBoot = function () { return !!state.cancel; };
      // v1.3：实例载入偶发超时不再直接报错——销毁后冷启动重试一次（取消与“无法自动登录”不重试）
      var eng = null;
      for (var bootTry = 0; bootTry < 2; bootTry++) {
        try { eng = await ensureBgEngine(bootProgress, cancelBoot); break; }
        catch (eBoot) {
          if (state.cancel || (eBoot && eBoot.__cancel)) throw makeCancelError();
          if (bootTry >= 1 || (eBoot && eBoot.__noRetry)) throw eBoot;
          try { destroyBgEngine(); } catch (eDest0) { /* ignore */ }
          showPhase('preparing', '正在重新载入后台渲染引擎…');
          setProgress(2, '正在重新载入后台渲染引擎…');
          await waitTick(400);
        }
      }
      if (state.cancel) throw makeCancelError();
      if (bgEngine.win === eng.win && bgEngine.parked) { resumeBgEngine(); eng.frame = bgEngine.frame; eng.win = bgEngine.win; eng.pump = bgEngine.pump; }
      frame = eng.frame; pump = eng.pump; w = eng.win;
      state.bgEngineReused = !!eng.reused;
      bgEngine.onProgress = null;
      if (eng.reused) setProgress(8, '已复用后台渲染引擎，正在准备编码…');
      else setProgress(8, '渲染引擎已就绪，正在准备编码…');
      muteFrameMedia(w);
      sanitizeFrameDom(w);
      primeReplayUserData(w);
      try { if (w.Laya && w.Laya.SoundManager) w.Laya.SoundManager.muted = true; } catch (e1) { /* ignore */ }
      // 复用实例可能仍停留在上一局回放的结算/回放场景，先退出再启动新回放
      try {
        if (sceneNameInWin(w) === 'TableGameScene' || (w.__SGS_MP4_RM__ && w.__SGS_MP4_RM__.replayStatus === 1)) {
          frameStopReplay(w);
          try { await waitFor(function () { return sceneNameInWin(w) !== 'TableGameScene'; }, 4000, 'leave', 100); } catch (eLeave) {
            try { frameStopReplay(w); } catch (eStop2) {}
            try { await waitFor(function () { return sceneNameInWin(w) !== 'TableGameScene'; }, 4000, 'leave', 100); } catch (eLeave2) {}
          }
          if (sceneNameInWin(w) === 'TableGameScene') {
            // v1.2：复用实例退不出上一局场景（停在 STOP / 结算面板占位）时，销毁并冷启动一台干净实例，
            // 避免带着旧场景直接 PlayLocalRecord 后卡到“后台回放场景进入超时，请刷新页面后重试”
            try { destroyBgEngine(); } catch (eDes0) {}
            var engFresh = await ensureBgEngine(function (bootEl) {
              if (state.cancel) return;
              setProgress(2 + Math.min(6, bootEl / 1000 * 0.4), '正在载入后台渲染引擎… ' + Math.round(bootEl / 1000) + ' 秒');
            });
            if (state.cancel) throw makeCancelError();
            eng = engFresh;
            frame = engFresh.frame; pump = engFresh.pump; w = engFresh.win;
            state.bgEngineReused = false;
            muteFrameMedia(w);
            sanitizeFrameDom(w);
            primeReplayUserData(w);
            try { if (w.Laya && w.Laya.SoundManager) w.Laya.SoundManager.muted = true; } catch (e1c) { /* ignore */ }
          }
        }
      } catch (eLeave0) { /* ignore */ }
      var cv = w.document.getElementById('layaCanvas');
      var W = cv.width, H = cv.height;
      if (!W || !H || W < 320 || H < 180) throw new Error('后台渲染画布尺寸异常');
      var q = QUALITY[opt.quality] || QUALITY.high;
      var bitrate = Math.round(q.mbps * 1000000);
      var fps = opt.fps;
      var vpick = await pickVideoConfig(W, H, bitrate, fps, opt.codecPref, fmt.key);
      var acfg = opt.audio ? await pickAudioConfig(opt.audioKbps, fmt.key) : null;
      state.codecLabel = vpick.label;
      var muxer = createOutputMuxer(fmt, fps, W, H, vpick, acfg);
      var encErr = null;
      venc = new VideoEncoder({
        output: function (chunk, meta) {
          try { muxer.addVideoChunk(chunk, meta); } catch (e) { encErr = e; }
        },
        error: function (e) { encErr = e; }
      });
      venc.configure(Object.assign({}, vpick.config, { width: W, height: H, bitrate: bitrate, framerate: fps }));

      // 2) 在隐藏 iframe 内启动回放（主页面场景完全不动）；v1.3：45 秒内未进入回放场景时销毁当前实例、冷启动新实例重试一次
      var rm = null;
      var playErr = null;
      for (var playTry = 0; playTry < 2; playTry++) {
        installFrameHooks(w, snd);
        setProgress(5, '正在准备对局数据…');
        var dst = new w.Uint8Array(buf.byteLength);
        dst.set(new Uint8Array(buf));
        // 隐藏实例没有登录态：把本账号 uid 交给帧钩子作为 WatchPlayerID，官方视角归属才会按“我”的座位（而非 1 号位）
        try { w.__sgsMp4WatchUid = userId(); } catch (eWu2) { /* ignore */ }
        try { w.Sgs.PlayLocalRecord(dst.buffer); } catch (ePlay) { throw new Error('启动回放失败：' + errText(ePlay)); }
        rm = null;
        var tPlay0 = performance.now();
        var enteredScene = false;
        for (;;) {
          if (state.cancel) throw makeCancelError();
          try {
            rm = w.__SGS_MP4_RM__;
            if (rm && rm.replayStatus === 1 && sceneNameInWin(w) === 'TableGameScene') { enteredScene = true; break; }
          } catch (e2) { /* ignore */ }
          if (performance.now() - tPlay0 > 45000) break;
          await waitTick(80);
        }
        if (enteredScene) { playErr = null; break; }
        var stDiag = '';
        try {
          stDiag = '当前场景 ' + sceneNameInWin(w) + '，回放状态 ' + (w.__SGS_MP4_RM__ ? w.__SGS_MP4_RM__.replayStatus : '无') +
            '，虚拟时钟 ' + (w.__vt ? '已冻结' : '正常') + '，标签页' + (isPageHidden() ? '隐藏' : '可见') + '，渲染泵' + ((pump && pump.chanOn) ? '通道驱动' : '定时器驱动');
        } catch (eDiag0) { /* ignore */ }
        playErr = new Error('后台回放场景进入超时，请刷新页面后重试' + (stDiag ? '（' + stDiag + '）' : ''));
        if (playTry >= 1) break;
        showPhase('preparing', '正在重新载入后台渲染引擎…');
        setProgress(3, '正在重新载入后台渲染引擎…');
        try { destroyBgEngine(); } catch (eDest1) { /* ignore */ }
        await waitTick(400);
        var engRt = await ensureBgEngine(bootProgress, cancelBoot);
        if (state.cancel) throw makeCancelError();
        frame = engRt.frame; pump = engRt.pump; w = engRt.win;
        state.bgEngineReused = false;
        muteFrameMedia(w);
        sanitizeFrameDom(w);
        primeReplayUserData(w);
        try { if (w.Laya && w.Laya.SoundManager) w.Laya.SoundManager.muted = true; } catch (e1d) { /* ignore */ }
      }
      if (playErr) throw playErr;
      // 回放计时器在 StartReplay 内立即启动，场景加载期间可能已消耗开场数秒；场景就绪后先暂停，稍后在虚拟时钟下用 Replay() 回到第 0 秒
      try { if (rm && rm.replayStatus === 1 && typeof rm.Pause === 'function') rm.Pause(); } catch (ePause2) { /* ignore */ }
      // 3) 先让暂停中的回放场景在真实 rAF 下稳定约 0.3 秒（回放时钟不前进），再停掉 rAF 泵，切换虚拟时钟逐帧步进
      await waitTick(300);
      pump.paused = true;
      try { pump.syncChan(); } catch (eSync1) { /* ignore */ }
      muteFrameMedia(w);
      sanitizeFrameDom(w);
      var cleanRefs = findReplayUiInWin(w);
      var replayUiTotal = hideReplayUiInWin(cleanRefs);
      try { if (w.__sgsRafPump) w.__sgsRafPump.q.length = 0; } catch (eQ) { /* ignore */ }
      freezeFrameRaf(w);
      try { if (!w.__sgsOrigDateNow) w.__sgsOrigDateNow = w.Date.now; } catch (eOrigDate) {}
      w.__vt = w.Date.now();
      w.Date.now = function () { return w.__vt; };
      // 回到第 0 秒：官方“重播”入口会重置 playedTime/timeCount 并从首条记录重新下发，保证成片包含完整开场
      try { if (rm && typeof rm.Replay === 'function') rm.Replay(); } catch (eReplay0) { /* ignore */ }
      try { cleanRefs = findReplayUiInWin(w); replayUiTotal += hideReplayUiInWin(cleanRefs); } catch (eCleanR) { /* ignore */ }
      snd.vt0 = w.__vt;
      snd.events = [];
      snd.logging = true;
      // 步进开始时已在播放的背景音乐：记一条 t=0 的循环事件
      try {
        var mch = w.Laya.SoundManager && w.Laya.SoundManager._musicChannel;
        if (mch && mch.url && !mch.isStopped) {
          snd.events.push({ kind: 'play', t: 0, url: mch.url, vol: (typeof mch.volume === 'number' ? mch.volume : 1), loops: 0 });
        }
      } catch (e4) { /* ignore */ }

      var speed = opt.speed || 1;
      var dt = (1000 / fps) * speed;
      // 兜底清零：即使 Replay() 不可用，也从 0 起算，避免把加载期间消耗的时间算进成片
      try { rm.playedTime = 0; rm.timeCount = 0; } catch (eRew0) { /* ignore */ }
      // v1.2 回放时钟与官方 100 ms 定时器解耦：
      // 官方 onTimer 由 Laya.Timer.loop(loop=100ms) 调度，虚拟时钟一帧只前进 dt（1× 时 33.3ms），
      // 定时器每 3 帧（2× 时每 2 帧）才触发一次且 Laya.Timer 每帧最多补发一次；旧实现把 speed 设为 dt/loop 补偿，
      // 结果 1× 时 playedTime 每 3 帧只加 33.3ms（只走成片时间的 1/3），回放到不了终局，撞上 maxFrames 后被静默截断保存。
      // 现清掉回放定时器，每帧把 playedTime 直接设为确定的媒体时间并调用 checkAndPlayNext 下发到期记录
      // （顺序与官方一致：先下发记录、再渲染本帧）；STOP 之后不再调用，避免重放末条记录。
      var replayManualClock = false;
      try {
        if (rm && typeof rm.checkAndPlayNext === 'function') {
          if (rm.replayTimer && typeof rm.replayTimer.clear === 'function') rm.replayTimer.clear(rm, rm.onTimer);
          rm.speed = 1;
          replayManualClock = true;
        }
      } catch (eTim0) { replayManualClock = false; }
      if (!replayManualClock) {
        try { rm.speed = dt / (Number(rm.loop) || 100); } catch (eSpd) { /* ignore */ }
        try { if (rm.replayStatus === 2 && typeof rm.Continue === 'function') rm.Continue(); } catch (eCont) { /* ignore */ }
      }
      var framesGrace = Math.max(1, Math.round(opt.tailMs / dt));
      var maxFrames = Math.max(60, Math.ceil((totalMs + 30000) / dt)) + framesGrace + 30;
      var frameNo = 0, endAt = -1, outFrame = 0, endByLastRecord = false;
      var tRender0 = performance.now();
      var pacer = createBackgroundPacer();
      var stepCostSum = 0, stepCostMax = 0;
      showPhase('rendering', '正在后台渲染…');
      // v1.2 空白帧守卫参数与最近一帧正常画面的快照（空白期间用它替代纯黑帧，时间轴保持不变）
      var BLANK_HOLD_MS = 4000;
      var blankSnap = null, blankSnapCtx = null, blankFreezeFrames = 0, blankHoldEvents = 0, blankHoldMs = 0, lastEncodedBlank = false;
      function rememberGoodFrame(srcCv) {
        try {
          if (!blankSnap) {
            blankSnap = w.document.createElement('canvas');
            blankSnap.width = W; blankSnap.height = H;
            blankSnapCtx = blankSnap.getContext('2d');
          }
          if (blankSnapCtx && ((frameNo % 6) === 0 || lastEncodedBlank)) blankSnapCtx.drawImage(srcCv, 0, 0, W, H);
          lastEncodedBlank = false;
        } catch (eSnap) { /* ignore */ }
      }
      for (;;) {
        if (state.cancel) throw makeCancelError();
        if (encErr) throw encErr;
        var stepT0 = performance.now();
        if (replayManualClock) {
          try {
            rm.playedTime = frameNo * dt;
            if (rm.replayStatus === 1) rm.checkAndPlayNext(rm.playedTime);
          } catch (eClock) { throw new Error('回放记录下发失败：' + errText(eClock)); }
        }
        w.__vt += dt;
        w.Laya.stage._loop();
        // 重播/开场阶段回放操作条会延迟重建并带淡出动画：前 60 帧逐帧复查并隐藏，之后每 60 帧复查新增节点
        if (frameNo < 60 || (frameNo % 60) === 0) { cleanRefs = findReplayUiInWin(w); replayUiTotal += hideReplayUiInWin(cleanRefs); }
        // v1.2 空白帧守卫：整幅画面纯黑时不把黑帧写进成片。
        // 阶段一：冻结回放时钟只驱动帧循环最多 BLANK_HOLD_MS，等待画面自行恢复（恢复后本帧按正常路径重录）；
        // 阶段二：仍未恢复时保持时间轴不变，用最近一帧正常画面替代本帧，并在结果中如实计数；无可替代或超上限则中止导出。
        var frameBlank = (outFrame > 0 && rm.replayStatus === 1) ? isBlankCanvas(cv) : false;
        if (frameBlank) {
          blankHoldEvents++;
          var holdT0 = performance.now();
          while (performance.now() - holdT0 < BLANK_HOLD_MS) {
            if (state.cancel) throw makeCancelError();
            if (encErr) throw encErr;
            await yieldTask();
            try { w.Laya.stage._loop(); } catch (eHold0) { break; }
            if (!isBlankCanvas(cv)) { frameBlank = false; break; }
          }
          blankHoldMs += performance.now() - holdT0;
        }
        if (frameBlank && rm.replayStatus !== 1) frameBlank = false;
        if (frameBlank) {
          if (!blankSnap) throw new Error('画面持续空白且没有可替代的正常帧（回放进度 ' + ((rm.playedTime || 0) / 1000).toFixed(1) + ' 秒，第 ' + outFrame + ' 帧），已中止导出，未保存不完整视频');
          blankFreezeFrames++;
          if (blankFreezeFrames > Math.max(150, outFrame * 0.25)) throw new Error('画面持续空白超过上限（已替代 ' + blankFreezeFrames + ' 帧，回放进度 ' + ((rm.playedTime || 0) / 1000).toFixed(1) + ' 秒），已中止导出，未保存不完整视频');
          lastEncodedBlank = true;
        } else {
          rememberGoodFrame(cv);
        }
        var tsUs = Math.round(outFrame * 1e6 / fps);
        var tsNext = Math.round((outFrame + 1) * 1e6 / fps);
        var vf = new VideoFrame(frameBlank ? blankSnap : cv, { timestamp: tsUs, duration: tsNext - tsUs });
        venc.encode(vf, { keyFrame: (outFrame % fps) === 0 });
        vf.close();
        outFrame++;
        // 终局主判据：官方回放在末条记录（MsgGameOver）下发后把 replayStatus 置 3（STOP）
        if (rm.replayStatus === 3 && endAt < 0) endAt = outFrame;
        // 终局第二判据：回放媒体时间已超过末条记录时间（totalMs + 一帧）仍未置 STOP 时，按对局结束记录时间为准收尾，
        // 不再干等到 maxFrames 才报错（totalMs 来自录像头 totalTime 或记录区末条 startTime，本局为 MsgGameOver 的 226s）
        if (endAt < 0 && totalMs > 0 && typeof rm.playedTime === 'number' && rm.playedTime >= totalMs + dt) { endAt = outFrame; endByLastRecord = true; }
        frameNo++;
        if (endAt >= 0 && outFrame > endAt + framesGrace) break;
        if (frameNo >= maxFrames) {
          if (endAt < 0) {
            throw new Error('回放未到达终局（已渲染 ' + outFrame + ' 帧，回放进度 ' + ((rm.playedTime || 0) / 1000).toFixed(1) + ' 秒，上限 ' + (maxFrames / fps * speed).toFixed(1) + ' 秒），已中止导出，未保存不完整的视频');
          }
          break;
        }
        var stepCost = performance.now() - stepT0;
        stepCostSum += stepCost; if (stepCost > stepCostMax) stepCostMax = stepCost;
        await pacer.end(stepCost);
        // 编码队列积压时用短定时等待，不再用 MessageChannel 空转占用主线程
        while (venc.encodeQueueSize > 4) {
          if (state.cancel) throw makeCancelError();
          if (encErr) throw encErr;
          // 隐藏标签页的 setTimeout 会被节流，改用 MessageChannel 让编码器线程消化队列
          if (isPageHidden()) await yieldTask();
          else await sleep(2);
        }
        if ((frameNo % 6) === 0) {
          var pct, detail;
          if (totalMs > 0 && typeof rm.playedTime === 'number') {
            pct = 6 + Math.min(0.88, Math.max(0, rm.playedTime / totalMs)) * 88;
          } else {
            pct = 6 + Math.min(0.88, frameNo / maxFrames) * 88;
          }
          var wallMs = performance.now() - tRender0;
          var renderSpeed = (frameNo / fps * speed) / Math.max(0.001, wallMs / 1000);
          var remainFrames = 0;
          if (totalMs > 0) remainFrames = Math.max(0, Math.ceil((totalMs - (rm.playedTime || 0)) / dt)) + framesGrace;
          var eta = remainFrames > 0 ? Math.round(remainFrames * (wallMs / Math.max(1, frameNo)) / 1000) : 0;
          detail = '后台渲染 ' + Math.round(pct) + '% · ' + speed + '× 倍速 · 处理 ' + renderSpeed.toFixed(1) + '× 实时' + (eta > 0 ? ' · 剩余约 ' + eta + ' 秒' : '');
          setProgress(pct, detail);
          setStatus('正在后台渲染 ' + Math.round(pct) + '%…', 'busy');
        }
      }
      snd.logging = false;
      showPhase('rendering', '正在完成视频编码…');
      setProgress(94, '正在完成视频编码…');
      await venc.flush();
      venc.close();
      venc = null;
      if (encErr) throw encErr;
      var outDur = outFrame / fps;

      // 4) 音频：离线混音 + AAC/Opus 编码 + 封装
      if (acfg) {
        showPhase('mixing', '正在合成音频…');
        setProgress(95, '正在合成音频…');
        var events = snd.events.slice();
        var mixRes = null;
        try {
          mixRes = await buildAudioTrack(events, outDur, speed, function (p) {
            setProgress(95 + p * 2, '正在合成音频…');
          });
        } catch (eMix) { mixRes = null; }
        if (mixRes && mixRes.buffer) {
          showPhase('muxing', '正在封装 ' + fmt.label + '…');
          setProgress(97, '正在封装 ' + fmt.label + '…');
          await addAudioToMuxer(muxer, mixRes.buffer, outDur, acfg);
          audioOn = mixRes.sourceCount > 0;
          state.lastAudioInfo = { sources: mixRes.sourceCount, total: mixRes.totalSources, codec: acfg.label };
        } else {
          var silent = new OfflineAudioContext(2, Math.max(1, Math.ceil(outDur * AUDIO_SR)), AUDIO_SR);
          var sb = await silent.startRendering();
          await addAudioToMuxer(muxer, sb, outDur, acfg);
          state.lastAudioInfo = { sources: 0, total: events.length, silent: true, codec: acfg.label };
        }
      } else if (opt.audio) {
        state.lastAudioInfo = { sources: 0, total: 0, silent: true, unsupported: true };
      }
      setProgress(99, '正在封装 ' + fmt.label + '…');
      var outBuffer = muxer.finalize();
      var blob = new Blob([outBuffer], { type: fmt.mime });
      var size = blob.size;
      var d = new Date((Number(rec.raw.gameStartTime) || 0) * 1000);
      var base = d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '_' + pad2(d.getHours()) + pad2(d.getMinutes()) +
        '_' + safeName(rec.modeName) + '_' + safeName(rec.generalName) +
        (rec.seatLabel ? '_' + safeName(rec.seatLabel) : '') + (rec.identity ? safeName(rec.identity) : '');
      var fileName = (safeName(base) || 'sanguosha_replay') + '.' + fmt.ext;
      triggerDownload(blob, fileName);
      var elapsed = ((performance.now() - tWall0) / 1000);
      state.lastResult = { fileName: fileName, format: fmt.key, size: size, dur: outDur, frames: outFrame, fps: fps, audio: !!acfg && audioOn, speed: speed, wall: elapsed, codec: vpick.label, audioCodec: acfg ? acfg.label : '', audioKbps: acfg ? Math.round(acfg.bitrate / 1000) : 0, replayUiHidden: replayUiTotal,
        stepAvgMs: Math.round(stepCostSum / Math.max(1, frameNo) * 10) / 10, stepMaxMs: Math.round(stepCostMax * 10) / 10,
        renderWall: Math.round((performance.now() - tRender0) / 100) / 10,
        blankFreezeFrames: blankFreezeFrames, blankHoldEvents: blankHoldEvents, blankHoldMs: Math.round(blankHoldMs),
        endByLastRecord: endByLastRecord };
      var audioLabel = !opt.audio ? ' · 静音' : (!acfg ? ' · 音频编码不可用，已静音' : (audioOn ? ' · 含声音' : ' · 无声音事件'));
      var codecNote = vpick.family === 'avc' ? '' : (' · ' + vpick.label + ' 编码');
      var blankNote = blankFreezeFrames > 0 ? (' · 空白替代 ' + blankFreezeFrames + ' 帧') : '';
      exportOk = true;
      finishExportUI(true, '已保存 ' + fileName + ' · ' + fmtSize(size) + ' · ' + fmtClock(outDur) + ' · ' + fps + ' FPS' + audioLabel + codecNote + blankNote + ' · 用时 ' + elapsed.toFixed(1) + ' 秒');
    } catch (e) {
      var isCancel = !!(e && e.__cancel);
      if (venc) { try { venc.close(); } catch (e2) { /* ignore */ } venc = null; }
      snd.logging = false;
      if (!isCancel) state.lastError = errText(e);
      if (!isCancel) state.lastErrorStack = String((e && e.stack) || '');
      if (!isCancel) state.lastResult = null;
      finishExportUI(false, isCancel ? '已取消导出' : ('导出失败：' + errText(e)));
      if (isCancel) setStatus('已取消', 'idle');
    } finally {
      // 收尾：成功则停泊隐藏实例供下次复用（90 秒后自动释放）；失败/取消则销毁，避免残留异常状态
      if (exportOk && w && frame && bgEngine.win === w && bgEngine.frame === frame) {
        parkBgEngine('afterExport');
      } else if (w && bgEngine.win === w) {
        destroyBgEngine();
      } else {
        if (pump) { try { pump.stop(); } catch (eP) { /* ignore */ } }
        if (frame) { try { frame.remove(); } catch (eRm) { /* ignore */ } }
      }
      pump = null; frame = null;
      state.busy = false;
      updateControls();
    }
  }

  // ================================================================ 当前窗口实时渲染
  // 与后台模式的区别：直接用主窗口的游戏实例播放回放（用户能看到回放画面/听到声音），
  // 按真实时间抓取画布并以 30/60fps 编码；倍速取设置中的倍速档位（0.5/1/2/4/8）。
  // 导出画面只取 canvas，面板等 DOM 浮层不会进入成片；回放操作条等舞台节点仍然隐藏。
  // 结束后自动退出回放回到大厅。
  async function doExportLive() {
    if (state.busy) return;
    if (!ui.selInfo || !ui.selInfo.buf) return;
    var opt = {
      quality: (QUALITY[ui.quality] ? ui.quality : 'high'),
      speed: (SPEEDS.indexOf(Number(ui.speed)) >= 0 ? Number(ui.speed) : 1),
      audio: !!ui.audio,
      fps: normalizeFps(ui.fps),
      format: normalizeFormat(ui.format),
      codecPref: (ui.codecPref === 'avc' || ui.codecPref === 'vp9') ? ui.codecPref : 'auto',
      audioKbps: (AUDIO_KBPS_OPTIONS.indexOf(Number(ui.audioKbps)) >= 0 ? Number(ui.audioKbps) : DEFAULT_AUDIO_KBPS),
      tailMs: Math.round((TAIL_OPTIONS.indexOf(Number(ui.tailSec)) >= 0 ? Number(ui.tailSec) : DEFAULT_TAIL_SEC) * 1000)
    };
    var fmtPre = formatInfo(opt.format);
    if (opt.codecPref === 'avc' && !fmtPre.canAvc) opt.codecPref = 'auto';
    if (opt.codecPref === 'vp9' && !fmtPre.canVp9) opt.codecPref = 'auto';
    var fmt = formatInfo(opt.format);
    var rec = ui.selInfo.rec;
    var buf = ui.selInfo.buf;
    if (!gameReady()) { finishExportUI(false, '导出失败：游戏尚未就绪'); return; }
    var curScene = '';
    try { curScene = currentSceneName(); } catch (e) {}
    var rmNow = null; try { rmNow = rmMgr(); } catch (eR) {}
    if (curScene === 'TableGameScene' || (rmNow && (rmNow.replayStatus === 1 || rmNow.isReplaying))) {
      finishExportUI(false, '导出失败：当前窗口正在对局或回放中，请先回到大厅，或改用「后台渲染」');
      return;
    }
    state.busy = true;
    state.cancel = false;
    state.lastResult = null;
    state.lastError = null;
    state.lastErrorStack = '';
    setResultIdle('正在导出，完成后在此显示结果');
    updateControls();
    var venc = null, audioOn = false, switched = false, restored = false;
    var replayUiTotal = 0;
    var audioEvents = [];
    var totalMs = 0;
    async function restoreLive() {
      if (restored || !switched) { restored = true; return; }
      restored = true;
      try { audioRec.active = false; } catch (e0) {}
      try {
        var r = rmMgr();
        if (r && (r.replayStatus === 1 || r.replayStatus === 2 || r.isReplaying) && typeof r.StopReplay === 'function') r.StopReplay();
      } catch (e1) {}
      try { leaveGame(); } catch (e2) {}
      try { await waitLobby(12000); } catch (e3) {}
    }
    try {
      var tWall0 = performance.now();
      showPhase('preparing', '正在切换当前窗口到回放画面…');
      setProgress(2, '正在准备当前窗口渲染…');
      var head = ui.selInfo.head || parseHead(buf);
      totalMs = replayTotalMs(head, buf);
      if (fmt.key === 'mp4' && (typeof window.Mp4Muxer === 'undefined' || !window.Mp4Muxer.Muxer)) throw new Error('MP4 封装模块未加载');
      state.lobbyKids = snapshotKids();
      state.lobbySig = snapshotSig();
      var dst = new Uint8Array(buf.byteLength);
      dst.set(new Uint8Array(buf));
      switched = true;
      try { window.Sgs.PlayLocalRecord(dst.buffer); } catch (ePlay) { throw new Error('启动回放失败：' + errText(ePlay)); }
      var rm = null, tPlay0 = performance.now();
      for (;;) {
        if (state.cancel) throw makeCancelError();
        try {
          rm = rmMgr();
          if (rm && rm.replayStatus === 1 && currentSceneName() === 'TableGameScene') break;
        } catch (e2) {}
        if (performance.now() - tPlay0 > 45000) throw new Error('回放场景进入超时');
        await sleep(80);
      }
      // 进入回放后先暂停官方回放，等编码器/音频钩子就绪并开始录制首帧后再继续，
      // 避免高倍速/慢编码器初始化期间对局已经推进数秒导致成片缺少开头、总时长变短。
      var livePausedForSetup = false;
      try {
        if (rm && rm.replayStatus === 1 && typeof rm.Pause === 'function' && typeof rm.Continue === 'function') {
          rm.Pause();
          livePausedForSetup = true;
        }
      } catch (ePause0) { livePausedForSetup = false; }
      await sleep(160);
      var cv = pickCanvas();
      if (!cv) throw new Error('未找到游戏画布');
      var W = cv.width, H = cv.height;
      if (!W || !H || W < 320 || H < 180) throw new Error('当前窗口画布尺寸异常');
      try { rm.Speed = opt.speed; } catch (eSp) {}
      try { rm.speed = opt.speed; } catch (eSp2) {}
      var q = QUALITY[opt.quality] || QUALITY.high;
      var bitrate = Math.round(q.mbps * 1000000);
      var fps = opt.fps;
      var vpick = await pickVideoConfig(W, H, bitrate, fps, opt.codecPref, fmt.key);
      var acfg = opt.audio ? await pickAudioConfig(opt.audioKbps, fmt.key) : null;
      state.codecLabel = vpick.label;
      var muxer = createOutputMuxer(fmt, fps, W, H, vpick, acfg);
      var encErr = null;
      venc = new VideoEncoder({
        output: function (chunk, meta) {
          try { muxer.addVideoChunk(chunk, meta); } catch (e) { encErr = e; }
        },
        error: function (e) { encErr = e; }
      });
      venc.configure(Object.assign({}, vpick.config, { width: W, height: H, bitrate: bitrate, framerate: fps }));
      // 当前窗口模式同样会因场景加载在回放计时器上消耗开场数秒；编码器就绪后用官方 Replay() 回到第 0 秒，
      // 立即暂停等待首帧录制回路挂好，再由首帧 tick 后的 rAF 恢复播放，避免成片缺少开场。
      var liveResetForStart = false;
      if (livePausedForSetup && rm && rm.replayStatus === 2 && typeof rm.Replay === 'function') {
        try {
          rm.Replay();
          if (typeof rm.Pause === 'function') rm.Pause();
          liveResetForStart = true;
        } catch (eResetLive) { liveResetForStart = false; }
      }
      if (liveResetForStart) { try { rm.speed = opt.speed; } catch (eSpdLive) { /* ignore */ } }
      var cleanRefs = findReplayUiInWin(window);
      replayUiTotal += hideReplayUiInWin(cleanRefs);
      // 主页面保持可听：只记录播放事件，不压低音量（与后台模式不同）
      audioRec.events = [];
      audioRec.busy = false;
      window.__vt = 0;
      audioRec.vt0 = 0;
      audioRec.active = true;
      try {
        var mch = window.Laya.SoundManager && window.Laya.SoundManager._musicChannel;
        if (mch && mch.url && !mch.isStopped) {
          audioRec.events.push({ kind: 'play', t: 0, url: mch.url, vol: (typeof mch.volume === 'number' ? mch.volume : 1), loops: 0 });
        }
      } catch (eM) {}
      var speed = opt.speed || 1;
      var wallStart = performance.now();
      // v3.4.3：当前窗口模式以官方回放引擎的 playedTime 为媒体时钟（真实回放进度，单位毫秒），
      // 不再用 wall time 决定帧数/超时。窗口被遮挡、最小化或切到后台时浏览器暂停/节流 rAF，
      // 引擎与录制同步停在同一进度；恢复后从该进度续录，因此不会出现冻结空档或提前截断。
      function readPlayedMs() {
        try {
          if (rm && typeof rm.playedTime === 'number' && isFinite(rm.playedTime)) return Math.max(0, rm.playedTime);
        } catch (eRd) {}
        return null;
      }
      var playedStart = readPlayedMs();
      var engineClock = playedStart !== null;
      if (!engineClock) playedStart = 0;
      var expectedMediaMs = totalMs > 0
        ? Math.max(1000, totalMs - Math.min(playedStart, totalMs)) / speed + opt.tailMs / speed
        : Math.max(1000, (totalMs + opt.tailMs) / speed);
      var mediaNow = 0, outFrame = 0, endAtFrame = 0;
      var graceFrames = Math.max(1, Math.round(opt.tailMs / speed * fps / 1000));
      var lastUiHide = wallStart, lastProgReal = wallStart, lastTickReal = wallStart;
      var stallMs = 0, LIVE_STALL_MS = 20000, SLOW_TICK_MS = 180;
      var mediaCapMs = expectedMediaMs + 60000;
      // 降级路径（极少数没有 playedTime 的录像）仍排除页面隐藏时长；引擎时钟路径下该变量仅用于降级
      var hiddenAtLive = isPageHidden() ? wallStart : 0, hiddenTotalLive = 0;
      function liveOnVisibility() {
        var t = performance.now();
        if (isPageHidden()) { if (!hiddenAtLive) hiddenAtLive = t; }
        else if (hiddenAtLive) { hiddenTotalLive += Math.max(0, t - hiddenAtLive); hiddenAtLive = 0; }
      }
      document.addEventListener('visibilitychange', liveOnVisibility);
      if (livePausedForSetup && !liveResetForStart) {
        try { rm.Continue(); } catch (eCont) {}
        livePausedForSetup = false;
      }
      showPhase('rendering', '当前窗口实时渲染中…');
      setStatus('当前窗口渲染中…', 'busy');
      try {
      await new Promise(function (resolve, reject) {
        function fail(e) { reject(e); }
        function tick() {
          if (state.cancel) return fail(makeCancelError());
          if (encErr) return fail(encErr);
          var nowReal = performance.now();
          var deltaReal = Math.max(0, nowReal - lastTickReal);
          lastTickReal = nowReal;
          var playedNow = engineClock ? readPlayedMs() : null;
          if (engineClock) {
            if (playedNow !== null) {
              var m = Math.max(0, (playedNow - playedStart) / speed);
              if (m > mediaNow + 0.01) { mediaNow = m; stallMs = 0; }
            }
          } else {
            // 降级路径：回放管理器没有 playedTime 时，用排除隐藏时长的 wall 时钟
            mediaNow = Math.max(mediaNow, Math.max(0, nowReal - wallStart - hiddenTotalLive));
          }
          // 仅在页面可见且 tick 节拍正常（间隔 ≤180ms）时累计停滞看门狗；
          // 遮挡/最小化时 rAF 暂停或被节流（tick 间隔变大）不计入停滞，恢复后继续等待回放。
          if (engineClock && !endAtFrame && !isPageHidden() && deltaReal <= SLOW_TICK_MS) stallMs += deltaReal;
          window.__vt = mediaNow;
          if (outFrame < 5 || nowReal - lastUiHide > 180) {
            lastUiHide = nowReal;
            cleanRefs = findReplayUiInWin(window);
            replayUiTotal += hideReplayUiInWin(cleanRefs);
          }
          var targetFrames;
          if (endAtFrame > 0) targetFrames = endAtFrame;
          else targetFrames = Math.floor(mediaNow * fps / 1000) + 1;
          if (targetFrames > outFrame + 6) targetFrames = outFrame + 6;
          // 编码队列背压：队列超过 8 时暂缓添加新帧，等编码器消化后在后续 rAF 继续补帧，
          // 避免恢复可见瞬间一次灌入数百帧把编码器队列撑爆。
          while (outFrame < targetFrames && (venc.encodeQueueSize || 0) <= 8) {
            var tsUs = Math.round(outFrame * 1e6 / fps);
            var tsNext = Math.round((outFrame + 1) * 1e6 / fps);
            var vf = new VideoFrame(cv, { timestamp: tsUs, duration: tsNext - tsUs });
            venc.encode(vf, { keyFrame: (outFrame % fps) === 0 });
            vf.close();
            outFrame++;
          }
          if (rm && rm.replayStatus === 3 && endAtFrame === 0) {
            // 回放真实终局：以引擎 playedTime 换算的最终媒体时长 + 结算宽限帧作为收尾帧数
            var endMedia = mediaNow;
            if (engineClock && playedNow !== null) endMedia = Math.max(endMedia, Math.max(0, (playedNow - playedStart) / speed));
            endAtFrame = Math.max(outFrame, Math.ceil(endMedia * fps / 1000)) + graceFrames;
          }
          if (endAtFrame > 0 && outFrame >= endAtFrame) return resolve();
          if (!endAtFrame && engineClock && mediaNow > mediaCapMs) {
            return fail(new Error('回放进度异常：已超出录像预计时长仍未到达终局，已取消导出以避免生成截断视频'));
          }
          if (!endAtFrame && !engineClock && mediaNow > expectedMediaMs + 60000) {
            return fail(new Error('回放进度异常：等待超时，已取消导出以避免生成截断视频'));
          }
          if (!endAtFrame && engineClock && stallMs > LIVE_STALL_MS) {
            return fail(new Error('回放进度停滞超过 ' + Math.round(LIVE_STALL_MS / 1000) + ' 秒，已取消导出以避免生成截断视频'));
          }
          if (nowReal - lastProgReal > 250) {
            lastProgReal = nowReal;
            var pct = 6;
            if (totalMs > 0 && playedNow !== null) pct = 6 + Math.min(0.88, Math.max(0, playedNow / totalMs)) * 88;
            else pct = 6 + Math.min(0.88, mediaNow / Math.max(1, expectedMediaMs)) * 88;
            var remain = Math.max(0, (expectedMediaMs - mediaNow) / 1000);
            setProgress(pct, '当前窗口渲染 ' + Math.round(pct) + '% · ' + speed + '× 实时' + (remain > 0 ? ' · 剩余约 ' + Math.ceil(remain) + ' 秒' : ''));
            setStatus('当前窗口渲染 ' + Math.round(pct) + '%…', 'busy');
          }
          // 固定由 rAF 驱动：窗口遮挡/最小化时随浏览器暂停与恢复；不依赖可能被节流的 setTimeout。
          window.requestAnimationFrame(tick);
        }
        window.requestAnimationFrame(tick);
        if (liveResetForStart && livePausedForSetup) {
          // 首帧 tick 已挂入 rAF 队列；下一拍再由官方 Continue() 启动回放计时（与 tick 同帧，先录首帧再前进）
          window.requestAnimationFrame(function () {
            if (livePausedForSetup) {
              try { rm.speed = opt.speed; if (rm.replayStatus === 2 && typeof rm.Continue === 'function') rm.Continue(); } catch (eContR) {}
              livePausedForSetup = false;
            }
          });
        }
      });
      } finally {
        document.removeEventListener('visibilitychange', liveOnVisibility);
        if (hiddenAtLive) {
          // 若在隐藏期间直接结束（例如取消/出错），恢复可见后无须再累积这段已结束的时长
          hiddenAtLive = 0;
        }
      }
      audioRec.active = false;
      audioEvents = audioRec.events.slice();
      try { if (rm && rm.replayStatus === 1 && typeof rm.StopReplay === 'function') rm.StopReplay(); } catch (eStop) {}
      showPhase('rendering', '正在完成视频编码…');
      setProgress(94, '正在完成视频编码…');
      await venc.flush();
      venc.close();
      venc = null;
      if (encErr) throw encErr;
      await restoreLive();
      var outDur = outFrame / fps;

      // 音频：事件时间戳本身就是真实播放时间（主窗口实时播放），因此不再按 speed 二次压缩
      if (acfg) {
        showPhase('mixing', '正在合成音频…');
        setProgress(95, '正在合成音频…');
        var events = audioEvents.slice();
        var mixRes = null;
        try {
          mixRes = await buildAudioTrack(events, outDur, 1, function (p) {
            setProgress(95 + p * 2, '正在合成音频…');
          });
        } catch (eMix) { mixRes = null; }
        if (mixRes && mixRes.buffer) {
          showPhase('muxing', '正在封装 ' + fmt.label + '…');
          setProgress(97, '正在封装 ' + fmt.label + '…');
          await addAudioToMuxer(muxer, mixRes.buffer, outDur, acfg);
          audioOn = mixRes.sourceCount > 0;
          state.lastAudioInfo = { sources: mixRes.sourceCount, total: mixRes.totalSources, codec: acfg.label };
        } else {
          var silent = new OfflineAudioContext(2, Math.max(1, Math.ceil(outDur * AUDIO_SR)), AUDIO_SR);
          var sb = await silent.startRendering();
          await addAudioToMuxer(muxer, sb, outDur, acfg);
          state.lastAudioInfo = { sources: 0, total: events.length, silent: true, codec: acfg.label };
        }
      } else if (opt.audio) {
        state.lastAudioInfo = { sources: 0, total: 0, silent: true, unsupported: true };
      }
      setProgress(99, '正在封装 ' + fmt.label + '…');
      var outBuffer = muxer.finalize();
      var blob = new Blob([outBuffer], { type: fmt.mime });
      var size = blob.size;
      var d = new Date((Number(rec.raw.gameStartTime) || 0) * 1000);
      var base = d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '_' + pad2(d.getHours()) + pad2(d.getMinutes()) +
        '_' + safeName(rec.modeName) + '_' + safeName(rec.generalName) +
        (rec.seatLabel ? '_' + safeName(rec.seatLabel) : '') + (rec.identity ? safeName(rec.identity) : '');
      var fileName = (safeName(base) || 'sanguosha_replay') + '.' + fmt.ext;
      triggerDownload(blob, fileName);
      var elapsedWall = ((performance.now() - tWall0) / 1000);
      state.lastResult = { fileName: fileName, format: fmt.key, size: size, dur: outDur, frames: outFrame, fps: fps, audio: !!acfg && audioOn, speed: speed, wall: elapsedWall, codec: vpick.label, audioCodec: acfg ? acfg.label : '', audioKbps: acfg ? Math.round(acfg.bitrate / 1000) : 0, replayUiHidden: replayUiTotal, renderMode: 'live' };
      var audioLabel = !opt.audio ? ' · 静音' : (!acfg ? ' · 音频编码不可用，已静音' : (audioOn ? ' · 含声音' : ' · 无声音事件'));
      var codecNote = vpick.family === 'avc' ? '' : (' · ' + vpick.label + ' 编码');
      finishExportUI(true, '已保存 ' + fileName + ' · ' + fmtSize(size) + ' · ' + fmtClock(outDur) + ' · ' + fps + ' FPS' + audioLabel + codecNote + ' · 用时 ' + elapsedWall.toFixed(1) + ' 秒');
    } catch (e) {
      var isCancel = !!(e && e.__cancel);
      if (venc) { try { venc.close(); } catch (e2) {} venc = null; }
      try { audioRec.active = false; } catch (eA) {}
      if (switched && !restored) {
        try { showPhase('preparing', '正在恢复大厅画面…'); } catch (eS0) {}
        await restoreLive();
      }
      if (!isCancel) state.lastError = errText(e);
      if (!isCancel) state.lastErrorStack = String((e && e.stack) || '');
      if (!isCancel) state.lastResult = null;
      finishExportUI(false, isCancel ? '已取消导出' : ('导出失败：' + errText(e)));
      if (isCancel) setStatus('已取消', 'idle');
    } finally {
      if (switched && !restored) { try { await restoreLive(); } catch (eF) {} }
      state.busy = false;
      updateControls();
    }
  }

  async function doExport() {
    if (state.busy) return;
    if (!ui.selInfo || !ui.selInfo.buf) return;
    if (ui.renderMode === 'live') return doExportLive();
    return doExportBackground();
  }

  function triggerDownload(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name; a.style.display = 'none';
    document.body.appendChild(a);
    try { a.click(); } catch (e) { /* ignore */ }
    setTimeout(function () {
      try { a.remove(); } catch (e2) { /* ignore */ }
      try { URL.revokeObjectURL(url); } catch (e3) { /* ignore */ }
    }, 60000);
  }

  // ================================================================ 本地 .sgs 兜底
  function onLocalFile(ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var buf = reader.result;
        var head = parseHead(buf);
        var gid = '__local__' + Date.now();
        var vm = buildVM({ gameID: gid, modeID: head.modeId, gameStartTime: head.startRecordStamp || head.startStamp || 0, usingCharacters: [], figure: 0, gameResult: 0 });
        vm.modeName = (DATA.modes[String(head.modeId)] || {}).n || vm.modeName;
        vm.generalName = '本地录像';
        vm.result = ''; vm.timeText = head.author || (f.name || '').replace(/\.sgs$/i, '');
        if (ui.tab !== 'recent') {
          ui.tab = 'recent';
          ui.selectedId = null; ui.selInfo = null; ui.selBuf = null;
          saveUiPref();
        }
        ui.records = ui.recordsByTab.recent;
        ui.records.unshift(vm);
        bufCache[gid] = { buf: buf, head: head, seatLabel: '', totalTime: head.totalTime || 0 };
        vm.totalTime = head.totalTime || 0;
        onSelectRecord(gid);
      } catch (e) {
        setResultMessage(false, '本地文件无法解析：' + errText(e));
      }
    };
    reader.readAsArrayBuffer(f);
    ev.target.value = '';
  }

  // ================================================================ 面板样式与 DOM
  var CSS = [
    '#sgs-mp4-exporter{position:fixed;right:16px;bottom:16px;width:320px;z-index:2147483000;color:#F5F5F7;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","SF Pro Display","PingFang SC","Segoe UI","Microsoft YaHei",sans-serif;font-size:13px;line-height:1.4;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;user-select:none;letter-spacing:.005em}',
    '#sgs-mp4-exporter *{box-sizing:border-box}',
    '#sgs-mp4-exporter .sgs-card{position:relative;border-radius:20px;background:rgba(28,28,30,.68);-webkit-backdrop-filter:blur(36px) saturate(190%);backdrop-filter:blur(36px) saturate(190%);box-shadow:0 24px 64px rgba(0,0,0,.46),0 2px 10px rgba(0,0,0,.28),inset 0 0 0 1px rgba(255,255,255,.085),inset 0 1px 0 rgba(255,255,255,.14);overflow:hidden;transition:box-shadow .3s ease}',
    '#sgs-mp4-exporter .sgs-card::before{content:"";position:absolute;left:14%;right:14%;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.38),transparent);pointer-events:none}',
    '#sgs-mp4-exporter .sgs-head{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:10px 8px 8px 12px;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none}',
    '#sgs-mp4-exporter.dragging .sgs-head{cursor:grabbing}',
    '#sgs-mp4-exporter.dragging .sgs-card{transition:none}',
    '#sgs-mp4-exporter.dragging .sgs-appicon{transform:none!important;transition:none}',
    '#sgs-mp4-exporter .sgs-head img,#sgs-mp4-restore img{-webkit-user-drag:none;user-drag:none;pointer-events:none}',
    '#sgs-mp4-exporter .sgs-head-actions{display:flex;align-items:center;gap:5px;flex:none}',
    '#sgs-mp4-exporter.hidden{display:none}',
    '#sgs-mp4-restore{position:fixed;right:16px;bottom:16px;width:34px;height:34px;border:0;padding:0;border-radius:10px;z-index:2147483000;display:none;place-items:center;cursor:grab;background:none;box-shadow:none;touch-action:none;-webkit-user-select:none;user-select:none;transition:transform .14s ease,filter .16s ease}',
    '#sgs-mp4-restore.show{display:grid}',
    '#sgs-mp4-restore:hover{filter:brightness(1.07);transform:scale(1.05)}',
    '#sgs-mp4-restore:active{transform:scale(.94)}',
    '#sgs-mp4-restore.dragging{cursor:grabbing;transform:none!important;transition:none;filter:none}',
    '#sgs-mp4-restore .sgs-restore-ic{width:100%;height:100%;display:grid;place-items:center;background:none;box-shadow:none;border-radius:inherit;filter:drop-shadow(0 5px 10px rgba(0,0,0,.38))}',
    '#sgs-mp4-restore .sgs-restore-ic img{width:100%;height:100%;display:block}',
    '#sgs-mp4-exporter .sgs-title-wrap{display:flex;align-items:center;gap:9px;min-width:0}',
    '#sgs-mp4-exporter .sgs-appicon{width:28px;height:28px;border-radius:8px;flex:none;display:grid;place-items:center;background:none;box-shadow:none;filter:drop-shadow(0 4px 8px rgba(0,0,0,.34))}',
    '#sgs-mp4-exporter .sgs-appicon img{width:100%;height:100%;display:block}',
    '#sgs-mp4-exporter .sgs-title{font-size:13.5px;font-weight:600;letter-spacing:.01em;line-height:1.2}',
    '#sgs-mp4-exporter .sgs-sub{display:flex;align-items:center;gap:5px;margin-top:2px;font-size:10.5px;letter-spacing:.01em;color:rgba(235,235,245,.62);max-width:208px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#sgs-mp4-exporter .sgs-dot{width:6px;height:6px;border-radius:50%;flex:none;background:#8E8E93;transition:background .25s ease,box-shadow .25s ease}',
    '#sgs-mp4-exporter .sgs-dot[data-tone="ok"]{background:#30D158;box-shadow:0 0 6px rgba(48,209,88,.65)}',
    '#sgs-mp4-exporter .sgs-dot[data-tone="busy"]{background:#0A84FF;box-shadow:0 0 8px rgba(10,132,255,.8);animation:sgsPulse 1.2s ease-in-out infinite}',
    '#sgs-mp4-exporter .sgs-dot[data-tone="err"]{background:#FF453A;box-shadow:0 0 6px rgba(255,69,58,.6)}',
    '@keyframes sgsPulse{0%,100%{opacity:1}50%{opacity:.35}}',
    '#sgs-mp4-exporter .sgs-icon-btn{width:24px;height:24px;border-radius:50%;border:0;display:grid;place-items:center;background:rgba(255,255,255,.07);color:rgba(235,235,245,.75);cursor:pointer;transition:background .16s ease,transform .12s ease,color .16s ease}',
    '#sgs-mp4-exporter .sgs-icon-btn:hover{background:rgba(255,255,255,.14);color:#fff}',
    '#sgs-mp4-exporter .sgs-icon-btn:active{transform:scale(.92);background:rgba(255,255,255,.2)}',
    '#sgs-mp4-exporter .sgs-icon-btn svg{width:11px;height:11px;display:block;transition:transform .28s cubic-bezier(.3,.9,.3,1)}',
    '#sgs-mp4-exporter .sgs-icon-btn.on{background:rgba(10,132,255,.34);color:#B9DDFF}',
    '#sgs-mp4-exporter.collapsed{width:32px}',
    '#sgs-mp4-exporter.collapsed .sgs-card{border-radius:10px;background:transparent;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none;overflow:visible}',
    '#sgs-mp4-exporter.collapsed .sgs-card::before{display:none}',
    '#sgs-mp4-exporter.collapsed .sgs-head{width:32px;height:32px;padding:0;justify-content:center;cursor:pointer}',
    '#sgs-mp4-exporter.collapsed .sgs-title-wrap>div:last-child{display:none}',
    '#sgs-mp4-exporter.collapsed .sgs-head-actions{display:none}',
    '#sgs-mp4-exporter.collapsed .sgs-appicon{width:32px;height:32px;border-radius:10px;filter:drop-shadow(0 5px 10px rgba(0,0,0,.38));transition:transform .14s ease,filter .16s ease}',
    '#sgs-mp4-exporter.collapsed .sgs-head:hover .sgs-appicon{filter:brightness(1.07) drop-shadow(0 5px 10px rgba(0,0,0,.38));transform:scale(1.05)}',
    '#sgs-mp4-exporter.collapsed .sgs-head:active .sgs-appicon{transform:scale(.94)}',
    '#sgs-mp4-exporter.collapsed .sgs-body{display:none}',
    '#sgs-mp4-exporter .sgs-body{padding:0 0 8px}',
    '#sgs-mp4-exporter .sgs-main[hidden],#sgs-mp4-exporter .sgs-settings[hidden]{display:none}',
    '#sgs-mp4-exporter .sgs-sec{padding:0 10px 4px}',
    '#sgs-mp4-exporter .sgs-sec-head{display:flex;align-items:center;gap:6px;padding:4px 3px 5px;font-size:10px;font-weight:600;letter-spacing:.06em;color:rgba(235,235,245,.52)}',
    '#sgs-mp4-exporter .sgs-sec-meta{font-weight:400;letter-spacing:.02em;color:rgba(235,235,245,.4);flex:1}',
    '#sgs-mp4-exporter .sgs-text-btn{border:0;background:none;padding:2px 3px;border-radius:6px;font:inherit;font-size:10.5px;color:#64B5FF;cursor:pointer;transition:opacity .16s ease,background .16s ease}',
    '#sgs-mp4-exporter .sgs-text-btn:hover{background:rgba(10,132,255,.14)}',
    '#sgs-mp4-exporter .sgs-text-btn:active{opacity:.6}',
    '#sgs-mp4-exporter .sgs-text-btn:disabled{opacity:.35;cursor:default;background:none}',
    '#sgs-mp4-exporter .sgs-tabs{display:flex;background:rgba(255,255,255,.065);border-radius:9px;padding:2px;gap:2px;margin:0 0 6px}',
    '#sgs-mp4-exporter .sgs-tabs button{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:5px;border:0;background:transparent;color:rgba(235,235,245,.68);font:inherit;font-size:11px;font-weight:500;padding:4px 4px;border-radius:7px;cursor:pointer;letter-spacing:.01em;white-space:nowrap;transition:background .18s ease,color .18s ease,box-shadow .18s ease,transform .1s ease}',
    '#sgs-mp4-exporter .sgs-tabs button:hover{color:#fff}',
    '#sgs-mp4-exporter .sgs-tabs button:active{transform:scale(.97)}',
    '#sgs-mp4-exporter .sgs-tabs button.on{background:rgba(255,255,255,.17);color:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.18)}',
    '#sgs-mp4-exporter .sgs-tabs button:disabled{cursor:default;opacity:.55}',
    '#sgs-mp4-exporter .sgs-tab-n{font-size:9.5px;font-weight:600;line-height:1.55;padding:0 5px;border-radius:5px;background:rgba(255,255,255,.1);color:rgba(235,235,245,.62);font-variant-numeric:tabular-nums}',
    '#sgs-mp4-exporter .sgs-tabs button.on .sgs-tab-n{background:rgba(10,132,255,.34);color:#B9DDFF}',
    '#sgs-mp4-exporter .sgs-list{height:300px;overflow-y:auto;margin:0 -3px;padding:1px 3px 2px;display:flex;flex-direction:column;gap:3px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.2) transparent;overscroll-behavior:contain}',
    '#sgs-mp4-exporter .sgs-list::-webkit-scrollbar{width:6px}',
    '#sgs-mp4-exporter .sgs-list::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:3px}',
    '#sgs-mp4-exporter .sgs-list::-webkit-scrollbar-track{background:transparent}',
    '#sgs-mp4-exporter .sgs-rec{position:relative;display:flex;align-items:center;gap:8px;padding:4px 8px;border-radius:10px;cursor:pointer;background:rgba(255,255,255,.045);box-shadow:inset 0 0 0 1px rgba(255,255,255,0);transition:background .16s ease,box-shadow .16s ease,transform .16s cubic-bezier(.3,1.3,.5,1)}',
    '#sgs-mp4-exporter .sgs-rec:hover{background:rgba(255,255,255,.085)}',
    '#sgs-mp4-exporter .sgs-rec:active{transform:scale(.985)}',
    '#sgs-mp4-exporter .sgs-rec.sel{background:rgba(10,132,255,.2);box-shadow:inset 0 0 0 1px rgba(10,132,255,.62)}',
    '#sgs-mp4-exporter .is-busy .sgs-rec{pointer-events:none;opacity:.55}',
    '#sgs-mp4-exporter .is-busy .sgs-rec.sel{opacity:.9}',
    '#sgs-mp4-exporter .sgs-rec-av{position:relative;width:28px;height:28px;border-radius:8px;flex:none;display:grid;place-items:center;overflow:hidden;font-size:12px;font-weight:600;color:#fff;letter-spacing:0;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 -1px 0 rgba(0,0,0,.16)}',
    '#sgs-mp4-exporter .sgs-rec-face{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 18%;display:block;border-radius:inherit;z-index:1}',
    '#sgs-mp4-exporter .sgs-rec-ch{position:relative;z-index:0;pointer-events:none}',
    '#sgs-mp4-exporter .sgs-rec-av.has-face .sgs-rec-ch{display:none}',
    '#sgs-mp4-exporter .sgs-rec-av.win{background:linear-gradient(150deg,#FF8A73,#E0452B)}',
    '#sgs-mp4-exporter .sgs-rec-av.lose{background:linear-gradient(150deg,#9BBBDD,#4E76A6)}',
    '#sgs-mp4-exporter .sgs-rec-av.tie{background:linear-gradient(150deg,#88D69A,#3D9360)}',
    '#sgs-mp4-exporter .sgs-rec-main{flex:1;min-width:0}',
    '#sgs-mp4-exporter .sgs-rec-line1{display:flex;align-items:baseline;gap:5px;min-width:0}',
    '#sgs-mp4-exporter .sgs-rec-name{font-size:12.5px;font-weight:600;letter-spacing:.01em;color:#fff;white-space:nowrap}',
    '#sgs-mp4-exporter .sgs-rec-mode{font-size:10.5px;color:rgba(235,235,245,.58);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#sgs-mp4-exporter .sgs-rec-line2{display:flex;align-items:center;gap:4px;margin-top:1px;font-size:10px;color:rgba(235,235,245,.5);font-variant-numeric:tabular-nums}',
    '#sgs-mp4-exporter .sgs-badge{display:inline-block;padding:0 5px;border-radius:5px;font-size:9.5px;line-height:1.6;letter-spacing:.02em}',
    '#sgs-mp4-exporter .sgs-badge-seat{background:rgba(255,255,255,.1);color:rgba(235,235,245,.82)}',
    '#sgs-mp4-exporter .sgs-badge-load{background:rgba(10,132,255,.22);color:#8CC6FF}',
    '#sgs-mp4-exporter .sgs-rec-right{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:1px;min-width:38px}',
    '#sgs-mp4-exporter .sgs-rec-res{font-size:10.5px;font-weight:600;letter-spacing:.02em;white-space:nowrap}',
    '#sgs-mp4-exporter .sgs-rec-res.win{color:#FF897A}',
    '#sgs-mp4-exporter .sgs-rec-res.lose{color:#9EBEDD}',
    '#sgs-mp4-exporter .sgs-rec-res.tie{color:#8DD89E}',
    '#sgs-mp4-exporter .sgs-rec-id{font-size:9.5px;color:rgba(235,235,245,.62);letter-spacing:.03em}',
    '#sgs-mp4-exporter .sgs-empty{margin:auto;padding:0 14px;text-align:center;font-size:11px;line-height:1.65;color:rgba(235,235,245,.5);white-space:normal}',
    '#sgs-mp4-exporter .sgs-skel{height:38px;border-radius:10px;background:linear-gradient(100deg,rgba(255,255,255,.045) 30%,rgba(255,255,255,.09) 50%,rgba(255,255,255,.045) 70%);background-size:200% 100%;animation:sgsShimmer 1.4s linear infinite}',
    '@keyframes sgsShimmer{0%{background-position:180% 0}100%{background-position:-80% 0}}',
    '#sgs-mp4-exporter .sgs-row{display:flex;align-items:center;gap:7px;padding:2px 2px}',
    '#sgs-mp4-exporter .sgs-label{width:26px;flex:none;font-size:10.5px;font-weight:500;color:rgba(235,235,245,.74);letter-spacing:.02em}',
    '#sgs-mp4-exporter .sgs-seg{flex:1;display:flex;background:rgba(255,255,255,.065);border-radius:8px;padding:2px;gap:1px}',
    '#sgs-mp4-exporter .sgs-seg button{flex:1;min-width:0;border:0;background:transparent;color:rgba(235,235,245,.68);font:inherit;font-size:10.5px;font-weight:500;padding:3px 0;border-radius:5px;cursor:pointer;letter-spacing:.01em;white-space:nowrap;transition:background .18s ease,color .18s ease,box-shadow .18s ease,transform .1s ease}',
    '#sgs-mp4-exporter .sgs-seg button:hover{color:#fff}',
    '#sgs-mp4-exporter .sgs-seg button:active{transform:scale(.96)}',
    '#sgs-mp4-exporter .sgs-seg button.on{background:rgba(255,255,255,.17);color:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.18)}',
    '#sgs-mp4-exporter .is-busy .sgs-seg button,#sgs-mp4-exporter .is-busy .sgs-seg button:hover{pointer-events:none}',
    '#sgs-mp4-exporter .sgs-q-hint{display:none}',
    '#sgs-mp4-exporter .sgs-sec-head .sgs-text-btn{font-size:10px;padding:2px 4px}',
    '#sgs-mp4-exporter .sgs-row-inline{gap:8px}',
    '#sgs-mp4-exporter .sgs-switch{position:relative;display:inline-block;width:32px;height:18px;flex:none;cursor:pointer}',
    '#sgs-mp4-exporter .sgs-switch input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer;z-index:2}',
    '#sgs-mp4-exporter .sgs-switch-track{position:absolute;inset:0;border-radius:9px;background:rgba(120,120,128,.36);transition:background .22s ease;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}',
    '#sgs-mp4-exporter .sgs-switch-knob{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35),0 0 0 .5px rgba(0,0,0,.08);transition:transform .26s cubic-bezier(.32,.72,0,1),width .2s ease}',
    '#sgs-mp4-exporter .sgs-switch input:checked + .sgs-switch-track{background:#30D158}',
    '#sgs-mp4-exporter .sgs-switch input:checked + .sgs-switch-track .sgs-switch-knob{transform:translateX(14px)}',
    '#sgs-mp4-exporter .sgs-switch input:active + .sgs-switch-track .sgs-switch-knob{width:16px}',
    '#sgs-mp4-exporter .sgs-est{flex:1;text-align:right;font-size:10.5px;color:rgba(235,235,245,.6);font-variant-numeric:tabular-nums;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#sgs-mp4-exporter .sgs-main-foot{padding:0 10px}',
    '#sgs-mp4-exporter .sgs-summary{width:100%;height:32px;display:flex;align-items:center;justify-content:space-between;gap:8px;border:0;border-radius:10px;padding:0 9px;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);color:rgba(235,235,245,.8);font:inherit;font-size:10.5px;letter-spacing:.01em;cursor:pointer;transition:background .16s ease,box-shadow .16s ease,transform .1s ease}',
    '#sgs-mp4-exporter .sgs-summary:hover{background:rgba(255,255,255,.09);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}',
    '#sgs-mp4-exporter .sgs-summary:active{transform:scale(.985)}',
    '#sgs-mp4-exporter .sgs-summary-flow{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}',
    '#sgs-mp4-exporter .sgs-summary-edit{flex:none;color:#64B5FF;font-size:10px}',
    '#sgs-mp4-exporter .sgs-est-wrap{padding:4px 4px 0}',
    '#sgs-mp4-exporter .sgs-action{padding:6px 0 0}',
    '#sgs-mp4-exporter .sgs-cta-slot{position:relative;height:34px}',
    '#sgs-mp4-exporter .sgs-msg-slot{height:46px;margin-top:6px;overflow:hidden}',
    '#sgs-mp4-exporter .sgs-primary{width:100%;height:34px;border:0;border-radius:10px;font:inherit;font-size:12.5px;font-weight:600;letter-spacing:.02em;color:#fff;cursor:pointer;background:linear-gradient(180deg,#3AA0FF 0%,#0A84FF 52%,#0A74F0 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.32),0 6px 16px rgba(10,120,255,.34);transition:transform .1s ease,filter .16s ease,opacity .2s ease,box-shadow .2s ease}',
    '#sgs-mp4-exporter .sgs-primary:hover{filter:brightness(1.07)}',
    '#sgs-mp4-exporter .sgs-primary:active{transform:scale(.985);filter:brightness(.9)}',
    '#sgs-mp4-exporter .sgs-primary:disabled{background:rgba(255,255,255,.07);color:rgba(235,235,245,.34);box-shadow:none;cursor:default;filter:none;transform:none}',
    '#sgs-mp4-exporter .sgs-progress{height:34px;padding:2px 1px 3px;display:flex;flex-direction:column;justify-content:center}',
    '#sgs-mp4-exporter .sgs-progress[hidden],#sgs-mp4-exporter .sgs-result[hidden],#sgs-mp4-exporter .sgs-primary[hidden]{display:none}',
    '#sgs-mp4-exporter .sgs-bar{height:3px;border-radius:1.5px;background:rgba(255,255,255,.1);overflow:hidden}',
    '#sgs-mp4-exporter .sgs-bar-fill{height:100%;width:0;border-radius:1.5px;background:linear-gradient(90deg,#0A84FF,#64B5FF);transition:width .25s linear}',
    '#sgs-mp4-exporter .sgs-progress-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:5px;font-size:10.5px;color:rgba(235,235,245,.7);font-variant-numeric:tabular-nums}',
    '#sgs-mp4-exporter .sgs-result{height:100%;overflow-y:auto;font-size:10.5px;line-height:1.45;padding:6px 8px;border-radius:8px;word-break:break-all;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.2) transparent}',
    '#sgs-mp4-exporter .sgs-result::-webkit-scrollbar{width:5px}',
    '#sgs-mp4-exporter .sgs-result::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:3px}',
    '#sgs-mp4-exporter .sgs-result.idle{display:flex;align-items:center;justify-content:center;text-align:center;background:rgba(255,255,255,.03);color:rgba(235,235,245,.38);box-shadow:inset 0 0 0 1px rgba(255,255,255,.055);letter-spacing:.01em}',
    '#sgs-mp4-exporter .sgs-result.ok{background:rgba(48,209,88,.13);color:#A8E9B8;box-shadow:inset 0 0 0 1px rgba(48,209,88,.24)}',
    '#sgs-mp4-exporter .sgs-result.err{background:rgba(255,69,58,.13);color:#FFB3AC;box-shadow:inset 0 0 0 1px rgba(255,69,58,.26)}',
    '#sgs-mp4-exporter .sgs-list .sgs-skel{flex:none}',
    '#sgs-mp4-exporter .sgs-settings{padding:2px 10px 10px;display:flex;flex-direction:column;min-height:0}',
    '#sgs-mp4-exporter .sgs-settings[hidden]{display:none}',
    '#sgs-mp4-exporter .sgs-set-head{flex:none;display:flex;align-items:center;gap:6px;padding:2px 1px 8px}',
    '#sgs-mp4-exporter .sgs-set-back{border:0;background:rgba(255,255,255,.07);color:rgba(235,235,245,.82);font:inherit;font-size:10.5px;font-weight:500;padding:3px 8px;border-radius:7px;cursor:pointer;transition:background .16s ease,transform .1s ease}',
    '#sgs-mp4-exporter .sgs-set-back:hover{background:rgba(255,255,255,.14);color:#fff}',
    '#sgs-mp4-exporter .sgs-set-back:active{transform:scale(.96)}',
    '#sgs-mp4-exporter .sgs-set-title{flex:1;text-align:center;font-size:11.5px;font-weight:600;letter-spacing:.03em;color:rgba(245,245,247,.9)}',
    '#sgs-mp4-exporter .sgs-set-scroll{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.2) transparent;margin:0 -2px;padding:1px 2px 3px;display:flex;flex-direction:column;justify-content:space-between;gap:8px}',
    '#sgs-mp4-exporter .sgs-set-scroll::-webkit-scrollbar{width:5px}',
    '#sgs-mp4-exporter .sgs-set-scroll::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:3px}',
    '#sgs-mp4-exporter .sgs-set-card{flex:0 0 auto;padding:5px 9px 6px;border-radius:12px;background:rgba(255,255,255,.045);box-shadow:inset 0 0 0 1px rgba(255,255,255,.055);margin-bottom:0}',
    '#sgs-mp4-exporter .sgs-set-card-title{padding:4px 2px 3px;font-size:10.5px;font-weight:600;letter-spacing:.08em;color:rgba(235,235,245,.5)}',
    '#sgs-mp4-exporter .sgs-set-row{display:flex;align-items:center;gap:8px;min-height:35px;padding:3px 0}',
    '#sgs-mp4-exporter .sgs-set-row .sgs-label{width:48px;font-size:11px;color:rgba(235,235,245,.82)}',
    '#sgs-mp4-exporter .sgs-set-row .sgs-seg{padding:2px;border-radius:7px;background:rgba(255,255,255,.055)}',
    '#sgs-mp4-exporter .sgs-set-row .sgs-seg button{font-size:11px;padding:4px 0;border-radius:5px}',
    '#sgs-mp4-exporter .sgs-set-row .sgs-seg button:disabled{opacity:.38;cursor:default}',
    '#sgs-mp4-exporter .sgs-set-row.is-disabled{opacity:.5}',
    '#sgs-mp4-exporter .sgs-set-tip{padding:2px 2px 5px;font-size:10px;line-height:1.45;color:rgba(235,235,245,.46)}',
    '#sgs-mp4-exporter .sgs-set-note{margin-left:auto;font-size:10px;color:rgba(235,235,245,.46);white-space:nowrap}',
    '#sgs-mp4-exporter .sgs-set-about{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;padding:1px 4px 3px;font-size:10.5px;color:rgba(235,235,245,.46);letter-spacing:.01em}',
    '#sgs-mp4-exporter .sgs-set-about b{font-weight:600;color:rgba(235,235,245,.7);letter-spacing:.01em}',
    '#sgs-mp4-exporter .sgs-ver{font-size:9.5px;font-weight:600;padding:1px 6px;border-radius:5px;background:rgba(255,255,255,.07);color:rgba(235,235,245,.62);font-variant-numeric:tabular-nums}',
    '@media (prefers-reduced-transparency: reduce){#sgs-mp4-exporter .sgs-card{background:rgba(28,28,30,.95);-webkit-backdrop-filter:none;backdrop-filter:none}#sgs-mp4-mask{background:#050506;-webkit-backdrop-filter:none;backdrop-filter:none}}',
    '@media (prefers-reduced-motion: reduce){#sgs-mp4-exporter *,#sgs-mp4-mask *{animation:none !important;transition:opacity .15s linear !important}}',
    '@media (prefers-contrast: more){#sgs-mp4-exporter .sgs-card{background:#1C1C1E;box-shadow:0 0 0 1px #fff}}',
    // 全屏导出遮罩：导出期间完全盖住游戏画面（回放场景在遮罩下离线渲染），用户只看到转换进度
    '#sgs-mp4-mask{position:fixed;inset:0;z-index:2147483200;display:none;align-items:center;justify-content:center;color:#F5F5F7;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","PingFang SC","Helvetica Neue",Arial,sans-serif;background:radial-gradient(120% 95% at 50% 32%,#1B1B1F 0%,#0D0D10 58%,#050506 100%);-webkit-backdrop-filter:blur(30px) saturate(120%);backdrop-filter:blur(30px) saturate(120%);-webkit-user-select:none;user-select:none}',
    '#sgs-mp4-mask.show{display:flex}',
    '#sgs-mp4-mask .sgs-mask-card{width:min(460px,calc(100vw - 48px));padding:36px 32px 26px;border-radius:30px;background:linear-gradient(180deg,rgba(54,54,60,.56) 0%,rgba(30,30,34,.62) 100%);box-shadow:0 36px 90px rgba(0,0,0,.6),0 2px 10px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.16),inset 0 0 0 1px rgba(255,255,255,.075);display:flex;flex-direction:column;align-items:center;text-align:center;animation:sgsMaskIn .32s cubic-bezier(.2,.9,.3,1) both}',
    '@keyframes sgsMaskIn{from{opacity:0;transform:scale(.96) translateY(10px)}to{opacity:1;transform:none}}',
    '#sgs-mp4-mask .sgs-mask-icon{position:relative;width:64px;height:64px;border-radius:18px;display:grid;place-items:center;background:linear-gradient(150deg,#5BB0FF 0%,#0A84FF 46%,#0A54D8 100%);box-shadow:0 12px 30px rgba(10,120,255,.42),inset 0 1px 0 rgba(255,255,255,.45)}',
    '#sgs-mp4-mask .sgs-mask-icon svg{width:34px;height:34px;display:block}',
    '#sgs-mp4-mask .sgs-mask-icon::after{content:"";position:absolute;inset:-9px;border-radius:24px;border:1px solid rgba(80,170,255,.38);animation:sgsMaskPulse 2.2s ease-out infinite}',
    '@keyframes sgsMaskPulse{0%{transform:scale(.92);opacity:.7}70%{transform:scale(1.18);opacity:0}100%{transform:scale(1.18);opacity:0}}',
    '#sgs-mp4-mask .sgs-mask-title{margin-top:20px;font-size:20px;font-weight:600;letter-spacing:.01em}',
    '#sgs-mp4-mask .sgs-mask-sub{margin-top:6px;font-size:12.5px;color:rgba(235,235,245,.58);max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#sgs-mp4-mask .sgs-mask-pct{margin-top:16px;font-size:58px;line-height:1;font-weight:600;letter-spacing:-.035em;font-variant-numeric:tabular-nums;background:linear-gradient(180deg,#FFFFFF 20%,#B8C6D9 100%);-webkit-background-clip:text;background-clip:text;color:transparent}',
    '#sgs-mp4-mask .sgs-mask-pct small{font-size:22px;font-weight:500;letter-spacing:0;margin-left:2px;color:rgba(235,235,245,.55);-webkit-text-fill-color:rgba(235,235,245,.55)}',
    '#sgs-mp4-mask .sgs-mask-bar{width:100%;height:5px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden;margin-top:18px}',
    '#sgs-mp4-mask .sgs-mask-fill{height:100%;width:0;border-radius:3px;background:linear-gradient(90deg,#0A84FF,#64C8FF);box-shadow:0 0 12px rgba(40,150,255,.6);transition:width .25s linear}',
    '#sgs-mp4-mask .sgs-mask-detail{margin-top:12px;min-height:17px;font-size:12px;color:rgba(235,235,245,.66);font-variant-numeric:tabular-nums;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#sgs-mp4-mask .sgs-mask-note{margin-top:14px;font-size:11px;line-height:1.55;color:rgba(235,235,245,.4)}',
    '#sgs-mp4-mask .sgs-mask-cancel{margin-top:18px;border:0;cursor:pointer;font:inherit;font-size:12.5px;font-weight:500;color:rgba(235,235,245,.8);padding:8px 22px;border-radius:999px;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);transition:background .16s ease,transform .1s ease}',
    '#sgs-mp4-mask .sgs-mask-cancel:hover{background:rgba(255,255,255,.16)}',
    '#sgs-mp4-mask .sgs-mask-cancel:active{transform:scale(.95)}'
  ].join('\n');

  function buildPanel() {
    if (document.getElementById('sgs-mp4-exporter')) return;
    if (!document.body) return;
    var style = document.createElement('style');
    style.id = 'sgs-mp4-style';
    style.textContent = CSS;
    document.head.appendChild(style);

    var formatBtns = '';
    FORMATS.forEach(function (f) {
      formatBtns += '<button type="button" data-format="' + f.key + '" role="radio" title="' + f.tip + '">' + f.label + '</button>';
    });
    var qBtns = '';
    Object.keys(QUALITY).forEach(function (k) {
      qBtns += '<button type="button" data-q="' + k + '" role="radio">' + QUALITY[k].label + '</button>';
    });
    var sBtns = '';
    SPEEDS.forEach(function (s) {
      sBtns += '<button type="button" data-s="' + s + '" role="radio">' + s + '×</button>';
    });
    var fpsBtns = '';
    FPS_OPTIONS.forEach(function (f) {
      fpsBtns += '<button type="button" data-fps="' + f + '" role="radio">' + f + ' FPS</button>';
    });
    var codecBtns = '';
    CODEC_PREFS.forEach(function (c) {
      codecBtns += '<button type="button" data-codec="' + c.key + '" role="radio">' + c.label + '</button>';
    });
    var tailBtns = '';
    TAIL_OPTIONS.forEach(function (s) {
      tailBtns += '<button type="button" data-tail="' + s + '" role="radio">' + s + 's</button>';
    });
    var akbpsBtns = '';
    AUDIO_KBPS_OPTIONS.forEach(function (k) {
      akbpsBtns += '<button type="button" data-akbps="' + k + '" role="radio">' + k + 'k</button>';
    });

    var root = document.createElement('div');
    root.id = 'sgs-mp4-exporter';
    root.innerHTML = '' +
      '<div class="sgs-card">' +
        '<div class="sgs-head">' +
          '<div class="sgs-title-wrap">' +
            '<div class="sgs-appicon" aria-hidden="true">' +
              '<img class="sgs-logo" src="' + LOGO_URL + '" alt="" draggable="false">' +
            '</div>' +
            '<div>' +
              '<div class="sgs-title">录像导出</div>' +
              '<div class="sgs-sub" id="sgs-mp4-status"><span class="sgs-dot" id="sgs-mp4-dot"></span><span id="sgs-mp4-status-text">正在等待游戏就绪…</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="sgs-head-actions">' +
            '<button type="button" class="sgs-icon-btn" id="sgs-mp4-settings" aria-label="导出设置" title="导出设置"><svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="2.4" stroke="currentColor" stroke-width="1.35"/><path d="M8 1.8v1.5M8 12.7v1.5M2.7 4.1l1.3.75M12 11.15l1.3.75M2.7 11.9l1.3-.75M12 4.85l1.3-.75" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg></button>' +
            '<button type="button" class="sgs-icon-btn" id="sgs-mp4-hide" aria-label="隐藏面板" title="隐藏面板"><svg viewBox="0 0 16 16" fill="none"><path d="M2 8s2.2-4.2 6-4.2S14 8 14 8s-2.2 4.2-6 4.2S2 8 2 8z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="8" cy="8" r="1.8" fill="currentColor"/><path d="M3.2 12.8L12.8 3.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>' +
            '<button type="button" class="sgs-icon-btn" id="sgs-mp4-collapse" aria-label="收起或展开面板" title="收起 / 展开"><svg viewBox="0 0 12 12" fill="none"><path d="M2 8l4-4 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
          '</div>' +
        '</div>' +
        '<div class="sgs-body">' +
          '<div class="sgs-main" id="sgs-mp4-main">' +
            '<section class="sgs-sec">' +
              '<div class="sgs-sec-head"><span>战绩录像</span><span class="sgs-sec-meta" id="sgs-mp4-count"></span><button type="button" class="sgs-text-btn" id="sgs-mp4-local" title="从本地 .sgs 文件导出">本地 .sgs</button><button type="button" class="sgs-text-btn" id="sgs-mp4-refresh">刷新</button></div>' +
              '<div class="sgs-tabs" id="sgs-mp4-tabs" role="tablist" aria-label="战绩来源">' +
                '<button type="button" data-tab="recent" role="tab" aria-selected="true">最近 30 局<b class="sgs-tab-n" id="sgs-mp4-n-recent">0</b></button>' +
                '<button type="button" data-tab="keep" role="tab" aria-selected="false">收藏对局<b class="sgs-tab-n" id="sgs-mp4-n-keep">0</b></button>' +
              '</div>' +
              '<div class="sgs-list" id="sgs-mp4-records"></div>' +
            '</section>' +
            '<div class="sgs-main-foot">' +
              '<button type="button" class="sgs-summary" id="sgs-mp4-summary" title="打开导出设置"><span class="sgs-summary-flow" id="sgs-mp4-summary-flow">后台渲染 · 高清 · 1× · 30 FPS · 含声音</span><span class="sgs-summary-edit">设置 ›</span></button>' +
              '<div class="sgs-est-wrap"><div class="sgs-est" id="sgs-mp4-est">选择一条战绩后显示预计大小</div></div>' +
              '<div class="sgs-action">' +
                '<div class="sgs-cta-slot">' +
                  '<button type="button" class="sgs-primary" id="sgs-mp4-export" disabled>导出 MP4 视频</button>' +
                  '<div class="sgs-progress" id="sgs-mp4-progress-wrap" hidden>' +
                    '<div class="sgs-bar"><div class="sgs-bar-fill" id="sgs-mp4-progress"></div></div>' +
                    '<div class="sgs-progress-row"><span id="sgs-mp4-progress-text">准备中…</span><button type="button" class="sgs-text-btn" id="sgs-mp4-cancel">取消</button></div>' +
                  '</div>' +
                '</div>' +
                '<div class="sgs-msg-slot"><div class="sgs-result idle" id="sgs-mp4-result">导出完成后在此显示结果</div></div>' +
                '<input type="file" id="sgs-mp4-file" accept=".sgs" hidden>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="sgs-settings" id="sgs-mp4-settings-view" hidden>' +
            '<div class="sgs-set-head">' +
              '<button type="button" class="sgs-set-back" id="sgs-mp4-back">‹ 返回</button>' +
              '<div class="sgs-set-title">导出设置</div>' +
              '<button type="button" class="sgs-text-btn" id="sgs-mp4-reset">恢复默认</button>' +
            '</div>' +
            '<div class="sgs-set-scroll">' +
              '<div class="sgs-set-card">' +
                '<div class="sgs-set-card-title">视频</div>' +
                '<div class="sgs-set-row"><div class="sgs-label">格式</div><div class="sgs-seg" id="sgs-mp4-format" role="radiogroup" aria-label="视频格式">' + formatBtns + '</div></div>' +
                '<div class="sgs-set-tip" id="sgs-mp4-format-tip">' + FORMATS[0].tip + '</div>' +
                '<div class="sgs-set-row"><div class="sgs-label">渲染</div><div class="sgs-seg" id="sgs-mp4-render" role="radiogroup" aria-label="渲染模式"><button type="button" data-rm="background" role="radio">后台渲染</button><button type="button" data-rm="live" role="radio">当前窗口</button></div></div>' +
                '<div class="sgs-set-row"><div class="sgs-label">画质</div><div class="sgs-seg" id="sgs-mp4-quality" role="radiogroup" aria-label="画质">' + qBtns + '</div></div>' +
                '<div class="sgs-set-row"><div class="sgs-label">帧率</div><div class="sgs-seg" id="sgs-mp4-fps" role="radiogroup" aria-label="帧率">' + fpsBtns + '</div></div>' +
                '<div class="sgs-set-tip">帧率最低 30 FPS；60 FPS 更流畅，后台渲染耗时相应增加。</div>' +
                '<div class="sgs-set-row"><div class="sgs-label">编码</div><div class="sgs-seg" id="sgs-mp4-codec" role="radiogroup" aria-label="编码偏好">' + codecBtns + '</div></div>' +
              '</div>' +
              '<div class="sgs-set-card">' +
                '<div class="sgs-set-card-title">回放与声音</div>' +
                '<div class="sgs-set-row"><div class="sgs-label">倍速</div><div class="sgs-seg" id="sgs-mp4-speed" role="radiogroup" aria-label="倍速">' + sBtns + '</div></div>' +
                '<div class="sgs-set-row"><div class="sgs-label">结尾</div><div class="sgs-seg" id="sgs-mp4-tail" role="radiogroup" aria-label="结尾停留">' + tailBtns + '</div></div>' +
                '<div class="sgs-set-row"><div class="sgs-label">声音</div><label class="sgs-switch"><input type="checkbox" id="sgs-mp4-audio" aria-label="包含声音"><span class="sgs-switch-track"><span class="sgs-switch-knob"></span></span></label><span class="sgs-set-note">实时导出仍可听</span></div>' +
                '<div class="sgs-set-row" id="sgs-mp4-akbps-row"><div class="sgs-label">音频码率</div><div class="sgs-seg" id="sgs-mp4-akbps" role="radiogroup" aria-label="音频码率">' + akbpsBtns + '</div></div>' +
              '</div>' +
              '<div class="sgs-set-about"><span>作者 <b>@softbad123</b> · GitHub</span><span class="sgs-ver">v1.5</span></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);

    dom.root = root;
    dom.body = root.querySelector('.sgs-body');
    dom.status = root.querySelector('#sgs-mp4-status-text');
    dom.dot = root.querySelector('#sgs-mp4-dot');
    dom.list = root.querySelector('#sgs-mp4-records');
    dom.count = root.querySelector('#sgs-mp4-count');
    dom.refreshBtn = root.querySelector('#sgs-mp4-refresh');
    dom.est = root.querySelector('#sgs-mp4-est');
    dom.mainView = root.querySelector('#sgs-mp4-main');
    dom.settingsView = root.querySelector('#sgs-mp4-settings-view');
    dom.settingsBtn = root.querySelector('#sgs-mp4-settings');
    dom.summaryBtn = root.querySelector('#sgs-mp4-summary');
    dom.summaryFlow = root.querySelector('#sgs-mp4-summary-flow');
    dom.backBtn = root.querySelector('#sgs-mp4-back');
    dom.resetBtn = root.querySelector('#sgs-mp4-reset');
    dom.akbpsRow = root.querySelector('#sgs-mp4-akbps-row');
    dom.formatTip = root.querySelector('#sgs-mp4-format-tip');
    dom.exportBtn = root.querySelector('#sgs-mp4-export');
    dom.progressWrap = root.querySelector('#sgs-mp4-progress-wrap');
    dom.progressFill = root.querySelector('#sgs-mp4-progress');
    dom.progressText = root.querySelector('#sgs-mp4-progress-text');
    dom.cancelBtn = root.querySelector('#sgs-mp4-cancel');
    dom.result = root.querySelector('#sgs-mp4-result');
    dom.audioInput = root.querySelector('#sgs-mp4-audio');
    dom.localBtn = root.querySelector('#sgs-mp4-local');
    dom.fileInput = root.querySelector('#sgs-mp4-file');
    dom.collapseBtn = root.querySelector('#sgs-mp4-collapse');
    dom.hideBtn = root.querySelector('#sgs-mp4-hide');
    dom.tabRecentN = root.querySelector('#sgs-mp4-n-recent');
    dom.tabKeepN = root.querySelector('#sgs-mp4-n-keep');

    // 恢复悬浮球（面板隐藏后点击重新打开）
    var restore = document.createElement('button');
    restore.type = 'button';
    restore.id = 'sgs-mp4-restore';
    restore.setAttribute('aria-label', '打开录像导出面板');
    restore.title = '打开录像导出面板';
    restore.innerHTML = '<span class="sgs-restore-ic"><img class="sgs-logo" src="' + LOGO_URL + '" alt="" draggable="false"></span>';
    document.body.appendChild(restore);
    dom.restore = restore;

    function viewport() {
      return { w: window.innerWidth || document.documentElement.clientWidth || 1280, h: window.innerHeight || document.documentElement.clientHeight || 720 };
    }
    // 界面位置用“边锚点 + 边距”保存：靠近右/下边界时锚定右/下边，
    // 折叠、隐藏与展开只改变朝屏幕内侧伸缩的方向（右边缘 / 下边缘保持不动），
    // 不会因宽度/高度变化触发夹取而把保存的坐标改掉，来回切换不挪位。
    var PANEL_W_FALLBACK = 320, PANEL_H_FALLBACK = 560, COLLAPSED_FALLBACK = 32, RESTORE_SIZE = 34;
    // 视口高度不足时只压缩顶部战绩/收藏对局列表：宽度、底部操作区与字号保持原尺寸，不做整体缩放
    var LIST_MAX_H = 300, LIST_MIN_H = 40, PANEL_MARGIN = 8;
    var nonListH = PANEL_H_FALLBACK - LIST_MAX_H;   // 标题区 + 底部操作区实测高度（缓存）
    function listTargetForViewport(vp) {
      // 预留视口另一侧的 8px 安全边 + 当前锚点边距，避免压缩后仍被 placeByAnchor 夹紧而出现 1–8px 挪位
      var anchorInset = (hasAnchor() && typeof ui.oy === 'number' && isFinite(ui.oy)) ? Math.max(PANEL_MARGIN, ui.oy) : 16;
      var avail = Math.floor(vp.h - PANEL_MARGIN - anchorInset - nonListH);
      return Math.max(LIST_MIN_H, Math.min(LIST_MAX_H, avail));
    }
    function fitListHeight(vp) {
      if (!dom.list) return;
      if (ui.view !== 'main') return;   // 设置页不测量/改动主列表高度，返回主视图后重新按视口计算
      // 展开且可见时实时测量非列表区（包含摘要、进度槽与固定高度结果区）；收起/隐藏时沿用缓存值
      if (!ui.hidden && !ui.collapsed && root.offsetWidth && dom.list.offsetHeight > 0) {
        var measured = root.offsetHeight - dom.list.offsetHeight;
        if (measured > 60) nonListH = measured;
      }
      var next = listTargetForViewport(vp) + 'px';
      if (dom.list.style.height !== next) dom.list.style.height = next;
    }
    // 主视图与导出设置页保持同一面板高度：设置页自身撑满到「非列表区 + 目标列表高」
    function sizeSettingsView(vp) {
      if (!dom.settingsView) return;
      var headEl = root.querySelector('.sgs-head');
      var headH = (headEl && headEl.offsetHeight) ? headEl.offsetHeight : 52;
      var targetPaneH = nonListH + listTargetForViewport(vp);
      var h = Math.max(120, targetPaneH - headH - 8);   // 8px = .sgs-body 底部内边距
      var next = h + 'px';
      if (dom.settingsView.style.height !== next) dom.settingsView.style.height = next;
    }
    function hasAnchor() {
      return (ui.ax === 'left' || ui.ax === 'right') && (ui.ay === 'top' || ui.ay === 'bottom') &&
        typeof ui.ox === 'number' && isFinite(ui.ox) && typeof ui.oy === 'number' && isFinite(ui.oy);
    }
    function captureAnchor(nx, ny, w, h, vp) {
      var right = (nx + w / 2) > (vp.w / 2);
      var bottom = (ny + h / 2) > (vp.h / 2);
      ui.ax = right ? 'right' : 'left';
      ui.ay = bottom ? 'bottom' : 'top';
      ui.ox = Math.max(8, right ? (vp.w - (nx + w)) : nx);
      ui.oy = Math.max(8, bottom ? (vp.h - (ny + h)) : ny);
      ui.px = Math.round(nx);
      ui.py = Math.round(ny);
    }
    function placeByAnchor(el, w, h, vp) {
      var left = ui.ax === 'right' ? vp.w - w - ui.ox : ui.ox;
      var top = ui.ay === 'bottom' ? vp.h - h - ui.oy : ui.oy;
      left = Math.min(Math.max(8, left), Math.max(8, vp.w - w - 8));
      top = Math.min(Math.max(8, top), Math.max(8, vp.h - h - 8));
      left = Math.round(left); top = Math.round(top);
      el.style.left = left + 'px';
      el.style.top = top + 'px';
      el.style.right = 'auto';
      el.style.bottom = 'auto';
      return { x: left, y: top };
    }
    function applyLayout() {
      var vp = viewport();
      root.classList.toggle('collapsed', !!ui.collapsed);
      if (ui.hidden) { root.classList.add('hidden'); restore.classList.add('show'); }
      else { root.classList.remove('hidden'); restore.classList.remove('show'); }
      fitListHeight(vp);
      if (!ui.hidden && !ui.collapsed) sizeSettingsView(vp);
      var w = 0, h = 0;
      if (!ui.hidden) {
        w = root.offsetWidth || (ui.collapsed ? COLLAPSED_FALLBACK : PANEL_W_FALLBACK);
        h = root.offsetHeight || (ui.collapsed ? COLLAPSED_FALLBACK : PANEL_H_FALLBACK);
        if (!ui.collapsed && root.offsetWidth) { ui.pw = root.offsetWidth; ui.ph = root.offsetHeight; }
      }
      // 首次布局（含旧版本保存的左上角坐标）：把保存的坐标或当前可见对象的左上角换算成边锚点
      if (!hasAnchor()) {
        var legacyXY = typeof ui.px === 'number' && typeof ui.py === 'number' && isFinite(ui.px) && isFinite(ui.py);
        if (ui.hidden) {
          if (legacyXY) captureAnchor(ui.px, ui.py, PANEL_W_FALLBACK, PANEL_H_FALLBACK, vp);
          // 否则与 CSS 初始位置一致：右下角（right:16px; bottom:16px）
          else { ui.ax = 'right'; ui.ay = 'bottom'; ui.ox = 16; ui.oy = 16; }
        } else if (legacyXY) {
          captureAnchor(ui.px, ui.py, w || PANEL_W_FALLBACK, h || PANEL_H_FALLBACK, vp);
        } else {
          var r0 = root.getBoundingClientRect();
          captureAnchor(r0.left, r0.top, w || PANEL_W_FALLBACK, h || PANEL_H_FALLBACK, vp);
        }
      }
      if (hasAnchor()) {
        if (ui.hidden) {
          // 恢复球与面板共用同一组边锚点：拖动恢复球后重新展开，面板从恢复球所在角向内展开
          var rp = placeByAnchor(restore, RESTORE_SIZE, RESTORE_SIZE, vp);
          restore.style.left = rp.x + 'px';
          restore.style.top = rp.y + 'px';
        } else {
          var pp = placeByAnchor(root, w, h, vp);
          ui.px = pp.x; ui.py = pp.y;
          placeByAnchor(restore, RESTORE_SIZE, RESTORE_SIZE, vp);
        }
      }
    }
    dom.relayout = applyLayout;
    function syncViewUI() {
      var isSet = ui.view === 'settings';
      if (dom.mainView) dom.mainView.hidden = isSet;
      if (dom.settingsView) dom.settingsView.hidden = !isSet;
      if (dom.settingsBtn) {
        dom.settingsBtn.classList.toggle('on', isSet);
        dom.settingsBtn.title = isSet ? '返回导出面板' : '导出设置';
        dom.settingsBtn.setAttribute('aria-label', isSet ? '返回导出面板' : '导出设置');
      }
      if (dom.relayout) dom.relayout();
    }
    function setView(v) {
      var next = v === 'settings' ? 'settings' : 'main';
      if (ui.view === next) return;
      ui.view = next;
      syncViewUI();
    }
    function setCollapsed(v, persist) {
      ui.collapsed = !!v;
      applyLayout();
      if (persist !== false) saveUiPref();
      updateEstimate();
    }

    // 标题栏拖动（pointer events，支持鼠标/触屏；排除按钮）
    var head = root.querySelector('.sgs-head');
    var drag = null;
    function preventNativeDrag(el) {
      el.addEventListener('dragstart', function (ev) { ev.preventDefault(); });
    }
    preventNativeDrag(root);
    preventNativeDrag(restore);
    head.addEventListener('pointerdown', function (ev) {
      if (ev.button !== undefined && ev.button !== 0) return;
      if (ev.target && ev.target.closest && ev.target.closest('button')) return;
      var r = root.getBoundingClientRect();
      drag = { id: ev.pointerId, dx: ev.clientX - r.left, dy: ev.clientY - r.top, moved: false, sx: ev.clientX, sy: ev.clientY };
      try { head.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
      if (ev.cancelable) ev.preventDefault();
    });
    head.addEventListener('pointermove', function (ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      if (!drag.moved && Math.abs(ev.clientX - drag.sx) < 4 && Math.abs(ev.clientY - drag.sy) < 4) return;
      drag.moved = true;
      root.classList.add('dragging');
      var vp = viewport();
      var w = root.offsetWidth || (ui.collapsed ? COLLAPSED_FALLBACK : PANEL_W_FALLBACK);
      var h = root.offsetHeight || (ui.collapsed ? COLLAPSED_FALLBACK : 64);
      var nx = Math.min(Math.max(8, ev.clientX - drag.dx), Math.max(8, vp.w - w - 8));
      var ny = Math.min(Math.max(8, ev.clientY - drag.dy), Math.max(8, vp.h - h - 8));
      ui.px = Math.round(nx);
      ui.py = Math.round(ny);
      root.style.left = ui.px + 'px';
      root.style.top = ui.py + 'px';
      root.style.right = 'auto';
      root.style.bottom = 'auto';
    });
    function endDrag(ev, cancelled) {
      if (!drag) return;
      var d = drag;
      drag = null;
      root.classList.remove('dragging');
      try { head.releasePointerCapture(d.id); } catch (e) { /* ignore */ }
      if (d.moved) {
        // 拖动结束按当前所在半区记录边锚点：贴近右/下边界则锚定该边，收起/展开时贴边伸缩不挪位
        captureAnchor(ui.px, ui.py, root.offsetWidth || ui.pw || (ui.collapsed ? COLLAPSED_FALLBACK : PANEL_W_FALLBACK),
          root.offsetHeight || ui.ph || (ui.collapsed ? COLLAPSED_FALLBACK : 64), viewport());
        applyLayout();
        saveUiPref();
      } else if (ui.collapsed && !cancelled) {
        // 收起态只保留一个干净的圆角图标，点击图标（未拖动且未被取消）即展开
        setCollapsed(false);
      }
    }
    head.addEventListener('pointerup', function (ev) { endDrag(ev, false); });
    head.addEventListener('pointercancel', function (ev) { endDrag(ev, true); });

    // 隐藏态恢复球拖动：与面板共用边锚点，拖动不触发展开，未移动点击才展开
    var rdrag = null;
    restore.addEventListener('pointerdown', function (ev) {
      if (ev.button !== undefined && ev.button !== 0) return;
      // 用布局坐标而非 getBoundingClientRect：hover 的 scale(1.05) 会放大包围盒，拖动开始后取消缩放会造成 1–2px 跳位
      var rl = parseFloat(restore.style.left), rt = parseFloat(restore.style.top);
      if (!isFinite(rl) || !isFinite(rt)) { var rr = restore.getBoundingClientRect(); rl = rr.left; rt = rr.top; }
      rdrag = { id: ev.pointerId, dx: ev.clientX - rl, dy: ev.clientY - rt, moved: false, sx: ev.clientX, sy: ev.clientY };
      try { restore.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
      if (ev.cancelable) ev.preventDefault();
    });
    restore.addEventListener('pointermove', function (ev) {
      if (!rdrag || ev.pointerId !== rdrag.id) return;
      if (!rdrag.moved && Math.abs(ev.clientX - rdrag.sx) < 4 && Math.abs(ev.clientY - rdrag.sy) < 4) return;
      rdrag.moved = true;
      restore.classList.add('dragging');
      var vp = viewport();
      var nx = Math.min(Math.max(8, ev.clientX - rdrag.dx), Math.max(8, vp.w - RESTORE_SIZE - 8));
      var ny = Math.min(Math.max(8, ev.clientY - rdrag.dy), Math.max(8, vp.h - RESTORE_SIZE - 8));
      restore.style.left = Math.round(nx) + 'px';
      restore.style.top = Math.round(ny) + 'px';
      restore.style.right = 'auto';
      restore.style.bottom = 'auto';
    });
    function endRestoreDrag(ev, cancelled) {
      if (!rdrag) return;
      var d = rdrag;
      rdrag = null;
      restore.classList.remove('dragging');
      try { restore.releasePointerCapture(d.id); } catch (e) { /* ignore */ }
      if (d.moved) {
        var rl = parseFloat(restore.style.left), rt = parseFloat(restore.style.top);
        if (!isFinite(rl) || !isFinite(rt)) { var rr = restore.getBoundingClientRect(); rl = rr.left; rt = rr.top; }
        captureAnchor(rl, rt, RESTORE_SIZE, RESTORE_SIZE, viewport());
        applyLayout();
        saveUiPref();
      } else if (!cancelled) {
        ui.hidden = false;
        saveUiPref();
        applyLayout();
      }
    }
    restore.addEventListener('pointerup', function (ev) { endRestoreDrag(ev, false); });
    restore.addEventListener('pointercancel', function (ev) { endRestoreDrag(ev, true); });

    dom.collapseBtn.addEventListener('click', function () { setCollapsed(!ui.collapsed); });
    dom.hideBtn.addEventListener('click', function () {
      ui.hidden = true;
      saveUiPref();
      applyLayout();
    });
    restore.addEventListener('click', function (ev) {
      // 鼠标 / 触屏点击已由 pointerup 处理；这里只保留键盘触发（detail=0），并拦截拖动后补发的 click
      if (ev && ev.detail > 0) return;
      ui.hidden = false;
      saveUiPref();
      applyLayout();
    });
    window.addEventListener('resize', function () { applyLayout(); });
    document.addEventListener('keydown', function (ev) {
      if (!ev || ev.key !== 'Escape') return;
      if (ui.view === 'settings') { setView('main'); return; }
      if (ui.hidden) { ui.hidden = false; saveUiPref(); applyLayout(); }
    });

    loadUiPref();
    ui.view = 'main';
    syncViewUI();
    root.querySelector('#sgs-mp4-refresh').addEventListener('click', function () { loadRecords(true); });
    root.querySelector('#sgs-mp4-tabs').addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-tab]') : null;
      if (!b || state.busy || ui.loading || ui.selBusy) return;
      setTab(b.getAttribute('data-tab'));
    });
    root.querySelector('#sgs-mp4-export').addEventListener('click', function () { doExport(); });
    root.querySelector('#sgs-mp4-settings').addEventListener('click', function () { setView(ui.view === 'settings' ? 'main' : 'settings'); });
    root.querySelector('#sgs-mp4-summary').addEventListener('click', function () { if (!state.busy) setView('settings'); });
    root.querySelector('#sgs-mp4-back').addEventListener('click', function () { setView('main'); });
    root.querySelector('#sgs-mp4-reset').addEventListener('click', function () {
      if (state.busy) return;
      ui.quality = 'high'; ui.speed = 1; ui.audio = true; ui.renderMode = 'background';
      ui.fps = DEFAULT_FPS; ui.format = DEFAULT_FORMAT; ui.codecPref = 'auto'; ui.audioKbps = DEFAULT_AUDIO_KBPS; ui.tailSec = DEFAULT_TAIL_SEC;
      state.codecLabel = '';
      saveUiPref();
      updateControls(); updateEstimate();
      setResultIdle('已恢复默认导出设置');
    });
    root.querySelector('#sgs-mp4-cancel').addEventListener('click', function () { if (state.busy) { state.cancel = true; setProgress(0, '正在取消…'); } });
    root.querySelector('#sgs-mp4-local').addEventListener('click', function () { try { dom.fileInput.click(); } catch (e) { /* ignore */ } });
    root.querySelector('#sgs-mp4-file').addEventListener('change', onLocalFile);

    var formatBox = root.querySelector('#sgs-mp4-format');
    formatBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-format]') : null;
      if (!b || state.busy) return;
      ui.format = normalizeFormat(b.getAttribute('data-format'));
      var fmtNowClick = formatInfo(ui.format);
      if (ui.codecPref === 'avc' && !fmtNowClick.canAvc) ui.codecPref = 'auto';
      if (ui.codecPref === 'vp9' && !fmtNowClick.canVp9) ui.codecPref = 'auto';
      state.codecLabel = '';
      saveUiPref();
      updateControls(); updateEstimate();
    });
    var qBox = root.querySelector('#sgs-mp4-quality');
    qBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-q]') : null;
      if (!b || state.busy) return;
      ui.quality = b.getAttribute('data-q');
      saveUiPref();
      updateControls(); updateEstimate();
    });
    var fpsBox = root.querySelector('#sgs-mp4-fps');
    fpsBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-fps]') : null;
      if (!b || state.busy) return;
      ui.fps = normalizeFps(b.getAttribute('data-fps'));
      saveUiPref();
      updateControls(); updateEstimate();
    });
    var codecBox = root.querySelector('#sgs-mp4-codec');
    codecBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-codec]') : null;
      if (!b || state.busy) return;
      var codecClicked = b.getAttribute('data-codec');
      if (codecClicked !== 'avc' && codecClicked !== 'vp9') codecClicked = 'auto';
      var fmtCodec = formatInfo(ui.format);
      if (codecClicked === 'avc' && !fmtCodec.canAvc) return;
      if (codecClicked === 'vp9' && !fmtCodec.canVp9) return;
      ui.codecPref = codecClicked;
      state.codecLabel = '';
      saveUiPref();
      updateControls(); updateEstimate();
    });
    var tailBox = root.querySelector('#sgs-mp4-tail');
    tailBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-tail]') : null;
      if (!b || state.busy) return;
      var v = Number(b.getAttribute('data-tail'));
      ui.tailSec = TAIL_OPTIONS.indexOf(v) >= 0 ? v : DEFAULT_TAIL_SEC;
      saveUiPref();
      updateControls(); updateEstimate();
    });
    var kbpsBox = root.querySelector('#sgs-mp4-akbps');
    kbpsBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-akbps]') : null;
      if (!b || state.busy || !ui.audio) return;
      var v = Number(b.getAttribute('data-akbps'));
      ui.audioKbps = AUDIO_KBPS_OPTIONS.indexOf(v) >= 0 ? v : DEFAULT_AUDIO_KBPS;
      saveUiPref();
      updateControls(); updateEstimate();
    });
    var rBox = root.querySelector('#sgs-mp4-render');
    rBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-rm]') : null;
      if (!b || state.busy) return;
      ui.renderMode = b.getAttribute('data-rm') === 'live' ? 'live' : 'background';
      saveUiPref();
      updateControls(); updateEstimate();
    });
    var sBox = root.querySelector('#sgs-mp4-speed');
    sBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-s]') : null;
      if (!b || state.busy) return;
      ui.speed = Number(b.getAttribute('data-s')) || 1;
      saveUiPref();
      updateControls(); updateEstimate();
    });
    root.querySelector('#sgs-mp4-audio').addEventListener('change', function (ev) {
      ui.audio = !!ev.target.checked;
      saveUiPref();
      updateControls(); updateEstimate();
    });
  }

  // ================================================================ 战绩加载与轮询
  async function loadRecords(manual) {
    if (ui.loading) return;
    if (!gameReady()) { if (manual) setStatus('游戏尚未就绪', 'idle'); return; }
    ui.loading = true;
    ui.loadError = '';
    if (!manual) state.lobbyKids = state.lobbyKids || snapshotKids();
    renderList();
    updateControls();
    try {
      var lists = await fetchRecords();
      ui.recordsByTab.recent = (lists.recent || []).map(buildVM);
      ui.recordsByTab.keep = (lists.keep || []).map(buildVM);
      ui.records = ui.recordsByTab[ui.tab] || ui.recordsByTab.recent;
      // 若选中项仍在当前选单里，保留选中状态并指向新视图模型；否则清除
      var keptVM = null;
      for (var i = 0; i < ui.records.length; i++) if (ui.records[i].gameID === ui.selectedId) keptVM = ui.records[i];
      if (keptVM) { if (ui.selInfo) ui.selInfo.rec = keptVM; }
      else { ui.selectedId = null; ui.selInfo = null; ui.selBuf = null; }
      ui.loading = false;
      renderList();
      updateControls();
      updateEstimate();
      if (!state.busy) setStatus('已就绪 · 战绩 ' + ui.recordsByTab.recent.length + ' 条 · 收藏 ' + ui.recordsByTab.keep.length + ' 条', 'ok');
      // v3.4.0：座次默认走回放二进制快速解析，不再在后台自动启动隐藏实例（仅在缺少证据的记录上按需兜底）
    } catch (e) {
      ui.loading = false;
      ui.loadError = '战绩读取失败：' + errText(e);
      renderList();
      updateControls();
      if (!state.busy) setStatus('战绩读取失败', 'err');
      if (!manual) setTimeout(function () { if (!state.busy && totalRecordCount() === 0) loadRecords(false); }, 4000);
    }
  }

  function detectVideoLabel() {
    if (state.codecLabel) return;
    if (typeof VideoEncoder === 'undefined') { state.codecLabel = '不可用'; return; }
    var q = QUALITY[ui.quality] || QUALITY.high;
    pickVideoConfig(1280, 720, q.mbps * 1000000, normalizeFps(ui.fps), ui.codecPref, ui.format).then(function (pick) {
      state.codecLabel = pick.label;
      if (dom.root) updateEstimate();
    }).catch(function () {
      state.codecLabel = '不可用';
      if (dom.root) updateEstimate();
    });
  }

  function boot() {
    state.lobbyKids = snapshotKids();
    buildPanel();
    if (!dom.root) return;
    detectVideoLabel();
    updateControls();
    updateEstimate();
    renderList();
    var started = false;
    setInterval(function () {
      if (!dom.root) { buildPanel(); if (!dom.root) return; }
      if (state.busy) return;
      if (!gameReady()) {
        ui.ready = false;
        setStatus('正在等待进入游戏…', 'idle');
        started = false;
        return;
      }
      ui.ready = true;
      var rmNow = rmMgr();
      if (rmNow && rmNow.replayStatus === 0 && !rmNow.isReplaying) {
        state.idleSig = snapshotSig();
        if (!state.lobbySig) state.lobbySig = state.idleSig;
        else if (snapshotSig() === state.lobbySig || !findSceneExit()) state.lobbySig = state.idleSig;
      }
      if (inLobby()) state.lobbyKids = snapshotKids();
      if (!started) {
        // v1.5：“已连接”只取决于战绩管理器（战绩列表所需）；回放管理器只在读取录像地址与当前窗口实时回放时用到，
        // 不应阻塞面板就绪，否则某一实例未捕获时面板会一直停在“正在连接游戏服务…”，而刷新其实已能读到战绩。
        if (!zjMgr()) { setStatus('正在连接游戏服务…', 'idle'); return; }
        started = true;
        if (!state.lobbySig) state.lobbySig = snapshotSig();
        if (totalRecordCount() === 0 && !ui.loading) loadRecords(false);
        else if (!state.busy) setStatus('已就绪', 'ok');
      }
      maybePrewarmBgEngine();
      updateControls();
    }, 600);
  }

  // 等 body 就绪后启动
  if (document.body) boot();
  else {
    var bootTimer = setInterval(function () {
      if (document.body) { clearInterval(bootTimer); boot(); }
    }, 50);
  }

  // 调试句柄（端到端测试读取内部状态）
  window.__SGS_MP4_APP__ = { state: state, ui: ui, data: DATA, api: { currentUid: userId, selfUidFromGame: selfUidFromGame, mgrFlags: function () { return { zj: !!zjMgr(), rm: !!rmMgr(), wb: !!wbMgr() }; }, recoverMgrs: recoverMgrsFromNet, parseHead: parseHead, doExport: doExport, doExportBackground: doExportBackground, doExportLive: doExportLive, loadRecords: loadRecords, setTab: setTab, fetchReplayBytes: fetchReplayBytes, probeSeatsForBuffer: probeSeatsForBuffer, generalName: generalNameOf, buildVM: buildVM, headUrlOf: headUrlOf, headUrls: headUrlsOf, pickVideoConfig: pickVideoConfig, pickAudioConfig: pickAudioConfig, bgEngineInfo: function () { return { alive: bgEngineAlive(), parked: !!bgEngine.parked, booting: !!bgEngine.booting, prewarmTried: !!bgEngine.prewarmTried, reused: !!state.bgEngineReused }; }, lastInputAge: function () { return lastUserInputAt ? Math.round(performance.now() - lastUserInputAt) : -1; } } };
})();