import { useEffect, useRef, useState } from "react";
import { KeyRound, Plus, Pencil, Trash2, Users, Layers3, Link2, LockKeyhole, LogOut, RefreshCw } from "lucide-react";

const API = "https://own-cover.alirezacxs89.workers.dev";
type Person = { id:string; display_name:string; role?:string|null; group_id?:string|null; avatar_url?:string|null; status:string; relationship_type?:string|null; bio_public?:string|null; is_public:number };
type Group = { id:string; name:string; description?:string|null; color:string; is_public:number };
type Connection = { id:string; source_person_id:string; target_person_id:string; label?:string|null; is_public:number };
type Workspace = { people:Person[]; groups:Group[]; connections:Connection[] };
type Props = { lang:"fa"|"en"; onWorkspace:(data:Workspace)=>void };

export default function AdminPanel({lang,onWorkspace}:Props) {
 const fa=lang==="fa";
 const [token,setToken]=useState(()=>{try{return sessionStorage.getItem("own.ownerToken")||"";}catch{return "";}});
 const [authenticated,setAuthenticated]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [data,setData]=useState<Workspace>({people:[],groups:[],connections:[]});
 const [tab,setTab]=useState<"people"|"groups"|"links">("people");
 const [editing,setEditing]=useState<string|null>(null);
 const [name,setName]=useState("");
 const [role,setRole]=useState("");
 const [groupId,setGroupId]=useState("");
 const [avatar,setAvatar]=useState("");
 const [cropSrc,setCropSrc]=useState<string|null>(null);
 const [cropZoom,setCropZoom]=useState(1);
 const [cropOffset,setCropOffset]=useState({x:0,y:0});
 const cropDrag=useRef<{x:number;y:number;ox:number;oy:number}|null>(null);
 const cropViewport=useRef<HTMLDivElement|null>(null);
 const [status,setStatus]=useState("active");
 const [relation,setRelation]=useState("");
 const [isPublic,setIsPublic]=useState(false);
 const [groupName,setGroupName]=useState("");
 const [groupDescription,setGroupDescription]=useState("");
 const [groupColor,setGroupColor]=useState("#10B981");
 const [source,setSource]=useState("");
 const [target,setTarget]=useState("");
 const [linkLabel,setLinkLabel]=useState("");

 const request=async(path:string,method="GET",body?:unknown)=>{
  const response=await fetch(API+path,{method,headers:{"content-type":"application/json","authorization":"Bearer "+token},...(body?{body:JSON.stringify(body)}:{})});
  const result=await response.json();
  if(!response.ok||!result.ok)throw new Error(result.error||"Request failed");
  return result;
 };
 const refresh=async()=>{
  const result=await request("/api/admin/workspace");
  const next={people:result.people||[],groups:result.groups||[],connections:result.connections||[]};
  setData(next);onWorkspace(next);
 };
 const login=async()=>{
  setBusy(true);setError("");
  try{await request("/api/admin/auth","POST",{});setAuthenticated(true);try{sessionStorage.setItem("own.ownerToken",token);}catch{}await refresh();}
  catch(e){setError(e instanceof Error?e.message:"Login failed");}
  finally{setBusy(false);}
 };
 useEffect(()=>{if(token)void login();},[]);
 const chooseAvatar=(file:File|null)=>{
  if(!file)return;
  if(!file.type.startsWith("image/")){setError(fa?"فقط فایل تصویر انتخاب کن.":"Choose an image file.");return;}
  if(cropSrc)URL.revokeObjectURL(cropSrc);
  setCropSrc(URL.createObjectURL(file));setCropZoom(1);setCropOffset({x:0,y:0});setError("");
 };
 const applyCrop=()=>{
  if(!cropSrc)return;
  const image=new Image();
  image.onload=()=>{
   try{
    const size=384,viewSize=cropViewport.current?.clientWidth||260,scale=Math.max(size/image.naturalWidth,size/image.naturalHeight)*cropZoom;
    const canvas=document.createElement("canvas");canvas.width=size;canvas.height=size;
    const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Image processing unavailable");
    ctx.fillStyle="#ffffff";ctx.fillRect(0,0,size,size);
    const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
    ctx.drawImage(image,(size-w)/2+cropOffset.x*size/viewSize,(size-h)/2+cropOffset.y*size/viewSize,w,h);
    let data=canvas.toDataURL("image/jpeg",0.76);if(data.length>180000)data=canvas.toDataURL("image/jpeg",0.55);
    if(data.length>180000)throw new Error(fa?"حجم عکس زیاد است؛ تصویر دیگری انتخاب کن.":"Image is too large. Choose another image.");
    setAvatar(data);setCropSrc(null);setCropZoom(1);setCropOffset({x:0,y:0});setError("");
   }catch(e){setError(e instanceof Error?e.message:"Image crop failed");}
  };
  image.onerror=()=>setError(fa?"خواندن تصویر ناموفق بود.":"Could not read the image.");
  image.src=cropSrc;
 };
 const moveCrop=(e:React.PointerEvent<HTMLDivElement>)=>{
  if(!cropDrag.current)return;
  setCropOffset({x:cropDrag.current.ox+e.clientX-cropDrag.current.x,y:cropDrag.current.oy+e.clientY-cropDrag.current.y});
 };
 const run=async(action:()=>Promise<void>)=>{setBusy(true);setError("");try{await action();await refresh();}catch(e){setError(e instanceof Error?e.message:"Operation failed");}finally{setBusy(false);}};
 const resetPerson=()=>{setCropSrc(null);setEditing(null);setName("");setRole("");setGroupId("");setAvatar("");setStatus("active");setRelation("");setIsPublic(false);};
 const editPerson=(p:Person)=>{setCropSrc(null);setEditing(p.id);setName(p.display_name);setRole(p.role||"");setGroupId(p.group_id||"");setAvatar(p.avatar_url||"");setStatus(p.status||"active");setRelation(p.relationship_type||"");setIsPublic(p.is_public===1);setTab("people");};
 const savePerson=()=>run(async()=>{
  if(!name.trim())throw new Error(fa?"نام فرد را وارد کن":"Enter a person's name");
  await request("/api/admin/people",editing?"PUT":"POST",{...(editing?{id:editing}:{}),display_name:name,role,group_id:groupId||null,avatar_url:avatar||null,status,relationship_type:relation,is_public:isPublic});
  resetPerson();
 });
 const saveGroup=()=>run(async()=>{
  if(!groupName.trim())throw new Error(fa?"نام بخش را وارد کن":"Enter a division name");
  await request("/api/admin/groups","POST",{name:groupName,description:groupDescription,color:groupColor,is_public:isPublic});
  setGroupName("");setGroupDescription("");setGroupColor("#10B981");setIsPublic(false);
 });
 const saveLink=()=>run(async()=>{
  if(!source||!target||source===target)throw new Error(fa?"دو فرد متفاوت انتخاب کن":"Choose two different people");
  await request("/api/admin/connections","POST",{source_person_id:source,target_person_id:target,label:linkLabel,is_public:isPublic});
  setLinkLabel("");setSource("");setTarget("");setIsPublic(false);
 });
 const remove=async(path:string,id:string,what:string)=>{
  if(!window.confirm(fa?"برای حذف این مورد مطمئنی؟":"Are you sure you want to delete this item?"))return;
  await run(async()=>{await request(path,"DELETE",{id});if(editing===id)resetPerson();});
 };
 const label=(faText:string,enText:string)=>fa?faText:enText;

 return <section className="admin-panel">
  <div className="admin-panel-head"><div><div className="admin-kicker"><LockKeyhole size={13}/>{label("دسترسی مالک","OWNER ACCESS")}</div><h2>{label("مدیریت فضای کاری","Workspace management")}</h2><p>{label("ثبت، ویرایش و مدیریت افراد و ارتباطات","Create, edit and manage people, divisions and connections.")}</p></div>
   {authenticated&&<button className="admin-logout" onClick={()=>{setAuthenticated(false);setToken("");try{sessionStorage.removeItem("own.ownerToken");}catch{}setData({people:[],groups:[],connections:[]});window.location.reload();}}><LogOut size={15}/>{label("خروج","Sign out")}</button>}
  </div>
  {!authenticated?<div className="admin-login"><KeyRound size={20}/><div className="admin-login-copy"><b>{label("ورود مالک","Owner sign-in")}</b><span>{label("کلید مدیریتی Worker را وارد کن.","Enter the Worker owner secret.")}</span></div><input type="password" value={token} onChange={e=>setToken(e.target.value)} placeholder={label("کلید دسترسی","Owner secret")} autoComplete="current-password"/><button className="primary-button" disabled={busy||!token.trim()} onClick={login}>{busy?label("در حال بررسی...","Checking..."):label("ورود","Unlock")}</button></div>
  :<>
   <div className="admin-tabs"><button className={tab==="people"?"active":""} onClick={()=>setTab("people")}><Users size={15}/>{label("افراد","People")} <small>{data.people.length}</small></button><button className={tab==="groups"?"active":""} onClick={()=>setTab("groups")}><Layers3 size={15}/>{label("بخش‌ها","Divisions")} <small>{data.groups.length}</small></button><button className={tab==="links"?"active":""} onClick={()=>setTab("links")}><Link2 size={15}/>{label("ارتباطات","Connections")} <small>{data.connections.length}</small></button><button className="admin-refresh" onClick={()=>run(refresh)} disabled={busy}><RefreshCw size={14}/></button></div>
   {tab==="people"&&<div className="admin-work-area"><form className="admin-form" onSubmit={e=>{e.preventDefault();savePerson();}}><h3>{editing?label("ویرایش فرد","Edit person"):label("افزودن فرد","Add a person")}</h3><div className="admin-fields"><input value={name} onChange={e=>setName(e.target.value)} placeholder={label("نام و نام خانوادگی","Full name")} required/><input value={role} onChange={e=>setRole(e.target.value)} placeholder={label("نقش یا سمت","Role / position")}/><select value={groupId} onChange={e=>setGroupId(e.target.value)}><option value="">{label("بدون بخش","No division")}</option>{data.groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select><select value={status} onChange={e=>setStatus(e.target.value)}><option value="active">{label("فعال","Active")}</option><option value="pending">{label("در انتظار","Pending")}</option><option value="archived">{label("بایگانی","Archived")}</option></select><input value={relation} onChange={e=>setRelation(e.target.value)} placeholder={label("نوع ارتباط","Relationship type")}/><input value={avatar.startsWith("data:image/")?"":avatar} onChange={e=>setAvatar(e.target.value)} placeholder={label("لینک عکس پروفایل (اختیاری)","Avatar URL (optional)")}/><label className="admin-upload">{label("انتخاب عکس از گالری","Choose photo from gallery")}<input type="file" accept="image/*" onChange={e=>chooseAvatar(e.target.files?.[0]||null)}/></label>{avatar.startsWith("data:image/")&&<div className="admin-avatar-preview"><img src={avatar} alt="Avatar preview"/><button type="button" onClick={()=>setAvatar("")}>{label("حذف عکس","Remove photo")}</button></div>}</div><label className="admin-check"><input type="checkbox" checked={isPublic} onChange={e=>setIsPublic(e.target.checked)}/>{label("نمایش این فرد در نمای عمومی","Show this person in public view")}</label><div className="admin-form-actions"><button className="primary-button" type="submit" disabled={busy}><Plus size={14}/>{editing?label("ذخیره تغییرات","Save changes"):label("ثبت فرد","Add person")}</button>{editing&&<button type="button" className="secondary-button" onClick={resetPerson}>{label("لغو","Cancel")}</button>}</div></form><div className="admin-record-list">{data.people.map(p=><div className="admin-record" key={p.id}><div className="admin-record-avatar">{p.avatar_url?<img src={p.avatar_url} alt="" loading="lazy"/>:p.display_name.slice(0,1)}</div><div className="admin-record-copy"><b>{p.display_name}</b><span>{p.role||label("بدون سمت","No role")} · {p.is_public?label("عمومی","Public"):label("خصوصی","Private")}</span></div><button title={label("ویرایش","Edit")} onClick={()=>editPerson(p)}><Pencil size={14}/></button><button className="danger" title={label("حذف","Delete")} onClick={()=>remove("/api/admin/people",p.id,p.display_name)}><Trash2 size={14}/></button></div>)}{!data.people.length&&<p className="admin-empty">{label("هنوز فردی ثبت نشده.","No people yet.")}</p>}</div></div>}
   {tab==="groups"&&<div className="admin-work-area"><form className="admin-form" onSubmit={e=>{e.preventDefault();saveGroup();}}><h3>{label("ساخت بخش جدید","Create a division")}</h3><div className="admin-fields"><input value={groupName} onChange={e=>setGroupName(e.target.value)} placeholder={label("نام بخش","Division name")} required/><input value={groupDescription} onChange={e=>setGroupDescription(e.target.value)} placeholder={label("توضیحات","Description")}/><label className="admin-color">{label("رنگ بخش","Division color")}<input type="color" value={groupColor} onChange={e=>setGroupColor(e.target.value)}/></label></div><label className="admin-check"><input type="checkbox" checked={isPublic} onChange={e=>setIsPublic(e.target.checked)}/>{label("نمایش عمومی بخش","Show division publicly")}</label><button className="primary-button" type="submit" disabled={busy}><Plus size={14}/>{label("ساخت بخش","Create division")}</button></form><div className="admin-record-list">{data.groups.map(g=><div className="admin-record" key={g.id}><span className="admin-color-dot" style={{background:g.color}}/><div className="admin-record-copy"><b>{g.name}</b><span>{g.description||label("بدون توضیحات","No description")} · {g.is_public?label("عمومی","Public"):label("خصوصی","Private")}</span></div><button className="danger" onClick={()=>remove("/api/admin/groups",g.id,g.name)} title={label("حذف","Delete")}><Trash2 size={14}/></button></div>)}{!data.groups.length&&<p className="admin-empty">{label("هنوز بخشی ساخته نشده.","No divisions yet.")}</p>}</div></div>}
   {tab==="links"&&<div className="admin-work-area"><form className="admin-form" onSubmit={e=>{e.preventDefault();saveLink();}}><h3>{label("ایجاد ارتباط بین دو فرد","Connect two people")}</h3><div className="admin-fields"><select value={source} onChange={e=>setSource(e.target.value)}><option value="">{label("فرد اول","First person")}</option>{data.people.map(p=><option key={p.id} value={p.id}>{p.display_name}</option>)}</select><select value={target} onChange={e=>setTarget(e.target.value)}><option value="">{label("فرد دوم","Second person")}</option>{data.people.map(p=><option key={p.id} value={p.id}>{p.display_name}</option>)}</select><input value={linkLabel} onChange={e=>setLinkLabel(e.target.value)} placeholder={label("عنوان ارتباط (اختیاری)","Connection label (optional)")}/></div><label className="admin-check"><input type="checkbox" checked={isPublic} onChange={e=>setIsPublic(e.target.checked)}/>{label("نمایش این ارتباط در نمای عمومی","Show this connection publicly")}</label><button className="primary-button" type="submit" disabled={busy||data.people.length<2}><Plus size={14}/>{label("ثبت ارتباط","Create connection")}</button></form><div className="admin-record-list">{data.connections.map(c=><div className="admin-record" key={c.id}><Link2 size={17}/><div className="admin-record-copy"><b>{data.people.find(p=>p.id===c.source_person_id)?.display_name||"?"} ↔ {data.people.find(p=>p.id===c.target_person_id)?.display_name||"?"}</b><span>{c.is_public?label("عمومی","Public"):label("خصوصی","Private")}</span></div><button className="danger" onClick={()=>remove("/api/admin/connections",c.id,"connection")} title={label("حذف ارتباط","Remove connection")}><Trash2 size={14}/></button></div>)}{!data.connections.length&&<p className="admin-empty">{label("هنوز ارتباطی ثبت نشده.","No connections yet.")}</p>}</div></div>}
  </>}
  {cropSrc&&<div className="own-crop-backdrop" role="dialog" aria-modal="true" aria-label={label("برش عکس","Crop photo")}>
   <div className="own-crop-dialog">
    <div className="own-crop-head"><b>{label("تنظیم قاب عکس","Adjust photo crop")}</b><button type="button" onClick={()=>setCropSrc(null)}>×</button></div>
    <p>{label("عکس را داخل قاب بکش و با نوار پایین زوم کن.","Drag the photo inside the frame and use the slider to zoom.")}</p>
    <div ref={cropViewport} className="own-crop-viewport" onPointerDown={e=>{cropDrag.current={x:e.clientX,y:e.clientY,ox:cropOffset.x,oy:cropOffset.y};e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={moveCrop} onPointerUp={()=>{cropDrag.current=null;}} onPointerCancel={()=>{cropDrag.current=null;}}>
     <img src={cropSrc} alt="" draggable={false} style={{transform:"translate("+cropOffset.x+"px,"+cropOffset.y+"px) scale("+cropZoom+")"}}/>
     <span className="own-crop-guide"/>
    </div>
    <label className="own-crop-zoom">{label("بزرگ‌نمایی","Zoom")}<input type="range" min="1" max="3" step="0.01" value={cropZoom} onChange={e=>setCropZoom(Number(e.target.value))}/></label>
    <div className="own-crop-actions"><button type="button" className="secondary-button" onClick={()=>setCropSrc(null)}>{label("انصراف","Cancel")}</button><button type="button" className="primary-button" onClick={applyCrop}>{label("تأیید برش و استفاده","Apply crop")}</button></div>
   </div>
  </div>}
  {error&&<div className="admin-error">{error}</div>}
  <div className="admin-footnote">{label("اطلاعات خصوصی فقط در پنل مالک نمایش داده می‌شود. موارد جدید به‌صورت پیش‌فرض خصوصی هستند.","Private records are only visible in the owner console. New records are private by default.")}</div>
 </section>;
}
