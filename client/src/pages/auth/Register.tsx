import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useRegister } from '@/hooks/useAuth';
import { IconCheckbox } from '@tabler/icons-react';

const schema = z.object({
  name:     z.string().min(2, 'Name must be at least 2 characters'),
  email:    z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type FormValues = z.infer<typeof schema>;

export function Register() {
  const navigate  = useNavigate();
  const register_ = useRegister();
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async ({ name, email, password }: FormValues) => {
    await register_.mutateAsync({ name, email, password });
    navigate('/inbox');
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
          {[
            { key: 'name',    label: 'Full name', type: 'text',     placeholder: 'Jane Smith' },
            { key: 'email',   label: 'Email',     type: 'email',    placeholder: 'you@example.com' },
            { key: 'password',label: 'Password',  type: 'password', placeholder: '••••••••' },
          ].map(f => (
            <div key={f.key}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--t1)', marginBottom: 5 }}>{f.label}</label>
              <input
                {...register(f.key as keyof FormValues)}
                type={f.type}
                placeholder={f.placeholder}
                style={{ width: '100%', background: 'var(--bg2)', border: '1px solid var(--b0)', borderRadius: 8, padding: '9px 12px', color: 'var(--t0)', fontSize: 14, outline: 'none' }}
              />
              {errors[f.key as keyof FormValues] && (
                <p style={{ fontSize: 11, color: 'var(--p1c)', marginTop: 4 }}>
                  {errors[f.key as keyof FormValues]?.message}
                </p>
              )}
            </div>
          ))}

          {register_.error && (
            <p style={{ fontSize: 11, color: 'var(--p1c)', background: 'var(--p1bg)', padding: '8px 10px', borderRadius: 6 }}>
              Email already registered
            </p>
          )}

          <button type="submit" disabled={register_.isPending} style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent2))', border: 'none', borderRadius: 8, padding: '11px 0', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', marginTop: 4 }}>
            {register_.isPending ? 'Creating account…' : 'Create account'}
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
