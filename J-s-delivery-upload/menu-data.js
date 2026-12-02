// Replace each name, description and numeric GBP price with your own content.
// Save an image in the category folder, then set photo to its filename, e.g. "olives.jpg".
const menuCategories = [
  {
    id: "small-plates",
    title: "Small Plates",
    items: [
      { name: "Salmon Nigiri", description: "Fresh salmon served over delicately seasoned sushi rice, topped with salmon roe.", price: 5.00, unit: "piece", photo: "salmon-nigiri.jpg" },
      { name: "King Prawn Nigiri", description: "Succulent king prawn served over sushi rice, finished with a delicate sauce.", price: 5.00, unit: "piece", photo: "king-prawn-nigiri.jpg" },
      { name: "Tuna Nigiri with Uni & Caviar", description: "Rich and tender tuna served over sushi rice, topped with creamy sea urchin and delicate caviar.", price: 8.00, unit: "piece", photo: "tuna-nigiri.jpg" }
    ]
  },
  {
    id: "main-dishes",
    title: "Main Dishes",
    items: [
      { name: "Peking Roast Duck", description: "Crispy golden skin and tender roasted duck, carefully sliced and full of flavour.", price: 28.50, photo: "peking-duck.jpg" },
      { name: "Fritto Misto", description: "A generous platter of golden, crispy fried seafood, served with fresh lemon wedges and dipping sauces.", price: 35.00, photo: "fritto-misto.jpg" },
      { name: "Creamy Mushroom Toast", description: "Toasted bread topped with mushrooms in a rich and creamy sauce.", price: 12.50, photo: "mushroom-toast.jpg" },
      { name: "Prime Rib Steak", description: "Rich and juicy bone-in steak, perfectly seared and full of flavour.", price: 32.00, photo: "prime-rib.jpg" },
      { name: "Claypot Beef Rice", description: "A comforting claypot of fragrant rice, tender beef and aromatic toppings, served with fresh lime.", price: 18.50, photo: "claypot-beef-rice.jpg" },
      { name: "Classic Margherita Pizza", description: "A classic thin-crust pizza with tomato sauce, melted cheese and fresh basil.", price: 14.50, photo: "margherita-pizza.jpg" }
    ]
  },
  {
    id: "salads",
    title: "Salads",
    items: [
      { name: "Sweet Garden Salad", description: "Fresh mixed greens, cherry tomatoes and sliced radish, tossed in a light and gently sweet dressing.", price: 6.50, photo: "sweet-garden-salad.jpg" }
    ]
  },
  {
    id: "drinks",
    title: "Drinks",
    items: [
      {
        name: "Sparkling Tea",
        description: "A light and refreshing sparkling tea, available in fragrant jasmine or roasted hojicha.",
        price: 15.00,
        photo: "sparkling-tea.jpg",
        flavours: ["Jasmine", "Hojicha"]
      },
      {
        name: "Ramos",
        description: "A smooth and creamy cocktail topped with a soft, fluffy foam. Available in yuzu or matcha flavour.",
        price: 15.00,
        photo: "ramos.jpg",
        flavours: ["Yuzu", "Matcha"]
      }
    ]
  }
];
