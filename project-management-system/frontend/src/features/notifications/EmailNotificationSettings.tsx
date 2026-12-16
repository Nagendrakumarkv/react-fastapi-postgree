import { useSendTestEmail } from '../../hooks/queries/useEmail';

export default function EmailNotificationSettings() {
  const emailMutation = useSendTestEmail();

  const handleSendTestEmail = () => {
    emailMutation.mutate();
  };

  return (
    <section className="email-settings">
      <div>
        <h3>Email notifications</h3>

        <p>
          Test whether your email notification service
          is configured correctly.
        </p>
      </div>

      <button
        type="button"
        onClick={handleSendTestEmail}
        disabled={emailMutation.isPending}
      >
        {emailMutation.isPending
          ? 'Queueing email...'
          : 'Send test email'}
      </button>

      {emailMutation.isSuccess && (
        <p className="email-success">
          {emailMutation.data.message}
        </p>
      )}

      {emailMutation.isError && (
        <p className="email-error">
          Unable to queue the email. Please try again.
        </p>
      )}
    </section>
  );
}