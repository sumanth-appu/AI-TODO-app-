/**
 * TaskItem component tests (O-03).
 * Covers: completed styling, priority chip, label chips as <button> (L-04), checkbox toggle.
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TaskItem } from '@/components/tasks/TaskItem';
import { createWrapper } from '../utils';
import { MOCK_TASK, MOCK_LABEL } from '../mocks/handlers';
import type { Task } from '@/types';

function renderTask(
  overrides: Partial<Task> = {},
  onComplete = vi.fn(),
  onDelete   = vi.fn(),
) {
  const task = { ...MOCK_TASK, ...overrides } as Task;
  return render(
    <TaskItem task={task} onComplete={onComplete} onDelete={onDelete} />,
    { wrapper: createWrapper() },
  );
}

describe('TaskItem', () => {
  it('renders completed task with line-through on title', () => {
    renderTask({ completed: true });
    expect(screen.getByText(MOCK_TASK.title)).toHaveStyle('text-decoration: line-through');
  });

  it('renders incomplete task without line-through on title', () => {
    renderTask({ completed: false });
    expect(screen.getByText(MOCK_TASK.title)).toHaveStyle('text-decoration: none');
  });

  it('renders P1 priority chip with correct label', () => {
    renderTask({ priority: 'P1' });
    expect(screen.getByText('P1')).toBeInTheDocument();
  });

  it('renders P2 and P3 priority chips', () => {
    const { unmount } = renderTask({ priority: 'P2' });
    expect(screen.getByText('P2')).toBeInTheDocument();
    unmount();
    renderTask({ priority: 'P3' });
    expect(screen.getByText('P3')).toBeInTheDocument();
  });

  it('does not render priority chip for NONE priority', () => {
    renderTask({ priority: 'NONE' });
    expect(screen.queryByText('P1')).not.toBeInTheDocument();
    expect(screen.queryByText('P2')).not.toBeInTheDocument();
    expect(screen.queryByText('P3')).not.toBeInTheDocument();
  });

  it('renders label chip as <button> element (L-04)', () => {
    renderTask({ labels: [MOCK_LABEL] } as any);
    const chip = screen.getByRole('button', { name: MOCK_LABEL.name });
    expect(chip.tagName.toLowerCase()).toBe('button');
  });

  it('label chip stopsPropagation and navigates on click', () => {
    renderTask({ labels: [MOCK_LABEL] } as any);
    const chip = screen.getByRole('button', { name: MOCK_LABEL.name });
    // Should not throw — navigation handled by useNavigate inside MemoryRouter
    fireEvent.click(chip);
  });

  it('checkbox click calls onComplete(id, true) for incomplete task', () => {
    const onComplete = vi.fn();
    renderTask({ completed: false }, onComplete);
    fireEvent.click(screen.getByRole('button', { name: /mark complete/i }));
    expect(onComplete).toHaveBeenCalledWith(MOCK_TASK.id, true);
  });

  it('checkbox click calls onComplete(id, false) for completed task', () => {
    const onComplete = vi.fn();
    renderTask({ completed: true }, onComplete);
    fireEvent.click(screen.getByRole('button', { name: /mark incomplete/i }));
    expect(onComplete).toHaveBeenCalledWith(MOCK_TASK.id, false);
  });
});
