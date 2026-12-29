function parseStart(value:string|null){
 if(!value)return 0;
 if(/^\d+$/.test(value))return Number(value);
 const match=value.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
 return match?Number(match[1]||0)*3600+Number(match[2]||0)*60+Number(match[3]||0):0;
}
function youtubeEmbedUrl(url:URL){
 const host=url.hostname.replace(/^www\./,"");
 let videoId="";
 if(host==="youtu.be")videoId=url.pathname.split("/").filter(Boolean)[0]||"";
 if(["youtube.com","m.youtube.com","music.youtube.com","youtube-nocookie.com"].includes(host)){
  if(url.pathname==="/watch")videoId=url.searchParams.get("v")||"";
  else if(/^\/(shorts|embed|live)\//.test(url.pathname))videoId=url.pathname.split("/").filter(Boolean)[1]||"";
 }
 if(!/^[A-Za-z0-9_-]{11}$/.test(videoId))return null;
 const embed=new URL("https://www.youtube-nocookie.com/embed/"+videoId),start=parseStart(url.searchParams.get("t")||url.searchParams.get("start"));
 if(start>0)embed.searchParams.set("start",String(start));
 return embed.toString();
}
export function safeExternalVideoUrl(value:string){
 try{const url=new URL(value);return url.protocol==="https:"&&!url.username&&!url.password?url.href:null;}catch{return null}
}
export function getEmbeddableVideoUrl(value:string){
 const safe=safeExternalVideoUrl(value);if(!safe)return null;
 const url=new URL(safe),youtube=youtubeEmbedUrl(url);if(youtube)return youtube;
 const host=url.hostname.replace(/^www\./,"");
 const vimeoId=(host==="vimeo.com"||host==="player.vimeo.com")?url.pathname.match(/^(?:\/video)?\/(\d+)\/?$/)?.[1]:undefined;
 if(vimeoId){const embed=new URL("https://player.vimeo.com/video/"+vimeoId);const hash=url.searchParams.get("h");if(hash)embed.searchParams.set("h",hash);return embed.href}
 return null;
}
export function truncateText(value:string,maxLength=150){
 if(value.length<=maxLength)return value;
 return value.slice(0,maxLength).trim().replace(/[.,;:!?-]+$/,"")+"...";
}
