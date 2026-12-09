const H={"access-control-allow-origin":"*","access-control-allow-methods":"GET, POST, PUT, DELETE, OPTIONS","access-control-allow-headers":"content-type, authorization","content-type":"application/json; charset=utf-8","cache-control":"no-store"};
const out=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:H});
const id=()=>crypto.randomUUID();
const txt=(v,n=160)=>v==null?null:String(v).trim().slice(0,n)||null;
const color=v=>/^#[0-9a-fA-F]{6}$/.test(txt(v,7)||"")?txt(v,7):"#10B981";
const avatar=v=>{if(typeof v!=="string")return null;const s=v.trim();if(!s)return null;if(s.length<=180000&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s))return s;if(s.length>2000)return null;try{const u=new URL(s);return ["https:","http:"].includes(u.protocol)?u.href:null}catch{return null}};
async function body(r){try{const b=await r.json();return b&&typeof b==="object"&&!Array.isArray(b)?b:null}catch{return null}}
function owner(r,e){const a=e.OWN_ADMIN_TOKEN||"",h=r.headers.get("authorization")||"",b=h.startsWith("Bearer ")?h.slice(7):"";if(!a||!b||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
async function log(e,action,type,target,details){await e.DB.prepare("INSERT INTO activity_log (id,actor_label,action,target_type,target_id,details,is_public) VALUES (?,'OWN Owner',?,?,?,?,0)").bind(id(),action,type,target,details||null).run()}
export default {async fetch(r,e){
 if(r.method==="OPTIONS")return new Response(null,{status:204,headers:H});
 if(!e.DB)return out({ok:false,error:"D1 binding DB is missing"},503);
 const p=new URL(r.url).pathname.replace(/\/+$/,"")||"/";
 try{
  if(p==="/"||p==="/api/health"){if(r.method!=="GET")return out({ok:false,error:"Method not allowed"},405);await e.DB.prepare("SELECT 1").first();return out({ok:true,service:"OWN API",database:"connected",version:"0.2.0"})}
  if(p.startsWith("/api/admin/")){
   if(p==="/api/admin/auth"&&r.method==="POST"){if(!e.OWN_ADMIN_TOKEN)return out({ok:false,error:"Owner secret is not configured in the Worker"},503);return owner(r,e)?out({ok:true,owner:true}):out({ok:false,error:"Invalid owner token"},401)}
   if(!owner(r,e))return out({ok:false,error:e.OWN_ADMIN_TOKEN?"Owner authentication required":"Owner secret is not configured in the Worker"},e.OWN_ADMIN_TOKEN?401:503);
   if(p==="/api/admin/workspace"&&r.method==="GET"){
    const [a,b,c]=await Promise.all([
     e.DB.prepare("SELECT id,display_name,role,group_id,avatar_url,status,relationship_type,bio_public,is_public,created_at FROM people ORDER BY display_name LIMIT 500").all(),
     e.DB.prepare("SELECT id,name,description,color,is_public,created_at FROM groups ORDER BY name LIMIT 200").all(),
     e.DB.prepare("SELECT id,source_person_id,target_person_id,label,strength,is_public FROM connections LIMIT 1000").all()]);
    return out({ok:true,people:a.results||[],groups:b.results||[],connections:c.results||[]})
   }
   const b=await body(r);
   if(p==="/api/admin/people"&&r.method==="POST"){
    const name=txt(b?.display_name,100);if(!name)return out({ok:false,error:"Name is required"},400);
    const gid=txt(b.group_id,64);if(gid&&!await e.DB.prepare("SELECT id FROM groups WHERE id=?").bind(gid).first())return out({ok:false,error:"Division not found"},400);
    const x=id();await e.DB.prepare("INSERT INTO people(id,display_name,role,group_id,avatar_url,status,relationship_type,bio_public,is_public) VALUES(?,?,?,?,?,?,?,?,?)").bind(x,name,txt(b.role,100),gid,avatar(b.avatar_url),["active","pending","archived"].includes(b.status)?b.status:"active",txt(b.relationship_type,100),txt(b.bio_public,500),b.is_public===true?1:0).run();
    await log(e,"Person added","person",x,name);return out({ok:true,id:x},201)
   }
   if(p==="/api/admin/people"&&r.method==="PUT"){
    const x=txt(b?.id,64),name=txt(b?.display_name,100);if(!x||!name)return out({ok:false,error:"Person ID and name are required"},400);
    const gid=txt(b.group_id,64);if(gid&&!await e.DB.prepare("SELECT id FROM groups WHERE id=?").bind(gid).first())return out({ok:false,error:"Division not found"},400);
    const z=await e.DB.prepare("UPDATE people SET display_name=?,role=?,group_id=?,avatar_url=?,status=?,relationship_type=?,bio_public=?,is_public=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(name,txt(b.role,100),gid,avatar(b.avatar_url),["active","pending","archived"].includes(b.status)?b.status:"active",txt(b.relationship_type,100),txt(b.bio_public,500),b.is_public===true?1:0,x).run();
    if(!z.meta?.changes)return out({ok:false,error:"Person not found"},404);await log(e,"Person updated","person",x,name);return out({ok:true})
   }
   if(p==="/api/admin/people"&&r.method==="DELETE"){
    const x=txt(b?.id,64),z=x?await e.DB.prepare("SELECT display_name FROM people WHERE id=?").bind(x).first():null;if(!z)return out({ok:false,error:"Person not found"},404);
    await e.DB.prepare("DELETE FROM people WHERE id=?").bind(x).run();await log(e,"Person deleted","person",x,z.display_name);return out({ok:true})
   }
   if(p==="/api/admin/groups"&&r.method==="POST"){
    const name=txt(b?.name,100);if(!name)return out({ok:false,error:"Division name is required"},400);const x=id();
    await e.DB.prepare("INSERT INTO groups(id,name,description,color,is_public) VALUES(?,?,?,?,?)").bind(x,name,txt(b.description,300),color(b.color),b.is_public===true?1:0).run();await log(e,"Division created","group",x,name);return out({ok:true,id:x},201)
   }
   if(p==="/api/admin/groups"&&r.method==="PUT"){
    const x=txt(b?.id,64),name=txt(b?.name,100);if(!x||!name)return out({ok:false,error:"Division ID and name are required"},400);
    const z=await e.DB.prepare("UPDATE groups SET name=?,description=?,color=?,is_public=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(name,txt(b.description,300),color(b.color),b.is_public===true?1:0,x).run();if(!z.meta?.changes)return out({ok:false,error:"Division not found"},404);await log(e,"Division updated","group",x,name);return out({ok:true})
   }
   if(p==="/api/admin/groups"&&r.method==="DELETE"){
    const x=txt(b?.id,64),z=x?await e.DB.prepare("SELECT name FROM groups WHERE id=?").bind(x).first():null;if(!z)return out({ok:false,error:"Division not found"},404);await e.DB.prepare("DELETE FROM groups WHERE id=?").bind(x).run();await log(e,"Division deleted","group",x,z.name);return out({ok:true})
   }
   if(p==="/api/admin/connections"&&r.method==="POST"){
    const a=txt(b?.source_person_id,64),z=txt(b?.target_person_id,64);if(!a||!z||a===z)return out({ok:false,error:"Choose two different people"},400);
    const [x,y]=await Promise.all([e.DB.prepare("SELECT id FROM people WHERE id=?").bind(a).first(),e.DB.prepare("SELECT id FROM people WHERE id=?").bind(z).first()]);if(!x||!y)return out({ok:false,error:"Both people must exist"},400);
    const dup=await e.DB.prepare("SELECT id FROM connections WHERE (source_person_id=? AND target_person_id=?) OR (source_person_id=? AND target_person_id=?)").bind(a,z,z,a).first();if(dup)return out({ok:false,error:"Connection already exists"},409);
    const k=id();await e.DB.prepare("INSERT INTO connections(id,source_person_id,target_person_id,label,strength,is_public) VALUES(?,?,?,?,?,?)").bind(k,a,z,txt(b.label,100),Math.max(1,Math.min(5,Number(b.strength)||1)),b.is_public===true?1:0).run();await log(e,"Connection created","connection",k,"People linked");return out({ok:true,id:k},201)
   }
   if(p==="/api/admin/connections"&&r.method==="DELETE"){const x=txt(b?.id,64);if(!x)return out({ok:false,error:"Connection ID required"},400);const z=await e.DB.prepare("DELETE FROM connections WHERE id=?").bind(x).run();if(!z.meta?.changes)return out({ok:false,error:"Connection not found"},404);await log(e,"Connection removed","connection",x,"People unlinked");return out({ok:true})}
   return out({ok:false,error:"Unsupported admin action"},405)
  }
  if(r.method!=="GET")return out({ok:false,error:"Method not allowed"},405);
  if(p==="/api/public/summary"){
   const [a,b,c]=await Promise.all([e.DB.prepare("SELECT COUNT(*) total FROM people WHERE is_public=1").first(),e.DB.prepare("SELECT COUNT(*) total FROM groups WHERE is_public=1").first(),e.DB.prepare("SELECT COUNT(*) total FROM connections c JOIN people s ON s.id=c.source_person_id AND s.is_public=1 JOIN people t ON t.id=c.target_person_id AND t.is_public=1 WHERE c.is_public=1").first()]);
   return out({ok:true,summary:{people:a?.total??0,groups:b?.total??0,connections:c?.total??0}})
  }
  if(p==="/api/public/people"){const a=await e.DB.prepare("SELECT p.id,p.display_name,p.role,p.group_id,p.avatar_url,p.status,p.relationship_type,p.bio_public,p.created_at,g.name group_name FROM people p LEFT JOIN groups g ON g.id=p.group_id AND g.is_public=1 WHERE p.is_public=1 ORDER BY p.display_name LIMIT 200").all();return out({ok:true,people:a.results||[]})}
  if(p==="/api/public/groups"){const a=await e.DB.prepare("SELECT g.id,g.name,g.description,g.color,COUNT(p.id) people_count FROM groups g LEFT JOIN people p ON p.group_id=g.id AND p.is_public=1 WHERE g.is_public=1 GROUP BY g.id ORDER BY g.name LIMIT 100").all();return out({ok:true,groups:a.results||[]})}
  if(p==="/api/public/network"){const [a,b]=await Promise.all([e.DB.prepare("SELECT id,display_name,role,group_id,avatar_url,status,relationship_type,bio_public FROM people WHERE is_public=1 ORDER BY display_name LIMIT 200").all(),e.DB.prepare("SELECT c.id,c.source_person_id,c.target_person_id,c.label,c.strength FROM connections c JOIN people s ON s.id=c.source_person_id AND s.is_public=1 JOIN people t ON t.id=c.target_person_id AND t.is_public=1 WHERE c.is_public=1 LIMIT 500").all()]);return out({ok:true,nodes:a.results||[],edges:b.results||[]})}
  if(p==="/api/public/activity"){const a=await e.DB.prepare("SELECT id,actor_label,action,target_type,target_id,details,created_at FROM activity_log WHERE is_public=1 ORDER BY created_at DESC LIMIT 50").all();return out({ok:true,activities:a.results||[]})}
  return out({ok:false,error:"Not found"},404)
 }catch{return out({ok:false,error:"Internal database error"},500)}
}};
