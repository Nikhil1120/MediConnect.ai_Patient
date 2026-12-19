
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

import { logout } from "../../redux/features/auth/authSlice";

import "./Layout.css";

function DashboardLayout({ children }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const user = useSelector((state) => state.auth.user);

    const pageTitles = {
        "/dashboard": "Dashboard",
        "/profile": "My Profile",
    };

    const title = pageTitles[location.pathname] || "MediConnect AI";

    const handleLogout = () => {
        dispatch(logout());
        localStorage.removeItem("token");
        navigate("/login");
    };

    return (
        <div className="dashboard-layout">
            <Sidebar onLogout={handleLogout} />

            <div className="dashboard-main">
                <Navbar
                    title={title}
                    userName={user?.name || "Patient"}
                />

                <main className="dashboard-content">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default DashboardLayout;
