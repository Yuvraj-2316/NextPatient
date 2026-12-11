import { useLayoutEffect } from "react";

// Loads a page's stylesheets only while that page is on screen, and sets the
// <body> class its HTML version used (admin-body, login-body, ...).
// The CSS files were written per page (the home page and the dashboards style
// <body>, headings and buttons differently), so loading them all at once would
// make the pages clash. Pass a list defined outside the component so it keeps
// the same identity between renders.
export default function usePageStyles(cssList, bodyClass = "") {
    useLayoutEffect(() => {
        const styleTags = cssList.map((css) => {
            const tag = document.createElement("style");
            tag.textContent = css;
            document.head.appendChild(tag);
            return tag;
        });
        document.body.className = bodyClass;

        // Runs when the page is left: remove its styles and body class
        return () => {
            styleTags.forEach((tag) => tag.remove());
            document.body.className = "";
        };
    }, [cssList, bodyClass]);
}