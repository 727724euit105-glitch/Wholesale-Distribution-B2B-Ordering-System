import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import AppRoutes from "./routes/AppRoutes";
import Footer from "./components/Footer";
import "./App.css";

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <div className="app-wrapper">
                    <main className="app-main">
                        <AppRoutes />
                    </main>

                    <Footer />
                </div>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;