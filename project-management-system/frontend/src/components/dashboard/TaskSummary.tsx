interface TaskSummaryProps {
  total: number;
  completed: number;
  pending: number;
}

export default function TaskSummary({
  total,
  completed,
  pending,
}: TaskSummaryProps) {
  return (
    <section aria-label="Task summary">
      <h2>Task Summary</h2>

      <p>Total Tasks: {total}</p>
      <p>Completed Tasks: {completed}</p>
      <p>Pending Tasks: {pending}</p>
    </section>
  );
}