export const featuredCategories = [
  { name: "Sofa", icon: "🛋️" },
  { name: "Bed", icon: "🛏️" },
  { name: "Table", icon: "🪑" },
  { name: "Chair", icon: "💺" },
  { name: "Wardrobe", icon: "🚪" },
  { name: "Bridal Sets", icon: "💍" },
  { name: "Kids Furniture", icon: "🧸" },
  { name: "Home Gate & Door", icon: "🚪" },
  { name: "Home Grill", icon: "🔲" },
  { name: "Home Window", icon: "🪟" },
  { name: "School Furniture", icon: "🏫" },
  { name: "Office Furniture", icon: "🏢" },
  { name: "Marriage Hall Furniture", icon: "💐" },
  { name: "Restaurant Furniture", icon: "🍽️" },
];

export const categories = [...featuredCategories.map(({ name }) => name), "Other"];
