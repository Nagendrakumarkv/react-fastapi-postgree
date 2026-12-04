
import AppRouter from "./app/router/AppRouter";
import AppProviders from './app/providers/AppProviders';
import "./App.css";

function App() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}

export default App;
