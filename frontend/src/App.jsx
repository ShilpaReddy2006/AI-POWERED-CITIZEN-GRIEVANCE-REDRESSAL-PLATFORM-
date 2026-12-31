import {Routes,Route,Navigate,Link,useNavigate,useParams} from 'react-router-dom'
import {AuthProvider,useAuth} from './AuthContext'
import {useState,useEffect,useRef} from 'react'
import api from './api'
import {ShieldCheck,LogOut,Plus,ClipboardList,MapPin,AlertCircle,CheckCircle2,Clock,FileText,Sparkles,ImagePlus,Trash2,Camera} from 'lucide-react'
import L from 'leaflet'
import {MapContainer,TileLayer,Marker,Popup} from 'react-leaflet'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts'

// Reliable marker icon for Vite production builds (avoids broken relative PNG paths)
const markerIcon = L.divIcon({
  className: 'civic-pin',
  html: '<div class="civic-pin-dot"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 22],
  popupAnchor: [0, -20]
})

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const ALLOWED_IMAGE_EXT = /\.(jpe?g|png|webp)$/i
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

function Guard({children,admin=false}){const {user,loading}=useAuth();if(loading)return <div className="center">Loading…</div>;if(!user)return <Navigate to="/login"/>;if(admin&&user.role!=='ADMIN')return <Navigate to="/dashboard"/>;return children}
function Shell({children}){const {user,logout}=useAuth();return <div className="app"><header><Link className="brand" to="/"><ShieldCheck/> CivicConnect</Link><nav>{user?<><Link to="/dashboard">My dashboard</Link>{user.role==='ADMIN'&&<Link to="/admin">Administration</Link>}<span className="welcome">{user.fullName}</span><button className="btn ghost" onClick={logout}><LogOut size={16}/> Sign out</button></>:<><Link to="/login">Sign in</Link><Link className="btn small" to="/register">Create account</Link></>}</nav></header><main>{children}</main><footer>Citizen Grievance Redressal Platform · Demo MVP</footer></div>}
function Home(){return <Shell><section className="hero"><div><span className="eyebrow">YOUR VOICE. YOUR COMMUNITY.</span><h1>Report an issue.<br/><em>Make a difference.</em></h1><p>Submit civic complaints, follow their progress, and help make local services more responsive.</p><div className="actions"><Link className="btn" to="/register">Report a concern</Link><Link className="btn outline" to="/login">Track a complaint</Link></div></div><div className="hero-card"><div className="hero-icon"><ShieldCheck size={38}/></div><h3>A clearer path to resolution</h3><p>One place to submit, track, and manage community concerns.</p><div className="mini-stat"><span>Submit</span><b>→</b><span>Review</span><b>→</b><span>Resolve</span></div></div></section><section className="features"><article><FileText/><h3>Easy reporting</h3><p>Share the issue, location, and supporting details.</p></article><article><Clock/><h3>Track progress</h3><p>See complaint status and service timelines.</p></article><article><MapPin/><h3>Location-aware</h3><p>Help administrators understand where issues occur.</p></article></section></Shell>}
function AuthPage({mode}){const {login,register,user}=useAuth();const nav=useNavigate();const [form,setForm]=useState({fullName:'',email:'',password:''});const [error,setError]=useState('');const [busy,setBusy]=useState(false);if(user)return <Navigate to="/dashboard"/>;const change=e=>setForm({...form,[e.target.name]:e.target.value});const submit=async e=>{e.preventDefault();setBusy(true);setError('');try{mode==='login'?await login(form.email,form.password):await register(form.fullName,form.email,form.password);nav('/dashboard')}catch(err){setError(err.response?.data?.message||'Unable to complete request. Check the API connection.')}finally{setBusy(false)}};return <Shell><div className="auth-wrap"><form className="panel auth" onSubmit={submit}><span className="eyebrow">{mode==='login'?'WELCOME BACK':'GET STARTED'}</span><h2>{mode==='login'?'Sign in':'Create your account'}</h2><p className="muted">Access your citizen grievance workspace.</p>{mode==='register'&&<label>Full name<input name="fullName" value={form.fullName} onChange={change} required maxLength="100"/></label>}<label>Email address<input name="email" type="email" value={form.email} onChange={change} required/></label><label>Password<input name="password" type="password" value={form.password} onChange={change} minLength="8" required/></label>{error&&<div className="error">{error}</div>}<button className="btn full" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':'Create account'}</button><p className="muted center">{mode==='login'?"New here? ":"Already registered? "}<Link to={mode==='login'?'/register':'/login'}>{mode==='login'?'Create an account':'Sign in'}</Link></p></form></div></Shell>}
function Status({value}){return <span className={'status '+(value||'').toLowerCase().replace('_','-')}>{(value||'').replace('_',' ')}</span>}
function Stat({icon,label,value}){return <div className="stat"><div className="stat-icon">{icon}</div><div><strong>{value}</strong><small>{label}</small></div></div>}

function ComplaintPhoto({imageUrl,alt='Complaint photo'}){
  const [src,setSrc]=useState('')
  const [state,setState]=useState(imageUrl?'loading':'empty')
  const [zoomed,setZoomed]=useState(false)

  useEffect(()=>{
    if(!imageUrl){setSrc('');setState('empty');return}
    if(/^https?:\/\//i.test(imageUrl)){setSrc(imageUrl);setState('ready');return}
    let active=true
    let objectUrl=null
    setState('loading')
    const rel=imageUrl.startsWith('/api/')?imageUrl.slice(4):imageUrl
    api.get(rel,{responseType:'blob'})
      .then(r=>{
        if(!active)return
        objectUrl=URL.createObjectURL(r.data)
        setSrc(objectUrl)
        setState('ready')
      })
      .catch(()=>{if(active)setState('error')})
    return ()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl)}
  },[imageUrl])

  if(state==='empty')return <p className="muted">No photo attached to this complaint.</p>
  if(state==='loading')return <p className="muted">Loading complaint photo…</p>
  if(state==='error')return <div className="photo-fallback"><AlertCircle size={18}/><span>Complaint photo is currently unavailable.</span></div>
  return <>
    <div className="photo-frame" onClick={()=>setZoomed(true)} title="Click to enlarge">
      <img src={src} alt={alt} onError={()=>setState('error')}/>
      <span className="photo-hint">Click to enlarge</span>
    </div>
    {zoomed&&<div className="modal-back" onClick={()=>setZoomed(false)}>
      <div className="photo-modal" onClick={e=>e.stopPropagation()}>
        <button className="close photo-close" onClick={()=>setZoomed(false)}>×</button>
        <img src={src} alt={alt}/>
      </div>
    </div>}
  </>
}

