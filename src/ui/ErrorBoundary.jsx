// A calm message instead of a blank screen if anything on a page fails to render.
import { Component } from "react";
import { House, TriangleAlert } from "lucide-react";
import { BigAction, Notice, IconTile } from "./kit.jsx";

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
      <div className="screen narrow">
        <div className="panel errbox">
          <IconTile icon={TriangleAlert} tone="warn" size="lg" />
          <h2>This page could not be shown</h2>
          <Notice>The link may be incomplete. Results saved on this phone are safe.</Notice>
          <BigAction icon={House} href="#/">Go to the start</BigAction>
        </div>
      </div>
    );
  }
}
