import React from "react";

/**
 * Gets bounding boxes for an element. This is implemented for you
 */
export function getElementBounds(elem: HTMLElement) {
  const bounds = elem.getBoundingClientRect();
  const top = bounds.top + window.scrollY;
  const left = bounds.left + window.scrollX;

  return {
    x: left,
    y: top,
    top,
    left,
    width: bounds.width,
    height: bounds.height,
  };
}

/**
 * **TBD:** Implement a function that checks if a point is inside an element
 */
export function isPointInsideElement(
  coordinate: { x: number; y: number },
  element: HTMLElement,
): boolean {
  const { x, y, width, height } = getElementBounds(element);
  return (
    coordinate.x >= x &&
    coordinate.x <= x + width &&
    coordinate.y >= y &&
    coordinate.y <= y + height
  );
}

/**
 * **TBD:** Implement a function that returns the height of the first line of text in an element
 */
export function getLineHeightOfFirstLine(element: HTMLElement): number {
  // A helper function to get the first text node in the element
  const getFirstTextNode = (el: HTMLElement): Node | null => {
    // Traverse child nodes to find the first text node
    for (const child of el.childNodes) {
      if (child.nodeType === Node.TEXT_NODE && child.textContent?.trim()) {
        return child;
      }
      // If child is an element node, recurse into it
      if (child.nodeType === Node.ELEMENT_NODE) {
        const foundNode = getFirstTextNode(child as HTMLElement);
        if (foundNode) {
          return foundNode;
        }
      }
    }
    return null;
  };

  // Find the first text node
  const firstTextNode = getFirstTextNode(element);

  // If no text node found, return 0 or an appropriate value
  if (!firstTextNode) return 0;

  // Get the computed styles of the parent element of the first text node
  const computedStyle = getComputedStyle(firstTextNode.parentElement!);

  // Calculate line height and font size
  const fontSize = parseFloat(computedStyle.fontSize);
  const lineHeight = parseFloat(computedStyle.lineHeight);

  // If lineHeight is 'normal' or non-numeric, calculate a fallback based on the font size
  if (isNaN(lineHeight) || computedStyle.lineHeight === "normal") {
    return fontSize * 1.2; // 1.2 is a typical fallback factor for 'normal' line-height
  }
  return lineHeight;
}

export type HoveredElementInfo = {
  element: HTMLElement;
  top: number;
  left: number;
  heightOfFirstLine: number;
};

/**
 * **TBD:** Implement a React hook to be used to help to render hover player
 */
export function useHoveredParagraphCoordinate(
  parsedElements: HTMLElement[],
): HoveredElementInfo | null {
  const [hoveredInfo, setHoveredInfo] =
    React.useState<HoveredElementInfo | null>(null);

  React.useEffect(() => {
    function handleMouseMove(event: MouseEvent) {
      const { clientX, clientY } = event;
      let foundElementInfo: HoveredElementInfo | null = null;

      for (const element of parsedElements) {
        if (isPointInsideElement({ x: clientX, y: clientY }, element)) {
          const bounds = getElementBounds(element);
          const heightOfFirstLine = getLineHeightOfFirstLine(element);

          foundElementInfo = {
            element,
            top: bounds.top,
            left: bounds.left,
            heightOfFirstLine,
          };
          break;
        }
      }

      setHoveredInfo(foundElementInfo);
    }

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [parsedElements]);

  return hoveredInfo;
}
