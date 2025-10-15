import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";
import { Toaster } from "react-hot-toast";

// Komponen Halaman & Layout
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import FoodTracker from "./components/FoodTracker";
import Analytics from "./components/Analytics";
import NutritionAssistant from "./components/NutritionAssistant";
import Profile from "./components/Profile";
import Login from "./components/Login";
import Register from "./components/Register";
import LandingPage from "./components/LandingPage";

function App() {
  // --- STATE MANAJEMEN ---
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [foodLogs, setFoodLogs] = useState([]);
  const [user, setUser] = useState(null);
  const [view, setView] = useState("landing");
  const [authMode, setAuthMode] = useState("login");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [editingLog, setEditingLog] = useState(null);

  // --- FUNGSI-FUNGSI LOGIKA ---

  // Mengambil data makanan dari server
  const fetchFoodLogs = async () => {
    if (!user) return;
    try {
      const response = await axios.get("/api/foods");
      setFoodLogs(response.data);
    } catch (error) {
      console.error("Error fetching food logs:", error);
    }
  };

  // Cek sesi login saat aplikasi dimuat
  useEffect(() => {
    const loggedInUser = localStorage.getItem("user");
    if (loggedInUser) {
      const userData = JSON.parse(loggedInUser);
      setUser(userData);
      axios.defaults.headers.common[
        "Authorization"
      ] = `Bearer ${userData.token}`;
    }
  }, []);

  // Ambil data makanan setiap kali 'user' berubah (setelah login)
  useEffect(() => {
    fetchFoodLogs();
  }, [user]);

  // Menangani login sukses
  const handleLogin = (userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    axios.defaults.headers.common["Authorization"] = `Bearer ${userData.token}`;
    setUser(userData);
    setCurrentPage("dashboard");
  };

  // Menangani logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    delete axios.defaults.headers.common["Authorization"];
    setUser(null);
    setFoodLogs([]);
    setView("landing");
  };

  // Menangani registrasi sukses
  const handleRegistrationSuccess = (message) => {
    setSuccessMessage(message);
    setAuthMode("login");
    setView("auth");
  };

  // Menangani penambahan makanan baru
  const handleFoodAdded = async (newFoodData) => {
    try {
      const response = await axios.post("/api/foods", newFoodData);
      setFoodLogs((prevLogs) => [...prevLogs, response.data]);
    } catch (error) {
      console.error("Error adding food log:", error);
    }
  };

  // Menangani penghapusan makanan
  const handleDeleteFood = async (idToDelete) => {
    try {
      await axios.delete(`/api/foods/${idToDelete}`);
      setFoodLogs(foodLogs.filter((log) => log._id !== idToDelete));
    } catch (error) {
      console.error("Error deleting food log:", error);
      alert("Gagal menghapus data.");
    }
  };

  // Menangani pembaruan profil pengguna
  const handleUserUpdate = (updatedUserData) => {
    setUser(updatedUserData);
    localStorage.setItem("user", JSON.stringify(updatedUserData));
  };

  // Menangani pembaruan data makanan (edit)
  const handleUpdateFood = async (id, updatedFoodData) => {
    try {
      const response = await axios.put(`/api/foods/${id}`, updatedFoodData);
      setFoodLogs(
        foodLogs.map((log) => (log._id === id ? response.data : log))
      );
      setEditingLog(null);
      setCurrentPage("dashboard");
    } catch (error) {
      console.error("Error updating food log:", error);
      alert("Gagal memperbarui data.");
    }
  };

  // Menangani edit makanan
  const handleEditFood = (log) => {
    setEditingLog(log);
    setCurrentPage("tracker");
  };

  // Mengatur halaman mana yang akan ditampilkan
  const renderPage = () => {
    switch (currentPage) {
      case "tracker":
        return (
          <FoodTracker
            onFoodAdded={handleFoodAdded}
            onNavigate={setCurrentPage}
            editingLog={editingLog}
            onFoodUpdated={handleUpdateFood}
            onCancelEdit={() => {
              setEditingLog(null);
              setCurrentPage("dashboard");
            }}
          />
        );
      case "analytics":
        return <Analytics foodLogs={foodLogs} user={user} />;
      case "assistant":
        return <NutritionAssistant foodLogs={foodLogs} user={user} />;
      case "profile":
        return (
          <Profile
            user={user}
            onUserUpdate={handleUserUpdate}
            onNavigate={setCurrentPage}
          />
        );
      default:
        return (
          <Dashboard
            foodLogs={foodLogs}
            user={user}
            onDelete={handleDeleteFood}
            onEdit={handleEditFood}
            onNavigate={setCurrentPage} // TAMBAHKAN INI
          />
        );
    }
  };

  // --- TAMPILAN UTAMA APLIKASI ---
  return (
    <div className="App">
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      {user ? (
        // Tampilan jika sudah login
        <div className="app-layout">
          <Header onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
          <Sidebar
            user={user}
            onNavigate={(page) => {
              setCurrentPage(page);
              setIsSidebarOpen(false); // Otomatis tutup sidebar saat link diklik
            }}
            onLogout={handleLogout}
            isSidebarOpen={isSidebarOpen}
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          />
          <main className="main-content">{renderPage()}</main>
        </div>
      ) : (
        // Tampilan jika belum login
        <>
          {view === "landing" && (
            <LandingPage onGetStarted={() => setView("auth")} />
          )}
          {view === "auth" && (
            <div className="auth-container">
              {authMode === "login" ? (
                <Login
                  onLogin={handleLogin}
                  onSwitchMode={() => {
                    setAuthMode("register");
                    setSuccessMessage("");
                  }}
                  onBack={() => setView("landing")}
                  successMessage={successMessage}
                />
              ) : (
                <Register
                  onSuccess={handleRegistrationSuccess}
                  onSwitchMode={() => setAuthMode("login")}
                  onBack={() => setView("landing")}
                />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
