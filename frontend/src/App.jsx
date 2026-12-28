import {
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
  useParams
} from 'react-router-dom'

import { AuthProvider, useAuth } from './AuthContext'
import { useState, useEffect } from 'react'
import api from './api'

import {
  ShieldCheck,
  LogOut,
  Plus,
  ClipboardList,
  MapPin,
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText
} from 'lucide-react'

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from 'react-leaflet'

import { Icon } from 'leaflet'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

// Fix default Leaflet marker icons in Vite
Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow
})


// PROTECTED ROUTES

function Guard({ children, admin = false }) {
  const { user, loading } = useAuth()

  if (loading) return <div className="center">Loading…</div>

  if (!user) return <Navigate to="/login" />

  if (admin && user.role !== 'ADMIN') {
    return <Navigate to="/dashboard" />
  }

  return children
}


// COMMON APPLICATION LAYOUT

function Shell({ children }) {
  const { user, logout } = useAuth()

  return (
    <div className="app">

      <header>
        <Link className="brand" to="/">
          <ShieldCheck /> CivicConnect
        </Link>

        <nav>
          {user ? (
            <>
              <Link to="/dashboard">My dashboard</Link>

              {user.role === 'ADMIN' && (
                <Link to="/admin">Administration</Link>
              )}

              <span className="welcome">{user.fullName}</span>

              <button className="btn ghost" onClick={logout}>
                <LogOut size={16} /> Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link className="btn small" to="/register">
                Create account
              </Link>
            </>
          )}
        </nav>
      </header>

      <main>{children}</main>

      <footer>
        Citizen Grievance Redressal Platform · Demo MVP
      </footer>

    </div>
  )
}


// HOME PAGE

function Home() {
  return (
    <Shell>
      <section className="hero">

        <div>
          <span className="eyebrow">
            YOUR VOICE. YOUR COMMUNITY.
          </span>

          <h1>
            Report an issue.<br />
            <em>Make a difference.</em>
          </h1>

          <p>
            Submit civic complaints, follow their progress,
            and help make local services more responsive.
          </p>

          <div className="actions">
            <Link className="btn" to="/register">
              Report a concern
            </Link>

            <Link className="btn outline" to="/login">
              Track a complaint
            </Link>
          </div>
        </div>

        <div className="hero-card">
          <div className="hero-icon">
            <ShieldCheck size={38} />
          </div>

          <h3>A clearer path to resolution</h3>

          <p>
            One place to submit, track, and manage community concerns.
          </p>

          <div className="mini-stat">
            <span>Submit</span>
            <b>→</b>
            <span>Review</span>
            <b>→</b>
            <span>Resolve</span>
          </div>
        </div>

      </section>

      <section className="features">

        <article>
          <FileText />
          <h3>Easy reporting</h3>
          <p>Share the issue, location, and supporting details.</p>
        </article>

        <article>
          <Clock />
          <h3>Track progress</h3>
          <p>See complaint status and service timelines.</p>
        </article>

        <article>
          <MapPin />
          <h3>Location-aware</h3>
          <p>Help administrators understand where issues occur.</p>
        </article>

      </section>
    </Shell>
  )
}


// LOGIN AND REGISTRATION

