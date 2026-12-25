window.MoabMap = window.MoabMap || {};

(function (ns) {
  // 11 active trucks arranged around the Moab Food Truck Park courtyard (39 W 100 N)
  // matching live Google Maps pin sides + 7 Google-Maps-verified standalone food trucks around Moab!
  ns.FOOD_TRUCKS = [
    // ================= MOAB FOOD TRUCK PARK COURTYARD (39 W 100 N) =================
    {
      id: 'quesadilla-mobilla',
      name: 'Quesadilla Mobilla',
      type: 'food-truck',
      category: 'Mexican & Southwestern',
      district: 'Moab Food Truck Park',
      address: '35 W 100 N (Food Truck Park NE), Moab, UT 84532',
      hours: 'Daily 11:00 AM – 7:00 PM (Seasonal Mar – Nov)',
      priceTier: '$',
      tagline: 'Moab’s original gourmet food truck — legendary stuffed grilled quesadillas',
      summary:
        'A true Moab icon and the truck that put local street food on the map! Stationed at 35 W 100 N on the northeast corner of the Food Truck Park closest to Main Street, Quesadilla Mobilla grills giant flour tortillas packed with slow-cooked New Mexico green chile chicken, red chile shredded pork, roasted sweet potatoes, and melted cheddar-jack cheese.',
      highlights: ['Moab’s Original Iconic Truck', 'Huge Gourmet Quesadillas', 'Great Vegetarian Creations', 'Fast Trail-Side Lunch'],
      x: 792,
      y: 1266,
      sprite: { kind: 'truck', body: '#f4a236', roof: '#fff4d6', awningA: '#d94826', awningB: '#ffe699', icon: 'quesadilla' },
      menuNote: 'Representative truck menu. Seasonal hours typically run March through November.',
      menu: [
        {
          title: 'Signature Gourmet Quesadillas',
          items: [
            { name: 'Southern Belle', description: 'Slow-cooked red chile shredded pork, roasted sweet potatoes, sautéed onions, sweet corn & cheddar-jack.', price: '$13.50', tags: ['Popular'] },
            { name: 'Enchanted Chicken', description: 'Tender chicken simmered in New Mexico green chile sauce, refried beans, corn, red bell pepper & cheese.', price: '$13.00', tags: ['Popular', 'Spicy'] },
            { name: 'Sweet & Spicy', description: 'Spicy roasted sweet potatoes, fresh spinach, red bell pepper, black beans, green chiles & melted cheese.', price: '$13.00', tags: ['Popular', 'V', 'Spicy'] },
            { name: 'New Mexico Identity Crisis', description: 'Green chile chicken, fresh spinach, sautéed artichoke hearts, black olives & cheddar-jack.', price: '$13.00' },
            { name: 'Fiery Fungus', description: 'Red chile shredded pork, sautéed mushrooms, onions, fresh jalapeños & melted cheese.', price: '$13.00', tags: ['Spicy'] },
            { name: 'Cubano’s Cousin', description: 'Red chile pork, sweet banana peppers, black beans, sautéed onions & jalapeños.', price: '$13.00' },
          ],
        },
        {
          title: 'Simple Classics & Extras',
          items: [
            { name: 'The Dirt Bag', description: 'Creamy refried beans & melted cheddar-jack (add green chile chicken or pork +$3.50).', price: '$7.50', tags: ['V'] },
            { name: 'Just Cheese', description: 'Golden grilled tortilla loaded with melted cheddar & Monterey Jack.', price: '$6.50', tags: ['V'] },
            { name: 'Homemade Guacamole / Chips', description: 'Fresh-smashed avocado dip or crisp salted tortilla chips.', price: '$2.50', tags: ['VG', 'GF'] },
          ],
        },
      ],
    },
    {
      id: 'tacos-el-gordo',
      name: 'Tacos El Gordo',
      type: 'food-truck',
      category: 'Mexican & Southwestern',
      district: 'Moab Food Truck Park',
      address: '39 W 100 N (Food Truck Park), Moab, UT 84532',
      hours: 'Daily 11:00 AM – 8:30 PM',
      priceTier: '$',
      tagline: 'Sizzling authentic street tacos, burritos & horchata right off the plancha',
      summary:
        'Follow the aroma of sizzling carne asada and citrus-marinated al pastor on the flattop grill. Tacos El Gordo serves generous street tacos on warm double corn tortillas with fresh cilantro, diced onion, lime wedges, and fiery house salsas.',
      highlights: ['Authentic Street Tacos', 'Fresh Salsas & Horchata', 'Late-Afternoon Post-Hike Hit', 'Shaded Courtyard Seating'],
      x: 518,
      y: 1266,
      sprite: { kind: 'truck', body: '#d9483b', roof: '#f7efd8', awningA: '#2f8a4b', awningB: '#ffffff', icon: 'taco' },
      menuNote: 'Food Truck Park vendor — hours and daily specials rotate seasonally.',
      menu: [
        {
          title: 'Street Tacos & Quesabirria',
          items: [
            { name: 'Street Tacos Plate (3)', description: 'Choice of carne asada, al pastor, carnitas, or grilled pollo with cilantro, onion & lime.', price: '$12.50', tags: ['Popular', 'GF'] },
            { name: 'Quesabirria Tacos (3)', description: 'Crisp griddled corn tortillas stuffed with slow-braised beef birria & melted Oaxaca cheese + consommé.', price: '$15.00', tags: ['Popular', 'GF'] },
            { name: 'Veggie Nopales & Bean Tacos (3)', description: 'Grilled cactus, black beans, pico de gallo & cotija cheese.', price: '$11.50', tags: ['V', 'GF'] },
          ],
        },
        {
          title: 'Burritos & Aguas Frescas',
          items: [
            { name: 'El Gordo Super Burrito', description: 'Carne asada or al pastor, Spanish rice, pinto beans, cheese, guac & salsa wrapped warm.', price: '$13.50', tags: ['Popular'] },
            { name: 'Carne Asada Fries', description: 'Crisp fries piled with grilled steak, melted cheese, sour cream & guacamole.', price: '$14.00' },
            { name: 'Cinnamon Horchata / Jamaica', description: 'Chilled house-made sweet rice-cinnamon drink or hibiscus iced tea.', price: '$4.50', tags: ['V', 'GF'] },
          ],
        },
      ],
    },
    {
      id: 'red-wok-express',
      name: 'Red Wok Chinese Express',
      type: 'food-truck',
      category: 'Asian & Sushi',
      district: 'Moab Food Truck Park',
      address: '39 W 100 N (Food Truck Park), Moab, UT 84532',
      hours: 'Daily 11:30 AM – 8:30 PM',
      priceTier: '$',
      tagline: 'Piping-hot wok-fired stir-fries, sesame chicken & savory chow mein',
      summary:
        'Bringing fiery high-heat wok cooking to the Moab Food Truck Park, Red Wok Express dishes out crisp orange chicken, garlicky broccoli beef, savory chow mein noodles, and crunchy potstickers fast enough to satisfy the hungriest trail crew.',
      highlights: ['High-Heat Wok Cooking', 'Big Filling Combo Bowls', 'Crispy Potstickers & Rolls', 'Great Evening Option'],
      x: 610,
      y: 1266,
      sprite: { kind: 'truck', body: '#b82925', roof: '#ffe3a3', awningA: '#e8a838', awningB: '#7a1916', icon: 'noodle' },
      menuNote: 'Food Truck Park vendor — combos come with steamed jasmine rice, fried rice, or chow mein.',
      menu: [
        {
          title: 'Wok Favorites & Bowls',
          items: [
            { name: 'Crispy Orange Chicken Bowl', description: 'Golden chicken bites wok-tossed in sweet-tangy tangerine ginger glaze over rice or chow mein.', price: '$14.50', tags: ['Popular'] },
            { name: 'Sesame Teriyaki Chicken', description: 'Tender glazed chicken sprinkled with toasted sesame seeds & steamed broccoli.', price: '$14.00', tags: ['Popular'] },
            { name: 'Kung Pao Tofu & Veggies', description: 'Crisp tofu, peanuts, bell peppers & zucchini seared in spicy chili-garlic sauce.', price: '$13.50', tags: ['VG', 'Spicy'] },
            { name: 'Mongolian Beef', description: 'Wok-seared tender beef strips with scallions & sweet soy-ginger glaze.', price: '$15.50' },
          ],
        },
        {
          title: 'Sides & Dumplings',
          items: [
            { name: 'Pan-Seared Potstickers (6)', description: 'Juicy pork or veggie dumplings crisped golden with soy-ginger vinegar dip.', price: '$8.50', tags: ['Popular'] },
            { name: 'Vegetable Egg Rolls (3)', description: 'Crunchy golden rolls served with sweet & sour dipping sauce.', price: '$7.00', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'ak-roll-and-bowl',
      name: 'AK Roll & Bowl',
      type: 'food-truck',
      category: 'Asian & Sushi',
      district: 'Moab Food Truck Park',
      address: '39 W 100 N (Food Truck Park), Moab, UT 84532',
      hours: 'Daily 11:30 AM – 8:30 PM',
      priceTier: '$$',
      tagline: 'Fresh poke bowls, hand-rolled sushi & light Japanese street food',
      summary:
        'A refreshing change of pace on a hot desert day! AK Roll & Bowl crafts vibrant Hawaiian-inspired poke bowls with sushi-grade ahi tuna and salmon, crisp veggie rolls, and savory teriyaki bowls right inside the Food Truck Park.',
      highlights: ['Fresh Poke & Sushi Bowls', 'Light & Refreshing Meal', 'Customizable Toppings', 'Gluten-Free Options'],
      x: 702,
      y: 1266,
      sprite: { kind: 'truck', body: '#2b8a9e', roof: '#f0f7f4', awningA: '#e76f51', awningB: '#fff6e0', icon: 'sushi' },
      menuNote: 'Food Truck Park vendor — choose sushi rice, brown rice, or crisp greens base.',
      menu: [
        {
          title: 'Fresh Poke & Rice Bowls',
          items: [
            { name: 'Aloha Ahi Poke Bowl', description: 'Marinated ahi tuna, avocado, edamame, cucumber, seaweed salad, spicy mayo & crispy shallots.', price: '$16.50', tags: ['Popular'] },
            { name: 'Spicy Salmon Crunch Bowl', description: 'Fresh Atlantic salmon, mango, crab salad, jalapeño, eel sauce & tempura crunch.', price: '$16.50', tags: ['Popular', 'Spicy'] },
            { name: 'Zen Tofu Poke Bowl', description: 'Sesame-glazed organic tofu, avocado, pickled ginger, carrots, edamame & ponzu.', price: '$14.50', tags: ['VG'] },
          ],
        },
        {
          title: 'Sushi Rolls & Sides',
          items: [
            { name: 'Canyon Dragon Roll', description: 'Shrimp tempura & cucumber crowned with creamy avocado & unagi glaze.', price: '$14.50', tags: ['Popular'] },
            { name: 'Spicy Tuna Roll', description: 'Fresh minced tuna, sriracha-sesame aioli & crisp cucumber.', price: '$11.50', tags: ['Spicy'] },
            { name: 'Miso Soup & Seaweed Salad', description: 'Warm savory dashi miso broth or chilled sesame wakame salad.', price: '$5.50', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'moab-street-dogs',
      name: 'Moab Street Dogs',
      type: 'food-truck',
      category: 'Burgers & Diner',
      district: 'Moab Food Truck Park',
      address: '39 W 100 N (Food Truck Park), Moab, UT 84532',
      hours: 'Daily 11:00 AM – 8:00 PM',
      priceTier: '$',
      tagline: 'Gourmet all-beef hot dogs, snappy sausages & wildly loaded toppings',
      summary:
        'Not your average ballpark dog! Moab Street Dogs grills snappy all-beef franks and artisanal bratwursts, piling them high with caramelized onions, Hatch green chiles, crispy bacon, mac & cheese, or classic Chicago-style garden fixings.',
      highlights: ['Gourmet Loaded Hot Dogs', 'Fast & Kid-Friendly', 'Local Elk & Beef Sausages', 'Budget-Friendly Fuel'],
      x: 518,
      y: 1432,
      sprite: { kind: 'truck', body: '#e9b93b', roof: '#fff8e0', awningA: '#c9382b', awningB: '#ffffff', icon: 'hotdog' },
      menuNote: 'Food Truck Park vendor — veggie dogs & gluten-free buns available on request.',
      menu: [
        {
          title: 'Gourmet Street Dogs',
          items: [
            { name: 'The Red Rock Dog', description: 'All-beef quarter-pound frank wrapped in bacon with roasted green chiles, cream cheese & grilled onions.', price: '$10.50', tags: ['Popular', 'Spicy'] },
            { name: 'Classic Chicago Dog', description: 'Poppy-seed bun, mustard, neon relish, diced onions, tomato wedges, pickle spear & sport peppers.', price: '$9.50', tags: ['Popular'] },
            { name: 'Smokehouse Mac Dog', description: 'Grilled bratwurst crowned with creamy cheddar mac & cheese & smoky bacon bits.', price: '$11.50' },
            { name: 'Sonoran Desert Dog', description: 'Bacon-wrapped dog, pinto beans, pico de gallo, jalapeño salsa & creamy mayo drizzle.', price: '$11.00', tags: ['Spicy'] },
          ],
        },
        {
          title: 'Sides & Drinks',
          items: [
            { name: 'Garlic Parmesan Tots', description: 'Extra-crispy tater tots tossed in roasted garlic herb butter & aged parmesan.', price: '$6.00', tags: ['V'] },
            { name: 'Fresh-Squeezed Lemonade', description: 'Ice-cold sweet-tart desert lemonade shaken to order.', price: '$4.50', tags: ['VG', 'GF'] },
          ],
        },
      ],
    },
    {
      id: 'big-dons-pizza',
      name: 'Big Don’s Pizza & Pasta',
      type: 'food-truck',
      category: 'Pizza & Italian',
      district: 'Moab Food Truck Park',
      address: '39 W 100 N (Food Truck Park), Moab, UT 84532',
      hours: 'Daily 11:30 AM – 8:30 PM',
      priceTier: '$',
      tagline: 'Giant foldable NY-style slices, garlic knots & comforting baked pasta',
      summary:
        'When only hot, bubbly cheese and crispy crust will do, Big Don’s delivers oversized New York–style pizza slices, garlicky baked knots, and steaming pasta bowls straight from the truck window—perfect for sharing around a Food Truck Park picnic table.',
      highlights: ['Oversized Foldable Slices', 'Hot Garlic Knots', 'Whole Pies for Sharing', 'Great for Kids & Groups'],
      x: 572,
      y: 1484,
      sprite: { kind: 'truck', body: '#c84b31', roof: '#f8edd6', awningA: '#3d8247', awningB: '#fff6e5', icon: 'pizza' },
      menuNote: 'Food Truck Park vendor — slices served hot all day; whole 16" pies baked to order.',
      menu: [
        {
          title: 'Big Slices & Whole Pies',
          items: [
            { name: 'Big Don’s Pepperoni Slice', description: 'Crisp foldable NY crust, zesty marinara, whole-milk mozzarella & cupped pepperoni.', price: '$5.50', tags: ['Popular'] },
            { name: 'Classic Cheese Slice', description: 'Golden crust, bright tomato sauce, mozzarella & Italian oregano.', price: '$5.00', tags: ['V'] },
            { name: 'Moab Meat Lovers Pie (16")', description: 'Pepperoni, Italian sausage, smoky bacon & ham over melted mozzarella.', price: '$26.00', tags: ['Popular'] },
            { name: 'Garden Pesto Veggie Pie (16")', description: 'Basil pesto, roasted red peppers, mushrooms, spinach & feta.', price: '$24.00', tags: ['V'] },
          ],
        },
        {
          title: 'Pasta & Sides',
          items: [
            { name: 'Baked Ziti Bowl', description: 'Ziti tossed in rich marinara & ricotta, baked under a blanket of bubbling mozzarella.', price: '$13.50', tags: ['V'] },
            { name: 'Garlic Butter Knots (6)', description: 'Warm hand-tied dough knots drenched in garlic-parsley butter + marinara dip.', price: '$7.50', tags: ['Popular', 'V'] },
          ],
        },
      ],
    },
    {
      id: 'desert-smoke-bbq',
      name: 'Desert Smoke BBQ',
      type: 'food-truck',
      category: 'BBQ & Smokehouse',
      district: 'Moab Food Truck Park',
      address: '39 W 100 N (Food Truck Park), Moab, UT 84532',
      hours: 'Daily 11:30 AM – 8:00 PM',
      priceTier: '$$',
      tagline: 'Wood-smoked pulled pork, tender brisket & comfort BBQ platters outdoors',
      summary:
        'Bringing real pitmaster aroma straight into the Food Truck Park courtyard, Desert Smoke BBQ piles plates high with tender oak-smoked brisket, juicy pulled pork sandwiches, smoky baked beans, and creamy potato salad.',
      highlights: ['Slow-Smoked Brisket & Pork', 'Hearty Post-Adventure Plates', 'House-Made BBQ Sauces', 'Courtyard Picnic Vibe'],
      x: 518,
      y: 1350,
      sprite: { kind: 'truck', body: '#5a3d31', roof: '#d6a468', awningA: '#c85232', awningB: '#38221a', icon: 'bbq' },
      menuNote: 'Food Truck Park vendor — smoked daily until sold out.',
      menu: [
        {
          title: 'Smoked Sandwiches & Platters',
          items: [
            { name: 'Desert Brisket Sandwich', description: 'Thick-sliced tender smoked brisket with house pickles & tangy BBQ on toasted brioche.', price: '$15.50', tags: ['Popular'] },
            { name: 'Pulled Pork Loaded Plate', description: 'Heaping portion of slow-smoked pork shoulder served with slaw, baked beans & cornbread.', price: '$17.50', tags: ['Popular'] },
            { name: 'Brisket Mac Bowl', description: 'Creamy cheddar mac & cheese crowned with chopped brisket & sweet-heat BBQ drizzle.', price: '$15.00', tags: ['Popular'] },
          ],
        },
        {
          title: 'Sides',
          items: [
            { name: 'Smoky Pit Baked Beans', description: 'Slow-simmered brown sugar & bacon BBQ beans.', price: '$4.50', tags: ['GF'] },
            { name: 'Tangy Apple Slaw', description: 'Crisp shredded cabbage & sweet apple tossed in light cider dressing.', price: '$4.00', tags: ['V', 'GF'] },
          ],
        },
      ],
    },
    {
      id: 'fresh-2-go',
      name: 'Fresh2Go',
      type: 'food-truck',
      category: 'Cafes & Breakfast',
      district: 'Moab Food Truck Park',
      address: '39 W 100 N (Food Truck Park), Moab, UT 84532',
      hours: 'Daily 10:30 AM – 7:30 PM',
      priceTier: '$',
      tagline: 'Crisp wraps, toasted melts & light grab-and-go trail lunches',
      summary:
        'Looking for something crisp, fresh, and easy to pack into a daypack? Fresh2Go specializes in generously filled wraps, panini-pressed melts, vibrant chopped salads, and cold refreshers right at the Food Truck Park.',
      highlights: ['Ideal Trail Pack-Out Lunches', 'Crisp Wraps & Melts', 'Light & Healthy Choices', 'Fast Service'],
      x: 792,
      y: 1432,
      sprite: { kind: 'truck', body: '#4d9462', roof: '#f7fae8', awningA: '#f2b84b', awningB: '#ffffff', icon: 'leaf' },
      menuNote: 'Food Truck Park vendor — spinach, sun-dried tomato, or gluten-free wraps available.',
      menu: [
        {
          title: 'Fresh Wraps & Melts',
          items: [
            { name: 'Southwest Chicken Wrap', description: 'Grilled chicken, black beans, roasted corn, avocado, pepper jack & chipotle ranch.', price: '$13.00', tags: ['Popular'] },
            { name: 'Mediterranean Hummus Wrap', description: 'Creamy hummus, crisp cucumber, feta, olives, roasted peppers & baby greens.', price: '$12.00', tags: ['V'] },
            { name: 'Turkey Bacon Avocado Melt', description: 'Roasted turkey, smoky bacon, sliced avocado & melted cheddar grilled crisp.', price: '$13.50', tags: ['Popular'] },
          ],
        },
        {
          title: 'Salads & Sides',
          items: [
            { name: 'Canyon Cobb Salad', description: 'Mixed greens, grilled chicken, hard-boiled egg, avocado, bacon & balsamic vinaigrette.', price: '$14.00', tags: ['GF'] },
            { name: 'Kettle Chips & Fresh Fruit Cup', description: 'Sea-salt kettle chips or chilled seasonal melon & berries.', price: '$4.50', tags: ['VG', 'GF'] },
          ],
        },
      ],
    },
    {
      id: 'wrap-it-up-mediterranean',
      name: 'Wrap It Up Mediterranean',
      type: 'food-truck',
      category: 'Mediterranean',
      district: 'Moab Food Truck Park',
      address: '39 W 100 N (Food Truck Park), Moab, UT 84532',
      hours: 'Daily 11:00 AM – 8:30 PM (Seasonal)',
      priceTier: '$$',
      tagline: 'Fresh Santorini gyros, spicy chicken shawarma, crispy falafel & loaded gyro fries',
      summary:
        'A crowd favorite right inside the Moab Food Truck Park! Wrap It Up Mediterranean serves warm lavash and pita wraps stuffed with tender carved gyro meat, spiced chicken shawarma, or scratch-made crispy vegan falafel—most served with golden fries and creamy house tzatziki.',
      highlights: ['Carved Gyro & Chicken Shawarma', 'Crispy Vegan Falafel Wraps', 'Loaded Ultimate Gyro Fries', 'Sweet Honey-Nut Baklava'],
      x: 792,
      y: 1350,
      sprite: { kind: 'truck', body: '#2c7da0', roof: '#fff8e8', awningA: '#f2b84b', awningB: '#ffffff', icon: 'bowl' },
      menuNote: 'Food Truck Park vendor — wraps served with fries; vegan & gluten-free bowls available.',
      menu: [
        {
          title: 'Signature Mediterranean Wraps',
          items: [
            { name: 'Santorini / Athens Gyro Wrap', description: 'Seasoned beef & lamb gyro carved warm into pita with fresh veggies, creamy tzatziki & fries.', price: '$14.50', tags: ['Popular'] },
            { name: 'Spicy Chicken Shawarma Wrap', description: 'Boldly spiced marinated chicken, herbs, crisp veggies & zesty signature sauce with fries.', price: '$14.50', tags: ['Popular', 'Spicy'] },
            { name: 'Vegan Falafel Wrap', description: 'Crispy herb falafel, creamy hummus, lettuce, tomato, pickles, red cabbage & tahini drizzle.', price: '$13.50', tags: ['Popular', 'VG'] },
          ],
        },
        {
          title: 'Bowls, Loaded Fries & Sweets',
          items: [
            { name: 'Ultimate Gyro Fries', description: 'Crisp French fries piled high with carved gyro meat, feta & house garlic-tzatziki sauce.', price: '$14.00', tags: ['Popular'] },
            { name: 'Chicken or Falafel Rice Bowl', description: 'Basmati rice topped with your choice of protein, hummus, grape leaves & pickled veggies.', price: '$15.00', tags: ['GF'] },
            { name: 'Honey Walnut Baklava (2 pcs)', description: 'Flaky phyllo pastry layered with toasted nuts and sweet desert honey.', price: '$5.50', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'miss-gelato',
      name: 'Miss Gelato',
      type: 'food-truck',
      category: 'Sweets & Treats',
      district: 'Moab Food Truck Park',
      address: '39 W 100 N (Food Truck Park), Moab, UT 84532',
      hours: 'Daily 12:00 PM – 9:00 PM',
      priceTier: '$',
      tagline: 'Creamy Italian-style artisanal gelato, dairy-free sorbetto & affogato',
      summary:
        'The sweetest way to wrap up an evening at the Moab Food Truck Park! Miss Gelato scoops rich, dense Italian-style gelato alongside bright dairy-free fruit sorbettos and espresso affogatos right under the twinkling patio string lights.',
      highlights: ['Small-Batch Italian Gelato', 'Dairy-Free Fruit Sorbetto', 'Espresso Affogato', 'Evening Dessert Stop'],
      x: 658,
      y: 1484,
      sprite: { kind: 'truck', body: '#e88da3', roof: '#fff8f0', awningA: '#f7c59f', awningB: '#ffffff', icon: 'gelato' },
      menuNote: 'Food Truck Park vendor — flavor lineup rotates daily based on seasonal fruit.',
      menu: [
        {
          title: 'Artisanal Gelato & Sorbetto',
          items: [
            { name: 'Single / Double Scoop Cup or Cone', description: 'Choose from Sicilian pistachio, stracciatella, salted caramel, dark chocolate, or hazelnut.', price: '$5.50 / $7.50', tags: ['Popular', 'V', 'GF'] },
            { name: 'Prickly Pear & Mango Sorbetto', description: 'Bright, silky dairy-free desert fruit sorbetto bursting with fresh flavor.', price: '$5.50', tags: ['Popular', 'VG', 'GF'] },
            { name: 'Classic Affogato', description: 'Two scoops of sweet cream fior di latte gelato drowned in hot fresh espresso.', price: '$8.00', tags: ['Popular', 'V', 'GF'] },
          ],
        },
      ],
    },
    {
      id: 'hokulia-shave-ice',
      name: 'Hokulia Shave Ice Moab',
      type: 'food-truck',
      category: 'Sweets & Treats',
      district: 'Moab Food Truck Park',
      address: '39 W 100 N (Food Truck Park), Moab, UT 84532',
      hours: 'Daily 12:00 PM – 9:00 PM (Seasonal)',
      priceTier: '$',
      tagline: 'Snow-fine Hawaiian shave ice with 50+ island flavors & Farr’s ice cream cores',
      summary:
        'When the Moab sun hits 95 degrees, nothing rescues the afternoon like Hokulia’s snow-soft Hawaiian shave ice at the Moab Food Truck Park! Choose from Boogie Board, Short Board, or Long Board sizes, 50+ authentic island syrups, and a scoop of Farr’s Ice Cream tucked inside.',
      highlights: ['Authentic Snow-Fine Hawaiian Ice', '50+ Tropical Island Flavors', 'Add Farr’s Ice Cream Core', 'Real Fruit Smoothies'],
      x: 744,
      y: 1484,
      sprite: { kind: 'truck', body: '#4fa3d1', roof: '#ffffff', awningA: '#f4a261', awningB: '#a8e6cf', icon: 'shaveice' },
      menuNote: 'Food Truck Park vendor — Boogie Board (Kids), Short Board (Small), Long Board (Large).',
      menu: [
        {
          title: 'Authentic Hawaiian Shave Ice',
          items: [
            { name: 'Tiger’s Blood (Short / Long Board)', description: 'Snow-fine Hawaiian shave ice drenched in watermelon, strawberry & sweet coconut syrup.', price: '$5.50 / $7.00', tags: ['Popular', 'VG', 'GF'] },
            { name: 'Hawaiian Rainbow', description: 'Classic layered mango, passionfruit & blue vanilla—add sweet snow-cap cream (+$1).', price: '$6.00', tags: ['Popular', 'V', 'GF'] },
            { name: 'Island Style (Add Farr’s Ice Cream Core)', description: 'Tuck a scoop of Lava Flow, Hula Pie, or vanilla Farr’s ice cream right inside your shave ice.', price: '+$2.00', tags: ['Popular', 'V', 'GF'] },
            { name: 'Real Fruit Island Smoothie', description: 'Smoothly blended tropical fruit & shaved ice desert refresher.', price: '$6.50', tags: ['VG', 'GF'] },
          ],
        },
      ],
    },

    // ================= 5 STANDALONE FOOD TRUCKS AROUND MOAB =================
    {
      id: 'moab-kitchen',
      name: 'Moab Kitchen',
      type: 'food-truck',
      category: 'Cafes & Breakfast',
      district: 'Center St & 100 W',
      address: '180 W Center St, Moab, UT 84532',
      hours: 'Wed – Sun 9:00 AM – 6:00 PM (Seasonal)',
      priceTier: '$$',
      tagline: 'Beloved 100% plant-based organic food truck for Moabetter Burgers, Baja bowls & curries',
      summary:
        'Stationed on the north side of W Center Street just west of N 100 West, Moab Kitchen is Moab’s beloved 100% vegan and organic food truck with cozy shaded outdoor tables. Famous for the Moabetter Burger, crispy samosas, Baja bowls, gluten-free pancakes, and decadent vegan cookie pies.',
      highlights: ['North Side of W Center St', '100% Plant-Based & Organic', '4.7★ Beloved Local Truck', 'GF Pancakes & Vegan Burgers'],
      x: 285,
      y: 1488,
      sprite: { kind: 'truck', body: '#63a355', roof: '#fff8e6', awningA: '#e07a5f', awningB: '#f4e3b8', icon: 'leaf' },
      menuNote: 'Seasonal organic vegan menu rotates weekly with fresh local produce.',
      menu: [
        {
          title: 'Plant-Based Mains & Bowls',
          items: [
            { name: 'The Moabetter Burger', description: 'House-crafted savory plant patty, smoky tempeh bacon, vegan cheddar, greens & chipotle aioli.', price: '$15.50', tags: ['Popular', 'VG'] },
            { name: 'Baja Fiesta Bowl', description: 'Seasoned black beans, cilantro-lime rice, roasted sweet potatoes, cashew crema & fresh salsa.', price: '$15.00', tags: ['Popular', 'VG', 'GF'] },
            { name: 'Golden Curry & Samosa Plate', description: 'Fragrant coconut veggie curry over jasmine rice paired with crisp spiced samosas.', price: '$16.00', tags: ['VG'] },
          ],
        },
        {
          title: 'Morning & Vegan Sweets',
          items: [
            { name: 'Gluten-Free Berry Pancakes (Until Noon)', description: 'Fluffy plant-based pancakes topped with berry compote & pure maple syrup.', price: '$13.00', tags: ['VG', 'GF'] },
            { name: 'House Peanut Butter Bar / Cookie Pie', description: 'Rich scratch-made vegan treats paired with cold brew or local kombucha.', price: '$6.50', tags: ['Popular', 'VG'] },
          ],
        },
      ],
    },
    {
      id: 'el-local',
      name: 'El Local',
      type: 'food-truck',
      category: 'Mexican & Southwestern',
      district: 'Center St & 100 W',
      address: '56 W 100 S, Moab, UT 84532',
      hours: 'Thu – Mon 11:30 AM – 8:00 PM',
      priceTier: '$',
      tagline: '4.9-star backyard taco truck famed for Dirty Brisket tacos, pineapple adobada & gorditas',
      summary:
        'Tucked into the laid-back Backyard Theater courtyard on the north side of W 100 South (between S 100 W and S Main St), El Local is a 4.9-star Moab sensation! Order seared Dirty Brisket tacos with Colorado sauce, sweet-heat pineapple adobada, or stuffed corn gorditas.',
      highlights: ['North Side of W 100 S', '4.9★ Backyard Courtyard Truck', 'Famous Dirty Brisket Tacos', 'Stuffed Corn Gorditas'],
      x: 645,
      y: 1848,
      sprite: { kind: 'truck', body: '#2a9d8f', roof: '#fff4d6', awningA: '#e76f51', awningB: '#f4a261', icon: 'taco' },
      menuNote: 'Representative food truck menu. Enjoy outdoor seating at the Backyard Theater!',
      menu: [
        {
          title: 'Signature Tacos & Gorditas',
          items: [
            { name: 'Dirty Brisket Tacos (3)', description: 'Slow-braised brisket drenched in rich pork Colorado sauce, melted cheese, cilantro & guac on white corn.', price: '$15.50', tags: ['Popular', 'GF'] },
            { name: 'Pineapple Adobada (Al Pastor) Tacos (3)', description: 'Marinated spiced pork seared with charred fresh pineapple, onion & melted cheese.', price: '$14.50', tags: ['Popular', 'GF'] },
            { name: 'Stuffed Corn Gorditas (2)', description: 'Thick handmade corn pockets stuffed with chile relleno & beans or adobada.', price: '$13.50', tags: ['Popular', 'GF'] },
            { name: 'Montado Super Burrito', description: 'Loaded burrito grilled crispy with melted cheese crust & fresh guacamole.', price: '$14.50' },
          ],
        },
      ],
    },
    {
      id: 'la-preferida',
      name: 'La Preferida (Tacos Y Birria)',
      type: 'food-truck',
      category: 'Mexican & Southwestern',
      district: 'South Main',
      address: '420 Kane Creek Blvd, Moab, UT 84532',
      hours: 'Daily 11:00 AM – 8:00 PM',
      priceTier: '$',
      tagline: '4.9-star Kane Creek Blvd legend for cheesy birria tacos, consommé & street burritos',
      summary:
        'Worth every pedal stroke down Kane Creek Boulevard! Parked on the north side of Kane Creek Blvd with shaded picnic tables and a staggering 4.9-star rating across 400+ reviews, La Preferida serves Moab’s crispiest cheesy quesabirria tacos with rich dipping consommé.',
      highlights: ['North Side of Kane Creek Blvd', '4.9★ Moab Birria Legend', 'Crisp Quesabirria & Consommé', 'Shaded Outdoor Tables'],
      x: 495,
      y: 2292,
      sprite: { kind: 'truck', body: '#d9483b', roof: '#ffe8a3', awningA: '#f0b429', awningB: '#2f8a4b', icon: 'taco' },
      menuNote: 'Representative truck menu. Salsas made fresh every morning!',
      menu: [
        {
          title: 'Birria & Street Classics',
          items: [
            { name: 'Quesabirria Plate (3 + Consommé)', description: 'Three crisp dipped corn tortillas filled with tender spiced beef birria & melted cheese + rich broth.', price: '$15.50', tags: ['Popular', 'GF'] },
            { name: 'Carne Asada / Carnitas Street Tacos (4)', description: 'Chargrilled steak or slow-cooked carnitas with cilantro, onion, lime & fiery salsa.', price: '$14.00', tags: ['Popular', 'GF'] },
            { name: 'Birria Ramen / Loaded Torta', description: 'Savory birria consommé noodle bowl or toasted telera roll piled with meat, avocado & jalapenos.', price: '$14.50', tags: ['Popular'] },
          ],
        },
      ],
    },
    {
      id: 'teys-mexican',
      name: 'Tey’s Homemade Mexican Food',
      type: 'food-truck',
      category: 'Mexican & Southwestern',
      district: 'South Main',
      address: '500 S Main St, Moab, UT 84532',
      hours: 'Mon – Sat 11:00 AM – 7:00 PM',
      priceTier: '$',
      tagline: '4.9-star South Main food truck dishing out homemade tamales, tacos & giant burritos',
      summary:
        'Parked right on the west side of S Main Street (just north of Moab Canyon Pizza Co.), Tey’s Homemade Mexican Food earns a glowing 4.9-star following for genuine home-cooked flavors—fluffy steamed tamales, tender carnitas tacos, and fresh-grilled burritos made with love.',
      highlights: ['West Side of S Main St', '4.9★ Homemade Flavors', 'Scratch Steamed Tamales', 'Fast & Friendly Window'],
      x: 942,
      y: 2466,
      sprite: { kind: 'truck', body: '#e07a5f', roof: '#fff8e6', awningA: '#3d8f66', awningB: '#ffffff', icon: 'taco' },
      menuNote: 'Representative food truck menu.',
      menu: [
        {
          title: 'Homemade Favorites',
          items: [
            { name: 'Scratch Pork or Green Chile Tamales (2)', description: 'Fluffy masa steamed in corn husks with slow-simmered red pork or roasted green chile & cheese.', price: '$10.50', tags: ['Popular', 'GF'] },
            { name: 'Tey’s Homemade Burrito', description: 'Choice of carne asada, carnitas, or shredded chicken with rice, beans, pico & salsa.', price: '$12.50', tags: ['Popular'] },
            { name: 'Street Taco Trio', description: 'Three warm corn tortillas topped with your choice of slow-cooked meat, cilantro & lime.', price: '$11.50', tags: ['GF'] },
          ],
        },
      ],
    },
    {
      id: 'el-charro-loco',
      name: 'El Charro Loco Food Truck',
      type: 'food-truck',
      category: 'Mexican & Southwestern',
      district: 'South Main',
      address: '1269 S US-191, Moab, UT 84532',
      hours: 'Daily 11:00 AM – 8:00 PM (Seasonal)',
      priceTier: '$',
      tagline: '4.8-star South US-191 taco truck for sizzling carne asada, tortas & spicy salsas',
      summary:
        'Stationed on the east side of South US-191 on the southern approach into town, El Charro Loco serves authentic, generously portioned street tacos, cheesy mulitas, loaded tortas, and crisp quesadillas fresh off the grill.',
      highlights: ['East Side of South US-191', '4.8★ Authentic Street Tacos', 'Cheesy Mulitas & Tortas', 'Easy South-Town Pull-Off'],
      x: 1352,
      y: 2918,
      sprite: { kind: 'truck', body: '#c84b31', roof: '#f7efd8', awningA: '#f2b84b', awningB: '#3d8247', icon: 'taco' },
      menuNote: 'Representative food truck menu. Seasonal hours may vary.',
      menu: [
        {
          title: 'Sizzling Street Favorites',
          items: [
            { name: 'Charro Street Tacos (4)', description: 'Asada, al pastor, or pollo on warm corn tortillas with grilled onion, cilantro & salsa verde.', price: '$13.50', tags: ['Popular', 'GF'] },
            { name: 'Cheesy Asada Mulitas (2)', description: 'Two crisped corn tortillas stacked with melted Monterey Jack, grilled steak & guacamole.', price: '$12.50', tags: ['Popular', 'GF'] },
            { name: 'El Charro Loaded Torta', description: 'Toasted Mexican roll packed with carne asada, refried beans, avocado, lettuce & jalapeños.', price: '$13.50' },
          ],
        },
      ],
    },
    {
      id: 'smoked-bowls',
      name: 'Smoked Bowls',
      type: 'food-truck',
      category: 'BBQ & Smokehouse',
      district: 'South Main',
      address: '1076 S Main St, Moab, UT 84532',
      hours: 'Mon – Sat 11:00 AM – 7:00 PM',
      priceTier: '$$',
      tagline: 'Hearty ember-roasted & smoked protein bowls right along South Main Street',
      summary:
        'Stationed on the east side of South Main Street (US-191) just north of Jefferson Street, Smoked Bowls serves up generous, smoky post-adventure rice and grain bowls piled with wood-smoked meats, roasted veggies, and house sauces.',
      highlights: ['East Side of South Main St', 'Hearty Smoked Protein Bowls', 'Fast Trailhead Pull-Off', 'Filling Post-Ride Fuel'],
      x: 1304,
      y: 2844,
      sprite: { kind: 'truck', body: '#6b4226', roof: '#f5e2ba', awningA: '#d96b43', awningB: '#3b1f12', icon: 'bbq' },
      menuNote: 'Representative menu — daily smoked meats & bowls rotate seasonally.',
      menu: [
        {
          title: 'Signature Smoked Bowls',
          items: [
            { name: 'Smokehouse Brisket Bowl', description: 'Slow-smoked brisket over warm seasoned rice with charred corn, pickled onions & tangy BBQ glaze.', price: '$16.00', tags: ['Popular', 'GF'] },
            { name: 'Ember-Roasted Chicken Bowl', description: 'Wood-roasted chicken, slaw, black beans, crispy shallots & smoky chipotle drizzle.', price: '$14.50', tags: ['Popular', 'GF'] },
            { name: 'Pulled Pork Comfort Bowl', description: 'Tender smoked pork shoulder over rice or creamy mac with sweet-heat house sauce.', price: '$15.00' },
          ],
        },
      ],
    },
    {
      id: 'little-asian-kitchen',
      name: 'Little Asian Kitchen',
      type: 'food-truck',
      category: 'Asian & Sushi',
      district: 'South Main',
      address: '1269 S Hwy 191, Moab, UT 84532',
      hours: 'Mon – Sat 11:00 AM – 7:30 PM',
      priceTier: '$$',
      tagline: 'Beloved South Highway 191 food truck serving fresh Korean & Asian fusion bowls',
      summary:
        'Sharing the lively 1269 S Highway 191 food-truck lot on the northeast side of South US-191 right alongside El Charro Loco, Little Asian Kitchen earns rave reviews from locals and travelers for freshly cooked Korean bulgogi bowls, spicy stir-fries, and crispy dumplings.',
      highlights: ['1269 S Hwy 191 Food Lot', 'Fresh Korean & Asian Fusion', 'Made-to-Order Hot Bowls', 'Easy South Moab Parking'],
      x: 1392,
      y: 2992,
      sprite: { kind: 'truck', body: '#c9382b', roof: '#fff8e6', awningA: '#2b8a9e', awningB: '#f5e2ba', icon: 'noodle' },
      menuNote: 'Representative food truck menu — seasonal specials rotate on the truck board.',
      menu: [
        {
          title: 'Korean & Asian Fusion Favorites',
          items: [
            { name: 'Korean Bulgogi Beef Bowl', description: 'Sweet-savory marinated seared beef over steamed rice with crisp veggies & toasted sesame.', price: '$15.50', tags: ['Popular'] },
            { name: 'Spicy Teriyaki Chicken Bowl', description: 'Chargrilled glazed chicken with house chili sauce, broccoli & jasmine rice.', price: '$14.50', tags: ['Popular', 'Spicy'] },
            { name: 'Crispy Potstickers & Spring Rolls', description: 'Golden pan-seared dumplings and crunchy veggie rolls with savory dipping sauce.', price: '$8.50', tags: ['V'] },
          ],
        },
      ],
    },
  ];

  const ox = ns.MOAB_OFFSET_X || 0;
  const oy = ns.MOAB_OFFSET_Y || 0;
  const archesSpots = (ns.ARCHES_SPOTS || []).map((s) => ({ ...s, x: s.x + ox }));
  const moabSpots = [
    ...(ns.RESTAURANTS || []),
    ...(ns.FOOD_TRUCKS || []),
    ...(ns.CIVIC_BUILDINGS || []),
    ...(ns.TRAILS_AND_PARKS || []),
    ...(ns.VISITOR_ESSENTIALS || []),
  ].map((s) => ({ ...s, x: s.x + ox, y: s.y + oy }));

  ns.ALL_SPOTS = [...archesSpots, ...moabSpots];
})(window.MoabMap);
