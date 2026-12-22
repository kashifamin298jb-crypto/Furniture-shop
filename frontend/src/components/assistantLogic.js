const categories = [
  [/school|skool|classroom|madrasa/i, "School Furniture"],
  [/office|daftar|duftar/i, "Office Furniture"],
  [/(?:marriage|merriage|merrage|wedding|shaadi|shadi|banquet)\s*hall|marquee/i, "Marriage Hall Furniture"],
  [/restaurant|resturant|restrurant|cafe|dhaba/i, "Restaurant Furniture"],
  [/bridal|shadi|shaadi|jahez/i, "Bridal Sets"],
  [/sofa|couch/i, "Sofa"],
  [/bed|palang/i, "Bed"],
  [/table|maiz|mez/i, "Table"],
  [/chair|kursi/i, "Chair"],
  [/wardrobe|almari|almirah/i, "Wardrobe"],
];

export function interpret(message) {
  if (/whatsapp|whats app|support|agent|contact|rabta|human/i.test(message)) return { intent: "support" };
  if (/order|track|status|statues|parcel|shipment/i.test(message)) return { intent: "orders" };
  if (/delivery|shipping|charges/i.test(message)) return { intent: "delivery" };
  const category = categories.find(([pattern]) => pattern.test(message))?.[1];
  const amount = message.replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*(k\b|hazaar|hazar|lakh|lac)?/i);
  const unit = amount?.[2]?.toLowerCase();
  const price = amount && Number(amount[1]) * (!unit ? 1 : unit.startsWith("l") ? 100000 : 1000);
  const maxPrice = price >= 100 && Number.isSafeInteger(price) ? price : undefined;
  if (category || maxPrice || /shop|furniture|products|collection|browse/i.test(message)) {
    return { intent: "products", category, maxPrice };
  }
  if (/budget|price|keemat|qeemat/i.test(message)) return { intent: "budget" };
  return { intent: "help" };
}

export function languageOf(message, current) {
  if (/\b(mera|mere|mujhe|mujhy|dikhao|dikhayen|chahiye|hai|hy|kahan|kidhar|kitna|kitne|kya|kia|salam|batao|btao|tak|ka|ki|kay|hain|hazar|lagay)\b/i.test(message)) return "ur";
  if (/\b(my|show|where|please|what|how|under|find|i|hello|need|want)\b/i.test(message)) return "en";
  return current;
}
