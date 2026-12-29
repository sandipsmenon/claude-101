import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusBadge } from '../../components/StatusBadge';

describe('StatusBadge', () => {
  it.each(['operational', 'degraded', 'some_new_status'])('shows %s as text', (status) => {
    render(<StatusBadge status={status} />);

    expect(screen.getByText(new RegExp(status.replaceAll('_', ' '), 'i'))).toBeInTheDocument();
  });

  it.each([
    ['strained', 'text-bad'],
    ['offline', 'text-bad'],
    ['unavailable', 'text-bad'],
    ['available', 'text-ok'],
  ])('shows %s in the tone %s', (status, tone) => {
    render(<StatusBadge status={status} />);

    expect(screen.getByText(new RegExp(`^${status}$`, 'i'))).toHaveClass(tone);
  });
});
