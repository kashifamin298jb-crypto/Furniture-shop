import test from "node:test";
import assert from "node:assert/strict";
import { interpret, languageOf } from "../src/components/assistantLogic.js";

test("respond in the customer's language", () => {
  assert.equal(languageOf("mujhe sofa dikhao","en"),"ur");
  assert.equal(languageOf("show me beds","ur"),"en");
  assert.equal(languageOf("السلام علیکم","en"),"script");
});
test("read Urdu and Roman Urdu budgets", () => {
  for (const text of ["۵۰ ہزار تک صوفہ","sofa under 50k","50 hazar tak sofa"]) {
    assert.deepEqual(interpret(text),{intent:"products",category:"Sofa",maxPrice:50000});
  }
});
test("distinguish tracking, buying and support", () => {
  for (const [text, intent] of [
    ["salam","greeting"],["السلام علیکم","greeting"],["hello","greeting"],
    ["how do I place an order","checkout"],["mera order","orders"],
    ["میرا آرڈر کہاں ہے","orders"],["open my cart","cart"],
    ["cash on delivery","payments"],["warranty","support"],["unrelated question","help"],
  ]) assert.equal(interpret(text).intent,intent,text);
});

test("kids furniture takes priority over generic furniture types", () => {
  for (const query of ["kids beds", "children's chairs", "bachon ka table", "بچوں کا فرنیچر"]) {
    assert.equal(interpret(query).category, "Kids Furniture");
  }
});

test("home fittings work in English, Roman Urdu and Urdu", () => {
  const queries = {
    "Home Gate & Door": ["Home Gate & Door", "front doors", "darwaza dikhao", "گھر کا گیٹ"],
    "Home Grill": ["window grills", "jali dikhao", "کھڑکی کی گرل"],
    "Home Window": ["home windows", "khirki dikhao", "کھڑکی"],
  };
  for (const [category, examples] of Object.entries(queries)) {
    for (const text of examples) assert.equal(interpret(text).category, category, text);
  }
  assert.equal(interpret("outdoor chairs").category, "Chair");
});
