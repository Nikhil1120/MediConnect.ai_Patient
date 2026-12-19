import {
    Activity,
    CalendarDays,
    FileText,
    HeartPulse,
    LayoutDashboard,
    LogOut,
    MessageCircle,
    MessageSquare,
    ShieldCheck,
    Stethoscope,
    UserRound,
    X,

} from "lucide-react";

function Sidebar({
    user,
    activePage = "dashboard",
    sidebarOpen,
    setSidebarOpen,
    onNewChat,
    onLogout,
    creating,
    navigate,
}) {
    const firstName = user?.name?.split(" ")[0] || "P";

    const handleNavigation = (path) => {
        navigate(path);
        setSidebarOpen(false);
    };

    return (
        <aside
            className={`dashboard-sidebar ${sidebarOpen ? "sidebar-open" : ""
                }`}
        >
            {/* Brand */}
            <div className="dashboard-brand">
                <button
                    type="button"
                    className="dashboard-brand-link"
                    onClick={() => handleNavigation("/dashboard")}
                >
                    <div className="dashboard-brand-icon">
                        <HeartPulse size={25} />
                    </div>

                    <div>
                        <h2>MediConnect</h2>
                        <span>AI HEALTHCARE</span>
                    </div>
                </button>

                <button
                    type="button"
                    className="sidebar-close"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close sidebar"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Workspace */}
            <div className="sidebar-section-label">
                WORKSPACE
            </div>

            <nav className="sidebar-navigation">
                <button
                    type="button"
                    className={`sidebar-link ${activePage === "dashboard" ? "active" : ""
                        }`}
                    onClick={() => handleNavigation("/dashboard")}
                >
                    <LayoutDashboard size={19} />
                    <span>Dashboard</span>
                </button>

                <button
                    type="button"
                    className="sidebar-link"
                    onClick={onNewChat}
                    disabled={creating}
                >
                    <MessageCircle size={19} />
                    <span>AI Assistant</span>
                </button>

                <button
                    type="button"
                    className="sidebar-link"
                    onClick={() => {
                        if (activePage !== "dashboard") {
                            navigate("/dashboard");
                        }

                        setSidebarOpen(false);

                        setTimeout(() => {
                            document
                                .getElementById("recent-conversations")
                                ?.scrollIntoView({
                                    behavior: "smooth",
                                });
                        }, 100);
                    }}
                >
                    <MessageSquare size={19} />
                    <span>Conversations</span>
                </button>

                <button
                    type="button"
                    className={`sidebar-link ${activePage === "profile" ? "active" : ""
                        }`}
                    onClick={() => handleNavigation("/profile")}
                >
                    <UserRound size={19} />
                    <span>My Profile</span>
                </button>
            </nav>

            {/* Healthcare */}
            <div className="sidebar-section-label sidebar-tools-label">
                HEALTHCARE
            </div>

            <nav className="sidebar-navigation">
                <button
                    type="button"
                    className="sidebar-link"
                    onClick={() =>
                        onNewChat("Tell me about hospital services")
                    }
                    disabled={creating}
                >
                    <Stethoscope size={19} />
                    <span>Hospital Services</span>
                </button>

                <button
                    type="button"
                    className="sidebar-link"
                    onClick={() =>
                        onNewChat("Explain appointment information")
                    }
                    disabled={creating}
                >
                    <CalendarDays size={19} />
                    <span>Appointments</span>
                </button>

                <button
                    type="button"
                    className="sidebar-link"
                    onClick={() =>
                        onNewChat("Explain hospital policies")
                    }
                    disabled={creating}
                >
                    <FileText size={19} />
                    <span>Health Documents</span>
                </button>
            </nav>

            {/* Bottom */}
            <div className="sidebar-bottom">
                <div className="sidebar-help-card">
                    <div className="help-icon">
                        <ShieldCheck size={20} />
                    </div>

                    <h4>Your health information matters</h4>

                    <p>
                        Get information from your hospital's uploaded
                        documents.
                    </p>
                </div>

                <button
                    type="button"
                    className="sidebar-link logout-link"
                    onClick={onLogout}
                >
                    <LogOut size={19} />
                    <span>Sign out</span>
                </button>

                {/* User information */}
                <button
                    type="button"
                    className="sidebar-user"
                    onClick={() => handleNavigation("/profile")}
                    title="View profile"
                >
                    <div className="user-avatar">
                        {firstName.charAt(0).toUpperCase()}
                    </div>

                    <div className="sidebar-user-info">
                        <strong>{user?.name || "Patient"}</strong>
                        <span>{user?.email || "Patient account"}</span>
                    </div>
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;