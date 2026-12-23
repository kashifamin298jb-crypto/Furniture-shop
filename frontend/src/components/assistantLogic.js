import { classify } from "./faq.js";
const categories = [
  [/\b(grilles?|grills?|jaali|jali|jangla|janglay)\b|گرل|جالی|جنگل[اہے]/i, "Home Grill"],
  [/\b(gates?|doors?|darwa+[zj](?:a|ay|e))\b|گیٹ|درواز/i, "Home Gate & Door"],
  [/\b(windows?|khirki|khidki|khirkiyan|khidkiyan)\b|کھڑک[یي]/i, "Home Window"],
  [/\b(kids?|children|child|baby|babies|toddlers?|bach+on?|bach+ay|bach+e)\b|بچوں|بچے|بچی|کڈز/i, "Kids Furniture"],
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
  if (/track|status|my order|mera order|میرا آرڈر|آرڈر کہاں/i.test(message)) return {intent:"orders"};
  if (/cart|کارٹ/i.test(message) && /open|kholo|کھول|go to/i.test(message)) return {intent:"cart"};
  const faq = classify(message);
  if (faq && !(/^order$/i.test(message) && faq === "checkout")) return {intent:faq};
  message = message.replace(/[۰-۹]/g, n => "۰۱۲۳۴۵۶۷۸۹".indexOf(n));
  const translations = {"صوف":"sofa","بیڈ":"bed","پلنگ":"bed","کرسی":"chair","میز":"table","الماری":"wardrobe","دلہن":"bridal","شادی ہال":"marriage hall","دفتر":"office","اسکول":"school","ریسٹورنٹ":"restaurant","فرنیچر":"furniture","ہزار":" hazar","لاکھ":" lakh","قیمت":"price","آرڈر":"order","ڈیلیوری":"delivery","رابطہ":"contact","دکان":"shop"};
  for (const [word,value] of Object.entries(translations)) message = message.replaceAll(word,value);
  if (/admin|warranty|return|refund|whatsapp|whats app|support|agent|contact|rabta|human/i.test(message)) return { intent: "support" };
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
  if (greeting(message)) return { intent: "greeting" };
  return { intent: "help" };
}

export const greeting = text => /\b(hi|hey|hello|aoa|sala+m|assa?la+m\w*|asala+m\w*)\b|سلام/i.test(text);

export function languageOf(message, current) {
  if (/[\u0600-\u06ff]/.test(message)) return "script";
  if (/\b(aoa|asalam\w*|assalam\w*|walaikum|karun|kholo|bataein|dikha|mere|mujhay|chahye|kaise|mera|mere|mujhe|mujhy|dikhao|dikhayen|chahiye|hai|hy|kahan|kidhar|kitna|kitne|kya|kia|salam|batao|btao|tak|ka|ki|kay|hain|hazar|lagay)\b/i.test(message)) return "ur";
  if (/\b(hi|hey|open|can|do|is|are|when|my|show|where|please|what|how|under|find|i|hello|need|want)\b/i.test(message)) return "en";
  return current;
}
