// A calm message instead of a blank screen if anything on a page fails to render.
import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.warn("ShrutiSmriti page error:", error?.message);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="panel" style={{ maxWidth: 680 }}>
        <h2>This page could not be shown</h2>
        <p>The link may be incomplete. Results saved on this phone are safe.</p>
        <a className="btn" href="#/">Go to the start</a>
      </div>
    );
  }
}