function ComplaintMap({points,height=320,zoom=12}){
  const valid=(points||[]).filter(p=>typeof p.latitude==='number'&&typeof p.longitude==='number'&&!Number.isNaN(p.latitude)&&!Number.isNaN(p.longitude))
  if(valid.length===0)return <p className="muted">No location coordinates provided yet.</p>
  const center=[valid[0].latitude,valid[0].longitude]
  return <div className="map-box" style={{height}}><MapContainer center={center} zoom={zoom} scrollWheelZoom={false} style={{height:'100%',width:'100%',borderRadius:10}}>
    <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
    {valid.map(p=><Marker key={p.id} position={[p.latitude,p.longitude]} icon={markerIcon}>
      <Popup>
        <div className="popup-body">
          <strong>#{p.id} · {p.title}</strong>
          <div>{p.department} · {p.priority}</div>
          <div><Status value={p.status}/></div>
          {p.address&&<small>{p.address}</small>}
          <div style={{marginTop:6}}><Link to={`/complaints/${p.id}`}>View details →</Link></div>
        </div>
      </Popup>
    </Marker>)}
  </MapContainer></div>
}

function Dashboard(){
  const nav=useNavigate()
  const [items,setItems]=useState([]),[error,setError]=useState('')
  useEffect(()=>{api.get('/complaints/my').then(r=>setItems(r.data)).catch(e=>setError(e.response?.data?.message||'Could not load complaints'))},[])
  return <Shell><div className="page-head"><div><span className="eyebrow">CITIZEN WORKSPACE</span><h1>My complaints</h1><p className="muted">Click any complaint to view full details, photo, timeline, and live map.</p></div><Link className="btn" to="/new"><Plus size={17}/> New complaint</Link></div>{error&&<div className="error">{error}</div>}<div className="stats"><Stat icon={<ClipboardList/>} label="Submitted" value={items.length}/><Stat icon={<Clock/>} label="In progress" value={items.filter(x=>x.status==='IN_PROGRESS').length}/><Stat icon={<CheckCircle2/>} label="Resolved" value={items.filter(x=>x.status==='RESOLVED').length}/></div><div className="panel"><h3>Recent submissions</h3>{items.length===0?<p className="muted">No complaints yet. Select “New complaint” to report an issue.</p>:<div className="table-wrap"><table><thead><tr><th>Complaint</th><th>Department</th><th>Priority</th><th>Status</th><th>Submitted</th></tr></thead><tbody>{items.map(x=><tr key={x.id} className="click-row" onClick={()=>nav(`/complaints/${x.id}`)}><td><b>#{x.id} · {x.title}</b><small className="row-sub">{x.category}{x.imageUrl&&<span className="photo-pill"><Camera size={12}/> Photo</span>}</small></td><td>{x.department}</td><td>{x.priority}</td><td><Status value={x.status}/></td><td>{new Date(x.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div>}</div></Shell>
}

function ComplaintDetail(){
  const {id}=useParams()
  const {user}=useAuth()
  const isAdmin=user?.role==='ADMIN'
  const [item,setItem]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true)
  useEffect(()=>{
    setLoading(true);setError('')
    const url=isAdmin?`/admin/complaints/${id}`:`/complaints/${id}`
    api.get(url).then(r=>setItem(r.data)).catch(e=>setError(e.response?.data?.message||'Could not load complaint details')).finally(()=>setLoading(false))
  },[id,isAdmin])
  return <Shell><div className="narrow"><Link to={isAdmin?'/admin':'/dashboard'} className="back">← Back to {isAdmin?'administration':'dashboard'}</Link>
    {loading&&<p className="muted">Loading complaint details…</p>}
    {error&&<div className="error">{error}</div>}
    {item&&<>
      <div className="page-head" style={{alignItems:'flex-start'}}>
        <div>
          <span className="eyebrow">COMPLAINT #{item.id}</span>
          <h1 style={{fontSize:32}}>{item.title}</h1>
          <div className="badge-row">
            <Status value={item.status}/>
            <span className={'status prio-'+(item.priority||'').toLowerCase()}>{item.priority} PRIORITY</span>
            {item.escalated&&<span className="status rejected">ESCALATED</span>}
          </div>
        </div>
      </div>

      <div className="detail-grid">
        <div className="panel">
          <h3>Description</h3>
          <p className="detail-text">{item.description}</p>
          {item.aiSummary&&<div className="ai-box"><Sparkles size={16}/><div><strong>AI Classification Summary</strong><p>{item.aiSummary}</p></div></div>}
          {item.adminRemark&&<div className="remark-box"><strong>Latest official remark</strong><p>{item.adminRemark}</p></div>}
        </div>
        <div className="panel">
          <h3>Tracking details</h3>
          <dl className="meta-list">
            <dt>Category</dt><dd>{item.category||'—'}</dd>
            <dt>Department</dt><dd>{item.department||'—'}</dd>
            <dt>Address</dt><dd>{item.address||'Not provided'}</dd>
            <dt>Coordinates</dt><dd>{item.latitude!=null&&item.longitude!=null?`${item.latitude}, ${item.longitude}`:'Not provided'}</dd>
            <dt>Submitted</dt><dd>{item.createdAt?new Date(item.createdAt).toLocaleString():'—'}</dd>
            <dt>SLA deadline</dt><dd>{item.dueAt?new Date(item.dueAt).toLocaleString():'—'}</dd>
            {item.resolvedAt&&<><dt>Resolved</dt><dd>{new Date(item.resolvedAt).toLocaleString()}</dd></>}
            {isAdmin&&<><dt>Citizen</dt><dd>{item.citizenName}<br/><small>{item.citizenEmail}</small></dd></>}
          </dl>
        </div>
      </div>

      <div className="panel">
        <h3><Camera size={17} style={{verticalAlign:'text-bottom',marginRight:6}}/>Complaint Photo</h3>
        <ComplaintPhoto imageUrl={item.imageUrl} alt={`Complaint #${item.id} photo`}/>
      </div>

      <div className="panel">
        <h3><MapPin size={17} style={{verticalAlign:'text-bottom',marginRight:6}}/>Live location map</h3>
        <ComplaintMap points={[item]} height={340} zoom={15}/>
      </div>

      <div className="panel">
        <h3>Status history</h3>
        {(!item.history||item.history.length===0)?<p className="muted">No status updates yet.</p>:<div className="timeline">
          {item.history.map(h=><div className="tl-item" key={h.id}>
            <div className="tl-dot"/>
            <div>
              <div className="tl-head"><Status value={h.status}/> <small>{h.updatedBy||'System'} · {new Date(h.createdAt).toLocaleString()}</small></div>
              {h.remark&&<p className="tl-remark">{h.remark}</p>}
            </div>
          </div>)}
        </div>}
      </div>
    </>}
  </div></Shell>
}

function NewComplaint(){
  const nav=useNavigate()
  const fileRef=useRef(null)
  const [f,setF]=useState({title:'',description:'',address:'',latitude:'',longitude:''})
  const [photo,setPhoto]=useState(null)
  const [preview,setPreview]=useState('')
  const [photoErr,setPhotoErr]=useState('')
  const [err,setErr]=useState('')
  const [busy,setBusy]=useState(false)

  useEffect(()=>{
    return ()=>{if(preview)URL.revokeObjectURL(preview)}
  },[preview])

  const change=e=>setF({...f,[e.target.name]:e.target.value})

  const pickPhoto=e=>{
    const file=e.target.files?.[0]
    setPhotoErr('')
    if(!file)return
    if(!ALLOWED_IMAGE_TYPES.includes(file.type)&&!ALLOWED_IMAGE_EXT.test(file.name)){
      setPhotoErr('Unsupported format. Please choose a JPG, JPEG, PNG, or WEBP image.')
      e.target.value=''
      return
    }
    if(file.size>MAX_IMAGE_BYTES){
      setPhotoErr('Image is too large. Maximum allowed size is 5 MB.')
      e.target.value=''
      return
    }
    if(preview)URL.revokeObjectURL(preview)
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
  }

  const removePhoto=()=>{
    if(preview)URL.revokeObjectURL(preview)
    setPhoto(null)
    setPreview('')
    setPhotoErr('')
    if(fileRef.current)fileRef.current.value=''
  }

  const submit=async e=>{
    e.preventDefault()
    if(photoErr)return
    setBusy(true);setErr('')
    try{
      let data
      if(photo){
        const fd=new FormData()
        fd.append('title',f.title)
        fd.append('description',f.description)
        if(f.address)fd.append('address',f.address)
        if(f.latitude)fd.append('latitude',f.latitude)
        if(f.longitude)fd.append('longitude',f.longitude)
        fd.append('image',photo)
        const res=await api.post('/complaints',fd,{headers:{'Content-Type':'multipart/form-data'}})
        data=res.data
      }else{
        const res=await api.post('/complaints',{...f,latitude:f.latitude?Number(f.latitude):null,longitude:f.longitude?Number(f.longitude):null})
        data=res.data
      }
      nav(data?.id?`/complaints/${data.id}`:'/dashboard')
    }catch(e){
      setErr(e.response?.data?.message||'Submission failed')
    }finally{
      setBusy(false)
    }
  }

  return <Shell><div className="narrow"><Link to="/dashboard" className="back">← Back to dashboard</Link><div className="page-head"><div><span className="eyebrow">NEW SUBMISSION</span><h1>Report a civic issue</h1><p className="muted">Provide enough detail for the responsible department to investigate.</p></div></div><form className="panel form" onSubmit={submit}><label>Complaint title<input name="title" value={f.title} onChange={change} maxLength="160" placeholder="e.g. Streetlight not working" required/></label><label>Description<textarea name="description" value={f.description} onChange={change} rows="5" maxLength="10000" placeholder="Describe the issue, when it started, and how it affects the area…" required/></label><label>Location / address<input name="address" value={f.address} onChange={change} placeholder="Street, area, city"/></label><div className="two"><label>Latitude (optional)<input name="latitude" type="number" step="any" value={f.latitude} onChange={change} placeholder="17.3850"/></label><label>Longitude (optional)<input name="longitude" type="number" step="any" value={f.longitude} onChange={change} placeholder="78.4867"/></label></div>

    <div className="upload-section">
      <div className="upload-label">Complaint photo <span className="muted">(optional · JPG, PNG, WEBP · max 5 MB)</span></div>
      <div className="upload-controls">
        <input ref={fileRef} id="complaint-photo" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={pickPhoto} className="sr-only"/>
        <label htmlFor="complaint-photo" className="btn outline small upload-btn"><ImagePlus size={16}/> {photo?'Change photo':'Choose photo'}</label>
        {photo&&<span className="upload-name">{photo.name} ({(photo.size/1024/1024).toFixed(2)} MB)</span>}
        {photo&&<button type="button" className="btn ghost small remove-btn" onClick={removePhoto}><Trash2 size={15}/> Remove Image</button>}
      </div>
      {photoErr&&<div className="error">{photoErr}</div>}
      {preview&&<div className="upload-preview"><img src={preview} alt="Complaint preview"/></div>}
    </div>

    <p className="hint">AI-assisted category and priority are assigned automatically. Coordinates can be added to show the complaint on the admin map.</p>{err&&<div className="error">{err}</div>}<button className="btn" disabled={busy}>{busy?'Submitting…':'Submit complaint'}</button></form></div></Shell>
}

function Admin(){
  const nav=useNavigate()
  const [items,setItems]=useState([]),[mapItems,setMapItems]=useState([]),[dash,setDash]=useState(null),[error,setError]=useState('')
  const [selected,setSelected]=useState(null),[status,setStatus]=useState('IN_PROGRESS'),[remark,setRemark]=useState('')
  const load=()=>Promise.all([api.get('/admin/complaints'),api.get('/admin/dashboard'),api.get('/admin/complaints/map')]).then(([a,b,c])=>{setItems(a.data);setDash(b.data);setMapItems(c.data)}).catch(e=>setError(e.response?.data?.message||'Admin access required'))
  useEffect(()=>{load()},[])
  const update=async()=>{try{await api.put(`/admin/complaints/${selected.id}/status`,{status,remark});setSelected(null);setRemark('');load()}catch(e){setError(e.response?.data?.message||'Update failed')}}
  return <Shell><div className="page-head"><div><span className="eyebrow">ADMINISTRATION</span><h1>Operations overview</h1><p className="muted">Review submissions, inspect live locations and photos, and update resolution status.</p></div></div>{error&&<div className="error">{error}</div>}{dash&&<><div className="stats"><Stat icon={<ClipboardList/>} label="Total" value={dash.total}/><Stat icon={<AlertCircle/>} label="Pending" value={dash.pending}/><Stat icon={<Clock/>} label="In progress" value={dash.inProgress}/><Stat icon={<CheckCircle2/>} label="Resolved" value={dash.resolved}/><Stat icon={<AlertCircle/>} label="Overdue" value={dash.overdue}/></div><div className="panel chart"><h3>Complaint status</h3><ResponsiveContainer width="100%" height={210}><BarChart data={[{name:'Pending',count:dash.pending},{name:'In progress',count:dash.inProgress},{name:'Resolved',count:dash.resolved},{name:'Rejected',count:dash.rejected}]}><XAxis dataKey="name"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="count" fill="#267c70" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div></>}<div className="panel"><h3><MapPin size={17} style={{verticalAlign:'text-bottom',marginRight:6}}/>Live complaints map</h3><ComplaintMap points={mapItems} height={360} zoom={12}/></div><div className="panel"><h3>All complaints</h3><div className="table-wrap"><table><thead><tr><th>Complaint</th><th>Citizen</th><th>Department</th><th>Priority</th><th>Status</th><th>Action</th></tr></thead><tbody>{items.map(x=><tr key={x.id} className="click-row" onClick={()=>nav(`/complaints/${x.id}`)}><td><b>#{x.id} · {x.title}</b><small className="row-sub">{x.address||'No address provided'}{x.imageUrl&&<span className="photo-pill"><Camera size={12}/> Photo</span>}</small></td><td>{x.citizenName}<small>{x.citizenEmail}</small></td><td>{x.department}</td><td>{x.priority}</td><td><Status value={x.status}/></td><td onClick={e=>e.stopPropagation()}><button className="btn small" onClick={()=>{setSelected(x);setStatus(x.status==='PENDING'?'IN_PROGRESS':x.status)}}>Update</button></td></tr>)}</tbody></table></div></div>{selected&&<div className="modal-back"><div className="panel modal"><button className="close" onClick={()=>setSelected(null)}>×</button><h3>Update #{selected.id}</h3><p>{selected.title}</p><label>New status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option><option value="REJECTED">Rejected</option></select></label><label>Remark / reason<textarea rows="3" value={remark} onChange={e=>setRemark(e.target.value)} placeholder="Add an update for the citizen"/></label><button className="btn" onClick={update}>Save update</button></div></div>}</Shell>
}

function AppRoutes(){return <Routes><Route path="/" element={<Home/>}/><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/><Route path="/dashboard" element={<Guard><Dashboard/></Guard>}/><Route path="/new" element={<Guard><NewComplaint/></Guard>}/><Route path="/complaints/:id" element={<Guard><ComplaintDetail/></Guard>}/><Route path="/admin" element={<Guard admin><Admin/></Guard>}/><Route path="*" element={<Navigate to="/"/>}/></Routes>}
export default function App(){return <AuthProvider><AppRoutes/></AuthProvider>}
