def test_notifications_requires_authentication(client):
    response = client.get("/api/v1/notifications")

    assert response.status_code == 401


def test_unread_count_requires_authentication(client):
    response = client.get(
        "/api/v1/notifications/unread-count"
    )

    assert response.status_code == 401