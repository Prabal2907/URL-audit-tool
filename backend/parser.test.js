import { parseHtml } from "./parser.js";

describe("Audit Parser Logic (`parseHtml`)", () => {
  // Test Case 1: Happy Path
  test("1. Happy Path: Extracts metrics correctly from valid HTML", () => {
    const validHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Test Page Title</title>
          <meta name="description" content="This is a test page description for SEO testing.">
        </head>
        <body>
          <h1>Main Heading</h1>
          <p>Hello world, this is a test page body context.</p>
          <img src="logo.png" alt="Company Logo" />
          <img src="banner.png" alt="" />
          <img src="icon.png" />
        </body>
      </html>
    `;

    const result = parseHtml(validHtml);

    expect(result.title).toBe("Test Page Title");
    expect(result.metaDescription).toBe(
      "This is a test page description for SEO testing.",
    );
    expect(result.h1Count).toBe(1);
    expect(result.imagesMissingAlt).toBe(2); // One empty string alt, one missing alt attribute
    expect(result.wordCount).toBe(10); // "Main Heading Hello world, this is a test page body context."
  });

  // Test Case 2: Failure/Edge Case - Missing or Empty HTML Tags
  test("2. Failure Case: Gracefully handles HTML missing title, meta description, and headings", () => {
    const missingTagsHtml = `
      <!DOCTYPE html>
      <html>
        <head></head>
        <body>
          <p>Minimal content without headers or SEO meta tags.</p>
        </body>
      </html>
    `;

    const result = parseHtml(missingTagsHtml);

    expect(result.title).toBe("No title tag found");
    expect(result.metaDescription).toBe("No meta description found");
    expect(result.h1Count).toBe(0);
    expect(result.imagesMissingAlt).toBe(0);
    expect(result.wordCount).toBe(7);
  });

  // Test Case 3: Failure/Edge Case - Invalid Input Types & Script Tag Noise
  test("3. Failure Case: Rejects non-string inputs and ignores script/style content in word count", () => {
    // Sub-test A: Invalid type handling
    expect(() => parseHtml(null)).toThrow(
      "Invalid HTML input: expected a string.",
    );
    expect(() => parseHtml(12345)).toThrow(
      "Invalid HTML input: expected a string.",
    );

    // Sub-test B: Script/Style scrubbing
    const htmlWithScripts = `
      <html>
        <head>
          <title>Script Test</title>
          <style> body { color: red; font-size: 16px; } </style>
        </head>
        <body>
          <h1>Title</h1>
          <script>
            const secretData = "ignore these words in count";
          </script>
          <p>Visible body text.</p>
        </body>
      </html>
    `;

    const result = parseHtml(htmlWithScripts);
    expect(result.wordCount).toBe(4); // Only counts "Title Visible body text."
  });
});
