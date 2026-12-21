import { describe, it, expect } from 'vitest';

import {
  render,
  screen,
} from '@testing-library/react';

import TaskSummary from './TaskSummary';

describe('TaskSummary', () => {
  it('displays task counts correctly', () => {
    render(
      <TaskSummary
        total={10}
        completed={6}
        pending={4}
      />
    );

    expect(
      screen.getByText('Total Tasks: 10')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Completed Tasks: 6')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Pending Tasks: 4')
    ).toBeInTheDocument();
  });
});