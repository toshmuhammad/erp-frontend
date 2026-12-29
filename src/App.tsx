import { ToastContainer } from "react-toastify";
import "./App.css";
import Providers from "./providers";
import { routes } from "./routes";
import { RouterProvider } from "react-router-dom";

function App() {
  return (
    <Providers>
      <>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          theme="light"
        />
        <RouterProvider router={routes} />
      </>
    </Providers>
  );
}

export default App;
