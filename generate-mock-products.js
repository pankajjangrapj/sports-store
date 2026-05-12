const fs = require('fs');

const sports = ["Cricket", "Football", "Tennis", "Basketball", "Running", "Badminton", "Baseball", "Golf", "Cycling", "Swimming", "Volleyball", "Boxing", "Table Tennis", "Yoga"];
const brands = {
  "Cricket": ["SS", "SG", "MRF", "Kookaburra", "Spartan", "Gray-Nicolls"],
  "Football": ["Nike", "Adidas", "Puma", "Under Armour", "Mizuno"],
  "Tennis": ["Wilson", "Babolat", "Head", "Yonex", "Dunlop"],
  "Basketball": ["Spalding", "Wilson", "Nike", "Jordan", "Under Armour"],
  "Running": ["Nike", "Asics", "Brooks", "Hoka", "New Balance", "Saucony"],
  "Badminton": ["Yonex", "Victor", "Li-Ning", "Apacs", "Carlton"],
  "Baseball": ["Rawlings", "Wilson", "Mizuno", "Easton", "Marucci"],
  "Golf": ["Titleist", "Callaway", "TaylorMade", "Ping", "Cobra"],
  "Cycling": ["Trek", "Specialized", "Giant", "Cannondale", "Shimano"],
  "Swimming": ["Speedo", "Arena", "TYR", "FINA", "Zoggs"],
  "Volleyball": ["Mikasa", "Molten", "Mizuno", "Asics", "Tachikara"],
  "Boxing": ["Everlast", "Cleto Reyes", "Twins Special", "Title", "Venum"],
  "Table Tennis": ["Butterfly", "Stiga", "Donic", "Joola", "DHS"],
  "Yoga": ["Lululemon", "Manduka", "Alo", "Gaiam", "JadeYoga"]
};

const adjectives = ["Pro", "Elite", "Advanced", "Performance", "Classic", "Premium", "Ultra", "Max", "Aero", "Speed", "Power"];
const itemTypes = {
  "Cricket": ["Bat", "Helmet", "Batting Gloves", "Leg Guards", "Kit Bag"],
  "Football": ["Boots", "Match Ball", "Shin Guards", "Goalkeeper Gloves", "Training Top"],
  "Tennis": ["Racket", "Tennis Balls (3-Pack)", "Grip Tape", "Racket Bag", "Vibration Dampener"],
  "Basketball": ["Official Ball", "Hoop Net", "Compression Sleeve", "Basketball Shoes", "Headband"],
  "Running": ["Shoes", "Shorts", "Moisture-Wicking Shirt", "Hydration Vest", "Running Socks"],
  "Badminton": ["Racket", "Shuttlecocks (Dozen)", "Grip Tape", "Court Shoes", "String"],
  "Baseball": ["Glove", "Metal Bat", "Wood Bat", "Batting Helmet", "Cleats"],
  "Golf": ["Driver", "Iron Set", "Putter", "Golf Balls", "Golf Glove"],
  "Cycling": ["Road Bike", "Helmet", "Cycling Jersey", "Bib Shorts", "Cleats"],
  "Swimming": ["Goggles", "Swim Cap", "Racing Jammer", "Training Fins", "Kickboard"],
  "Volleyball": ["Match Ball", "Knee Pads", "Court Shoes", "Ankle Braces", "Training Net"],
  "Boxing": ["Training Gloves", "Hand Wraps", "Heavy Bag", "Headgear", "Mouthguard"],
  "Table Tennis": ["Paddle", "Balls (6-Pack)", "Table Net", "Robot Server", "Shoe"],
  "Yoga": ["Yoga Mat", "Foam Block", "Stretching Strap", "Yoga Pants", "Bolster Cushion"]
};

const images = {
  "Cricket": "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80",
  "Football": "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&auto=format&fit=crop&q=80",
  "Tennis": "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80",
  "Basketball": "https://images.unsplash.com/photo-1519861531473-9200262188bf?w=800&auto=format&fit=crop&q=80",
  "Running": "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800&auto=format&fit=crop&q=80",
  "Badminton": "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80",
  "Baseball": "https://placehold.co/800x600/080C14/00E676.png?text=Baseball",
  "Golf": "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80",
  "Cycling": "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&auto=format&fit=crop&q=80",
  "Swimming": "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&auto=format&fit=crop&q=80",
  "Volleyball": "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80",
  "Boxing": "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80",
  "Table Tennis": "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80",
  "Yoga": "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
};

const skillLevels = ["BEGINNER", "INTERMEDIATE", "PRO"];

const products = [];

for (let i = 0; i < 200; i++) {
  const sport = sports[Math.floor(Math.random() * sports.length)];
  const brandList = brands[sport];
  const brand = brandList[Math.floor(Math.random() * brandList.length)];
  const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const itemType = itemTypes[sport][Math.floor(Math.random() * itemTypes[sport].length)];
  
  const name = brand + " " + adjective + " " + itemType;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + i;
  
  const mrp = Math.floor(Math.random() * 15000) + 1000;
  const price = Math.floor(mrp * (1 - (Math.random() * 0.4))); // 0-40% discount
  
  const product = {
    name,
    slug,
    description: "High-quality " + itemType.toLowerCase() + " from " + brand + ". Designed for optimal performance in " + sport.toLowerCase() + ". Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    sport,
    brand,
    price,
    mrp,
    stock: Math.floor(Math.random() * 50) + 5,
    skillLevel: skillLevels[Math.floor(Math.random() * skillLevels.length)],
    images: [
      `https://loremflickr.com/800/800/${encodeURIComponent(sport.toLowerCase())},${encodeURIComponent(itemType.toLowerCase().split(' ')[0])}/all?lock=${i}`,
      images[sport]
    ],
    features: ["Durable Material", "Ergonomic Design", "Official Specifications"],
    tags: [sport.toLowerCase(), brand.toLowerCase(), itemType.toLowerCase().split(' ')[0]],
    isFeatured: Math.random() > 0.85,
    categorySlug: sport.toLowerCase(),
  };
  
  products.push(product);
}

const fileContent = "export const extendedProducts = " + JSON.stringify(products, null, 2) + ";";

fs.writeFileSync('./src/lib/extended-seed-data.ts', fileContent);
console.log('Successfully generated 100 products!');
