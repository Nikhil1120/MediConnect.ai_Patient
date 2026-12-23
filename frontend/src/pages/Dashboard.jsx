import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
    Activity,
    ArrowRight,
    CalendarDays,
    ChevronRight,
    Clock3,
    FileText,
    HeartPulse,
    MessageCircle,
    MessageSquare,
    Plus,
    Search,
    ShieldCheck,
    Sparkles,
    Stethoscope,
} from "lucide-react";

import { logout } from "../redux/features/auth/authSlice";

import {
    setConversations,
    setActiveConversation,
} from "../redux/features/chat/chatSlice";

import {
    getConversations,
    createConversation,
} from "../services/chatService";

import Sidebar from "../components/Layout/Sidebar";
import Navbar from "../components/Layout/Navbar";

function Dashboard() {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const user = useSelector((state) => state.auth.user);

    const conversations = useSelector(
        (state) => state.chat.conversations
    );

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Load conversations
    const loadConversations = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getConversations();

            dispatch(setConversations(data));
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load conversations."
            );
        } finally {
            setLoading(false);
        }
    }, [dispatch]);

    useEffect(() => {
        loadConversations();
    }, [loadConversations]);

    // Create new conversation
    const handleNewChat = async (prompt = "") => {
        try {
            setCreating(true);
            setError("");

            const title = prompt
                ? prompt.slice(0, 80)
                : "New healthcare conversation";

            const conversation = await createConversation(title);

            dispatch(setActiveConversation(conversation));

            navigate(`/chat/${conversation.id}`);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Could not create a conversation. Please try again."
            );
        } finally {
            setCreating(false);
        }
    };

    // Logout
    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
    };

    // Filter conversations
    const filteredConversations = conversations.filter(
        (conversation) =>
            (conversation.title || "")
                .toLowerCase()
                .includes(searchTerm.toLowerCase())
    );

    const firstName = user?.name?.split(" ")[0] || "there";

    // Greeting
    const getGreeting = () => {
        const hour = new Date().getHours();

        if (hour < 12) return "Good morning";
        if (hour < 17) return "Good afternoon";

        return "Good evening";
    };

    return (
        <div className="dashboard-page">

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="dashboard-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Reusable Sidebar */}
            <Sidebar
                user={user}
                activePage="dashboard"
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                onNewChat={handleNewChat}
                onLogout={handleLogout}
                creating={creating}
                navigate={navigate}
            />

            {/* Main */}
            <main className="dashboard-main">

                {/* Reusable Navbar */}
                <Navbar
                    user={user}
                    pageTitle="Dashboard"
                    setSidebarOpen={setSidebarOpen}
                    navigate={navigate}
                />

                <div className="dashboard-content">

                    {/* Welcome */}
                    <section className="welcome-section">
                        <div>
                            <div className="welcome-label">
                                <Sparkles size={15} />
                                YOUR PERSONAL HEALTHCARE ASSISTANT
                            </div>

                            <h1>
                                {getGreeting()}, {firstName}!
                            </h1>

                            <p>
                                Your healthcare journey, made simpler
                                with AI. What would you like to know today?
                            </p>
                        </div>

                        <button
                            className="new-chat-button"
                            onClick={() => handleNewChat()}
                            disabled={creating}
                        >
                            <Plus size={19} />
                            {creating
                                ? "Creating..."
                                : "Start new chat"}
                        </button>
                    </section>

                    {/* Hero */}
                    <section className="dashboard-hero">
                        <div className="hero-content">
                            <div className="hero-badge">
                                <Sparkles size={14} />
                                MEDICONNECT AI
                            </div>

                            <h2>
                                Better health information.
                                <br />
                                Smarter conversations.
                            </h2>

                            <p>
                                Ask questions about hospital services,
                                policies, appointments and healthcare
                                information. Your AI assistant uses
                                available hospital documents to help
                                find relevant answers.
                            </p>

                            <button
                                className="hero-button"
                                onClick={() => handleNewChat()}
                                disabled={creating}
                            >
                                Talk to AI Assistant
                                <ArrowRight size={18} />
                            </button>
                        </div>

                        <div className="hero-visual">
                            <div className="hero-circle hero-circle-one" />
                            <div className="hero-circle hero-circle-two" />

                            <div className="hero-medical-icon">
                                <HeartPulse
                                    size={76}
                                    strokeWidth={1.4}
                                />
                            </div>

                            <div className="hero-floating-card">
                                <div className="floating-icon">
                                    <ShieldCheck size={19} />
                                </div>

                                <div>
                                    <strong>Trusted information</strong>
                                    <span>Document-based answers</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Quick actions */}
                    <section className="quick-section">
                        <div className="section-heading">
                            <div>
                                <h2>How can we help you?</h2>
                                <p>
                                    Choose a topic to start your
                                    conversation.
                                </p>
                            </div>
                        </div>

                        <div className="quick-grid">

                            <button
                                className="quick-card"
                                onClick={() =>
                                    handleNewChat(
                                        "Tell me about hospital services"
                                    )
                                }
                                disabled={creating}
                            >
                                <div className="quick-icon quick-icon-teal">
                                    <Stethoscope size={22} />
                                </div>

                                <h3>Hospital Services</h3>

                                <p>
                                    Explore departments and available services.
                                </p>

                                <ArrowRight
                                    className="quick-arrow"
                                    size={18}
                                />
                            </button>

                            <button
                                className="quick-card"
                                onClick={() =>
                                    handleNewChat(
                                        "How can I get appointment information?"
                                    )
                                }
                                disabled={creating}
                            >
                                <div className="quick-icon quick-icon-blue">
                                    <CalendarDays size={22} />
                                </div>

                                <h3>Appointments</h3>

                                <p>
                                    Find information about booking appointments.
                                </p>

                                <ArrowRight
                                    className="quick-arrow"
                                    size={18}
                                />
                            </button>

                            <button
                                className="quick-card"
                                onClick={() =>
                                    handleNewChat(
                                        "Explain hospital billing and insurance policies"
                                    )
                                }
                                disabled={creating}
                            >
                                <div className="quick-icon quick-icon-purple">
                                    <FileText size={22} />
                                </div>

                                <h3>Billing & Insurance</h3>

                                <p>
                                    Understand billing and insurance information.
                                </p>

                                <ArrowRight
                                    className="quick-arrow"
                                    size={18}
                                />
                            </button>

                            <button
                                className="quick-card"
                                onClick={() =>
                                    handleNewChat(
                                        "What are the hospital visiting hours?"
                                    )
                                }
                                disabled={creating}
                            >
                                <div className="quick-icon quick-icon-orange">
                                    <Clock3 size={22} />
                                </div>

                                <h3>Visiting Information</h3>

                                <p>
                                    Learn about visiting hours and hospital rules.
                                </p>

                                <ArrowRight
                                    className="quick-arrow"
                                    size={18}
                                />
                            </button>

                        </div>
                    </section>

                    {/* Recent conversations */}
                    <section
                        className="recent-section"
                        id="recent-conversations"
                    >
                        <div className="section-heading recent-heading">
                            <div>
                                <h2>Recent conversations</h2>
                                <p>Continue where you left off.</p>
                            </div>

                            <div className="conversation-search">
                                <Search size={17} />

                                <input
                                    type="text"
                                    placeholder="Search conversations"
                                    value={searchTerm}
                                    onChange={(event) =>
                                        setSearchTerm(event.target.value)
                                    }
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="dashboard-error">
                                {error}
                            </div>
                        )}

                        {loading ? (
                            <div className="conversation-empty">
                                <Activity size={25} />
                                <p>
                                    Loading your conversations...
                                </p>
                            </div>
                        ) : filteredConversations.length > 0 ? (
                            <div className="conversation-list">

                                {filteredConversations
                                    .slice(0, 6)
                                    .map((conversation) => (
                                        <button
                                            className="conversation-item"
                                            key={conversation.id}
                                            onClick={() =>
                                                navigate(
                                                    `/chat/${conversation.id}`
                                                )
                                            }
                                        >
                                            <div className="conversation-icon">
                                                <MessageCircle size={20} />
                                            </div>

                                            <div className="conversation-details">
                                                <strong>
                                                    {conversation.title ||
                                                        "Healthcare conversation"}
                                                </strong>

                                                <span>
                                                    {conversation.updated_at
                                                        ? new Date(
                                                            conversation.updated_at
                                                        ).toLocaleString()
                                                        : "Conversation"}
                                                </span>
                                            </div>

                                            <ChevronRight
                                                size={19}
                                                className="conversation-chevron"
                                            />
                                        </button>
                                    ))}

                            </div>
                        ) : (
                            <div className="conversation-empty">
                                <div className="empty-icon">
                                    <MessageSquare size={25} />
                                </div>

                                <h3>
                                    {searchTerm
                                        ? "No matching conversations"
                                        : "No conversations yet"}
                                </h3>

                                <p>
                                    {searchTerm
                                        ? "Try a different search term."
                                        : "Start a conversation with your healthcare AI assistant."}
                                </p>

                                {!searchTerm && (
                                    <button
                                        className="empty-start-button"
                                        onClick={() => handleNewChat()}
                                        disabled={creating}
                                    >
                                        <Plus size={17} />
                                        Start a conversation
                                    </button>
                                )}
                            </div>
                        )}
                    </section>

                    {/* Footer */}
                    <footer className="dashboard-footer">
                        <span>© 2026 MediConnect AI</span>

                        <span>
                            <ShieldCheck size={14} />
                            Healthcare information assistant
                        </span>
                    </footer>

                </div>
            </main>
        </div>
    );
}

export default Dashboard;