import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useRegister } from '@/hooks/useAuth';
import { IconCheckbox, IconEye, IconEyeOff } from '@tabler/icons-react';

const schema = z.object({
  name:     z.string().min(2, 'Name must be at least 2 characters'),
  email:    z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type FormValues = z.infer<typeof schema>;

export function Register() {
  const navigate  = useNavigate();
  const register_ = useRegister();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const pwValue = watch('password') ?? '';
  const pwStrength = strengthScore(pwValue);

  const onSubmit = async ({ name, email, password }: FormValues) => {
    try {
      await register_.mutateAsync({ name, email, password });
      navigate('/inbox');
    } catch { /* error state is surfaced via register_.error */ }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: 16 }}>
      <div className="glass" style={{ width: '100%', maxWidth: 400, padding: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28, justifyContent: 'center' }}>
          <IconCheckbox size={28} color="var(--accent)" />
          <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--t0)' }}>TodoApp</span>
        </div>

        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--t0)', marginBottom: 6 }}>Create account</h1>
        <p style={{ fontSize: 13, color: 'var(--t2)', marginBottom: 24 }}>Start managing your tasks</p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Name */}
          <div>
            <label style={labelStyle}>Full name</label>
            <input {...register('name')} type="text" placeholder="Jane Smith" style={inputStyle(!!errors.name)} disabled={register_.isPending} />
            {errors.name && <p style={errorStyle}>{errors.name.message}</p>}
          </div>

          {/* Email */}
          <div>
            <label style={labelStyle}>Email</label>
            <input {...register('email')} type="email" placeholder="you@example.com" style={inputStyle(!!errors.email)} disabled={register_.isPending} />
            {errors.email && <p style={errorStyle}>{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div>
            <label style={labelStyle}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                style={{ ...inputStyle(!!errors.password), paddingRight: 36 }}
                disabled={register_.isPending}
              />
              <button
                type="button"
                onClick={() => setShowPassword(s => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t2)', display: 'flex', padding: 2 }}
              >
                {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              </button>
            </div>
            {pwValue.length > 0 && (
              <div style={{ marginTop: 6 }}>
                <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                  {STRENGTH_LEVELS.map((lvl, i) => (
                    <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= pwStrength ? lvl.color : 'var(--b0)', transition: 'background 0.2s' }} />
                  ))}
                </div>
                <span style={{ fontSize: 10, color: STRENGTH_LEVELS[pwStrength].color, fontWeight: 600 }}>
                  {STRENGTH_LEVELS[pwStrength].label}
                </span>
              </div>
            )}
            {errors.password && <p style={errorStyle}>{errors.password.message}</p>}
          </div>

          {register_.error && (
            <p style={{ fontSize: 11, color: 'var(--p1c)', background: 'var(--p1bg)', padding: '8px 10px', borderRadius: 6 }}>
              Email already registered
            </p>
          )}

          <button type="submit" disabled={register_.isPending} style={btnStyle}>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              {register_.isPending && (
                <span style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid rgba(255,255,255,.35)', borderTopColor: '#fff', animation: 'spin 0.7s linear infinite', display: 'inline-block', flexShrink: 0 }} />
              )}
              {register_.isPending ? 'Creating account…' : 'Create account'}
            </span>
          </button>
        </form>

        <p style={{ marginTop: 20, fontSize: 13, color: 'var(--t2)', textAlign: 'center' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const STRENGTH_LEVELS = [
  { label: 'Weak',   color: '#EF4444' },
  { label: 'Fair',   color: '#F59E0B' },
  { label: 'Good',   color: '#3B82F6' },
  { label: 'Strong', color: '#22C55E' },
] as const;

function strengthScore(p: string): 0 | 1 | 2 | 3 {
  if (!p || p.length < 6) return 0;
  const types = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter(r => r.test(p)).length;
  if (p.length < 8 || types < 2) return 1;
  if (p.length < 12 || types < 3) return 2;
  return 3;
}

const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--t1)', marginBottom: 5 };
const inputStyle = (hasError = false): React.CSSProperties => ({ width: '100%', background: 'var(--bg2)', border: `1px solid ${hasError ? '#EF4444' : 'var(--b0)'}`, borderRadius: 8, padding: '9px 12px', color: 'var(--t0)', fontSize: 14, outline: 'none' });
const errorStyle: React.CSSProperties = { fontSize: 11, color: 'var(--p1c)', marginTop: 4 };
const btnStyle:   React.CSSProperties = { background: 'linear-gradient(135deg,var(--accent),var(--accent2))', border: 'none', borderRadius: 8, padding: '11px 0', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', marginTop: 4 };
