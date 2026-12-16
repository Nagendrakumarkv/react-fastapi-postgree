import { useUiStore } from '../../stores/ui.store';
import EmailNotificationSettings from '../notifications/EmailNotificationSettings';

function Settings() {
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);

  const isSidebarCollapsed = useUiStore(
    (state) => state.isSidebarCollapsed
  );

  const setSidebarCollapsed = useUiStore(
    (state) => state.setSidebarCollapsed
  );

  return (
    <section>
      <h2>Settings</h2>

      <div className="settings-card">
        <h3>Appearance</h3>

        <label htmlFor="theme">Theme</label>

        <select
          id="theme"
          value={theme}
          onChange={(event) =>
            setTheme(event.target.value as 'light' | 'dark')
          }
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>

      <div className="settings-card">
        <h3>Sidebar Preferences</h3>

        <label>
          <input
            type="checkbox"
            checked={isSidebarCollapsed}
            onChange={(event) =>
              setSidebarCollapsed(event.target.checked)
            }
          />
          Collapse sidebar
        </label>
      </div>
      <EmailNotificationSettings />
    </section>
  );
}

export default Settings;