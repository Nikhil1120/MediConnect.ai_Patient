
import { HeartPulse, ShieldCheck, MessageCircleHeart } from "lucide-react";

function AuthLayout({ title, subtitle, children, footer }) {
    return (
        <main className="auth-page">
            <section className="auth-brand-panel">
                <div className="brand-logo">
                    <span className="brand-icon">
                        <HeartPulse size={25} />
                    </span>
                    <span>MediConnect <strong>AI</strong></span>
                </div>

                <div className="brand-content">
                    <span className="eyebrow">YOUR HEALTHCARE COMPANION</span>
                    <h1>Better healthcare information starts here.</h1>
                    <p>
                        Connect with trusted hospital information and get clear,
                        AI-powered assistance whenever you need it.
                    </p>

                    <div className="brand-features">
                        <div>
                            <span className="feature-icon"><MessageCircleHeart /></span>
                            <div>
                                <strong>AI-powered assistance</strong>
                                <small>Get answers from available hospital documents.</small>
                            </div>
                        </div>

                        <div>
                            <span className="feature-icon"><ShieldCheck /></span>
                            <div>
                                <strong>Privacy-conscious access</strong>
                                <small>Your account is protected by authentication.</small>
                            </div>
                        </div>
                    </div>
                </div>

                <p className="brand-copyright">
                    © 2026 MediConnect AI. Healthcare information assistant.
                </p>
            </section>

            <section className="auth-form-panel">
                <div className="auth-form-wrapper">
                    <div className="mobile-brand">
                        <HeartPulse size={26} />
                        <strong>MediConnect AI</strong>
                    </div>

                    <div className="auth-heading">
                        <span className="eyebrow">WELCOME TO MEDICONNECT</span>
                        <h2>{title}</h2>
                        <p>{subtitle}</p>
                    </div>

                    {children}
                    {footer}
                </div>
            </section>
        </main>
    );
}

export default AuthLayout;
