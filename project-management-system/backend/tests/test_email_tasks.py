from unittest.mock import patch

from app.tasks.email_tasks import send_email_task


def test_email_task_sends_email():
    with patch(
        "app.tasks.email_tasks.send_email"
    ) as mock_send_email:

        result = send_email_task.apply(
            args=[
                "test@example.com",
                "Test subject",
                "Test message",
            ],
            throw=True,
        )

        mock_send_email.assert_called_once_with(
            to_email="test@example.com",
            subject="Test subject",
            body="Test message",
        )

        assert result.result == {
            "status": "sent",
            "to": "test@example.com",
        }