import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle, MessageCircleMore, Sparkles } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Mode = 'login' | 'register' | 'forgot'
export default function AuthPage({ mode }: { mode: Mode }) {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(''); setSuccess(''); setLoading(true)
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') || '').trim().toLowerCase()
    try {
      if (mode === 'forgot') {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/settings` })
        if (authError) throw authError
        setSuccess('Password reset instructions have been sent to your email.')
      } else if (mode === 'register') {
        const fullName = String(form.get('fullName') || '').trim()
        const username = String(form.get('username') || '').trim().toLowerCase().replace(/^@/, '')
        const password = String(form.get('password') || '')
        const confirm = String(form.get('confirmPassword') || '')
        if (!fullName || !/^[a-z0-9_]{3,24}$/.test(username)) throw new Error('Username must be 3–24 characters and use only letters, numbers, or underscores.')
        if (password.length < 8) throw new Error('Your password needs at least 8 characters.')
        if (password !== confirm) throw new Error('Those passwords don’t match. Try again.')
        if (!form.get('terms')) throw new Error('Please agree to the terms to create your account.')
        const { data: existing } = await supabase.from('profiles').select('id').eq('username', username).maybeSingle()
        if (existing) throw new Error('That username is already taken. Try another one.')
        const { error: authError } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName, username } } })
        if (authError) throw authError
        setSuccess('Your account is ready. Check your inbox to confirm your email, then sign in.')
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password: String(form.get('password') || '') })
        if (authError) throw authError
        navigate('/dashboard')
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Something went wrong. Please try again.')
    } finally { setLoading(false) }
  }

  const title = mode === 'register' ? 'Create your account' : mode === 'forgot' ? 'Reset your password' : 'Welcome back'
  const subtitle = mode === 'register' ? 'Your people are just a message away.' : mode === 'forgot' ? 'We’ll email you a link to get back in.' : 'Pick up right where the conversation left off.'

  return <main className="auth-page"><section className="auth-visual"><Link to="/login" className="brand auth-brand"><span className="brand-mark"><MessageCircleMore size={19} /></span><span>orbit<span className="brand-dot">.</span><small>YOUR SPACE TO CONNECT</small></span></Link><div className="visual-content"><div className="visual-tag"><Sparkles size={14} /> A LITTLE CLOSER, EVERY DAY</div><h1>Make room<br />for <span>better</span><br />conversations.</h1><p>Your favorite people, your own little corner of the internet. It all starts with hello.</p><div className="visual-bubbles"><span className="bubble bubble-one">✳</span><span className="bubble bubble-two">↗</span><span className="bubble bubble-three">☺</span><span className="bubble bubble-four">•••</span><div className="orbit-line" /></div><div className="visual-foot"><span className="online-dot" /> A quieter, more thoughtful kind of social</div></div></section>
    <section className="auth-form-side"><div className="auth-mobile-brand"><span className="brand-mark"><MessageCircleMore size={19} /></span> orbit<span className="brand-dot">.</span></div><div className="auth-box"><Link className="back-link" to={mode === 'forgot' ? '/login' : '/login'}><ArrowLeft size={15} /> {mode === 'forgot' ? 'Back to sign in' : 'Back home'}</Link><div className="auth-heading"><div className="auth-spark">✦</div><h2>{title}</h2><p>{subtitle}</p></div>
      {error && <div className="form-alert error-alert">{error}</div>}{success && <div className="form-alert success-alert">{success}</div>}
      <form onSubmit={handleSubmit} className="auth-form">
        {mode === 'register' && <><label>Full name<input name="fullName" placeholder="e.g. Alex Morgan" autoComplete="name" required maxLength={80} /></label><label>Username<div className="input-prefix"><span>@</span><input name="username" placeholder="alexmorgan" autoComplete="username" required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" /></div></label></>}
        <label>Email address<input name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></label>
        {mode !== 'forgot' && <label>Password<div className="password-input"><input name="password" type={showPassword ? 'text' : 'password'} placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required minLength={mode === 'register' ? 8 : 1} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>}
        {mode === 'register' && <><label>Confirm password<input name="confirmPassword" type="password" placeholder="Enter your password again" autoComplete="new-password" required /></label><label className="terms-check"><input type="checkbox" name="terms" /><span>I agree to the <a href="#terms">Terms of Service</a> and <a href="#privacy">Privacy Policy</a></span></label></>}
        {mode === 'login' && <div className="form-options"><label className="remember-check"><input type="checkbox" name="remember" defaultChecked /><span>Remember me</span></label><Link to="/forgot-password">Forgot password?</Link></div>}
        <button className="button button-primary auth-submit" disabled={loading}>{loading ? <LoaderCircle className="spin" size={18} /> : <>{mode === 'register' ? 'Create account' : mode === 'forgot' ? 'Send reset link' : 'Sign in'} <ArrowRight size={17} /></>}</button>
      </form>
      <p className="auth-switch">{mode === 'register' ? 'Already have an account?' : 'New to Orbit?'} <Link to={mode === 'register' ? '/login' : '/register'}>{mode === 'register' ? 'Sign in' : 'Create an account'}</Link></p><div className="auth-secure">Protected by Supabase Auth <span>·</span> Your data stays yours</div></div></section></main>
}
