import {
    ChevronRight,
    Menu,
    UserRound,
} from "lucide-react";

function Navbar({
    user,
    pageTitle = "Dashboard",
    setSidebarOpen,
    navigate,
}) {
    const firstName = user?.name?.split(" ")[0] || "P";

    return (
        <header className="dashboard-topbar">
            {/* Mobile menu */}
            <button
                type="button"
                className="mobile-menu-button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
            >
                <Menu size={22} />
            </button>

            {/* Breadcrumb */}
            <div className="topbar-breadcrumb">
                Workspace
                <ChevronRight size={15} />
                <strong>{pageTitle}</strong>
            </div>

            {/* Right section */}
            <div className="topbar-right">
                <div className="topbar-status">
                    <span className="status-dot" />
                    AI Assistant available
                </div>

                <button
                    type="button"
                    className="topbar-avatar"
                    onClick={() => navigate("/profile")}
                    title="View profile"
                    aria-label="Open profile"
                >
                    {user?.name
                        ? firstName.charAt(0).toUpperCase()
                        : <UserRound size={19} />}
                </button>
            </div>
        </header>
    );
}

export default Navbar;