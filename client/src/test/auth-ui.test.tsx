/**
 * C-09: End-to-end auth UI tests.
 *
 * Coverage:
 *   Login  — empty-submit errors, show/hide toggle, error borders, spinner,
 *             successful redirect, API error message, keyboard Tab+Enter flow
 *   Register — 3 fields only (C-04), show/hide toggle (C-05),
 *              strength bar 4 levels (C-06), error borders (C-07),
 *              spinner (C-08), successful redirect, keyboard flow
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { server } from './mocks/server';
import { MOCK_USER, MOCK_TOKEN } from './mocks/handlers';
import { Login } from '@/pages/auth/Login';
import { Register } from '@/pages/auth/Register';
import { useAuthStore } from '@/store/authStore';

// ── mock navigate ─────────────────────────────────────────────────────────────

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

// ── render helper ─────────────────────────────────────────────────────────────

function renderWith(ui: React.ReactElement) {
  const qc = new QueryClient({
    defaultOptions: {
      mutations: { retry: false },
      queries:   { retry: false, gcTime: 0 },
    },
  });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  mockNavigate.mockReset();
  useAuthStore.getState().clearAuth();
});

// ─── Login ────────────────────────────────────────────────────────────────────

describe('Login — empty-submit → errors visible', () => {
  it('TC-L01: shows "Invalid email" on empty submit', async () => {
    const user = userEvent.setup();
    renderWith(<Login />);
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText('Invalid email')).toBeInTheDocument();
  });

  it('TC-L02: shows "Password required" on empty submit', async () => {
    const user = userEvent.setup();
    renderWith(<Login />);
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText('Password required')).toBeInTheDocument();
  });

  it('TC-L03: invalid email value shows email error', async () => {
    const user = userEvent.setup();
    renderWith(<Login />);
    await user.type(screen.getByPlaceholderText('you@example.com'), 'notanemail');
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText('Invalid email')).toBeInTheDocument();
  });
});

describe('Login — C-01 show/hide toggle', () => {
  it('TC-L04: password input starts as type="password"', () => {
    renderWith(<Login />);
    expect(screen.getByPlaceholderText('••••••••')).toHaveAttribute('type', 'password');
  });

  it('TC-L05: toggle button switches type to text then back', async () => {
    const user = userEvent.setup();
    renderWith(<Login />);
    const pwInput = screen.getByPlaceholderText('••••••••');
    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(pwInput).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: /hide password/i }));
    expect(pwInput).toHaveAttribute('type', 'password');
  });
});

describe('Login — C-02 error border on inputs', () => {
  it('TC-L06: email input style contains error color after empty submit', async () => {
    const user = userEvent.setup();
    renderWith(<Login />);
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    await screen.findByText('Invalid email');
    const el = screen.getByPlaceholderText('you@example.com');
    const styleAttr = el.getAttribute('style') ?? '';
    expect(styleAttr.toLowerCase()).toContain('ef4444');
  });

  it('TC-L07: password input style contains error color after empty submit', async () => {
    const user = userEvent.setup();
    renderWith(<Login />);
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    await screen.findByText('Password required');
    const el = screen.getByPlaceholderText('••••••••');
    const styleAttr = el.getAttribute('style') ?? '';
    expect(styleAttr.toLowerCase()).toContain('ef4444');
  });
});

describe('Login — C-03 loading state', () => {
  it('TC-L08: spinner text visible and inputs disabled while pending', async () => {
    server.use(http.post('/api/auth/login', async () => {
      await new Promise(r => setTimeout(r, 80));
      return HttpResponse.json({ data: { user: MOCK_USER, accessToken: MOCK_TOKEN } });
    }));
    const user = userEvent.setup({ delay: null });
    renderWith(<Login />);
    await user.type(screen.getByPlaceholderText('you@example.com'), 'test@example.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'password');
    const p = user.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => expect(screen.getByText('Signing in…')).toBeInTheDocument());
    expect(screen.getByPlaceholderText('you@example.com')).toBeDisabled();
    expect(screen.getByPlaceholderText('••••••••')).toBeDisabled();
    await p;
  });
});

describe('Login — redirect and API error', () => {
  it('TC-L09: successful login calls navigate("/inbox")', async () => {
    const user = userEvent.setup({ delay: null });
    renderWith(<Login />);
    await user.type(screen.getByPlaceholderText('you@example.com'), 'test@example.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'mypassword');
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/inbox'));
  });

  it('TC-L10: API 401 shows "Invalid email or password"', async () => {
    server.use(http.post('/api/auth/login', () => new HttpResponse(null, { status: 401 })));
    const user = userEvent.setup({ delay: null });
    renderWith(<Login />);
    await user.type(screen.getByPlaceholderText('you@example.com'), 'bad@example.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();
  });

  it('TC-L11: keyboard — Tab to password then Enter submits', async () => {
    const user = userEvent.setup({ delay: null });
    renderWith(<Login />);
    const emailInput = screen.getByPlaceholderText('you@example.com');
    await user.click(emailInput);
    await user.type(emailInput, 'test@example.com');
    await user.tab();
    await user.type(screen.getByPlaceholderText('••••••••'), 'mypassword');
    await user.keyboard('{Enter}');
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/inbox'));
  });
});

// ─── Register ─────────────────────────────────────────────────────────────────

describe('Register — C-04 exactly 3 fields', () => {
  it('TC-R01: form has Name, Email, and Password fields', () => {
    renderWith(<Register />);
    expect(screen.getByPlaceholderText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
  });

  it('TC-R02: no "Confirm password" label or field exists', () => {
    renderWith(<Register />);
    expect(screen.queryByText(/confirm password/i)).toBeNull();
    expect(screen.queryByText(/passwords do not match/i)).toBeNull();
  });
});

describe('Register — empty-submit errors', () => {
  it('TC-R03: empty submit shows name error', async () => {
    const user = userEvent.setup();
    renderWith(<Register />);
    await user.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByText('Name must be at least 2 characters')).toBeInTheDocument();
  });

  it('TC-R04: empty submit shows email error', async () => {
    const user = userEvent.setup();
    renderWith(<Register />);
    await user.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByText('Invalid email')).toBeInTheDocument();
  });

  it('TC-R05: empty submit shows password error', async () => {
    const user = userEvent.setup();
    renderWith(<Register />);
    await user.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByText('Password must be at least 8 characters')).toBeInTheDocument();
  });
});

describe('Register — C-05 show/hide toggle', () => {
  it('TC-R06: password starts as type="password"', () => {
    renderWith(<Register />);
    expect(screen.getByPlaceholderText('••••••••')).toHaveAttribute('type', 'password');
  });

  it('TC-R07: toggle switches type to text then back', async () => {
    const user = userEvent.setup();
    renderWith(<Register />);
    const pwInput = screen.getByPlaceholderText('••••••••');
    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(pwInput).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: /hide password/i }));
    expect(pwInput).toHaveAttribute('type', 'password');
  });
});

describe('Register — C-06 password strength bar', () => {
  it('TC-R08: strength bar hidden when password is empty', () => {
    renderWith(<Register />);
    expect(screen.queryByText('Weak')).toBeNull();
    expect(screen.queryByText('Fair')).toBeNull();
  });

  it('TC-R09: short password (<6 chars) shows Weak', async () => {
    const user = userEvent.setup({ delay: null });
    renderWith(<Register />);
    await user.type(screen.getByPlaceholderText('••••••••'), 'abc');
    expect(await screen.findByText('Weak')).toBeInTheDocument();
  });

  it('TC-R10: 7-char all-lowercase shows Fair', async () => {
    const user = userEvent.setup({ delay: null });
    renderWith(<Register />);
    await user.type(screen.getByPlaceholderText('••••••••'), 'abcdefg');
    expect(await screen.findByText('Fair')).toBeInTheDocument();
  });

  it('TC-R11: 8-char mixed-case+digit shows Good', async () => {
    const user = userEvent.setup({ delay: null });
    renderWith(<Register />);
    await user.type(screen.getByPlaceholderText('••••••••'), 'Abcdef12');
    expect(await screen.findByText('Good')).toBeInTheDocument();
  });

  it('TC-R12: long mixed-type password shows Strong', async () => {
    const user = userEvent.setup({ delay: null });
    renderWith(<Register />);
    await user.type(screen.getByPlaceholderText('••••••••'), 'Str0ng!Pass#2');
    expect(await screen.findByText('Strong')).toBeInTheDocument();
  });

  it('TC-R13: strength label changes as password grows', async () => {
    const user = userEvent.setup({ delay: null });
    renderWith(<Register />);
    const pwInput = screen.getByPlaceholderText('••••••••');
    await user.type(pwInput, 'ab');
    expect(await screen.findByText('Weak')).toBeInTheDocument();
    await user.type(pwInput, 'cdefg');
    expect(await screen.findByText('Fair')).toBeInTheDocument();
  });
});

describe('Register — C-07 error borders', () => {
  it('TC-R14: name input style contains error color after empty submit', async () => {
    const user = userEvent.setup();
    renderWith(<Register />);
    await user.click(screen.getByRole('button', { name: /create account/i }));
    await screen.findByText('Name must be at least 2 characters');
    const el = screen.getByPlaceholderText('Jane Smith');
    expect((el.getAttribute('style') ?? '').toLowerCase()).toContain('ef4444');
  });

  it('TC-R15: email input style contains error color after empty submit', async () => {
    const user = userEvent.setup();
    renderWith(<Register />);
    await user.click(screen.getByRole('button', { name: /create account/i }));
    await screen.findByText('Invalid email');
    const el = screen.getByPlaceholderText('you@example.com');
    expect((el.getAttribute('style') ?? '').toLowerCase()).toContain('ef4444');
  });
});

describe('Register — C-08 loading state, redirect, keyboard', () => {
  it('TC-R16: spinner visible and inputs disabled while pending', async () => {
    server.use(http.post('/api/auth/register', async () => {
      await new Promise(r => setTimeout(r, 80));
      return HttpResponse.json({ data: { user: MOCK_USER, accessToken: MOCK_TOKEN } }, { status: 201 });
    }));
    const user = userEvent.setup({ delay: null });
    renderWith(<Register />);
    await user.type(screen.getByPlaceholderText('Jane Smith'), 'Alice');
    await user.type(screen.getByPlaceholderText('you@example.com'), 'alice@example.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'password123');
    const p = user.click(screen.getByRole('button', { name: /create account/i }));
    await waitFor(() => expect(screen.getByText('Creating account…')).toBeInTheDocument());
    expect(screen.getByPlaceholderText('Jane Smith')).toBeDisabled();
    await p;
  });

  it('TC-R17: successful register calls navigate("/inbox")', async () => {
    const user = userEvent.setup({ delay: null });
    renderWith(<Register />);
    await user.type(screen.getByPlaceholderText('Jane Smith'), 'Alice');
    await user.type(screen.getByPlaceholderText('you@example.com'), 'alice@example.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'password123');
    await user.click(screen.getByRole('button', { name: /create account/i }));
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/inbox'));
  });

  it('TC-R18: keyboard — Tab through all 3 fields then Enter submits', async () => {
    const user = userEvent.setup({ delay: null });
    renderWith(<Register />);
    await user.click(screen.getByPlaceholderText('Jane Smith'));
    await user.type(screen.getByPlaceholderText('Jane Smith'), 'Bob');
    await user.tab();
    await user.type(screen.getByPlaceholderText('you@example.com'), 'bob@example.com');
    await user.tab();
    await user.type(screen.getByPlaceholderText('••••••••'), 'password123');
    await user.keyboard('{Enter}');
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/inbox'));
  });
});