function AuthPage({ mode }) {
  const { login, register, user } = useAuth()
  const nav = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: ''
  })

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/dashboard" />

  const change = e => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const submit = async e => {
    e.preventDefault()
    setBusy(true)
    setError('')

    try {
      if (mode === 'login') {
        await login(form.email, form.password)
      } else {
        await register(form.fullName, form.email, form.password)
      }

      nav('/dashboard')

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to complete request. Check the API connection.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell>
      <div className="auth-wrap">

        <form className="panel auth" onSubmit={submit}>

          <span className="eyebrow">
            {mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}
          </span>

          <h2>
            {mode === 'login' ? 'Sign in' : 'Create your account'}
          </h2>

          <p className="muted">
            Access your citizen grievance workspace.
          </p>

          {mode === 'register' && (
            <label>
              Full name
              <input
                name="fullName"
                value={form.fullName}
                onChange={change}
                required
                maxLength="100"
              />
            </label>
          )}

          <label>
            Email address
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              required
            />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={change}
              minLength="8"
              required
            />
          </label>

          {error && <div className="error">{error}</div>}

          <button className="btn full" disabled={busy}>
            {busy
              ? 'Please wait…'
              : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
          </button>

          <p className="muted center">
            {mode === 'login' ? 'New here? ' : 'Already registered? '}

            <Link to={mode === 'login' ? '/register' : '/login'}>
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </Link>
          </p>

        </form>
      </div>
    </Shell>
  )
}


// COMPLAINT STATUS

function Status({ value }) {
  return (
    <span className={'status ' + (value || '').toLowerCase().replace('_', '-')}>
      {(value || '').replace('_', ' ')}
    </span>
  )
}


// COMPLAINT DETAILS PAGE

function ComplaintDetails() {
  const { id } = useParams()

  const [complaint, setComplaint] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    setError('')

    api.get(`/complaints/${id}`)
      .then(response => {
        setComplaint(response.data)
      })
      .catch(err => {
        setError(
          err.response?.data?.message ||
          'Could not load complaint details'
        )
      })
      .finally(() => {
        setLoading(false)
      })
  }, [id])

  const formatDate = value => {
    if (!value) return 'Not available'
    return new Date(value).toLocaleString()
  }

  if (loading) {
    return (
      <Shell>
        <p className="muted">Loading complaint details...</p>
      </Shell>
    )
  }

  if (error) {
    return (
      <Shell>
        <div className="narrow">
          <Link to="/dashboard" className="back">
            ← Back to dashboard
          </Link>

          <div className="error">{error}</div>
        </div>
      </Shell>
    )
  }

  if (!complaint) return null

  return (
    <Shell>
      <div className="narrow">

        <Link to="/dashboard" className="back">
          ← Back to dashboard
        </Link>

        <div className="page-head">
          <div>
            <span className="eyebrow">
              COMPLAINT #{complaint.id}
            </span>

            <h1>{complaint.title}</h1>

            <p className="muted">
              Submitted on {formatDate(complaint.createdAt)}
            </p>
          </div>

          <Status value={complaint.status} />
        </div>

        <div className="panel">
          <h3>Complaint description</h3>
          <p>{complaint.description}</p>
        </div>

        <div className="panel">
          <h3>Classification and routing</h3>

          <p>
            <b>Category:</b> {complaint.category || 'Not available'}
          </p>

          <p>
            <b>Department:</b> {complaint.department || 'Not assigned'}
          </p>

          <p>
            <b>Priority:</b> {complaint.priority || 'Not available'}
          </p>

          <p>
            <b>AI summary:</b> {complaint.aiSummary || 'Not available'}
          </p>
        </div>

        <div className="panel">
          <h3>Location and service timeline</h3>

          <p>
            <b>Address:</b> {complaint.address || 'Not provided'}
          </p>

          <p>
            <b>Latitude:</b> {complaint.latitude ?? 'Not available'}
          </p>

          <p>
            <b>Longitude:</b> {complaint.longitude ?? 'Not available'}
          </p>

          <p>
            <b>Deadline:</b> {formatDate(complaint.dueAt)}
          </p>

          <p>
            <b>Resolved on:</b> {formatDate(complaint.resolvedAt)}
          </p>

          <p>
            <b>Escalated:</b> {complaint.escalated ? 'Yes' : 'No'}
          </p>

          {complaint.adminRemark && (
            <p>
              <b>Admin remark:</b> {complaint.adminRemark}
            </p>
          )}
        </div>

        <div className="panel">
          <h3>Status history</h3>

          {complaint.history?.length ? (

            <div className="history-list">

              {complaint.history.map(update => (
                <div className="history-item" key={update.id}>

                  <Status value={update.status} />

                  <p>
                    {update.remark || 'Status updated'}
                  </p>

                  <small className="muted">
                    {formatDate(update.createdAt)}
                  </small>

                </div>
              ))}

            </div>

          ) : (
            <p className="muted">
              No status updates available.
            </p>
          )}
        </div>

      </div>
    </Shell>
  )
}


// CITIZEN DASHBOARD

