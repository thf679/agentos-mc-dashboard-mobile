#!/usr/bin/env python3
"""Structural screenshot tool — curl HTML → text-grid representation.

Captures visible components at a given viewport width using box-drawing
characters. No browser required — parses served HTML directly.

Usage:
  python3 scripts/structural-screenshot.py --width 360
  python3 scripts/structural-screenshot.py --width 768 --url http://127.0.0.1:51763/
"""

import argparse, urllib.request, html.parser, sys, os

class DOMScanner(html.parser.HTMLParser):
    """Lightweight DOM parser that extracts visible structural elements."""
    def __init__(self, width=360):
        super().__init__()
        self.width = width
        self.elements = []  # (tag, attrs, text_content)
        self.stack = []
        self.current_text = []
        self.visible_selectors = {
            "nav-tabs", "nav-hamburger", "bottom-nav", "bottom-nav-item",
            "tab-panel", "panel-overview", "panel-agents", "panel-sdlc",
            "panel-tasks", "panel-schedule", "panel-content", "panel-more",
            "card", "card-hd", "sdlc-hero", "sdlc-hero-card",
            "drill-progress-card", "sdlc-subtabs", "sdlc-subtab",
            "sdlc-repo-card", "sdlc-activity-item",
            "compact-toggle", "crew-grid", "agent-card",
            "grid", "sdlc-grid", "nav", "header", "footer",
            "main", "section", "div", "span", "button"
        }

    def handle_starttag(self, tag, attrs):
        attrs_dict = dict(attrs)
        self.stack.append((tag, attrs_dict))
        self.current_text = []
        elem_id = attrs_dict.get("id", "")
        elem_class = attrs_dict.get("class", "")

    def handle_data(self, data):
        text = data.strip()
        if text:
            self.current_text.append(text)

    def handle_endtag(self, tag):
        if self.stack:
            top_tag, attrs = self.stack.pop()
            text = " ".join(self.current_text)[:40]
            elem_id = attrs.get("id", "")
            elem_class = attrs.get("class", "")

            # Only capture structural elements
            if elem_id or any(c in elem_class for c in ["nav", "panel", "card", "hero", "grid", "tab", "toggle", "crew", "agent"]):
                label = ""
                if elem_id:
                    label = f"#{elem_id}"
                elif "nav-tab" in elem_class:
                    label = f"[nav:{text[:12]}]"
                elif "bottom-nav-item" in elem_class:
                    label = f"[bnav:{text[:12]}]"
                elif "sdlc-subtab" in elem_class:
                    label = f"[subt:{text[:12]}]"
                else:
                    label = text[:16] if text else f"<{top_tag}>"

                if label:
                    self.elements.append(label)

    def render(self):
        """Render scanned elements as a text-grid."""
        width = self.width
        border_w = min(width - 4, 76)
        lines = []
        hr = "─" * border_w

        lines.append(f"┌{'─' * (border_w - 2)}┐")
        lines.append(f"│ {'Structural Screenshot':^{border_w - 2}} │")
        lines.append(f"│ {'Viewport: ' + str(width) + 'px':^{border_w - 2}} │")
        lines.append(f"├{hr}┤")

        if not self.elements:
            lines.append(f"│ {'(no structural elements detected)':^{border_w}} │")
        else:
            for elem in self.elements[:40]:  # limit to 40 elements
                label = elem[:border_w - 2]
                lines.append(f"│ {label:<{border_w}} │")

        lines.append(f"└{'─' * (border_w)}┘")
        lines.append(f"\n{len(self.elements)} elements captured at {width}px")
        return "\n".join(lines)


def fetch_html(url):
    """Fetch HTML from URL."""
    req = urllib.request.Request(url, headers={"User-Agent": "Hermes/structural-screenshot"})
    with urllib.request.urlopen(req, timeout=5) as resp:
        return resp.read().decode("utf-8", errors="replace")


def main():
    parser = argparse.ArgumentParser(description="Structural screenshot tool")
    parser.add_argument("--url", default="http://127.0.0.1:51763/", help="Dashboard URL")
    parser.add_argument("--width", type=int, default=360, help="Viewport width in px (360 or 768)")
    args = parser.parse_args()

    try:
        html_content = fetch_html(args.url)
    except Exception as e:
        print(f"┌──────────────────────┐")
        print(f"│ Server unavailable    │")
        print(f"│ {str(e)[:30]:<20} │")
        print(f"└──────────────────────┘")
        print(f"\nError: Could not fetch {args.url} — {e}")
        return

    scanner = DOMScanner(width=args.width)
    scanner.feed(html_content)
    print(scanner.render())


if __name__ == "__main__":
    main()
