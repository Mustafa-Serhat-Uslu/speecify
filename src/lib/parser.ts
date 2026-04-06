/**
 * List of HTML tags that we want to ignore when finding the top level readable elements
 * These elements should not be chosen while rendering the hover player
 */
const IGNORE_LIST = [
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "BUTTON",
  "LABEL",
  "SPAN",
  "IMG",
  "PRE",
  "SCRIPT",
];

/**
 *  **TBD:**
 *  Implement a function that returns all the top level readable elements on the page, keeping in mind the ignore list.
 *  Start Parsing inside the body element of the HTMLPage.
 *  A top level readable element is defined as follows:
 *      1. The text node contained in the element should not be empty
 *      2. The element should not be in the ignore list (also referred as the block list)
 *      3. The element should not be a child of another element that has only one child.
 *            For example: <div><blockquote>Some text here</blockquote></div>. div is the top level readable element and not blockquote
 *      4. A top level readable element should not contain another top level readable element.
 *            For example: Consider the following HTML document:
 *            <body>
 *              <div id="root"></div>
 *              <div id="content-1">
 *                <article>
 *                  <header>
 *                    <h1 id="title">An Interesting HTML Document</h1>
 *                    <span>
 *                      <address id="test">John Doe</address>
 *                    </span>
 *                  </header>
 *                  <section></section>
 *                </article>
 *              </div>
 *            </body>;
 *            In this case, #content-1 should not be considered as a top level readable element.
 */
export function getTopLevelReadableElementsOnPage(): HTMLElement[] {
  const topLevelElements: Element[] = [];

  // Helper function to check if an element has any non-whitespace text content
  function hasReadableTextContent(element: Element): boolean {
    return element.textContent && element.textContent.trim().length > 0;
  }

  // Helper function to check if an element is the only child of its parent
  function isOnlyChild(element: Element): boolean {
    return element.parentElement && element.parentElement.children.length === 1;
  }

  // Helper function to determine if an element contains another top-level readable element
  function containsTopLevelReadableElement(element: Element): boolean {
    return Array.from(element.children).some((child: Element) =>
      topLevelElements.includes(child),
    );
  }

  // Helper function to check if an element should be ignored
  function isIgnoredElement(element: Element): boolean {
    return IGNORE_LIST.includes(element.tagName);
  }

  // Recursively traverse the DOM tree starting from body
  function traverse(element: Element) {
    for (let child of element.children) {
      // Check if the child is not in the ignore list, has readable text,
      // is not the only child of its parent, and does not contain another top-level readable element
      if (
        !isIgnoredElement(child) &&
        hasReadableTextContent(child) &&
        !isOnlyChild(child) &&
        !containsTopLevelReadableElement(child)
      ) {
        topLevelElements.push(child);
      } else {
        // Continue traversal if the current element is not top level readable
        traverse(child);
      }
    }
  }

  traverse(document.body);

  return topLevelElements as HTMLElement[];
}