function Dashboard() {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/complaints/my')
      .then(r => setItems(r.data))
      .catch(e => {
        setError(
          e.response?.data?.message ||
          'Could not load complaints'
        )
      })
  }, [])

  return (
    <Shell>

      <div className="page-head">
        <div>
          <span className="eyebrow">CITIZEN WORKSPACE</span>

          <h1>My complaints</h1>

          <p className="muted">
            Follow the progress of concerns you have reported.
          </p>
        </div>

        <Link className="btn" to="/new">
          <Plus size={17} /> New complaint
        </Link>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="stats">

        <Stat
          icon={<ClipboardList />}
          label="Submitted"
          value={items.length}
        />

        <Stat
          icon={<Clock />}
          label="In progress"
          value={items.filter(x => x.status === 'IN_PROGRESS').length}
        />

        <Stat
          icon={<CheckCircle2 />}
          label="Resolved"
          value={items.filter(x => x.status === 'RESOLVED').length}
        />

      </div>

      <div className="panel">

        <h3>Recent submissions</h3>

        {items.length === 0 ? (

          <p className="muted">
            No complaints yet. Select “New complaint” to report an issue.
          </p>

        ) : (

          <div className="table-wrap">

            <table>

              <thead>
                <tr>
                  <th>Complaint</th>
                  <th>Department</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>

              <tbody>

                {items.map(x => (
                  <tr key={x.id}>

                    <td>
                      <Link
                        to={`/complaints/${x.id}`}
                        className="complaint-link"
                      >
                        <b>#{x.id} · {x.title}</b>
                      </Link>

                      <small>{x.category}</small>
                    </td>

                    <td>{x.department}</td>

                    <td>{x.priority}</td>

                    <td>
                      <Status value={x.status} />
                    </td>

                    <td>
                      {new Date(x.createdAt).toLocaleDateString()}
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </Shell>
  )
}


// DASHBOARD STATISTICS CARD

function Stat({ icon, label, value }) {
  return (
    <div className="stat">

      <div className="stat-icon">
        {icon}
      </div>

      <div>
        <strong>{value}</strong>
        <small>{label}</small>
      </div>

    </div>
  )
}


// NEW COMPLAINT FORM

function NewComplaint() {
  const nav = useNavigate()

  const [f, setF] = useState({
    title: '',
    description: '',
    address: '',
    latitude: '',
    longitude: ''
  })

  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const change = e => {
    setF({
      ...f,
      [e.target.name]: e.target.value
    })
  }

  const submit = async e => {
    e.preventDefault()
    setBusy(true)
    setErr('')

    try {
      await api.post('/complaints', {
        ...f,
        latitude: f.latitude ? Number(f.latitude) : null,
        longitude: f.longitude ? Number(f.longitude) : null
      })

      nav('/dashboard')

    } catch (e) {
      setErr(e.response?.data?.message || 'Submission failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell>
      <div className="narrow">

        <Link to="/dashboard" className="back">
          ← Back to dashboard
        </Link>

        <div className="page-head">
          <div>
            <span className="eyebrow">NEW SUBMISSION</span>

            <h1>Report a civic issue</h1>

            <p className="muted">
              Provide enough detail for the responsible department to investigate.
            </p>
          </div>
        </div>

        <form className="panel form" onSubmit={submit}>

          <label>
            Complaint title

            <input
              name="title"
              value={f.title}
              onChange={change}
              maxLength="160"
              placeholder="e.g. Streetlight not working"
              required
            />
          </label>

          <label>
            Description

            <textarea
              name="description"
              value={f.description}
              onChange={change}
              rows="5"
              maxLength="10000"
              placeholder="Describe the issue, when it started, and how it affects the area…"
              required
            />
          </label>

          <label>
            Location / address

            <input
              name="address"
              value={f.address}
              onChange={change}
              placeholder="Street, area, city"
            />
          </label>

          <div className="two">

            <label>
              Latitude (optional)

              <input
                name="latitude"
                type="number"
                step="any"
                value={f.latitude}
                onChange={change}
                placeholder="17.3850"
              />
            </label>

            <label>
              Longitude (optional)

              <input
                name="longitude"
                type="number"
                step="any"
                value={f.longitude}
                onChange={change}
                placeholder="78.4867"
              />
            </label>

          </div>

          <p className="hint">
            AI-assisted category and priority are assigned automatically.
            Coordinates can be added to show the complaint on the admin map.
          </p>

          {err && <div className="error">{err}</div>}

          <button className="btn" disabled={busy}>
            {busy ? 'Submitting…' : 'Submit complaint'}
          </button>

        </form>
      </div>
    </Shell>
  )
}


// CHECK WHETHER COMPLAINT HAS VALID COORDINATES

function hasValidCoordinates(complaint) {
  if (
    complaint.latitude === null ||
    complaint.latitude === undefined ||
    complaint.longitude === null ||
    complaint.longitude === undefined ||
    complaint.latitude === '' ||
    complaint.longitude === ''
  ) {
    return false
  }

  const latitude = Number(complaint.latitude)
  const longitude = Number(complaint.longitude)

  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  )
}


// ADMIN COMPLAINT MAP

function ComplaintMap({ items, loading, error }) {
  const validItems = items.filter(hasValidCoordinates)

  const center = validItems.length
    ? [
        Number(validItems[0].latitude),
        Number(validItems[0].longitude)
      ]
    : [20.5937, 78.9629]

  return (
    <div className="panel">

      <div className="map-heading">
        <div>
          <h3>Complaint locations</h3>

          <p className="muted">
            Geographic view of submitted complaints with available coordinates.
          </p>
        </div>

        {!loading && !error && (
          <span className="map-count">
            {validItems.length} locations
          </span>
        )}
      </div>

      {loading ? (
        <p className="muted map-message">
          Loading complaint locations...
        </p>
      ) : error ? (
        <div className="error map-message">
          {error}
        </div>
      ) : validItems.length === 0 ? (
        <div className="map-empty">
          <div>
            <MapPin size={32} />
            <p>No complaints with valid coordinates are available.</p>
            <small>
              Add latitude and longitude when submitting a complaint.
            </small>
          </div>
        </div>
      ) : (
        <MapContainer
          center={center}
          zoom={12}
          scrollWheelZoom={true}
          className="complaint-map"
        >

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {validItems.map(complaint => (
            <Marker
              key={complaint.id}
              position={[
                Number(complaint.latitude),
                Number(complaint.longitude)
              ]}
            >
              <Popup>
                <div className="map-popup">

                  <strong>
                    #{complaint.id} · {complaint.title}
                  </strong>

                  <div>
                    Priority: {complaint.priority || 'Not available'}
                  </div>

                  <div>
                    Status: {(complaint.status || '').replace('_', ' ')}
                  </div>

                  <div>
                    Address: {complaint.address || 'Not provided'}
                  </div>

                </div>
              </Popup>
            </Marker>
          ))}

        </MapContainer>
      )}

    </div>
  )
}


// ADMIN DASHBOARD

function Admin() {
  const [items, setItems] = useState([])
  const [dash, setDash] = useState(null)
  const [error, setError] = useState('')

  const [mapItems, setMapItems] = useState([])
  const [mapLoading, setMapLoading] = useState(true)
  const [mapError, setMapError] = useState('')

  const [selected, setSelected] = useState(null)
  const [status, setStatus] = useState('IN_PROGRESS')
  const [remark, setRemark] = useState('')

  // Load complaints, dashboard statistics and map data
  const load = async () => {
    setError('')

    try {
      const [complaintsResponse, dashboardResponse] = await Promise.all([
        api.get('/admin/complaints'),
        api.get('/admin/dashboard')
      ])

      setItems(complaintsResponse.data)
      setDash(dashboardResponse.data)

    } catch (e) {
      setError(
        e.response?.data?.message ||
        'Admin access required'
      )
    }

    // Map data is loaded independently.
    // A map API failure will not block the dashboard.
    setMapLoading(true)
    setMapError('')

    try {
      const response = await api.get('/admin/complaints/map')
      setMapItems(response.data)
    } catch (e) {
      setMapError(
        e.response?.data?.message ||
        'Could not load complaint locations.'
      )
    } finally {
      setMapLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const update = async () => {
    if (!selected) return

    try {
      await api.put(
        `/admin/complaints/${selected.id}/status`,
        { status, remark }
      )

      setSelected(null)
      setRemark('')
      load()

    } catch (e) {
      setError(e.response?.data?.message || 'Update failed')
    }
  }

  return (
    <Shell>

      <div className="page-head">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>

          <h1>Operations overview</h1>

          <p className="muted">
            Review submissions and update resolution status.
          </p>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {dash && (
        <>

          <div className="stats">

            <Stat
              icon={<ClipboardList />}
              label="Total"
              value={dash.total}
            />

            <Stat
              icon={<AlertCircle />}
              label="Pending"
              value={dash.pending}
            />

            <Stat
              icon={<Clock />}
              label="In progress"
              value={dash.inProgress}
            />

            <Stat
              icon={<CheckCircle2 />}
              label="Resolved"
              value={dash.resolved}
            />

            <Stat
              icon={<AlertCircle />}
              label="Overdue"
              value={dash.overdue}
            />

          </div>

          <div className="panel chart">

            <h3>Complaint status</h3>

            <ResponsiveContainer width="100%" height={210}>

              <BarChart
                data={[
                  { name: 'Pending', count: dash.pending },
                  { name: 'In progress', count: dash.inProgress },
                  { name: 'Resolved', count: dash.resolved },
                  { name: 'Rejected', count: dash.rejected }
                ]}
              >

                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />

                <Bar
                  dataKey="count"
                  fill="#267c70"
                  radius={[5, 5, 0, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </>
      )}

      {/* Complaint location map */}
      <ComplaintMap
        items={mapItems}
        loading={mapLoading}
        error={mapError}
      />

      <div className="panel">

        <h3>All complaints</h3>

        <div className="table-wrap">

          <table>

            <thead>
              <tr>
                <th>Complaint</th>
                <th>Citizen</th>
                <th>Department</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {items.map(x => (
                <tr key={x.id}>

                  <td>
                    <b>#{x.id} · {x.title}</b>
                    <small>{x.address || 'No address provided'}</small>
                  </td>

                  <td>
                    {x.citizenName}
                    <small>{x.citizenEmail}</small>
                  </td>

                  <td>{x.department}</td>

                  <td>{x.priority}</td>

                  <td>
                    <Status value={x.status} />
                  </td>

                  <td>
                    <button
                      className="btn small"
                      onClick={() => {
                        setSelected(x)
                        setStatus(
                          x.status === 'PENDING'
                            ? 'IN_PROGRESS'
                            : x.status
                        )
                      }}
                    >
                      Update
                    </button>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      </div>

      {selected && (

        <div className="modal-back">

          <div className="panel modal">

            <button
              className="close"
              onClick={() => setSelected(null)}
            >
              ×
            </button>

            <h3>Update #{selected.id}</h3>

            <p>{selected.title}</p>

            <label>
              New status

              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
              >
                <option value="IN_PROGRESS">In progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </label>

            <label>
              Remark / reason

              <textarea
                rows="3"
                value={remark}
                onChange={e => setRemark(e.target.value)}
                placeholder="Add an update for the citizen"
              />
            </label>

            <button className="btn" onClick={update}>
              Save update
            </button>

          </div>

        </div>

      )}

    </Shell>
  )
}


// APPLICATION ROUTES

function AppRoutes() {
  return (
    <Routes>

      <Route path="/" element={<Home />} />

      <Route
        path="/login"
        element={<AuthPage mode="login" />}
      />

      <Route
        path="/register"
        element={<AuthPage mode="register" />}
      />

      <Route
        path="/dashboard"
        element={
          <Guard>
            <Dashboard />
          </Guard>
        }
      />

      <Route
        path="/new"
        element={
          <Guard>
            <NewComplaint />
          </Guard>
        }
      />

      <Route
        path="/complaints/:id"
        element={
          <Guard>
            <ComplaintDetails />
          </Guard>
        }
      />

      <Route
        path="/admin"
        element={
          <Guard admin>
            <Admin />
          </Guard>
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" />}
      />

    </Routes>
  )
}


// MAIN APPLICATION

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}