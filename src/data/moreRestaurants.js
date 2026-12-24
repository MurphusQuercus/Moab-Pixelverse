window.MoabMap = window.MoabMap || {};

(function (ns) {
  // 21 additional Google-Maps-verified Moab restaurants (including Cactus Jack's & Elsie's Cafe!)
  ns.MORE_RESTAURANTS = [
    // ================= NORTH US-191 & NORTH MAIN =================
    {
      id: 'proper-brewing',
      name: 'Proper Brewing & Burger Co.',
      type: 'restaurant',
      category: 'Brewery & Pub',
      district: 'North Moab & Cliffside',
      address: '1393 N Hwy 191, Moab, UT 84532',
      hours: 'Daily 12:00 PM – 9:30 PM',
      priceTier: '$$',
      tagline: 'Utah craft brewery & creative burger house on the north approach into town',
      summary:
        'Located on the west side of North US-191 just south of the Colorado River crossing (near Moab Springs & Element), Proper Brewing pairs small-batch Utah craft ales with gourmet beef and house-made vegan burgers, wings, and crispy sweet potato fries.',
      highlights: ['West Side of N Hwy 191', 'Utah Craft Beers on Tap', 'Creative Beef & Vegan Burgers', 'Close to Arches Entrance'],
      x: 520,
      y: 304,
      sprite: { kind: 'brewery', wall: '#8f6b4a', roof: '#34495e', accent: '#f2b84b', trim: '#251e18', icon: 'beer' },
      menuNote: 'Features ~20 rotating Utah-brewed Proper craft beers on tap, dog-friendly patio & family-friendly counter service!',
      menu: [
        {
          title: 'Starters & Shareables',
          items: [
            { name: 'Proper Nachos', description: 'Crisp tortilla chips loaded with warm cheese sauce, shredded cheddar, tomatoes, red onions & fixings.', price: '$14', tags: ['Popular', 'V'] },
            { name: 'Black Bean Poblano Vegan Chili', description: 'Hearty house-simmered black bean & roasted poblano chili served with crisp saltines.', price: '$9', tags: ['VG'] },
            { name: 'Creamy Tomato Soup', description: 'Velvety roasted tomato soup topped with herbed cream cheese & warm toast points.', price: '$9', tags: ['V'] },
            { name: 'Poutine, Onion Rings & Sweet Potato Fries', description: 'Pub-style gravy cheese-curd poutine, beer-battered onion rings & crisp sweet potato fries.', price: '$8–$13', tags: ['V'] },
          ],
        },
        {
          title: 'Dry-Aged Burgers & Sandwiches',
          items: [
            { name: 'Proper Style Burger', description: 'Dry-aged sirloin patty, caramelized onions, American cheese, zucchini pickles, lettuce, tomato & Proper sauce.', price: '$16', tags: ['Popular'] },
            { name: 'Johnny Utah', description: 'Chargrilled chicken or sirloin burger with smoked turkey pastrami, Russian dressing, coleslaw & zucchini pickles.', price: '$17', tags: ['Popular'] },
            { name: 'Notorious P.I.G.', description: 'Slow-roasted pulled pork, house BBQ sauce, crunchy coleslaw, pickled jalapeños & crisp onion rings.', price: '$17', tags: ['Popular'] },
            { name: 'Flyin’ Hawaiian / Sundance Kid / Rarebit', description: 'Pineapple-ham teriyaki burger, smoky bacon onion-ring burger, or velvety beer-cheese rarebit burger.', price: '$17' },
            { name: 'Fiery Furnace / Oh My Cod', description: 'Spicy buffalo-jalapeño burger or crispy fried cod sandwich with cabbage, tomato, pickled red onion & tartar.', price: '$17', tags: ['Spicy'] },
            { name: 'Classic Cheeseburger & Vegan Burgers', description: 'Dry-aged sirloin classic or house plant-based burger patty swap on any burger.', price: '$15', tags: ['VG'] },
          ],
        },
        {
          title: 'Proper Craft Beers & Shakes',
          items: [
            { name: '20 Rotating Proper Draft Taps', description: 'House-brewed lagers, pilsners, mango/strawberry wheat ales, hazy & session IPAs & nitro chocolate milk stouts.', price: '$7', tags: ['Popular'] },
            { name: 'Utah Craft Cocktails & Milkshakes', description: 'Local-spirit cocktails, wines & thick hand-spun shakes.', price: '$7–$12' },
          ],
        },
      ],
    },
    {
      id: 'broken-oar',
      name: 'The Broken Oar Restaurant',
      type: 'restaurant',
      category: 'BBQ & Smokehouse',
      district: 'North Main',
      address: '53 W 400 N, Moab, UT 84532',
      hours: 'Daily 4:30 PM – 9:30 PM',
      priceTier: '$$',
      tagline: 'Rustic Moab institution famous for slow-smoked BBQ, ribs, burgers & sweet potato fries',
      summary:
        'Tucked on the south side of W 400 North just off Main Street in a warm timber lodge, The Broken Oar is one of Moab’s highest-rated dinner spots (over 4,800 reviews!). Famous for fall-off-the-bone smoked ribs, tender brisket sandwiches, handcrafted Oar Burgers, and addictive sweet potato fries.',
      highlights: ['South Side of W 400 N', '4,800+ Rave Local Reviews', 'Smoked Ribs & Brisket', 'Famous Sweet Potato Fries'],
      x: 660,
      y: 628,
      sprite: { kind: 'lodge', wall: '#9e623c', roof: '#4a2617', accent: '#e5a93c', trim: '#2e160d', icon: 'bbq' },
      menuNote: 'Burgers served open-face on toasted ciabatta (beef or chicken breast) with famous sweet potato fries, regular fries, or onion rings!',
      menu: [
        {
          title: 'Starters & Famous Sides',
          items: [
            { name: 'Signature House-Blend Sweet Potato Fries', description: 'Moab’s most talked-about crisp golden sweet potato fries served with dipping sauce.', price: '$10', tags: ['Popular', 'V'] },
            { name: 'Fried Portabella Mushrooms', description: 'Crispy battered thick-sliced portabella mushrooms fried golden.', price: '$12', tags: ['Popular', 'V'] },
            { name: 'Cheese Curds, Onion Rings & Loaded Fries', description: 'Beer-battered sweet onion rings, golden cheese curds & smoked-meat loaded fries.', price: '$11–$15', tags: ['V'] },
          ],
        },
        {
          title: 'Signature Oar Burgers (Toasted Ciabatta)',
          items: [
            { name: 'The Oar Burger', description: 'Local legend stacking charbroiled chuck patty with savory pastrami, crisp bacon & melted Swiss.', price: '$18', tags: ['Popular'] },
            { name: 'Muscle Man Burger', description: 'Loaded with house-smoked pulled pork, smoky bacon, sharp cheddar & tangy house BBQ sauce.', price: '$18', tags: ['Popular'] },
            { name: 'Miners Cabin Burger', description: 'Topped with fresh sliced avocado, crisp bacon, beer-battered onion rings & house BBQ.', price: '$18', tags: ['Popular'] },
            { name: 'Fiery Furnace Burger', description: 'Pepper jack cheese, grilled jalapeños, caramelized onions & signature sriracha bourbon drizzle.', price: '$16', tags: ['Popular', 'Spicy'] },
            { name: 'Desolation Canyon / Moab Daily Burger', description: 'Fresh avocado, bacon, Swiss & chipotle mayo ($18) — or All-American cheddar classic ($16).', price: '$16–$18' },
          ],
        },
        {
          title: 'Smokehouse Sandwiches & Entrees',
          items: [
            { name: 'House-Smoked Pulled Pork / Brisket Sandwich', description: 'Slow-smoked pulled pork with bacon, cheddar & BBQ, or tender smoked brisket on toasted ciabatta.', price: '$17', tags: ['Popular'] },
            { name: '“Steel Bender” Hot Italian Beef Dip', description: 'Savory hot roast beef piled with caramelized peppers, onions & zesty giardiniera on ciabatta.', price: '$17', tags: ['Popular'] },
            { name: '“Rubicon” Grilled Rye Sandwich', description: 'Pastrami & smoked ham on grilled rye with melted Swiss, jalapeño coleslaw & chipotle mayo.', price: '$17' },
            { name: 'Slow-Smoked BBQ Ribs & Smoker Platters', description: 'Tender dry-rubbed ribs & pit platters served with scratch sides.', price: '$27', tags: ['Popular', 'GF'] },
            { name: 'Fish & Chips, Steaks, Seafood & Pasta', description: 'Crisp battered Fish & Chips ($21), seasonal Barramundi/steaks & creamy chicken alfredo.', price: '$21–$36' },
          ],
        },
      ],
    },
    {
      id: 'sweet-cravings',
      name: 'Sweet Cravings Bakery + Bistro',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'North Main',
      address: '397 N Main St, Moab, UT 84532',
      hours: 'Daily 7:00 AM – 3:00 PM',
      priceTier: '$',
      tagline: 'Sunny scratch bakery & bistro for Moab Mania toast, Moab Cristo paninis & scones',
      summary:
        'A beloved morning-and-lunch magnet on the west side of North Main just south of W 400 North! Sweet Cravings pairs a bursting pastry case of warm wild-blueberry scones and banana bread with unforgettable breakfast sandwiches, giant breakfast burritos, and pressed gourmet paninis.',
      highlights: ['West Side of N Main (South of 400 N)', 'Famous Moab Cristo & Pipe Dream', 'Fresh Scones & Pastries', 'Great Trail Picnic Box Lunches'],
      x: 874,
      y: 624,
      sprite: { kind: 'cafe', wall: '#f7d9c4', roof: '#8f3d56', accent: '#f2c14e', trim: '#4b232e', icon: 'muffin' },
      menuNote: 'Breakfast served daily until 10:45 AM; hot paninis, deli sandwiches, wraps & famous scratch bakery all day until 3 PM!',
      menu: [
        {
          title: 'Breakfast Sandwiches & Burritos',
          items: [
            { name: 'Moab Mania', description: 'Crispy bacon, creamy brie, scrambled eggs, fresh avocado, red onion & signature mania sauce on grilled sourdough.', price: '$13.50', tags: ['Popular'] },
            { name: 'The Pipe Dream', description: 'Scrambled eggs, melted pepper jack, fresh spinach, tomato & avocado grilled golden on sourdough.', price: '$12.50', tags: ['Popular', 'V'] },
            { name: 'Crave / Nacho / Veggie Burritos', description: 'Eggs, tater tots & homemade salsa with bacon/chorizo/sausage — or Nacho with green chiles & queso!', price: '$12.50', tags: ['Popular'] },
            { name: 'Get Up and Go / Hot Ham & Cheddar', description: 'Bacon, ham, egg, cheddar & queso on English muffin (try green chiles "Matt’s way"!), or Hawaiian roll melt.', price: '$11.50' },
            { name: 'Starting Right Bagel / The Basics', description: 'Grilled egg, cheddar & bacon bagel — or eggs, bacon & English muffin with homemade strawberry jam.', price: '$10.50' },
          ],
        },
        {
          title: 'Hot Paninis & Deli Sandwiches',
          items: [
            { name: 'The Kokopelli (Top Seller)', description: 'Sliced turkey, crispy bacon, cheddar, house aioli, black olives, red onion & avocado grilled on sourdough.', price: '$14.50', tags: ['Popular'] },
            { name: 'The Monte Cristo (Moab Cristo)', description: 'Crisp grilled ham, melted Swiss & Dijon on sourdough dusted with powdered sugar + homemade strawberry jam.', price: '$14.50', tags: ['Popular'] },
            { name: 'Tuscano Panini', description: 'Roasted turkey breast, house basil pesto, fresh mozzarella & sun-dried tomatoes pressed on sourdough.', price: '$14.00' },
            { name: 'Great Escape / The Blast / Cold Wraps & Salads', description: 'Ham, Swiss & honey mustard on pretzel roll, plus trail-ready deli wraps & fresh salads.', price: '$13.50' },
          ],
        },
        {
          title: 'Scratch Bakery & Drinks',
          items: [
            { name: 'Wild Blueberry & Raspberry White Choc Scones', description: 'Famous sweet, buttery homemade fruit scones baked fresh every morning.', price: '$4.75', tags: ['Popular', 'V'] },
            { name: 'Crumble Muffins, Cinnamon Roll Cake & Sweet Loaves', description: 'Peach or blueberry crumble muffins, banana, lemon poppy seed, orange & coconut breads.', price: '$4.50+', tags: ['V'] },
            { name: 'Espresso, Moab Palmer & Dragon Fruit Spritzer', description: 'Full espresso bar, house peach-lemonade iced tea & tropical fruit refreshers.', price: '$5.25', tags: ['VG'] },
          ],
        },
      ],
    },
    {
      id: 'moyo-frozen-yogurt',
      name: 'MOYO - Moab Frozen Yogurt',
      type: 'restaurant',
      category: 'Sweets & Treats',
      district: 'North Main',
      address: '331 N Main St, Moab, UT 84532',
      hours: 'Daily 12:00 PM – 10:00 PM',
      priceTier: '$',
      tagline: 'Self-serve frozen yogurt, dairy-free sorbets & massive desert toppings bar',
      summary:
        'A bright, cheerful North Main cooldown stop on the west side of Main Street between Sweet Cravings and Antica Forma! Swirl your own tart frozen yogurt, decadent chocolate custard, or refreshing fruit sorbet and pile it high with fresh fruit, mochi, bobas, and hot fudge.',
      highlights: ['West Side of N Main St', 'Self-Serve FroYo & Sorbet', '40+ Fresh Toppings', 'Family Evening Favorite'],
      x: 874,
      y: 704,
      sprite: { kind: 'cafe', wall: '#ffe6f0', roof: '#4ea8de', accent: '#ff70a6', trim: '#38304c', icon: 'gelato' },
      menuNote: '15 rotating taps (10 flavors + 5 twists) plus frozen custard, Italian water ice, gelati & 30–70+ toppings!',
      menu: [
        {
          title: 'Self-Serve FroYo, Custard & Italian Ice',
          items: [
            { name: 'Self-Serve Frozen Yogurt (15 Taps)', description: '10 individual flavors + 5 twists including Cake Batter, Tart, Salted Caramel & dairy-free Pineapple Dole Whip.', price: '$0.69/oz', tags: ['Popular', 'V', 'GF'] },
            { name: 'Rich Frozen Custard & Italian Gelato', description: 'Velvety creamy custard and rotating dense artisan gelato flavors.', price: '$0.69/oz', tags: ['Popular', 'V'] },
            { name: 'Dairy-Free Italian Ice & Layered Gelati', description: 'Refreshing mango, lemon, watermelon, cherry, cotton candy, root beer & horchata ice — layer with custard for a Gelati!', price: '$5–$8', tags: ['Popular', 'VG', 'GF'] },
          ],
        },
        {
          title: 'Toppings Bar, Cookies & Shakes',
          items: [
            { name: '30–70+ Loaded Toppings Bar', description: 'Fresh strawberries, strawberry popping boba, mochi, Heath bar bits, chocolate chunks, cookie crumbles & warm Nutella!', price: 'By Weight', tags: ['Popular', 'V'] },
            { name: 'Custom Cookie Ice Cream Sandwiches & Cheesecake', description: 'House-baked gourmet cookies pressed with custard, plus decadent cheesecake slices, smoothies & shakes.', price: '$6–$9', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'thai-bella',
      name: 'Thai Bella Moab',
      type: 'restaurant',
      category: 'Asian & Sushi',
      district: 'North Main',
      address: '218 N 100 W, Moab, UT 84532',
      hours: 'Daily 2:00 PM – 9:30 PM',
      priceTier: '$$',
      tagline: 'Charming cottage restaurant for elevated Thai curries, Khao Soi & cocktails',
      summary:
        'Set inside a cozy, art-filled historic cottage on the east side of N 100 West just north of W 200 North, Thai Bella Moab is wildly beloved for rich Northern Thai Khao Soi noodle curry, tender sous vide duck, fragrant Pad Thai, and tropical craft cocktails.',
      highlights: ['East Side of N 100 W (North of 200 N)', '2,600+ Rave Reviews', 'Northern Thai Khao Soi', 'Vegan & Gluten-Free Friendly'],
      x: 452,
      y: 785,
      sprite: { kind: 'asian', wall: '#f2d8b3', roof: '#3d5a58', accent: '#e07a5f', trim: '#293836', icon: 'noodle' },
      menuNote: 'Custom spice levels & proteins (tofu, veggies, chicken, beef, shrimp); renowned for Northern Thai Khao Soi & Sous Vide Duck!',
      menu: [
        {
          title: 'Starters & Noodle Soups',
          items: [
            { name: 'Fresh Summer Rolls / Golden Egg Rolls', description: 'Crisp herb-packed rice-paper rolls or golden fried egg rolls with house dipping sauces.', price: '$10', tags: ['V'] },
            { name: 'Crispy Gyoza / Cream Cheese Wontons / Tempura', description: 'Golden pork-and-veggie potstickers, crisp wontons & tempura with sweet Thai chili glaze.', price: '$10' },
            { name: 'Tom Yum / Boat Noodle / Thai Noodle Soup', description: 'Aromatic steaming Thai noodle soups plus silky galangal-lemongrass Tom Kha coconut soup.', price: '$15–$18', tags: ['Popular', 'GF'] },
          ],
        },
        {
          title: 'Khao Soi & Wok Noodles',
          items: [
            { name: 'Northern Thai Khao Soi (House Signature)', description: 'Egg noodles in rich golden yellow curry sauce crowned with crunchy crispy noodles, onions, cilantro & lime.', price: '$18', tags: ['Popular', 'Spicy'] },
            { name: 'Thai Bella Pad Thai', description: 'Thin rice noodles wok-seared in tangy house tamarind glaze with egg, bean sprouts & scallions.', price: '$18', tags: ['Popular', 'GF'] },
            { name: 'Drunken Noodle (Pad Kee Mao)', description: 'Wide rice noodles stir-fried with garlic-chili basil sauce, bamboo shoots, green beans, peppers & egg.', price: '$18', tags: ['Popular', 'Spicy'] },
            { name: 'Pad Si Eiw / Thai Egg Noodle Lo Mein', description: 'Wide rice noodles with broccoli & sweet soy, or sesame-tossed veggie egg noodles.', price: '$18' },
          ],
        },
        {
          title: 'Curries, House Specials & Dessert',
          items: [
            { name: 'Sous Vide Duck (Chef’s Signature)', description: 'Slow-cooked flash-fried duck legs served with choice of Red Curry, Massaman, Cashew, Basil, or Ginger sauce.', price: '$28', tags: ['Popular', 'GF'] },
            { name: 'Red, Green & Massaman Coconut Curries', description: 'Rich creamy curries simmered with bamboo shoots, veggies & Thai basil alongside jasmine rice.', price: '$19', tags: ['GF'] },
            { name: 'Pineapple Fried Rice / Pad Kra Pao Thai Basil', description: 'Sweet savory pineapple fried rice or spicy garlic-basil stir-fry.', price: '$18' },
            { name: 'Mango Sweet Sticky Rice', description: 'Warm sweet coconut sticky rice paired with ripe fresh mango.', price: '$10', tags: ['VG', 'GF'] },
          ],
        },
      ],
    },
    {
      id: 'rooted-vine',
      name: 'Rooted Vine',
      type: 'restaurant',
      category: 'Fine Dining & Grill',
      district: 'Downtown Main St',
      address: '137 N Main St, Moab, UT 84532',
      hours: 'Wed – Sun 4:00 PM – 10:00 PM',
      priceTier: '$$$',
      tagline: 'Intimate downtown wine bar serving curated flights, artisan boards & flatbreads',
      summary:
        'Right beside Love Muffin Cafe on the west side of Main Street, Rooted Vine is Moab’s cozy 4.9-star wine lounge and small-plates kitchen. Unwind after a canyon hike with thoughtful wine flights, artisan cheese & charcuterie boards, warm flatbreads, and seasonal tapas.',
      highlights: ['West Side of N Main (Next to Love Muffin)', '4.9★ Curated Wine Bar', 'Artisan Cheese & Charcuterie', 'Cozy Evening Lounge'],
      x: 874,
      y: 988,
      sprite: { kind: 'brick', wall: '#d9c5b2', roof: '#5e2b3c', accent: '#c9974d', trim: '#381924', icon: 'wine' },
      menuNote: '21+ curated downtown wine bar featuring 40+ global wines with tasting notes; entire food & bottle menu also available to-go!',
      menu: [
        {
          title: 'Artisan Boards & Antipasto',
          items: [
            { name: 'Rooted Vine Board', description: 'Signature sharing assortment of cured Italian meats, artisan cheeses, fresh fruit & roasted nuts.', price: '$26', tags: ['Popular'] },
            { name: 'Artisanal Cheese Board', description: 'Curated cheeses paired with dried apricots, grapes, honeycomb, fig jam, olives, butter, crackers & baguette.', price: '$24', tags: ['Popular', 'V'] },
            { name: 'Gathering Board / Antipasto Plate', description: 'Premium cured meats platter or beef bresaola, cheese, green olives, apricots, nuts & French baguette.', price: '$24' },
          ],
        },
        {
          title: 'Crostini, Small Plates & Mains',
          items: [
            { name: 'Smoked Salmon Crostini', description: 'Toasted baguette topped with smoked salmon, cream cheese, dill, capers, red onion, lemon & Parmesan.', price: '$16', tags: ['Popular'] },
            { name: 'Crostini alla Toscana', description: 'Toasted baguette layered with ripe tomatoes, onion, cream cheese, fresh basil, balsamic glaze & Parmesan.', price: '$14', tags: ['V'] },
            { name: 'Garlic Butter Steak Bites / Polpette', description: 'Tender seared garlic-butter steak bites or savory Italian meatballs made for wine pairing.', price: '$17', tags: ['Popular'] },
            { name: 'Cocktail di Gamberi (Shrimp Cocktail)', description: 'Jumbo chilled shrimp with cocktail sauce, sundried tomato, basil, lemon & French baguette.', price: '$17' },
            { name: 'Pizza Prosciutto / Pasta Fettuccine', description: 'Crisp savory prosciutto artisan flatbread pizza or rich sharing fettuccine.', price: '$18' },
            { name: 'Caprese Ciabatta / Mediterranean Salad', description: 'Fresh mozzarella, pesto & balsamic on ciabatta, or crisp olive-mozzarella salad (add steak or shrimp).', price: '$15', tags: ['V'] },
          ],
        },
        {
          title: 'Global Wines & Local Craft Brews',
          items: [
            { name: '40+ Global Wines (Glass, Flight, or To-Go Bottle)', description: 'Curated reds, whites & limited bottles with descriptive tasting cards & pairing guides.', price: '$12–$18+', tags: ['Popular'] },
            { name: 'Utah Craft Beers & Hard Seltzers', description: 'Local favorites from Moab Brewery, Epic Brewing & crisp seltzers.', price: '$7' },
          ],
        },
      ],
    },
    {
      id: 'elsies-cafe',
      name: 'Elsie’s Cafe (Old World Delights)',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'Downtown Main St',
      address: '87 N Main St, Moab, UT 84532',
      hours: 'Daily 7:30 AM – 4:00 PM (Seasonal)',
      priceTier: '$$',
      tagline: 'Charming French-Italian cafe for warm beignets, sweet & savory crepes & espresso',
      summary:
        'A cozy European-inspired gem right on the west side of North Main Street (between W Center St and W 100 N). Elsie’s Old World Delights brings Parisian and Italian cafe warmth to downtown Moab—serving fresh powdered-sugar beignets, buttery Croque Monsieur, sweet & savory crêpes, artisan gelato, and rich espresso.',
      highlights: ['West Side of N Main St', 'Fresh Traditional Beignets', 'Sweet & Savory Crêpes', 'Croque Monsieur & Gelato'],
      x: 876,
      y: 1285,
      sprite: { kind: 'cottage', wall: '#f7ead4', roof: '#4a6b82', accent: '#d96b6b', trim: '#3b241a', icon: 'coffee' },
      menuNote: 'Fresh traditional beignets, French crêpes, quiche, croissants, Greenwell Farms Kona pour-overs & artisan gelato!',
      menu: [
        {
          title: 'Beignets, Pastries & Crêpes',
          items: [
            { name: 'Elsie’s Fresh Traditional Beignets (3)', description: 'Warm pillowy fried French pastries buried in snowy powdered sugar — an unbelievable Moab deal!', price: '$2.50', tags: ['Popular', 'V'] },
            { name: 'Buttery Croissant / Pain au Chocolat', description: 'Flaky French laminated plain croissant ($4.50) or dark-chocolate filled pastry ($5.50).', price: '$4.50 / $5.50', tags: ['V'] },
            { name: 'Nutella & Banana / Strawberry & Cream Crêpe', description: 'Delicate French crêpe folded warm around rich Nutella & banana ($10.50) or fresh berries ($11.50).', price: '$10.50–$11.50', tags: ['Popular', 'V'] },
            { name: 'Lemon & Sugar / Spinach & Mushroom Crêpe', description: 'Classic bright citrus-sugar crêpe ($8.50) or savory sautéed spinach & mushroom ($10.50).', price: '$8.50 / $10.50', tags: ['V'] },
            { name: 'Ham & Cheese / Turkey, Arugula & Parmesan Crêpe', description: 'Generous savory crêpes folded warm with melted cheese & fresh herbs.', price: '$14.50', tags: ['Popular'] },
          ],
        },
        {
          title: 'Croque Monsieur, Croissants & Toasts',
          items: [
            { name: 'Classic Croque Monsieur (+Fried Egg $2.50)', description: 'Broiled Parisian ham & bubbling melted cheese sandwich (add a sunny fried egg for Madame!).', price: '$17.50', tags: ['Popular'] },
            { name: 'Smoked Salmon / Ham & Swiss / Egg & Bacon Croissant', description: 'Flaky croissants stuffed with cold-smoked salmon ($17.50), ham/turkey Swiss, or egg & bacon ($15).', price: '$15.00–$17.50', tags: ['Popular'] },
            { name: 'Avocado / Smoked Salmon / Anchovy Toast', description: 'Artisan toasts topped with fresh avocado ($13), smoked salmon ($17.50), or Raspberry & Jalapeño ($8).', price: '$8–$17.50' },
          ],
        },
        {
          title: 'Quiche, Soups, Coffee & Gelato',
          items: [
            { name: 'Scratch French Quiche & French Onion Soup', description: 'Ham & Cheese, Spinach-Ricotta-Sundried Tomato, or Spinach-Bacon quiche ($9.50–$10) & French Onion Soup ($9).', price: '$9–$10' },
            { name: 'Salad Niçoise / Caesar Salad', description: 'Classic Mediterranean tuna Salad Niçoise ($17.50) or crisp Caesar ($15).', price: '$15–$17.50' },
            { name: 'Kona Pour-Over, Turkish Coffee & Artisan Gelato', description: 'Greenwell Farms Kona pour-over, Turkish coffee, Italian hot chocolate, shakes & 10+ gelato flavors (pistachio, tiramisu, pear, mango)!', price: '$5–$8', tags: ['Popular', 'V'] },
          ],
        },
      ],
    },
    {
      id: 'dos-mas-desert-tropics',
      name: 'Dos Más Café & Desert Tropics',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'Center St & 100 W',
      address: '35–37 E Center St, Moab, UT 84532',
      hours: 'Daily 7:30 AM – 4:00 PM',
      priceTier: '$',
      tagline: 'Sunny East Center St duo for craft coffee, horchata lattes & tropical acai bowls',
      summary:
        'Side by side on the north side of East Center Street just off Main, Dos Más Café and Desert & Tropics Health Bar pair Latin-inspired specialty espresso and warm pastries with vibrant cold-pressed juices, protein smoothies, and fresh acai bowls.',
      highlights: ['North Side of E Center St', '4.8★ Coffee & Health Bar', 'Horchata Espresso Lattes', 'Fresh Smoothies & Acai Bowls'],
      x: 1155,
      y: 1495,
      sprite: { kind: 'cafe', wall: '#f5e1a4', roof: '#2a9d8f', accent: '#e76f51', trim: '#40281a', icon: 'coffee' },
      menuNote: 'Features side-by-side East Center St neighbors: Dos Más Café (#35) & Desert & Tropics Health Bar (#37)!',
      menu: [
        {
          title: 'Dos Más Café Espresso & Bakery (#35)',
          items: [
            { name: 'Café de Olla Spice Latte', description: 'House-made spiced piloncillo & Ceylon cinnamon syrup poured over bright artisanal espresso.', price: '$5.75', tags: ['Popular', 'V'] },
            { name: 'Artisanal Lattes, Cortados & Cold Brew', description: 'Small-batch specialty espresso drinks crafted with house syrups & oat/almond milk options.', price: '$5.25', tags: ['V'] },
            { name: 'Homemade Cakes, Pastries & Breakfast Sandwiches', description: 'Fresh morning pastries, moist house-baked cake slices & warm grab-and-go breakfast bites.', price: '$5–$10', tags: ['V'] },
          ],
        },
        {
          title: 'Desert & Tropics Bowls & Toasts (#37)',
          items: [
            { name: 'Sweet Nectar / Berries & Cream / Bliss Acai Bowls', description: 'Organic acai & smoothie bowls loaded with tropical fruit, granola & superfoods.', price: '$13.50', tags: ['Popular', 'V', 'GF'] },
            { name: 'Simply Avo / Pesto Caprese / Loaded / The Hive Toast', description: 'Artisan toasts from classic smashed avocado & pesto-mozzarella to honeyed Hive & Luxe toasts.', price: '$10–$13', tags: ['Popular', 'V'] },
          ],
        },
        {
          title: 'Smoothies & Cold-Pressed Juices (#37)',
          items: [
            { name: 'Mangonada / Dragon Fruit / True Blue Smoothies', description: 'Vibrant blends plus Peachy Keen, The Devoted, Nutty Nana & Purple Haze!', price: '$9.50', tags: ['Popular', 'VG', 'GF'] },
            { name: 'Go To Green / Beet The Heat / Sunkissed Juices', description: 'Fresh cold-pressed wellness juices, Rise & Root & fiery Turmeric Ginger immunity shots.', price: '$8.50', tags: ['VG', 'GF'] },
          ],
        },
      ],
    },

    // ================= SOUTH MAIN (EAST SIDE = ODD, WEST SIDE = EVEN) =================
    {
      id: 'deweys-restaurant',
      name: 'Dewey’s Restaurant & Bar',
      type: 'restaurant',
      category: 'Burgers & Diner',
      district: 'Downtown Main St',
      address: '57 S Main St, Moab, UT 84532',
      hours: 'Daily 11:30 AM – 9:30 PM',
      priceTier: '$$',
      tagline: 'Lively Main Street grill for comfort classics, steaks, mac & cheese & full bar',
      summary:
        'A welcoming downtown favorite tucked into McStiff’s Plaza on the east side of S Main Street (between E Center St and E 100 S). Dewey’s satisfies every craving after a day on the rocks—from slow-roasted blue cheese meatloaf and Ritz-crusted mac & cheese to NY strip steaks and jumbo pretzel boards.',
      highlights: ['East Side of S Main St', '2,500+ Reviews', 'Hearty American Comfort Food', 'Full Cocktail & Beer Bar'],
      x: 1048,
      y: 1712,
      sprite: { kind: 'pub', wall: '#c28b5b', roof: '#47362b', accent: '#d9483b', trim: '#2e1d14', icon: 'burger' },
      menuNote: 'All burgers & sandwiches come with crisp fries & pickle (turkey or veggie patty swaps available); full bar & lively downtown vibe!',
      menu: [
        {
          title: 'Appetizers & Bar Favorites',
          items: [
            { name: 'Jumbo Pretzel Charcuterie Board', description: 'Warm jumbo pretzel with walnuts, sharp cheddar, smoked Gouda, Brie, house pickles & cured meats.', price: '$18', tags: ['Popular'] },
            { name: 'Dewey’s Tower Sampler', description: 'Sweet potato tots, fries, onion rings, fried cheese curds & wings with 4 house dipping sauces.', price: '$22', tags: ['Popular'] },
            { name: 'English Poutine', description: 'Crispy fries loaded with savory corned beef, fried cheese curds, onions, mushrooms & rich Guinness gravy.', price: '$16', tags: ['Popular'] },
            { name: 'Homemade Lump Crab & Artichoke Dip', description: 'Warm creamy lump crab & artichoke dip served with crisp tri-color tortilla chips.', price: '$15' },
            { name: 'Thorn’s Basket / Wings & Tenders', description: 'Fried cheese curds or wings tossed in signature Honey Garlic Habanero, Buffalo, BBQ, or Sweet & Sour.', price: '$14', tags: ['Spicy'] },
          ],
        },
        {
          title: '8 oz Burgers & Sandwiches',
          items: [
            { name: 'Barnyard Burger', description: 'Half-pound beef patty crowned with a sunny-side-up egg, slow-roasted pulled pork & crumbled goat cheese.', price: '$19', tags: ['Popular'] },
            { name: 'Roman Empire Burger', description: '8 oz beef patty piled high with bacon, hearty beef chili, crispy onion rings & warm beer cheese.', price: '$19', tags: ['Popular'] },
            { name: 'Big River / BBQ Bacon Burger', description: 'Classic 8 oz beef burger with choice of cheese, or smoky BBQ sauce, crisp bacon & cheddar.', price: '$16–$18' },
            { name: 'Blackened Yellowfin Tuna / Blackened Chicken', description: 'Seared rare 6 oz Yellowfin tuna with scallion aioli & salsa, or blackened chicken with smoked Gouda & avocado.', price: '$18', tags: ['Popular'] },
            { name: 'Fried Haddock Fish Tacos / Dewey’s Dog', description: 'Crispy haddock tacos with slaw & sriracha aioli, or quarter-pound all-beef pub dog.', price: '$14–$17' },
          ],
        },
        {
          title: 'Entrees & Comfort Classics',
          items: [
            { name: 'Maine Lobster Mac & Cheese', description: 'Cavatappi pasta in velvety creamy cheeses tossed with sweet Maine lobster under buttery Ritz crumbs!', price: '$26', tags: ['Popular'] },
            { name: 'Ritz-Crusted Pulled Pork or Buffalo Chicken Mac', description: 'Baked three-cheese cavatappi customizable with smoky pulled pork or spicy buffalo chicken.', price: '$19', tags: ['Popular'] },
            { name: 'Dewey’s Housemade Meatloaf', description: 'Slow-roasted seared meatloaf topped with sautéed mushrooms, brown gravy & blue cheese crumbles.', price: '$22', tags: ['Popular'] },
            { name: 'Grilled Balsamic Steak Tips / NY Strip Steak', description: 'Charred balsamic-marinated beef tenderloin tips with fries & veg, or 10 oz NY Strip.', price: '$26–$34', tags: ['GF'] },
            { name: 'Crispy Haddock Fish & Chips / Chicken Marsala', description: 'Golden fried haddock with slaw & tartar, plus seasonal Chicken Cordon Bleu & Chimichurri.', price: '$20–$24' },
          ],
        },
      ],
    },
    {
      id: 'bonjour-bakery',
      name: 'Bonjour Bakery & Café',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'Downtown Main St',
      address: '59 S Main St, Moab, UT 84532',
      hours: 'Daily 7:00 AM – 4:00 PM',
      priceTier: '$$',
      tagline: 'Authentic French patisserie for croissants, macarons, smoked salmon toast & brunch',
      summary:
        'Right beside Dewey’s on the east side of S Main Street, Bonjour Bakery & Café fills the sidewalk with the scent of warm butter croissants, French macarons, fruit tarts, and espresso. Settle in for a Norwegian smoked salmon toast, Moroccan omelet, or flaky almond croissant.',
      highlights: ['East Side of S Main St', '1,900+ Rave Reviews', 'Flaky Croissants & Macarons', 'French Brunch & Espresso'],
      x: 1048,
      y: 1790,
      sprite: { kind: 'cafe', wall: '#fff3e0', roof: '#3d5a80', accent: '#e07a5f', trim: '#293241', icon: 'donut' },
      menuNote: 'Fresh French croissants & danishes baked daily; brunch sandwiches served with crispy roasted potatoes!',
      menu: [
        {
          title: 'French Croissants, Danishes & Crêpes',
          items: [
            { name: 'Butter, Almond & Chocolate Croissants', description: 'Flaky French-butter laminated croissants baked golden every morning ($4.25 plain / $4.75 filled).', price: '$4.25–$4.75', tags: ['Popular', 'V'] },
            { name: 'Bonjour Crêpes', description: 'Delicate crêpes filled with warm Nutella, banana & strawberries, OR lemon mascarpone & strawberries.', price: '$11.99', tags: ['Popular', 'V'] },
            { name: 'Maple Pecan, Raspberry Crown & Spinach Feta Danishes', description: 'Warm patisserie danishes (Apple Crown, Lemon/Strawberry Cream Cheese), macarons, eclairs & fruit tarts.', price: '$4.25–$5.50', tags: ['V'] },
          ],
        },
        {
          title: 'Brunch Plates & Croissant Sandwiches',
          items: [
            { name: 'Norwegian Smoked Salmon Sandwich', description: 'Smoked salmon, scrambled eggs, avocado, dill cream cheese & chipotle sauce on sourdough + roasted potatoes.', price: '$15.99', tags: ['Popular'] },
            { name: 'Cranberry Pecan Chicken Croissant', description: 'House chicken salad with dried cranberries, roasted pecans & crisp lettuce on butter croissant + potatoes.', price: '$13.99', tags: ['Popular'] },
            { name: 'Steak & Eggs / Grilled Pesto Chicken Sandwich', description: 'Sautéed steak, peppers, onions, eggs & mozzarella ($14.99), or pesto mozzarella chicken ($13.99).', price: '$13.99–$14.99' },
            { name: 'Mediterranean Plate & Veggie/Ham Omelettes', description: 'Scrambled eggs with spinach, feta, tomato & chipotle sauce, plus fluffy omelettes & French toast.', price: '$13.99', tags: ['V'] },
            { name: 'Asparagus Avocado / Vegan Falafel Sandwich', description: 'Fresh plant-forward brunch options served with roasted potatoes.', price: '$13.99', tags: ['VG'] },
          ],
        },
        {
          title: 'Flatbreads, Salads & Espresso',
          items: [
            { name: 'Margherita / Roasted Chicken & Avocado Flatbread', description: 'Crisp oven-baked flatbreads ($12.99–$13.99) plus classic Chicken Caesar Salad ($11.99+).', price: '$12.99–$13.99' },
            { name: 'Full French Espresso Bar & Smoothies', description: 'Cappuccino ($4.75), Latte ($4.75), Mocha ($5.25), Matcha & Chai ($5.00), Cold Brew ($5.50) & smoothies.', price: '$4.75–$5.50', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'cafe-italiano',
      name: 'Cafe Italiano',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'Downtown Main St',
      address: '83 S Main St, Moab, UT 84532',
      hours: 'Daily 7:00 AM – 3:00 PM',
      priceTier: '$',
      tagline: '4.9-star Italian espresso bar for toasted ciabatta paninis & fresh fruit smoothies',
      summary:
        'A super-loved 4.9-star downtown gem on the east side of S Main Street (across from Red Rock Bakery & Zax). Cafe Italiano whips up crisp pesto-mozzarella breakfast paninis on ciabatta, silky Italian lattes, and refreshing whole-fruit smoothies like the signature Avomazing.',
      highlights: ['East Side of S Main St', '4.9★ Rated Local Gem', 'Pesto Ciabatta Paninis', 'Fresh Smoothies & Espresso'],
      x: 1048,
      y: 1866,
      sprite: { kind: 'brick', wall: '#f0d8b8', roof: '#3d7a47', accent: '#c84b31', trim: '#4b2316', icon: 'coffee' },
      menuNote: 'Operates at both 83 S Main St & Café & Lounge Italiano inside the Gonzo Inn (100 W 200 S)!',
      menu: [
        {
          title: 'Toasted Italian Paninis & Breakfast',
          items: [
            { name: 'Italiano Breakfast Panini', description: 'Warm pressed ciabatta with egg, fresh mozzarella, baby spinach, tomato, basil pesto & balsamic glaze.', price: '$13.00', tags: ['Popular', 'V'] },
            { name: 'Turkey & Roasted Pepper Panini', description: 'Sliced turkey, fresh tomato, fire-roasted peppers & melted mozzarella pressed golden.', price: '$14.00', tags: ['Popular'] },
            { name: 'Grilled Chicken Pesto / Pastrami Swiss Panini', description: 'Marinated pesto-mozzarella chicken, or thinly sliced pastrami, Swiss, tomato, onion & Dijon.', price: '$14.00' },
            { name: 'Caprese Panini', description: 'Fresh mozzarella, crisp romaine, ripe tomatoes, sweet basil & pesto sauce.', price: '$12.00', tags: ['V'] },
            { name: 'Bacon or Sausage Croissant / Double English Muffin', description: 'Warm buttery egg & cheddar croissants ($12), oversized ham-egg English muffin ($11), or bagel ($9).', price: '$9–$12' },
            { name: 'Fresh Fruit & Honey Almond Granola Parfait', description: 'Creamy yogurt layered with freshly cut strawberries or banana & crunchy granola.', price: '$9.50', tags: ['V'] },
          ],
        },
        {
          title: '16 oz Signature Smoothies',
          items: [
            { name: 'The Avomazing', description: 'Creamy avocado, almond milk, sweet banana & golden Utah honey blended silky smooth.', price: '$11.00', tags: ['Popular', 'V', 'GF'] },
            { name: 'Boom Shake', description: 'Milk, real ground espresso, vanilla ice cream, ripe banana & creamy peanut butter!', price: '$11.00', tags: ['Popular', 'V'] },
            { name: 'Quattro Berry / Sunny Frozen', description: 'Cranberry juice, blueberry, blackberry & strawberry — or OJ, mango, pineapple & banana.', price: '$10.00', tags: ['VG', 'GF'] },
          ],
        },
        {
          title: 'Italian Espresso Bar',
          items: [
            { name: 'Espresso, Americano, Flat White & Cappuccino', description: 'Authentic Italian-roast espresso ($4), Americano ($4.50), Latte/Flat White ($5), Cappuccino ($5.50).', price: '$4.00–$5.50', tags: ['Popular', 'V'] },
            { name: 'Mocha, White Mocha, Shot in the Dark & Dirty Chai', description: 'Rich mochas ($6), espresso-spiked drip ($6) & spiced Dirty Chai ($6.50).', price: '$6.00–$6.50', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'el-tapatio',
      name: 'El Tapatio',
      type: 'restaurant',
      category: 'Mexican & Southwestern',
      district: 'South Main',
      address: '125 S Main St, Moab, UT 84532',
      hours: 'Daily 11:00 AM – 10:00 PM',
      priceTier: '$$',
      tagline: 'Classic family Mexican restaurant with sizzling fajitas, combos & strong margaritas',
      summary:
        'Anchored on the east side of S Main Street between E 100 South and Mill Creek, El Tapatio is a longtime Moab crowd-pleaser offering an extensive traditional Mexican menu, complimentary warm chips & salsa, hearty enchilada combos, and giant margaritas.',
      highlights: ['East Side of S Main (North of Mill Creek)', '1,750+ Reviews', 'Open Until 10 PM', 'Great for Families & Groups'],
      x: 1048,
      y: 1962,
      sprite: { kind: 'adobe', wall: '#e89e5a', roof: '#b83c2a', accent: '#3d8f66', trim: '#4b2316', icon: 'taco' },
      menuNote: 'Complimentary warm chips & house salsa served with dine-in; customizable Chico, Mediano & Grande combos available.',
      menu: [
        {
          title: 'Aperitivos & Sizzling Fajitas',
          items: [
            { name: 'Quesadilla Asada / Quesadilla Fajitas', description: 'Two grilled flour tortillas stuffed with melted cheese & pollo asado, carne asada, or fajita veggies + guac & crema.', price: '$14', tags: ['Popular'] },
            { name: 'Nachos Supreme / Choriqueso Dip', description: 'Crispy chips piled with meats, refried beans, lettuce, pico & sour cream — or bubbling chorizo white queso.', price: '$13' },
            { name: 'Fajitas Tapatio (Steak, Chicken & Shrimp)', description: 'Sizzling trio with bell peppers, onions & tomatoes served with guac salad, rice, beans & warm tortillas.', price: '$25', tags: ['Popular'] },
            { name: 'Fajitas Hawaiana / Fajita Vegetariana', description: 'Beef, chicken, shrimp & sweet grilled pineapple — or sizzling mushrooms, peppers & onions.', price: '$21–$25' },
          ],
        },
        {
          title: 'Signature Burritos & Enchiladas',
          items: [
            { name: 'Fajita Burrito Tapatio', description: 'Giant flour tortilla stuffed with steak, chicken, or shrimp & fajita veggies smothered in warm queso + rice & beans.', price: '$19', tags: ['Popular'] },
            { name: 'Burrito Zapata', description: 'Steak or chicken rolled with spicy chorizo, rice, beans, cheese, pico & crema under melted cheese sauce.', price: '$19', tags: ['Popular', 'Spicy'] },
            { name: 'Steak Burrito Supreme', description: 'Grilled steak & refried beans topped with red sauce, cheese sauce, lettuce, tomato & guacamole.', price: '$18' },
            { name: 'Enchiladas Supreme / Enchiladas Vegetarianas', description: 'Assorted beef, chicken & cheese enchiladas or grilled veggie enchiladas smothered in house sauces.', price: '$18', tags: ['GF'] },
          ],
        },
        {
          title: 'Especialidades de la Casa',
          items: [
            { name: 'Carne Asada / Pollo Loco', description: 'Flame-grilled tender steak or charbroiled chicken breast with guacamole, pico, rice, beans & warm tortillas.', price: '$21', tags: ['Popular', 'GF'] },
            { name: 'Pollo a la Crema / Chimichangas', description: 'Garlic-parmesan cream chicken with mushrooms, or crispy/soft beef-tip or chicken chimichangas under queso.', price: '$20' },
            { name: 'Tapatio Combination Platters', description: 'Pick 1, 2, or 3 classics (enchilada, taco, chile relleno, tamal, or tostada) with Spanish rice & refried beans.', price: '$15–$20' },
          ],
        },
      ],
    },
    {
      id: 'woodys-tavern',
      name: 'World Famous Woody’s Tavern',
      type: 'restaurant',
      category: 'Brewery & Pub',
      district: 'South Main',
      address: '221 S Main St, Moab, UT 84532',
      hours: 'Daily 12:00 PM – 1:00 AM',
      priceTier: '$',
      tagline: 'Moab’s legendary local dive bar with cold drafts, burgers, pool tables & live music',
      summary:
        'A genuine Moab character institution on the east side of S Main Street just south of Mill Creek (immediately north of Moab Diner)! Pull up a stool with local river guides for ice-cold beer, crispy pub baskets, burgers, pool games, and late-night jukebox energy.',
      highlights: ['East Side of S Main (Near Moab Diner)', 'Open Late Until 1 AM', 'Pool Tables & Local Guides', 'Classic Moab Dive Bar (21+)'],
      x: 1048,
      y: 2068,
      sprite: { kind: 'pub', wall: '#734b34', roof: '#2b2420', accent: '#f0b429', trim: '#1f1510', icon: 'beer' },
      menuNote: '21+ Moab local dive bar; kitchen runs late (last call for food ~12:30 AM) with fresh-cut fries & locally sourced meats!',
      menu: [
        {
          title: 'Woody’s Tavern Burgers & Handhelds',
          items: [
            { name: 'The Big Time Burger', description: 'Woody’s hearty house-favorite tavern burger served hot with fresh-cut fries.', price: '$15', tags: ['Popular'] },
            { name: 'Maple Bacon Jalapeño Burger', description: 'Juicy flattop patty loaded with sweet smoky maple bacon, spicy jalapeños & melted cheese.', price: '$16', tags: ['Popular', 'Spicy'] },
            { name: 'Sweet & Spicy Burger / Classic Cheeseburger', description: 'Tangy sweet-heat tavern burger or classic American cheeseburger + fresh-cut fries.', price: '$14' },
            { name: 'Philly Cheesesteak / Chicken Sandwich / BLT', description: 'Griddled Philly cheesesteak hoagie, crispy chicken sandwich, BLT, or late-night grilled cheese.', price: '$14' },
          ],
        },
        {
          title: 'Wings, Baskets & Late-Night Shares',
          items: [
            { name: 'Tavern Wings Basket', description: 'Crisp bone-in wings tossed in Hot, BBQ, or house sauces with celery & ranch.', price: '$15', tags: ['Popular', 'Spicy'] },
            { name: 'Fried Steak Fingers / Chicken Tenders / Shrimp Basket', description: 'Crispy golden tavern baskets served with fresh-cut fries & dipping sauces.', price: '$14–$16', tags: ['Popular'] },
            { name: 'Woody’s Pocket Tacos & Mini Tacos', description: 'Crispy bar-favorite pocket tacos, mini tacos & griddled cheese/meat quesadillas.', price: '$12' },
            { name: 'Super Nachos, Loaded Fries & Loaded Tater Tots', description: 'Beef, chicken, or veggie super nachos, breaded mozzarella sticks, onion rings & loaded tots.', price: '$11–$15', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'cactus-jacks',
      name: 'Cactus Jack’s Moab',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'South Main',
      address: '196 S Main St, Moab, UT 84532',
      hours: 'Daily 7:00 AM – 2:00 PM',
      priceTier: '$$',
      tagline: 'Beloved South Main brunch hub for chicken & waffles, cornflake French toast & mimosas',
      summary:
        'One of Moab’s highest-rated breakfast and brunch hotspots (4.7★ across 1,800+ reviews!) right on the west side of S Main Street just north of W 200 South. Cactus Jack’s packs the house for crispy Belgian chicken & waffles, crunchy cornflake-crusted French toast, Southwest Chicken Bowls, hearty omelets, and morning mimosas.',
      highlights: ['West Side of S Main (North of W 200 S)', '4.7★ Breakfast & Brunch Icon', 'Famous Chicken & Waffles', 'Cornflake French Toast & Mimosas'],
      x: 874,
      y: 2135,
      sprite: { kind: 'diner', wall: '#e8c488', roof: '#4d7c4a', accent: '#d9534f', trim: '#3d2817', icon: 'pancake' },
      menuNote: 'Breakfast & brunch served daily 7 AM – 2 PM! Omelets come with hash browns or home fries + toast or "baby jacks".',
      menu: [
        {
          title: 'From the Griddle',
          items: [
            { name: 'Chicken + Waffles', description: 'Crispy buttermilk fried chicken breast perched atop a sweet cream Belgian waffle with warm syrup.', price: '$17.50', tags: ['Popular'] },
            { name: 'Crunchy Cornflake French Toast Breakfast', description: 'Crisp cornflake-crusted French toast served with two eggs & bacon, sausage, or ham (add fresh berries!).', price: '$15.50', tags: ['Popular'] },
            { name: 'Sweet Cream Waffle / Flapjack Breakfast', description: 'Belgian waffle or two sweet cream flapjacks with two eggs & breakfast meat (or standalone griddle order!).', price: '$14.50', tags: ['V'] },
            { name: 'Loaded Jacks', description: 'Smoky bacon, sausage, or diced ham griddled right INSIDE two fluffy sweet cream flapjacks!', price: '$14.00', tags: ['Popular'] },
          ],
        },
        {
          title: 'Breakfast Bowls & Omelets',
          items: [
            { name: 'A.M. Bowl', description: 'Golden hash browns layered with three eggs, spinach, three-cheese blend & meat, smothered in green chili or country gravy.', price: '$16.00', tags: ['Popular'] },
            { name: 'Southwest Bowl', description: 'Hash browns, three eggs, spinach, black beans, green chili, avocado, pico, pickled onions & queso fresco.', price: '$16.00', tags: ['Popular', 'V', 'GF'] },
            { name: 'Western-ish Omelet', description: 'Three eggs folded with bell peppers, onions, melted cheese & choice of bacon, sausage, or ham.', price: '$15.50', tags: ['GF'] },
            { name: 'Veggie & Feta / Four-Cheese Omelet', description: 'Tomatoes, spinach, mushrooms, onions, peppers & tangy feta — or mozzarella, provolone, cheddar & feta.', price: '$15.00', tags: ['V', 'GF'] },
          ],
        },
        {
          title: 'Hearty Plates, Biscuits & Mimosas',
          items: [
            { name: 'B+G Breakfast / The Big Biscuit', description: 'Two warm biscuits smothered in country gravy with fried chicken, fried egg, bacon, cheddar & hash browns!', price: '$17.00', tags: ['Popular'] },
            { name: '16 oz T-Bone Steak & Eggs', description: 'Massive seared 16 oz T-Bone steak paired with two eggs, crispy hash browns & buttered toast.', price: '$26.00', tags: ['Popular'] },
            { name: 'Huevos Rancheros / A.M. Burrito & Tacos', description: 'Corn tortillas, black beans, basted eggs, avocado, green chili, pico & queso fresco.', price: '$15.50', tags: ['GF'] },
            { name: 'Prickly Pear & Classic Mimosas / Espresso', description: 'Sparkling desert mimosas, Bloody Marys & fresh morning coffee.', price: '$9.50' },
          ],
        },
      ],
    },

    // ================= SOUTH MAIN CORRIDOR (300 S TO 1146 S) & MILL CREEK =================
    {
      id: 'gilibertos',
      name: 'Giliberto’s Mexican Taco Shop',
      type: 'restaurant',
      category: 'Mexican & Southwestern',
      district: 'South Main',
      address: '396 S Main St, Moab, UT 84532',
      hours: 'Daily 7:00 AM – 2:00 AM',
      priceTier: '$',
      tagline: 'Open until 2 AM! Massive California burritos, carne asada fries & street tacos',
      summary:
        'A lifesaver for late-arriving road-trippers and sunrise desert hikers alike (3,600+ reviews!) on the west side of S Main Street across from City Market. Giliberto’s turns out gigantic rolled breakfast burritos, loaded carne asada fries, rolled taquitos, and sizzling street tacos until 2 AM.',
      highlights: ['Open Late Until 2 AM!', '3,600+ Reviews', 'Huge Carne Asada Burritos', 'Drive-Thru & Fast Counter'],
      x: 902,
      y: 2392,
      sprite: { kind: 'adobe', wall: '#f5d076', roof: '#c83e2b', accent: '#2f8a4b', trim: '#4b2316', icon: 'taco' },
      menuNote: 'Open daily 7 AM – 2 AM with drive-thru & complimentary salsa bar! Breakfast burritos & plates served all day.',
      menu: [
        {
          title: 'All-Day Breakfast Burritos & Plates',
          items: [
            { name: 'The Moab Breakfast Burrito', description: 'Signature colossal burrito packed with ALL breakfast meats, crispy potatoes, fluffy eggs & melted cheese.', price: '$12.50', tags: ['Popular'] },
            { name: 'Steak, Bacon, Sausage, Chorizo, or Machaca Burrito', description: 'Giant rolled flour tortilla with scrambled eggs, potatoes & cheese (plus Shrimp BK & Bean/Egg veggie!).', price: '$10.50', tags: ['Popular'] },
            { name: 'Chilaquiles / Huevos Rancheros / Steak Ranchero', description: 'Full Mexican breakfast plates with red or green salsa, crema, queso fresco & warm tortillas.', price: '$13.50' },
            { name: 'Two Eggs, Potatoes & Green Chile / Spanish Omelette', description: 'Hearty morning platters served piping hot anytime from dawn until 2 AM.', price: '$12.50' },
          ],
        },
        {
          title: 'Massive Burritos & Loaded Fries',
          items: [
            { name: 'Super Carne Asada Fries / Super Nachos', description: 'Mountain of crisp golden fries or chips piled with carne asada, melted cheese, guac & sour cream.', price: '$14.50', tags: ['Popular'] },
            { name: 'Carne Asada / Arizona Burrito', description: 'Chargrilled steak with guac & pico — or the famous Arizona with steak, potatoes, pico & cheese!', price: '$13.00', tags: ['Popular'] },
            { name: 'Adobada / Carnitas / Pork Green Chile Burrito', description: 'Marinated red pork, tender carnitas, or smoky pork green chile with rice & cheese.', price: '$12.50' },
            { name: 'Rolled Tacos Supreme (5) / Burrito Supreme', description: 'Crisp shredded beef taquitos smothered in guacamole & cheese, or giant loaded burrito.', price: '$12.00' },
          ],
        },
        {
          title: 'Tacos, Quesabirria & Specials',
          items: [
            { name: 'Quesabirria Tacos & Consommé', description: 'Crispy griddle-fried cheesy tortillas stuffed with slow-cooked birria + rich dipping broth.', price: '$15.00', tags: ['Popular', 'GF'] },
            { name: 'Street Tacos (Asada, Adobada, Pollo, Carnitas)', description: 'Fresh corn tortillas topped with chopped onions, cilantro & salsa bar favorites (~$3.50–$4 each).', price: '$3.75 ea', tags: ['Popular', 'GF'] },
            { name: 'Fish & Shrimp Tacos / Chile Relleno Plate / Quesadilla', description: 'Coastal seafood tacos, crisp American-style tacos, stuffed chile relleno plate & taco salad.', price: '$11–$14' },
          ],
        },
      ],
    },
    {
      id: 'unravel-coffee',
      name: 'Unravel Coffee',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'South Main',
      address: '477 S Main St, Moab, UT 84532',
      hours: 'Daily 6:30 AM – 12:00 PM',
      priceTier: '$',
      tagline: '4.8-star sustainably sourced specialty coffee bar & morning bites at Gravity Haus',
      summary:
        'Located on the east side of S Main Street just south of City Market inside Gravity Haus Moab, Unravel Coffee pours ultra-clean single-origin espresso, silky oat lattes, and grab-and-go breakfast burritos in a sleek outdoor-adventure lounge.',
      highlights: ['East Side of S Main St', '4.8★ Specialty Coffee Roaster', 'Sustainably Sourced Beans', 'Early 6:30 AM Morning Fuel'],
      x: 1152,
      y: 2515,
      sprite: { kind: 'modern', wall: '#ebe4d6', roof: '#2c3e50', accent: '#d96b43', trim: '#1f2933', icon: 'coffee' },
      menuNote: 'Eco-conscious specialty coffee roastery inside Gravity Haus Moab (477 S Main); oat milk & vegan wellness drinks standard!',
      menu: [
        {
          title: 'Signature Lattes & Specialty Coffee',
          items: [
            { name: 'Café Miel', description: 'Double espresso blended with golden local honey, warm Ceylon cinnamon & velvety oat milk.', price: '$6.25', tags: ['Popular', 'V'] },
            { name: 'Golden Milk Latte / Malbar Spice Latte', description: 'Caffeine-free turmeric spice latte, or bold ginger-turmeric-Malbar peppercorn-lemongrass infusion.', price: '$6.00', tags: ['Popular', 'VG'] },
            { name: 'Spirit Tea Stone-Ground Matcha & House Oat Chai', description: 'Ceremonial Japanese matcha or scratch sweet-spicy chai steeped in creamy oat milk.', price: '$6.00', tags: ['Popular', 'VG'] },
            { name: 'Single-Origin Ethiopian Hand Brew & Espresso Classics', description: 'Bright fruit-forward hand pour-overs, Cortados, Flat Whites, Cappuccinos & Mochas.', price: '$5.25', tags: ['VG'] },
            { name: 'Nitro Cold Brew & Nitro Milkshake', description: 'Silky cascading nitrogenated cold brew, or Nitro Cold Brew blended creamy with vanilla & oat milk!', price: '$6.50', tags: ['Popular', 'VG'] },
          ],
        },
        {
          title: 'Adventure Breakfast & Smoothies',
          items: [
            { name: 'Trail-Fuel Breakfast Burritos & Sandwiches', description: 'Fresh-wrapped warm breakfast burritos & savory spicy-mayo breakfast sandwiches.', price: '$10.50', tags: ['Popular'] },
            { name: 'Artisan Avocado Toast & Morning Pastries', description: 'Freshly smashed avocado toast & rotating savory cinnamon rolls and bakery bites.', price: '$9.50', tags: ['V'] },
            { name: 'Turmeric Ginger Vitality Smoothie', description: 'Bright anti-inflammatory fruit, fresh ginger & turmeric trail recovery smoothie.', price: '$8.50', tags: ['VG', 'GF'] },
          ],
        },
      ],
    },
    {
      id: 'moab-canyon-pizza',
      name: 'Moab Canyon Pizza Co.',
      type: 'restaurant',
      category: 'Pizza & Italian',
      district: 'South Main',
      address: '500 S Main St, Moab, UT 84532',
      hours: 'Daily 11:30 AM – 9:30 PM',
      priceTier: '$$',
      tagline: 'Hand-tossed specialty pies (Jalapeño Popper, Volcano & Rodeo), wings & garlic twists',
      summary:
        'A bustling family-friendly favorite on the west side of S Main Street (formerly Paradox Pizza, 1,500+ reviews!). Known for bold signature pies like the Jalapeño Popper, Nashville Hot, and Godfather, plus crispy wings, garlic bread twists, and pints of local ice cream.',
      highlights: ['West Side of S Main St', '1,500+ Reviews', 'Creative Signature Pies', 'Wings & Garlic Bread Twists'],
      x: 982,
      y: 2542,
      sprite: { kind: 'brick', wall: '#d9724e', roof: '#3d281f', accent: '#f2c14e', trim: '#2b1912', icon: 'pizza' },
      menuNote: 'Sizes: 8" Personal, 12" Traditional, 16" Family & 12" Gluten-Free crust; wings available 5-pc or 10-pc (bone-in or boneless).',
      menu: [
        {
          title: 'Signature Specialty Pizzas (12" / 16")',
          items: [
            { name: 'The Jalapeño Popper', description: 'Alfredo base, smoky bacon, cream cheese, green peppers, jalapeños, pepperoncini, peppadew & crunchy onions.', price: '$21 / $28', tags: ['Popular', 'Spicy'] },
            { name: 'Nashville Hot Pie', description: 'Pizza sauce, mozzarella, crispy Nashville hot chicken, red onions, dill pickles, hot honey & ranch.', price: '$22 / $29', tags: ['Popular', 'Spicy'] },
            { name: 'The Volcano', description: 'Hot honey BBQ sauce, mozzarella, bacon, Canadian bacon, sweet pineapple & spicy jalapeños.', price: '$22 / $29', tags: ['Popular', 'Spicy'] },
            { name: 'The Godfather', description: 'Pizza sauce, mozzarella, Canadian bacon, Italian sausage, fresh Parmesan, mini tomatoes & sweet basil.', price: '$22 / $29', tags: ['Popular'] },
            { name: 'The Rodeo / Bacon Steakburger', description: 'BBQ/Alfredo base loaded with steak, smoky bacon, cheddar, tangy pickles & crunchy onions.', price: '$23 / $30' },
            { name: 'Chicken Bacon Ranch / Q-Bird / Supreme', description: 'Creamy ranch or BBQ chicken bacon pies, or classic Supreme packed with meats & veggies.', price: '$21 / $28' },
            { name: 'Spinach & Artichoke Dip / Margherita / Garden', description: 'Creamy peppadew-artichoke pie, fresh basil Margherita, or fully loaded Garden veggie pie.', price: '$20 / $27', tags: ['V'] },
          ],
        },
        {
          title: 'Wings, Twists & Cheesy Bread',
          items: [
            { name: 'Garlic Bread Twists & Cheesy Garlic Bread', description: 'Warm twisted dough or bubbling cheesy garlic bread served with ranch & pizza sauce dipping cups.', price: '$9.50', tags: ['Popular', 'V'] },
            { name: 'Bone-In or Boneless Wings (5 / 10 ct)', description: 'Tossed in Buffalo, Garlic Parmesan, Mango Habanero, Teriyaki, or Hot Honey BBQ.', price: '$10 / $18', tags: ['Popular'] },
            { name: 'Warm Cinnamon Twists', description: 'Sweet cinnamon-sugar baked twists served with creamy vanilla dipping icing.', price: '$8.50', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'moab-grill',
      name: 'Moab Grill',
      type: 'restaurant',
      category: 'Burgers & Diner',
      district: 'South Main',
      address: '540 S Main St, Moab, UT 84532',
      hours: 'Daily 7:00 AM – 10:00 PM',
      priceTier: '$$',
      tagline: 'Spacious classic American diner & grill serving big breakfasts, burgers & steaks all day',
      summary:
        'A sprawling, family-friendly roadhouse on the west side of S Main Street (between Uranium Ave and Kane Creek Blvd) with over 2,600 reviews. Open early to late with an enormous all-American menu covering pancake stacks, sizzling skillets, burgers, trout, and ribeye dinners.',
      highlights: ['West Side of S Main St', '2,600+ Reviews', 'Huge All-Day Menu', 'Spacious Booths for Groups'],
      x: 1022,
      y: 2618,
      sprite: { kind: 'diner', wall: '#e8d9be', roof: '#8c3424', accent: '#f0b429', trim: '#3d2218', icon: 'steak' },
      menuNote: 'Breakfast served 7:00 – 11:30 AM; half-pound burgers freshly ground in-house daily (Beef, Bison, Chicken, or Garden Veggie)!',
      menu: [
        {
          title: 'Sunrise Breakfast (7:00 – 11:30 AM)',
          items: [
            { name: 'Smothered Cowboy Breakfast Burrito', description: 'Three-bean cowboy beans, country potatoes, cheddar-jack, pico & bacon/chorizo/sausage topped with eggs & red or green chili.', price: '$15.50', tags: ['Popular'] },
            { name: 'Monte Cristo Breakfast Sandwich', description: 'Egg-battered Texas brioche stuffed with scrambled eggs, ham & cheddar, dusted with powdered sugar.', price: '$15.00', tags: ['Popular'] },
            { name: 'Bone-In Pork Chops Breakfast / Huevos Rancheros', description: 'Grilled bone-in pork chops with two eggs & country potatoes, or classic huevos rancheros.', price: '$17.00' },
            { name: 'Signature Omelettes (6 Varieties)', description: 'Westerner, Philly Steak, Salmon, Caprese Pesto, Ham & Cheese, or Garden with potatoes & toast or pancake.', price: '$15.50' },
            { name: 'Biscuits & Gravy, Crêpes, French Toast & Pancakes', description: 'Full family-style sunrise griddle lineup for big appetites before hitting the parks.', price: '$13.50', tags: ['V'] },
          ],
        },
        {
          title: 'Fresh-Ground Burgers & Sandwiches',
          items: [
            { name: 'Half-Pound In-House Ground Burgers', description: 'Choose freshly ground Beef, Utah Bison, Chicken, or Garden Veggie with fries or onion rings.', price: '$16–$19', tags: ['Popular'] },
            { name: 'The Wake & Bake Sandwich', description: 'Crispy buffalo chicken breast, blue cheese crumbles, melted provolone & coleslaw on Texas brioche.', price: '$16.50', tags: ['Popular', 'Spicy'] },
            { name: 'Smokey Shroom / Classic Reuben / BLT', description: 'Portobello, provolone, caramelized onions & basil pesto on multigrain — or classic grilled Reuben.', price: '$15.50', tags: ['V'] },
            { name: 'Cheese Burger Salad / Beet & Goat Cheese / Cobb', description: 'Crisp romaine topped with sliced 8 oz burger patty & avocado, plus Greek & Caesar salads.', price: '$15–$17' },
          ],
        },
        {
          title: 'Grill Steaks, Ribs, Pastas & Pizzas',
          items: [
            { name: 'Colorado Ribeye / Flat Iron Steak / BBQ Ribs', description: 'Charbroiled ribeye with mashed potatoes, tender Flat Iron, or fire-braised BBQ pork ribs.', price: '$26–$35', tags: ['Popular', 'GF'] },
            { name: 'Grilled Salmon & House Pastas', description: 'Wood-grilled salmon, Bacon Portobello Penne, Shrimp Creamy Pesto Penne, Spinach Lasagna & fresh pizzas.', price: '$21–$27' },
          ],
        },
      ],
    },
    {
      id: 'indo-grill',
      name: 'Indo Grill Indian Cuisine',
      type: 'restaurant',
      category: 'Indian',
      district: 'South Main',
      address: '812 S Main St, Moab, UT 84532',
      hours: 'Daily 11:30 AM – 9:30 PM',
      priceTier: '$$',
      tagline: 'Fragrant North Indian curries, clay-oven tandoori, garlic naan & Indo-Chinese favorites',
      summary:
        'Moab’s dedicated Indian restaurant right on the west side of S Main Street across from The Blu Pig! Warm up with velvety Chicken Tikka Masala, sizzling Tandoori platters, crispy Gobi Manchurian, fresh clay-oven garlic naan, and sweet mango lassi.',
      highlights: ['West Side of S Main (Across from Blu Pig)', '1,000+ Reviews', 'Rich Curries & Clay-Oven Naan', 'Extensive Vegan & Vegetarian Menu'],
      x: 1102,
      y: 2774,
      sprite: { kind: 'asian', wall: '#f2c88c', roof: '#9c2c24', accent: '#f4b942', trim: '#4b1c18', icon: 'bowl' },
      menuNote: 'Spice levels customized from Mild to Indian-Spicy; all curries & sizzling tandoor plates served with fragrant basmati rice!',
      menu: [
        {
          title: 'Appetizers & Indo-Chinese',
          items: [
            { name: 'Samosa & Samosa Chaat', description: 'Crispy potato-pea pastries ($8) or crushed chaat topped with spiced chickpeas, yogurt, tamarind & mint chutney.', price: '$9–$11', tags: ['Popular', 'V'] },
            { name: 'Gobi Manchurian / Shrimp Manchurian', description: 'Crisp cauliflower or shrimp wok-tossed in tangy garlic-ginger Indo-Chinese Manchurian glaze.', price: '$14', tags: ['Popular', 'VG', 'Spicy'] },
            { name: 'Chicken 65 / Vegetable Pakora', description: 'Ginger-garlic spiced crispy South Indian boneless chicken, or crisp chickpea-battered veggie fritters.', price: '$13', tags: ['GF'] },
            { name: 'Crispy Calamari / Chili Mozzarella', description: 'Golden calamari with mango-habanero aioli or battered mozzarella with zesty red chili sauce.', price: '$13' },
          ],
        },
        {
          title: 'Clay-Oven Tandoor & Biryani',
          items: [
            { name: 'Tandoor Chicken / Murg Malai Kebabs', description: 'Yogurt-spice marinated bone-in chicken or creamy mild malai kebabs sizzling with makhani sauce.', price: '$22', tags: ['Popular', 'GF'] },
            { name: 'Tandoor Lamb & Tandoor Paneer', description: 'Clay-oven charred lamb or marinated Indian cottage cheese served with basmati rice.', price: '$21–$25', tags: ['GF'] },
            { name: 'Hyderabadi Chicken, Lamb, Paneer, or Veg Biryani', description: 'Aromatic spiced basmati rice studded with cashews, raisins & herbs, served with cool cucumber raita.', price: '$19–$23', tags: ['Popular', 'GF'] },
          ],
        },
        {
          title: 'Curries, Clay-Oven Naan & Lassi',
          items: [
            { name: 'Butter Chicken / Chicken & Lamb Tikka Masala', description: 'Tandoori meat simmered in velvety spiced tomato-butter or creamy fenugreek masala sauce.', price: '$21', tags: ['Popular', 'GF'] },
            { name: 'Korma, Saag, Vindaloo, Kadhai & Dhaba Curries', description: 'Choose chicken, lamb, shrimp, or Malabar Fish Curry in cashew korma, spinach saag, or fiery vindaloo.', price: '$20–$24', tags: ['GF'] },
            { name: 'Vegetarian Specialties (Dal Makhani, Chana, Aloo Gobi)', description: 'Slow-simmered black lentils, chickpea masala, cauliflower-potato, Bhindi Masala okra & Veg Korma.', price: '$18', tags: ['VG', 'GF'] },
            { name: 'Clay-Oven Naan Varieties & Mango Lassi', description: 'Plain, Garlic, Cheese, Garlic Cheese, or Chili Naan baked crisp + sweet chilled mango yogurt lassi.', price: '$5–$6', tags: ['Popular', 'V'] },
          ],
        },
      ],
    },
    {
      id: 'wicked-brew',
      name: 'Wicked Brew Espresso Drive-Thru',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'South Main',
      address: '1146 S US-191, Moab, UT 84532',
      hours: 'Daily 6:00 AM – 2:00 PM',
      priceTier: '$',
      tagline: '4.7-star South Moab drive-thru coffee shack for espresso, Lotus refreshers & burritos',
      summary:
        'A cult-favorite morning stop on the southwest side of South US-191 (540+ reviews!) for commuters and Canyonlands/Needles adventurers heading south. Pull right up for bold espresso drinks, vibrant iced Lotus energy coolers, smoothies, and hot breakfast sandwiches.',
      highlights: ['SW Side of South US-191', '4.7★ Fast Drive-Thru', 'Opens 6:00 AM Daily', 'Iced Espresso & Lotus Coolers'],
      x: 1142,
      y: 2856,
      sprite: { kind: 'shack', wall: '#4a3d5c', roof: '#d96b43', accent: '#f2c14e', trim: '#291e36', icon: 'coffee' },
      menuNote: 'Organic fair-trade espresso served Hot, Iced, or Frozen (whole, skim, soy, almond & coconut milk); fast drive-thru opens 6 AM!',
      menu: [
        {
          title: 'Signature Wicked Espresso Specialties',
          items: [
            { name: 'Salg Dog / Galactica', description: 'White chocolate & salted caramel — or white & milk chocolate swirled with rich caramel!', price: '$5.75', tags: ['Popular', 'V'] },
            { name: 'Almond Joy / Bob Marley', description: 'Dark chocolate, almond & coconut — or banana, coconut & dark chocolate mocha!', price: '$5.75', tags: ['Popular', 'V'] },
            { name: 'Spicy Island / Apocalypse / Snowberry', description: 'Cinnamon-vanilla, caramel-vanilla-amaretto, or white chocolate raspberry espresso drinks.', price: '$5.75', tags: ['V'] },
            { name: 'Thrillbilly & Classic Espresso Bar', description: 'Chocolate café au lait, Shot in the Dark, lattes, cappuccinos, mochas & spiced chai.', price: '$5.00+', tags: ['V'] },
          ],
        },
        {
          title: 'Smoothies, Energy & Trail Breakfasts',
          items: [
            { name: '100% Crushed Fruit Smoothies', description: 'Real whole-fruit blended smoothies built for hot desert mornings.', price: '$6.75', tags: ['Popular', 'VG', 'GF'] },
            { name: 'Lotus Plant Energy & Red Bull Infusions', description: 'Sparkling custom-flavored iced energy refreshers (prickly pear, peach, blue raspberry & more).', price: '$5.75', tags: ['Popular', 'VG'] },
            { name: 'Hot Grab-and-Go Breakfast Burritos & Sandwiches', description: 'Fast hot trail-ready breakfast burritos, sandwiches & rotating bakery pastries.', price: '$8.50' },
          ],
        },
      ],
    },
    {
      id: 'la-duena',
      name: 'La Dueña Mexican Kitchen',
      type: 'restaurant',
      category: 'Mexican & Southwestern',
      district: 'Mill Creek',
      address: '389 S Mill Creek Dr, Moab, UT 84532',
      hours: 'Tue – Sun 8:00 AM – 8:00 PM',
      priceTier: '$',
      tagline: 'Warm local Mill Creek kitchen for homemade chilaquiles, birria & fresh tortillas',
      summary:
        'Right down S Mill Creek Drive just past Milt’s Stop & Eat, La Dueña Mexican Kitchen is a cherished local neighborhood gem serving scratch-made Mexican breakfasts (chilaquiles and huevos rancheros), tender slow-cooked birria, and freshly pressed tortillas.',
      highlights: ['Along S Mill Creek Dr (Near Milt’s)', 'Scratch-Made Mexican Kitchen', 'Chilaquiles & Fresh Tortillas', 'Local Neighborhood Gem'],
      x: 1852,
      y: 2378,
      sprite: { kind: 'adobe', wall: '#f0b884', roof: '#8c3424', accent: '#4d9462', trim: '#4b2316', icon: 'taco' },
      menuNote: 'Michoacán & Guerrero homestyle kitchen with fresh hand-pressed tortillas & vegan pastor options! Call ahead for daily specials.',
      menu: [
        {
          title: 'Quesabirria & Hand-Pressed Tacos',
          items: [
            { name: 'Quesabirria Tacos & Rich Consomé', description: 'Star signature! Crisp corn tortillas stuffed with slow-cooked shredded beef & melted mozzarella, cilantro & onion + dipping broth.', price: '$16', tags: ['Popular', 'GF'] },
            { name: 'Hand-Pressed Street Tacos', description: 'Fresh handmade tortillas loaded with Carne Asada, Birria, Carnitas, Al Pastor, or Pollo, onions, cilantro & cabbage.', price: '$13.50', tags: ['Popular', 'GF'] },
          ],
        },
        {
          title: 'Huaraches, Sopes, Burritos & Specialties',
          items: [
            { name: 'Handmade Huaraches & Sopes', description: 'Golden fried thick masa bases layered with beans, choice of meat (or Vegan Pastor!), lettuce, cabbage, crema & queso fresco.', price: '$14', tags: ['Popular', 'GF'] },
            { name: 'Hot Cheeto Burrito / Breakfast Burritos', description: 'Crispy flour tortilla stuffed with choice of meat, rice, beans, melted cheese & Hot Cheetos — plus hearty morning burritos.', price: '$14', tags: ['Popular', 'Spicy'] },
            { name: 'Loaded Asada Fries, Quesadillas & Crunchwraps', description: 'Massive grilled cheesy quesadillas, crunchy house crunchwraps & loaded carne asada fries.', price: '$15' },
          ],
        },
      ],
    },
    {
      id: 'susies-branding-iron',
      name: 'Susie’s Branding Iron Restaurant',
      type: 'restaurant',
      category: 'Fine Dining & Grill',
      district: 'Spanish Valley',
      address: '2971 S Hwy 191, Moab, UT 84532',
      hours: 'Tue – Sun 11:30 AM – 8:00 PM (Closed Mon)',
      priceTier: '$$',
      tagline: 'Classic Spanish Valley ranch cookhouse for hand-cut steaks, prime rib & homestyle comfort food',
      summary:
        'A beloved Spanish Valley landmark on the east side of US-191 South just north of the Old Spanish Trail Arena, Susie’s Branding Iron serves hearty Western comfort classics—slow-roasted prime rib, hand-cut ribeye steaks, smoky BBQ ribs, chicken-fried steak, and homemade pies in warm ranch-style hospitality.',
      highlights: ['Spanish Valley (US-191 South)', 'Famous Prime Rib & Hand-Cut Steaks', 'Classic Western Ranch Cookhouse', 'Homemade Country Pies'],
      x: 1472,
      y: 3245,
      sprite: { kind: 'lodge', wall: '#c78c5a', roof: '#5e2c1d', accent: '#d99a38', trim: '#3d1c12', icon: 'steak' },
      menuNote: 'Cowboy Dinners include choice of potato, vegetable, salad & famous fresh Navajo Fry Bread! Prime Rib Wed/Fri/Sat 5 PM+; BBQ Ribs Tue/Thu 5 PM+.',
      menu: [
        {
          title: 'Select-Night Signatures & Cowboy Steaks',
          items: [
            { name: 'Signature Slow-Roasted Prime Rib (Wed/Fri/Sat 5 PM+)', description: 'Spanish Valley legend served with warm au jus, loaded real-bacon baked potato, salad, veg & fresh fry bread.', price: '$32', tags: ['Popular', 'GF'] },
            { name: 'Slow-Cooked BBQ Ribs (Tue/Thu 5 PM+)', description: 'Tender smoky BBQ pork ribs served with choice of potato, veg, salad & fresh Navajo fry bread.', price: '$25', tags: ['Popular'] },
            { name: '16 oz Rib Eye / 6 oz Flat Iron Steak', description: 'Hand-cut steaks cooked to order with full Cowboy Dinner sides & hot fry bread.', price: '$24–$36', tags: ['Popular', 'GF'] },
            { name: 'Country Fried Steak / Hamburger Steak (8 oz)', description: 'Crispy country-fried steak with white or brown gravy, or 8 oz beef patty with grilled onions, mushrooms & Swiss.', price: '$20' },
            { name: 'Pork Chop, Salmon & Shrimp Cowboy Dinners', description: 'Hearty ranch plates accompanied by potato, veggie, salad & house fry bread.', price: '$22–$26' },
          ],
        },
        {
          title: 'Hand-Formed Burgers & Sandwiches',
          items: [
            { name: 'Green Chili Bacon Burger', description: '1/2 lb hand-formed beef patty topped with whole green chilies, melted Swiss & thick bacon.', price: '$16', tags: ['Popular'] },
            { name: 'Super Cajun Burger', description: '1/2 lb Cajun-spiced patty crowned with blue cheese crumbles, Swiss cheese & spicy jalapeños.', price: '$16', tags: ['Popular', 'Spicy'] },
            { name: 'Super Mushroom Swiss / Karl’s Super Burger', description: 'Loaded sautéed mushroom-Swiss burger or classic Karl’s Super / Lady Burger with cheddar & bacon.', price: '$15' },
            { name: 'Open-Face Prime Rib Sandwich', description: 'Generous warm sliced prime rib served open-face for lunch or dinner.', price: '$19', tags: ['Popular'] },
          ],
        },
        {
          title: 'Navajo Taco, Comfort Bowls & Homemade Pie',
          items: [
            { name: 'Famous Navajo Taco', description: 'Golden puffy fresh-made fry bread piled high with meaty cowboy beans, cheddar, lettuce, tomato & onion.', price: '$16', tags: ['Popular'] },
            { name: 'Super Chicken Bowl', description: 'Mashed potatoes smothered in creamy white gravy, sweet corn, diced chicken & melted cheese + green salad.', price: '$15' },
            { name: 'Susie’s Homemade Country Pies & Desserts', description: 'Rotating scratch-baked berry, peach & cream pies served warm (add a scoop of vanilla ice cream!).', price: '$8', tags: ['Popular', 'V'] },
          ],
        },
      ],
    },
  ];

  // Append all newly discovered Moab & Spanish Valley restaurants to ns.RESTAURANTS
  ns.RESTAURANTS = [...(ns.RESTAURANTS || []), ...ns.MORE_RESTAURANTS];
})(window.MoabMap);
