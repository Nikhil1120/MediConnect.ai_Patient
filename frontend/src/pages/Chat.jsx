
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
    ArrowLeft,
    ArrowUp,
    Bot,
    FileText,
    HeartPulse,
    LoaderCircle,
    MessageCircle,
    Plus,
    ShieldCheck,
    Sparkles,
    UserRound,
} from "lucide-react";

import {
    setMessages,
    setActiveConversation,
} from "../redux/features/chat/chatSlice";

import {
    getMessages,
    sendRagMessage,
} from "../services/chatService";

function Chat() {
    const { conversationId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const messages = useSelector((state) => state.chat.messages);
    const user = useSelector((state) => state.auth.user);

    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [error, setError] = useState("");

    const bottomRef = useRef(null);
    const textareaRef = useRef(null);

    const scrollToBottom = useCallback(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, []);

    // Load existing conversation messages
    useEffect(() => {
        let cancelled = false;

        const loadChatHistory = async () => {
            try {
                setHistoryLoading(true);
                setError("");

                const data = await getMessages(conversationId);

                if (!cancelled) {
                    dispatch(
                        setActiveConversation({
                            id: Number(conversationId),
                        })
                    );

                    dispatch(setMessages(data));
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.detail ||
                        "Unable to load conversation history."
                    );
                }
            } finally {
                if (!cancelled) {
                    setHistoryLoading(false);
                }
            }
        };

        loadChatHistory();

        return () => {
            cancelled = true;
        };
    }, [conversationId, dispatch]);

    // Automatically scroll to latest message
    useEffect(() => {
        scrollToBottom();
    }, [messages, loading, scrollToBottom]);

    // Send patient question to RAG API
    const handleSendMessage = async (event) => {
        event?.preventDefault();

        const question = input.trim();

        if (!question || loading || historyLoading) return;

        const previousMessages = messages;

        const optimisticMessage = {
            id: `temp-${Date.now()}`,
            role: "user",
            content: question,
            created_at: new Date().toISOString(),
        };

        // Immediately display the patient's question
        dispatch(
            setMessages([
                ...previousMessages,
                optimisticMessage,
            ])
        );

        setInput("");
        setError("");
        setLoading(true);

        try {
            const response = await sendRagMessage(
                conversationId,
                question
            );

            // Replace temporary message with saved backend messages
            const userMessage = {
                ...response.user_message,
                role: "user",
                content: response.user_message?.content || question,
            };

            const aiMessage = {
                ...response.ai_response,
                role: "assistant",
            };

            dispatch(
                setMessages([
                    ...previousMessages,
                    userMessage,
                    aiMessage,
                ])
            );

        } catch (err) {
            // Restore previous messages if request fails
            dispatch(setMessages(previousMessages));
            setInput(question);

            setError(
                err.response?.data?.detail ||
                "Something went wrong while generating the AI response."
            );
        } finally {
            setLoading(false);
            textareaRef.current?.focus();
        }
    };

    const handleKeyDown = (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            handleSendMessage();
        }
    };

    const handleSuggestion = (question) => {
        setInput(question);
        textareaRef.current?.focus();
    };

    const formatTime = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const hasMessages = messages.length > 0;

    return (
        <div className="chat-page">

            {/* Sidebar */}
            <aside className="chat-sidebar">
                <div className="chat-brand">
                    <button
                        type="button"
                        className="chat-brand-link"
                        onClick={() => navigate("/dashboard")}
                    >
                        <div className="chat-brand-icon">
                            <HeartPulse size={23} />
                        </div>

                        <div>
                            <h2>MediConnect</h2>
                            <span>AI HEALTHCARE</span>
                        </div>
                    </button>
                </div>

                <button
                    type="button"
                    className="chat-new-button"
                    onClick={() => navigate("/dashboard")}
                >
                    <Plus size={18} />
                    New conversation
                </button>

                <div className="chat-sidebar-label">
                    CURRENT SESSION
                </div>

                <div className="chat-session-item">
                    <MessageCircle size={18} />
                    <span>Healthcare conversation</span>
                </div>

                <div className="chat-sidebar-bottom">
                    <div className="chat-security-card">
                        <ShieldCheck size={21} />
                        <strong>Your information matters</strong>
                        <p>
                            Responses are based on available hospital information.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="chat-back-button"
                        onClick={() => navigate("/dashboard")}
                    >
                        <ArrowLeft size={17} />
                        Back to dashboard
                    </button>
                </div>
            </aside>

            {/* Main Chat */}
            <main className="chat-main">

                {/* Header */}
                <header className="chat-header">

                    <div className="chat-header-left">
                        <div className="chat-header-icon">
                            <Bot size={22} />
                        </div>

                        <div>
                            <h3>MediConnect AI Assistant</h3>
                            <span>
                                <span className="chat-online-dot" />
                                AI assistant
                            </span>
                        </div>
                    </div>

                    <div className="chat-header-right">
                        <span className="chat-session-badge">
                            <ShieldCheck size={14} />
                            RAG Enabled
                        </span>

                        <div className="chat-user-avatar">
                            {(user?.name || "P").charAt(0).toUpperCase()}
                        </div>
                    </div>

                </header>

                {/* Messages */}
                <section className="chat-content">

                    {historyLoading ? (

                        <div className="chat-loading-screen">
                            <LoaderCircle
                                className="spin-icon"
                                size={28}
                            />
                            <p>Loading your conversation...</p>
                        </div>

                    ) : !hasMessages ? (

                        <div className="chat-welcome">

                            <div className="chat-welcome-icon">
                                <Sparkles size={32} />
                            </div>

                            <span className="chat-welcome-label">
                                YOUR HEALTHCARE AI ASSISTANT
                            </span>

                            <h1>
                                Hello
                                {user?.name
                                    ? `, ${user.name.split(" ")[0]}`
                                    : ""}!
                                <br />
                                How can I help you today?
                            </h1>

                            <p>
                                Ask questions about hospital services,
                                appointments, visiting hours, billing
                                and healthcare policies.
                            </p>

                            <div className="chat-suggestions">

                                <button
                                    onClick={() =>
                                        handleSuggestion(
                                            "What hospital services are available?"
                                        )
                                    }
                                >
                                    <FileText size={18} />
                                    <span>
                                        <strong>Hospital services</strong>
                                        <small>Explore available facilities</small>
                                    </span>
                                </button>

                                <button
                                    onClick={() =>
                                        handleSuggestion(
                                            "What are the hospital visiting hours?"
                                        )
                                    }
                                >
                                    <MessageCircle size={18} />
                                    <span>
                                        <strong>Visiting hours</strong>
                                        <small>Understand hospital timings</small>
                                    </span>
                                </button>

                                <button
                                    onClick={() =>
                                        handleSuggestion(
                                            "How can I get appointment information?"
                                        )
                                    }
                                >
                                    <UserRound size={18} />
                                    <span>
                                        <strong>Appointments</strong>
                                        <small>Find appointment information</small>
                                    </span>
                                </button>

                                <button
                                    onClick={() =>
                                        handleSuggestion(
                                            "Explain the hospital billing and insurance policies."
                                        )
                                    }
                                >
                                    <ShieldCheck size={18} />
                                    <span>
                                        <strong>Billing and insurance</strong>
                                        <small>Learn about hospital policies</small>
                                    </span>
                                </button>

                            </div>
                        </div>

                    ) : (

                        <div className="chat-messages">

                            {messages.map((message, index) => {

                                const isUser = message.role === "user";

                                return (
                                    <div
                                        key={
                                            message.id ||
                                            `${message.role}-${index}`
                                        }
                                        className={`chat-message-row ${isUser
                                                ? "user-message-row"
                                                : "ai-message-row"
                                            }`}
                                    >

                                        {/* User and AI avatars */}
                                        <div
                                            className={`message-avatar ${isUser
                                                    ? "user-message-avatar"
                                                    : "ai-message-avatar"
                                                }`}
                                        >
                                            {isUser ? (
                                                <UserRound size={18} />
                                            ) : (
                                                <Bot size={19} />
                                            )}
                                        </div>

                                        <div className="message-body">

                                            <div className="message-heading">
                                                <strong>
                                                    {isUser
                                                        ? "You"
                                                        : "MediConnect AI"}
                                                </strong>

                                                <span>
                                                    {formatTime(
                                                        message.created_at
                                                    )}
                                                </span>
                                            </div>

                                            <div
                                                className={`message-bubble ${isUser
                                                        ? "user-bubble"
                                                        : "ai-bubble"
                                                    }`}
                                            >
                                                {message.content}
                                            </div>

                                        </div>
                                    </div>
                                );
                            })}

                            {/* AI typing indicator */}
                            {loading && (
                                <div className="chat-message-row ai-message-row">

                                    <div className="message-avatar ai-message-avatar">
                                        <Bot size={19} />
                                    </div>

                                    <div className="message-body">

                                        <div className="message-heading">
                                            <strong>MediConnect AI</strong>
                                        </div>

                                        <div className="typing-indicator">
                                            <span />
                                            <span />
                                            <span />
                                            <small>Generating answer...</small>
                                        </div>

                                    </div>
                                </div>
                            )}

                            <div ref={bottomRef} />

                        </div>
                    )}

                </section>

                {/* Error */}
                {error && (
                    <div className="chat-error">
                        {error}
                    </div>
                )}

                {/* Input */}
                <footer className="chat-input-area">

                    <form
                        className="chat-input-form"
                        onSubmit={handleSendMessage}
                    >

                        <textarea
                            ref={textareaRef}
                            value={input}
                            onChange={(event) =>
                                setInput(event.target.value)
                            }
                            onKeyDown={handleKeyDown}
                            placeholder="Ask anything about hospital services, policies..."
                            rows={1}
                            disabled={loading || historyLoading}
                        />

                        <button
                            type="submit"
                            className="chat-send-button"
                            disabled={
                                !input.trim() ||
                                loading ||
                                historyLoading
                            }
                            aria-label="Send message"
                        >
                            {loading ? (
                                <LoaderCircle
                                    className="spin-icon"
                                    size={20}
                                />
                            ) : (
                                <ArrowUp size={21} />
                            )}
                        </button>

                    </form>

                    <div className="chat-input-footer">
                        <span>
                            Press Enter to send · Shift + Enter for a new line
                        </span>

                        <span>
                            <ShieldCheck size={13} />
                            General healthcare information only
                        </span>
                    </div>

                    <p className="chat-disclaimer">
                        MediConnect AI can make mistakes. It does not provide
                        medical diagnoses or replace professional medical advice.
                        For emergencies, contact local emergency services.
                    </p>

                </footer>

            </main>
        </div>
    );
}

export default Chat;
