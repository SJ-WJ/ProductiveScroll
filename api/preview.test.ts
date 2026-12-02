import { expect, test } from "vitest";
import { tweetText } from "./preview.ts";

// What X's oEmbed endpoint returns in "html" for a tweet (shortened)
const embed =
  '<blockquote class="twitter-tweet"><p lang="en" dir="ltr">Most transit maps optimize for the network.<br>The best ones optimize for the person &amp; the stop. ' +
  '<a href="https://t.co/x">pic.twitter.com/AbC123</a></p>&mdash; Wayfinding (@wayfindingnotes) <a href="https://twitter.com/x">May 1, 2026</a></blockquote>';

test("tweetText keeps the words and line breaks, and drops tags and photo links", () => {
  expect(tweetText(embed)).toBe("Most transit maps optimize for the network.\nThe best ones optimize for the person & the stop.");
});

test("tweetText returns null when there's nothing to read", () => {
  expect(tweetText("")).toBeNull();
  expect(tweetText(undefined)).toBeNull();
});