import { Component, type ErrorInfo, type ReactNode } from "react";

interface State {
  error: Error | null;
}

/**
 * Last-resort boundary: instead of React unmounting everything (a blank white
 * page), show what went wrong and offer a reload / reset. Deliberately free of
 * app contexts (i18n, router, theme) because any of those may be what crashed.
 */
export class AppErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[app] render crash:", error, info.componentStack);
  }

  private reset = () => {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith("botan.") || k.startsWith("sb-"))
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      /* storage unavailable */
    }
    window.location.href = "/";
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div
        role="alert"
        style={{
          minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
          padding: 24, fontFamily: "system-ui, sans-serif", background: "#f8f9fb", color: "#1a2b4c",
        }}
      >
        <div style={{ maxWidth: 420, textAlign: "center" }}>
          <h1 style={{ fontSize: 20, margin: "0 0 8px" }}>Cilad ayaa dhacday</h1>
          <p style={{ fontSize: 14, color: "#5b6475", margin: "0 0 16px" }}>
            Bogga lama soo bandhigi karo. Isku day mar kale. / Something went wrong.
          </p>
          <pre
            style={{
              textAlign: "left", whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: 12,
              background: "#fff", border: "1px solid #e3e6ec", borderRadius: 8, padding: 12, margin: "0 0 16px",
            }}
          >
            {error.name}: {error.message}
          </pre>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              onClick={() => window.location.reload()}
              style={{ padding: "10px 16px", borderRadius: 8, border: 0, background: "#1a2b4c", color: "#fff" }}
            >
              Dib u cusbooneysii
            </button>
            <button
              onClick={this.reset}
              style={{ padding: "10px 16px", borderRadius: 8, border: "1px solid #c9ced8", background: "#fff", color: "#1a2b4c" }}
            >
              Nadiifi oo bilow
            </button>
          </div>
        </div>
      </div>
    );
  }
}
