import { describe, it, expect } from 'vitest';

import {
  render,
  screen,
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import Counter from './Counter';

describe('Counter', () => {
  it('increments count when clicked', async () => {
    const user = userEvent.setup();

    render(<Counter />);

    expect(
      screen.getByText('Count: 0')
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: 'Increment',
      })
    );

    expect(
      screen.getByText('Count: 1')
    ).toBeInTheDocument();
  });
});