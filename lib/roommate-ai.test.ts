import { describe, expect, it } from "vitest";
import { answerText } from "./ai-server";
import {
  checkDescription,
  cleanQuestions,
  cleanSuggestion,
  habitsText,
  plainQuestions,
} from "./roommate-ai";
import { EXAMPLE_ME, EXAMPLE_PEOPLE } from "./roommate-examples";

describe("cleanSuggestion", () => {
  it("keeps only answers from our own lists", () => {
    expect(
      cleanSuggestion({
        sleep: "early",
        cleanliness: "spotless",
        guests: "unknown",
        smoking: "constructor",
        interests: ["Cooking", "Cooking", "Hacking"],
        room_types: ["private"],
        budget_usd: 900,
        gender: "woman",
        languages: ["Hindi"],
        nickname: "Ana",
      }),
    ).toEqual({
      sleep: "early",
      interests: ["Cooking"],
      room_types: ["private"],
      budget_usd: 900,
    });
  });
  it("gives nothing for nonsense", () => {
    expect(cleanSuggestion("hello")).toBeNull();
    expect(cleanSuggestion(null)).toBeNull();
    expect(cleanSuggestion({ budget_usd: 0 })).toBeNull();
  });
});

describe("checkDescription", () => {
  it("accepts how someone lives", () => {
    expect(checkDescription("I sleep early, hate mess and can pay $900.").ok).toBe(true);
  });
  it("stops contact details and names, even past the first part", () => {
    const long = "I like a calm and tidy home. ".repeat(10);
    expect(checkDescription(`${long} ana@example.com`).ok).toBe(false);
    expect(checkDescription("My name is Ana and I sleep early.").ok).toBe(false);
    expect(checkDescription("hi").ok).toBe(false);
    expect(checkDescription("x ".repeat(300)).ok).toBe(false);
  });
});

describe("questions", () => {
  const other = EXAMPLE_PEOPLE[2];
  it("sends habits only", () => {
    const sent = habitsText(EXAMPLE_ME, other);
    for (const secret of [other.nickname, other.city, "1800", other.about])
      expect(sent).not.toContain(secret);
    expect(sent).toContain("Smoker");
  });
  it("drops questions that are off limits", () => {
    expect(
      cleanQuestions({
        questions: [
          "How do we share cleaning?",
          "What is your religion, and do you pray at home?",
          "What is your phone number so we can talk?",
          "Not a question",
        ],
      }),
    ).toEqual(["How do we share cleaning?"]);
    expect(cleanQuestions({})).toEqual([]);
  });
  it("has its own questions, starting with differences", () => {
    const q = plainQuestions(EXAMPLE_ME, { ...EXAMPLE_ME, pets: "have" });
    expect(q).toHaveLength(3);
    expect(q[0]).toContain("pets");
  });
});

describe("answerText", () => {
  it("reads the model's text from a finished answer only", () => {
    const steps = [
      { type: "thought", content: [{ type: "text", text: "no" }] },
      { type: "model_output", content: [{ type: "text", text: '{"a":1}' }] },
    ];
    expect(answerText({ status: "completed", steps })).toBe('{"a":1}');
    expect(answerText({ status: "incomplete", steps })).toBeNull();
    expect(answerText(null)).toBeNull();
  });
});
