import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import { isSupabaseConfigured } from './lib/supabase'
import AuthPage from './pages/AuthPage'
import Shell from './components/Shell'
import { LoaderCircle, MessageCircleMore, ShieldCheck } from 'lucide-react'

function SetupScreen() {
  return (
    <main className="setup-screen">
      <section className="setup-card">
        <div className="brand-mark large"><MessageCircleMore size={27} /></div>
        <span className="eyebrow">ORBIT MESSENGER</span>
        <h1>One last connection.</h1>
        <p>Connect this app to a Supabase project to enable secure accounts and live messaging.</p>
        <div className="setup-steps">
          <div><span>01</span><section><b>Add your project credentials</b><small>Copy <code>.env.example</code> to <code>.env</code>, then add your Supabase URL and anon key.</small></section></div>
          <div><span>02</span><section><b>Restart the development server</b><small>Vite reads environment variables when it starts, so restart it after editing <code>.env</code>.</small></section></div>
          <div><span>03</span><section><b>Open your account</b><small>Once connected, create an account or sign in to continue.</small></section></div>
        </div>
        <div className="setup-safe"><ShieldCheck size={16} /> Never expose your Supabase service role key in the browser.</div>
      </section>
    </main>
  )
}

function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="page-loader"><LoaderCircle className="spin" size={28} /></div>
  return user ? <>{children}</> : <Navigate to="/login" replace />
}

function Dashboard() {
  const { profile, user } = useAuth()
  const name = profile?.full_name || user?.email || 'there'
  return (
    <section className="welcome-panel">
      <span className="eyebrow">YOUR SPACE TO CONNECT</span>
      <h1>Welcome, {name}</h1>
      <p>Your Orbit account is ready. Start by finding friends or creating a group from the navigation.</p>
    </section>
  )
}

function FeaturePlaceholder({ title }: { title: string }) {
  return (
    <section className="welcome-panel">
      <span className="eyebrow">ORBIT MESSENGER</span>
      <h1>{title}</h1>
      <p>This section is not available yet. Head back to Messages to continue.</p>
    </section>
  )
}

export default function App() {
  const { user } = useAuth()
  if (!isSupabaseConfigured) return <SetupScreen />

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="login" />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="register" />} />
      <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />
      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      <Route path="/dashboard" element={<Protected><Shell><Dashboard /></Shell></Protected>} />
      <Route path="/chat/:conversationId" element={<Protected><Shell><Dashboard /></Shell></Protected>} />
      <Route path="/friends" element={<Protected><Shell><FeaturePlaceholder title="Friends" /></Shell></Protected>} />
      <Route path="/groups" element={<Protected><Shell><FeaturePlaceholder title="Groups" /></Shell></Protected>} />
      <Route path="/profile" element={<Protected><Shell><FeaturePlaceholder title="Your profile" /></Shell></Protected>} />
      <Route path="/settings" element={<Protected><Shell><FeaturePlaceholder title="Settings" /></Shell></Protected>} />
      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
    </Routes>
  )
}
