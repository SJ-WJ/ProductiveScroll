import { describe, expect, test } from "vitest";
import { parseLink } from "./parseLink";

describe("parseLink", () => {
  test("recognises the main sources", () => {
    expect(parseLink("https://www.youtube.com/watch?v=abc")?.source).toBe("youtube");
    expect(parseLink("https://youtu.be/abc")?.source).toBe("youtube");
    expect(parseLink("https://www.tiktok.com/@user/video/1")?.source).toBe("tiktok");
    expect(parseLink("https://twitter.com/user/status/1")?.source).toBe("x");
    expect(parseLink("https://old.reddit.com/r/urbanplanning")?.source).toBe("reddit");
    expect(parseLink("https://citynotes.substack.com/p/winter")?.source).toBe("substack");
  });

  test("treats any other site as web", () => {
    expect(parseLink("https://slowcities.net/post")).toEqual({
      url: "https://slowcities.net/post",
      host: "slowcities.net",
      source: "web",
    });
  });

  test("adds https when it's missing and trims spaces", () => {
    expect(parseLink("  youtube.com/watch?v=abc ")?.url).toBe("https://youtube.com/watch?v=abc");
  });

  test("does not match look-alike domains", () => {
    expect(parseLink("https://notyoutube.com/video")?.source).toBe("web");
  });

  test("rejects text that isn't a link", () => {
    expect(parseLink("")).toBeNull();
    expect(parseLink("hello world")).toBeNull();
    expect(parseLink("localhost")).toBeNull();
  });
});