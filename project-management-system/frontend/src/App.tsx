
import AppRouter from "./app/router/AppRouter";
import QueryProvider from "./app/providers/QueryProvider";
import "./App.css";

function App() {
  return (
    <QueryProvider>
      <AppRouter />
    </QueryProvider>
  );
}

export default App;
