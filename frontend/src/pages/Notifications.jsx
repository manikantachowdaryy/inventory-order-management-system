import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

function Notifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [readingId, setReadingId] = useState(null);

  const fetchNotifications = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        "/notifications"
      );

      setNotifications(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load notifications"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (notificationId) => {
    setReadingId(notificationId);
    setError("");

    try {
      const response = await api.put(
        `/notifications/${notificationId}/read`
      );

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId
            ? response.data
            : notification
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to mark notification as read"
      );
    } finally {
      setReadingId(null);
    }
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  if (loading) {
    return (
      <div className="products-message">
        Loading notifications...
      </div>
    );
  }

  return (
    <div className="notifications-page">
      <header className="products-header">
        <div>
          <h1>Notifications</h1>
          <p>
            {unreadCount > 0
              ? `${unreadCount} unread notification${
                  unreadCount > 1 ? "s" : ""
                }`
              : "You're all caught up"}
          </p>
        </div>

        <button
          className="back-button"
          onClick={() =>
            navigate("/dashboard")
          }
        >
          Dashboard
        </button>
      </header>

      <main className="notifications-content">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {!error &&
          notifications.length === 0 && (
            <div className="empty-notifications">
              <h2>No notifications</h2>

              <p>
                You don't have any notifications
                yet.
              </p>
            </div>
          )}

        {notifications.length > 0 && (
          <div className="notifications-list">
            {notifications.map(
              (notification) => (
                <div
                  key={notification.id}
                  className={`notification-card ${
                    notification.is_read
                      ? "notification-read"
                      : "notification-unread"
                  }`}
                >
                  <div className="notification-icon">
                    🔔
                  </div>

                  <div className="notification-content">
                    <div className="notification-header">
                      <h3>
                        {notification.title}
                      </h3>

                      {!notification.is_read && (
                        <span className="unread-badge">
                          New
                        </span>
                      )}
                    </div>

                    <p>
                      {notification.message}
                    </p>

                    <small>
                      {new Date(
                        notification.created_at
                      ).toLocaleString()}
                    </small>

                    {!notification.is_read && (
                      <button
                        className="mark-read-button"
                        disabled={
                          readingId ===
                          notification.id
                        }
                        onClick={() =>
                          markAsRead(
                            notification.id
                          )
                        }
                      >
                        {readingId ===
                        notification.id
                          ? "Updating..."
                          : "Mark as Read"}
                      </button>
                    )}
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default Notifications;