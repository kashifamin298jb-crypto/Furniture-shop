// Local TF-IDF retrieval. Only return answers from the store's curated FAQ.
const examples = {
  checkout: ["how do i place an order", "how to buy", "order kaise karun", "خریدنا ہے", "آرڈر کیسے کروں", "checkout"],
  payments: ["payment methods", "cash on delivery", "cod jazzcash easypaisa", "payment kaise karun", "ادائیگی کیسے کریں", "کیش آن ڈیلیوری"],
  cart: ["open cart", "shopping bag", "cart kholo", "کارٹ کھولو"],
  login: ["login", "sign in", "لاگ ان"],
  signup: ["create account", "register", "sign up", "account banana hai", "اکاؤنٹ بنائیں"],
  about: ["about us", "about your store", "آپ کی دکان", "shop ke bare mein"],
  support: ["refund return exchange", "warranty", "discount", "وارنٹی", "واپسی"],
};
export const answers = {
  checkout: ["/shop","Open a product, choose Add to Cart, then open your cart and proceed to checkout.","Product khol kar Add to Cart dabayein, phir cart se checkout karein.","پروڈکٹ کھول کر Add to Cart دبائیں، پھر کارٹ سے چیک آؤٹ کریں۔"],
  payments: ["/checkout","Payment options include cash on delivery, JazzCash and EasyPaisa.","Cash on delivery, JazzCash aur EasyPaisa se payment kar sakte hain.","آپ کیش آن ڈیلیوری، جاز کیش یا ایزی پیسہ سے ادائیگی کر سکتے ہیں۔"],
  cart: ["/cart","Here is your shopping cart.","Yeh aap ka cart hai.","یہ آپ کا کارٹ ہے۔"],
  login: ["/login","Sign in here.","Yahan login karein.","یہاں لاگ ان کریں۔"],
  signup: ["/signup","Create your account here.","Yahan account banayein.","یہاں اکاؤنٹ بنائیں۔"],
  about: ["/about","Read about our furniture and craftsmanship.","Hamare kaam ke baare mein parhein.","ہمارے کام کے بارے میں پڑھیں۔"],
};
const tokens = text => text.toLowerCase().match(/[\p{L}\p{M}]+/gu)?.filter(t => !/^(a|an|i|the|how|do|to|is|your|kaise|hai|please|my|ہیں|ہے|کیسے)$/.test(t)) || [];
const docs = Object.entries(examples).flatMap(([intent, phrases]) => phrases.map(p => ({intent, words:tokens(p)})));
const weights = new Map();
for (const {words} of docs) for (const word of new Set(words)) weights.set(word,(weights.get(word)||0)+1);
const weight = word => Math.log(1+docs.length/(weights.get(word)||1)) ** 2;
const norm = words => Math.sqrt(words.reduce((sum,w)=>sum+weight(w),0));
export function classify(text) {
  const query = [...new Set(tokens(text))];
  let best = 0.53, match;
  for (const {intent, words} of docs) {
    const score = words.filter(w=>query.includes(w)).reduce((sum,w)=>sum+weight(w),0)/(norm(words)*norm(query));
    if (score > best) { best = score; match = intent; }
  }
  return match;
}
