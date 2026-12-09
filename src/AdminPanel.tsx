import { useEffect, useState } from "react";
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
 const chooseAvatar=async(file:File|null)=>{
  if(!file)return;
  if(!file.type.startsWith("image/")){setError(fa?"فقط فایل تصویر انتخاب کن.":"Choose an image file.");return;}
  try{
   const bitmap=await createImageBitmap(file);const canvas=document.createElement("canvas");
   const ratio=Math.min(1,384/Math.max(bitmap.width,bitmap.height));canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
   const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Image processing unavailable");ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
   let data=canvas.toDataURL("image/jpeg",0.7);if(data.length>180000)data=canvas.toDataURL("image/jpeg",0.52);
   if(data.length>180000)throw new Error(fa?"حجم تصویر هنوز زیاد است؛ عکس کوچک‌تری انتخاب کن.":"Image is still too large. Choose a smaller image.");
   setAvatar(data);setError("");
  }catch(e){setError(e instanceof Error?e.message:"Image upload failed");}
 };
 const run=async(action:()=>Promise<void>)=>{setBusy(true);setError("");try{await action();await refresh();}catch(e){setError(e instanceof Error?e.message:"Operation failed");}finally{setBusy(false);}};
 const resetPerson=()=>{setEditing(null);setName("");setRole("");setGroupId("");setAvatar("");setStatus("active");setRelation("");setIsPublic(false);};
 const editPerson=(p:Person)=>{setEditing(p.id);setName(p.display_name);setRole(p.role||"");setGroupId(p.group_id||"");setAvatar(p.avatar_url||"");setStatus(p.status||"active");setRelation(p.relationship_type||"");setIsPublic(p.is_public===1);setTab("people");};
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
   {tab==="people"&&<div className="admin-work-area"><form className="admin-form" onSubmit={e=>{e.preventDefault();savePerson();}}><h3>{editing?label("ویرایش فرد","Edit person"):label("افزودن فرد","Add a person")}</h3><div className="admin-fields"><input value={name} onChange={e=>setName(e.target.value)} placeholder={label("نام و نام خانوادگی","Full name")} required/><input value={role} onChange={e=>setRole(e.target.value)} placeholder={label("نقش یا سمت","Role / position")}/><select value={groupId} onChange={e=>setGroupId(e.target.value)}><option value="">{label("بدون بخش","No division")}</option>{data.groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select><select value={status} onChange={e=>setStatus(e.target.value)}><option value="active">{label("فعال","Active")}</option><option value="pending">{label("در انتظار","Pending")}</option><option value="archived">{label("بایگانی","Archived")}</option></select><input value={relation} onChange={e=>setRelation(e.target.value)} placeholder={label("نوع ارتباط","Relationship type")}/><input value={avatar.startsWith("data:image/")?"":avatar} onChange={e=>setAvatar(e.target.value)} placeholder={label("لینک عکس پروفایل (اختیاری)","Avatar URL (optional)")}/><label className="admin-upload">{label("انتخاب عکس از گالری","Choose photo from gallery")}<input type="file" accept="image/*" onChange={e=>void chooseAvatar(e.target.files?.[0]||null)}/></label>{avatar.startsWith("data:image/")&&<div className="admin-avatar-preview"><img src={avatar} alt="Avatar preview"/><button type="button" onClick={()=>setAvatar("")}>{label("حذف عکس","Remove photo")}</button></div>}</div><label className="admin-check"><input type="checkbox" checked={isPublic} onChange={e=>setIsPublic(e.target.checked)}/>{label("نمایش این فرد در نمای عمومی","Show this person in public view")}</label><div className="admin-form-actions"><button className="primary-button" type="submit" disabled={busy}><Plus size={14}/>{editing?label("ذخیره تغییرات","Save changes"):label("ثبت فرد","Add person")}</button>{editing&&<button type="button" className="secondary-button" onClick={resetPerson}>{label("لغو","Cancel")}</button>}</div></form><div className="admin-record-list">{data.people.map(p=><div className="admin-record" key={p.id}><div className="admin-record-avatar">{p.avatar_url?<img src={p.avatar_url} alt="" loading="lazy"/>:p.display_name.slice(0,1)}</div><div className="admin-record-copy"><b>{p.display_name}</b><span>{p.role||label("بدون سمت","No role")} · {p.is_public?label("عمومی","Public"):label("خصوصی","Private")}</span></div><button title={label("ویرایش","Edit")} onClick={()=>editPerson(p)}><Pencil size={14}/></button><button className="danger" title={label("حذف","Delete")} onClick={()=>remove("/api/admin/people",p.id,p.display_name)}><Trash2 size={14}/></button></div>)}{!data.people.length&&<p className="admin-empty">{label("هنوز فردی ثبت نشده.","No people yet.")}</p>}</div></div>}
   {tab==="groups"&&<div className="admin-work-area"><form className="admin-form" onSubmit={e=>{e.preventDefault();saveGroup();}}><h3>{label("ساخت بخش جدید","Create a division")}</h3><div className="admin-fields"><input value={groupName} onChange={e=>setGroupName(e.target.value)} placeholder={label("نام بخش","Division name")} required/><input value={groupDescription} onChange={e=>setGroupDescription(e.target.value)} placeholder={label("توضیحات","Description")}/><label className="admin-color">{label("رنگ بخش","Division color")}<input type="color" value={groupColor} onChange={e=>setGroupColor(e.target.value)}/></label></div><label className="admin-check"><input type="checkbox" checked={isPublic} onChange={e=>setIsPublic(e.target.checked)}/>{label("نمایش عمومی بخش","Show division publicly")}</label><button className="primary-button" type="submit" disabled={busy}><Plus size={14}/>{label("ساخت بخش","Create division")}</button></form><div className="admin-record-list">{data.groups.map(g=><div className="admin-record" key={g.id}><span className="admin-color-dot" style={{background:g.color}}/><div className="admin-record-copy"><b>{g.name}</b><span>{g.description||label("بدون توضیحات","No description")} · {g.is_public?label("عمومی","Public"):label("خصوصی","Private")}</span></div><button className="danger" onClick={()=>remove("/api/admin/groups",g.id,g.name)} title={label("حذف","Delete")}><Trash2 size={14}/></button></div>)}{!data.groups.length&&<p className="admin-empty">{label("هنوز بخشی ساخته نشده.","No divisions yet.")}</p>}</div></div>}
   {tab==="links"&&<div className="admin-work-area"><form className="admin-form" onSubmit={e=>{e.preventDefault();saveLink();}}><h3>{label("ایجاد ارتباط بین دو فرد","Connect two people")}</h3><div className="admin-fields"><select value={source} onChange={e=>setSource(e.target.value)}><option value="">{label("فرد اول","First person")}</option>{data.people.map(p=><option key={p.id} value={p.id}>{p.display_name}</option>)}</select><select value={target} onChange={e=>setTarget(e.target.value)}><option value="">{label("فرد دوم","Second person")}</option>{data.people.map(p=><option key={p.id} value={p.id}>{p.display_name}</option>)}</select><input value={linkLabel} onChange={e=>setLinkLabel(e.target.value)} placeholder={label("عنوان ارتباط (اختیاری)","Connection label (optional)")}/></div><label className="admin-check"><input type="checkbox" checked={isPublic} onChange={e=>setIsPublic(e.target.checked)}/>{label("نمایش این ارتباط در نمای عمومی","Show this connection publicly")}</label><button className="primary-button" type="submit" disabled={busy||data.people.length<2}><Plus size={14}/>{label("ثبت ارتباط","Create connection")}</button></form><div className="admin-record-list">{data.connections.map(c=><div className="admin-record" key={c.id}><Link2 size={17}/><div className="admin-record-copy"><b>{data.people.find(p=>p.id===c.source_person_id)?.display_name||"?"} ↔ {data.people.find(p=>p.id===c.target_person_id)?.display_name||"?"}</b><span>{c.is_public?label("عمومی","Public"):label("خصوصی","Private")}</span></div><button className="danger" onClick={()=>remove("/api/admin/connections",c.id,"connection")} title={label("حذف ارتباط","Remove connection")}><Trash2 size={14}/></button></div>)}{!data.connections.length&&<p className="admin-empty">{label("هنوز ارتباطی ثبت نشده.","No connections yet.")}</p>}</div></div>}
  </>}
  {error&&<div className="admin-error">{error}</div>}
  <div className="admin-footnote">{label("اطلاعات خصوصی فقط در پنل مالک نمایش داده می‌شود. موارد جدید به‌صورت پیش‌فرض خصوصی هستند.","Private records are only visible in the owner console. New records are private by default.")}</div>
 </section>;
}
