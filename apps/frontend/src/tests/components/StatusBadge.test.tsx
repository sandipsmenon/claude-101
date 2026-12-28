import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusBadge } from '../../components/StatusBadge';

describe('StatusBadge', () => {
  it.each(['operational', 'degraded', 'some_new_status'])('shows %s as text', (status) => {
    render(<StatusBadge status={status} />);

    expect(screen.getByText(new RegExp(status.replaceAll('_', ' '), 'i'))).toBeInTheDocument();
  });
});
