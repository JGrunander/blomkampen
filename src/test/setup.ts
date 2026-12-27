import "@testing-library/jest-dom";

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// The tests check the whole bank, also exercises that wait for a picture in the new style (see src/content/pictureStyle.ts).
localStorage.setItem("blomkampen.qa.wholeBank", "1");
