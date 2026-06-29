/**
 * AddTaskForm component tests (O-02).
 * Covers: collapsed state, expand, valid submit, empty-title error, Ctrl+Enter, Escape.
 */
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AddTaskForm } from '@/components/tasks/AddTaskForm';
import { createWrapper } from '../utils';

function renderForm(props: Partial<React.ComponentProps<typeof AddTaskForm>> = {}) {
  return render(<AddTaskForm {...props} />, { wrapper: createWrapper() });
}

describe('AddTaskForm', () => {
  it('renders collapsed — shows trigger button, no form inputs', () => {
    renderForm();
    expect(screen.getByRole('button', { name: /add task/i })).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Task name')).not.toBeInTheDocument();
  });

  it('expands — clicking trigger button shows title input', () => {
    renderForm();
    fireEvent.click(screen.getByRole('button', { name: /add task/i }));
    expect(screen.getByPlaceholderText('Task name')).toBeInTheDocument();
  });

  it('shows validation error when submitted with empty title', async () => {
    renderForm({ defaultOpen: true });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    await waitFor(() =>
      expect(screen.getByText('Title required')).toBeInTheDocument()
    );
  });

  it('submits with valid input and returns to collapsed button', async () => {
    renderForm({ defaultOpen: true });
    fireEvent.change(screen.getByPlaceholderText('Task name'), {
      target: { value: 'Buy groceries' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /add task/i })).toBeInTheDocument()
    );
    expect(screen.queryByPlaceholderText('Task name')).not.toBeInTheDocument();
  });

  it('Ctrl+Enter submits and returns to collapsed button', async () => {
    renderForm({ defaultOpen: true });
    const input = screen.getByPlaceholderText('Task name');
    fireEvent.change(input, { target: { value: 'My task' } });
    fireEvent.keyDown(input, { key: 'Enter', ctrlKey: true });
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /add task/i })).toBeInTheDocument()
    );
    expect(screen.queryByPlaceholderText('Task name')).not.toBeInTheDocument();
  });

  it('Escape closes form and returns to collapsed button', () => {
    renderForm({ defaultOpen: true });
    const input = screen.getByPlaceholderText('Task name');
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.getByRole('button', { name: /add task/i })).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Task name')).not.toBeInTheDocument();
  });
});
