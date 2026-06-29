import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useLogin } from '@/hooks/useAuth';
import { IconCheckbox, IconEye, IconEyeOff } from '@tabler/icons-react';

const schema = z.object({
  email:    z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
});
type FormValues = z.infer<typeof schema>;

export function Login() {
  const navigate = useNavigate();
  const login    = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await login.mutateAsync(values);
      navigate('/inbox');
    } catch { /* error state is surfaced via login.error */ }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: 16 }}>
      <div className="glass" style={{ width: '100%', maxWidth: 400, padding: 32 }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28, justifyContent: 'center' }}>
          <IconCheckbox size={28} color="var(--accent)" />
          <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--t0)' }}>TodoApp</span>
        </div>

        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--t0)', marginBottom: 6 }}>Welcome back</h1>
        <p style={{ fontSize: 13, color: 'var(--t1)', marginBottom: 24 }}>Sign in to continue</p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={labelStyle}>Email</label>
            <input {...register('email')} type="email" placeholder="you@example.com" style={inputStyle(!!errors.email)} disabled={login.isPending} />
            {errors.email && <p style={errorStyle}>{errors.email.message}</p>}
          </div>
          <div>
            <label style={labelStyle}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                style={{ ...inputStyle(!!errors.password), paddingRight: 36 }}
                disabled={login.isPending}
              />
              <button
                type="button"
                onClick={() => setShowPassword(s => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t2)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 4, minWidth: 24, minHeight: 24 }}
              >
                {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              </button>
            </div>
            {errors.password && <p style={errorStyle}>{errors.password.message}</p>}
          </div>

          {login.error && (
            <p style={{ ...errorStyle, background: 'var(--p1bg)', padding: '8px 10px', borderRadius: 6 }}>
              Invalid email or password
            </p>
          )}

          <button type="submit" disabled={login.isPending} style={btnStyle}>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              {login.isPending && (
                <span style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid rgba(255,255,255,.35)', borderTopColor: '#fff', animation: 'spin 0.7s linear infinite', display: 'inline-block', flexShrink: 0 }} />
              )}
              {login.isPending ? 'Signing in…' : 'Sign in'}
            </span>
          </button>
        </form>

        <p style={{ marginTop: 20, fontSize: 13, color: 'var(--t1)', textAlign: 'center' }}>
          No account?{' '}
          <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--t1)', marginBottom: 5 };
const inputStyle = (hasError = false): React.CSSProperties => ({ width: '100%', background: 'var(--bg2)', border: `1px solid ${hasError ? '#EF4444' : 'var(--b0)'}`, borderRadius: 8, padding: '9px 12px', color: 'var(--t0)', fontSize: 14, outline: 'none' });
const errorStyle: React.CSSProperties = { fontSize: 11, color: 'var(--p1c)', marginTop: 4 };
const btnStyle:   React.CSSProperties = { background: 'linear-gradient(135deg,var(--accent),var(--accent2))', border: 'none', borderRadius: 8, padding: '11px 0', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', marginTop: 4 };
