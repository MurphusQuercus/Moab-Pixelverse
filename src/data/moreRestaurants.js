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
      menuNote: 'Representative brewery & burger menu. Seasonal Utah draft taps rotate regularly.',
      menu: [
        {
          title: 'Burgers & Pub Favorites',
          items: [
            { name: 'Proper Classic Burger', description: 'Fresh chargrilled beef patty, aged cheddar, lettuce, tomato, pickled red onion & Proper sauce + fries.', price: '$15', tags: ['Popular'] },
            { name: 'The Bollywood Burger (Vegan)', description: 'House-made spiced lentil & veggie patty, mango chutney, arugula & vegan garlic aioli.', price: '$16', tags: ['Popular', 'VG'] },
            { name: 'Canyon BBQ Bacon Burger', description: 'Smoked bacon, crispy onion strings, pepper jack & stout BBQ glaze.', price: '$17' },
            { name: 'Buffalo Pub Wings & Sweet Potato Fries', description: 'Crispy wings tossed in spicy buffalo or honey-chipotle + seasoned sweet potato fries.', price: '$15', tags: ['Spicy'] },
          ],
        },
        {
          title: 'Proper Craft Beers',
          items: [
            { name: 'Gabi Wit (Belgian Witbier)', description: 'Bright citrus wheat ale brewed with sweet orange peel & crushed coriander.', price: '$7', tags: ['Popular'] },
            { name: 'Day Load Hazy IPA', description: 'Juicy tropical-hopped hazy IPA built for post-trail refreshment.', price: '$7', tags: ['Popular'] },
            { name: 'No Name Nitro Milk Stout', description: 'Velvety roasted chocolate stout poured creamy on nitro.', price: '$7' },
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
      menuNote: 'Representative dinner menu. Arrive early during peak season—no reservations for small parties!',
      menu: [
        {
          title: 'Starters & Trail Shares',
          items: [
            { name: 'Smoked Brisket Loaded Fries', description: 'Crisp fries piled with chopped oak-smoked brisket, melted cheddar, jalapeños & BBQ drizzle.', price: '$15', tags: ['Popular'] },
            { name: 'Beer-Battered Onion Rings', description: 'Thick-cut golden sweet onion rings served with smoky house ranch.', price: '$11', tags: ['V'] },
            { name: 'Smoked Chicken Wings', description: 'Slow-smoked jumbo wings crisped on the grill with dry rub or house BBQ.', price: '$15', tags: ['GF'] },
          ],
        },
        {
          title: 'BBQ, Burgers & Grill',
          items: [
            { name: 'The Signature Oar Burger', description: 'Half-pound seared beef patty, applewood bacon, cheddar, caramelized onions & house sauce + sweet potato fries.', price: '$18', tags: ['Popular'] },
            { name: 'Slow-Smoked Baby Back Ribs', description: 'Tender dry-rubbed pork ribs basted in tangy house BBQ, served with coleslaw & fries.', price: '$27', tags: ['Popular', 'GF'] },
            { name: 'Smoked Brisket / Pulled Pork Sandwich', description: 'Stacked high on a toasted brioche bun with pickles & sweet potato fries.', price: '$17', tags: ['Popular'] },
            { name: 'Utah Fish & Chips', description: 'Crisp golden beer-battered cod fillets with house tartar sauce & slaw.', price: '$20' },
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
      menuNote: 'Representative menu. Breakfast served until 11 AM; bakery & sandwiches all day until 3 PM.',
      menu: [
        {
          title: 'Breakfast Favorites',
          items: [
            { name: 'Moab Mania', description: 'Crisp bacon, creamy brie, scrambled eggs, sliced avocado, red onion & mania sauce on grilled sourdough.', price: '$13.50', tags: ['Popular'] },
            { name: 'The Pipe Dream', description: 'Fluffy eggs, melted pepper jack, fresh spinach, tomato & avocado toasted on artisan sourdough.', price: '$12.50', tags: ['Popular', 'V'] },
            { name: 'The Crave Breakfast Burrito', description: 'Scrambled eggs, bacon or sausage, seasoned potatoes, cheddar & salsa wrapped warm.', price: '$12.00', tags: ['Popular'] },
          ],
        },
        {
          title: 'Gourmet Paninis & Bakery',
          items: [
            { name: 'Moab Cristo Panini', description: 'Grilled smoked ham, melted Swiss & Dijon on sourdough dusted with powdered sugar + strawberry jam.', price: '$14.50', tags: ['Popular'] },
            { name: 'The Kokopelli', description: 'Roasted turkey, crisp bacon, cheddar, house aioli, black olives, red onion & avocado.', price: '$14.50', tags: ['Popular'] },
            { name: 'Wild Blueberry / Raspberry White Choc Scone', description: 'Warm scratch-baked buttery bakery scones & moist banana/coconut bread slices.', price: '$4.75', tags: ['V'] },
            { name: 'Moab Palmer / Dragon Fruit Spritzer', description: 'House-brewed iced tea & fresh peach lemonade or vibrant dragon fruit refresher.', price: '$5.25', tags: ['VG'] },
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
      menuNote: 'Pay-by-weight self-serve yogurt bar with rotating dairy-free & no-sugar-added flavors.',
      menu: [
        {
          title: 'FroYo, Sorbets & Toppings',
          items: [
            { name: 'Custom Swirl Cup (By Weight)', description: 'Mix classic tart, salted caramel, cookies & cream, or Dole Whip pineapple soft-serve.', price: '$0.69/oz', tags: ['Popular', 'V', 'GF'] },
            { name: 'Dairy-Free Fruit Sorbet', description: 'Refreshing mango, raspberry, or prickly pear vegan sorbet.', price: '$0.69/oz', tags: ['VG', 'GF'] },
            { name: 'Loaded Toppings Bar', description: 'Fresh strawberries, popping boba, cheesecake bites, crushed Oreos, hot fudge & caramel.', price: 'Included', tags: ['V'] },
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
      menuNote: 'Representative menu. Choice of chicken, tofu, veggies, beef (+$2), or shrimp (+$4).',
      menu: [
        {
          title: 'Starters & Soups',
          items: [
            { name: 'Crispy Gyoza & Spring Rolls', description: 'Golden pan-seared dumplings or crisp vegetable rolls with sweet chili plum glaze.', price: '$10', tags: ['V'] },
            { name: 'Tom Kha Coconut Soup', description: 'Silky galangal-lemongrass coconut broth with mushrooms, cilantro & lime.', price: '$14', tags: ['Popular', 'GF'] },
          ],
        },
        {
          title: 'Signature Curries & Noodles',
          items: [
            { name: 'Northern Thai Khao Soi', description: 'Rich golden coconut curry noodle soup crowned with crispy egg noodles, pickled mustard greens & lime.', price: '$21', tags: ['Popular', 'Spicy'] },
            { name: 'Thai Bella Pad Thai', description: 'Wok-seared rice noodles in tangy tamarind glaze with bean sprouts, egg & roasted peanuts.', price: '$19', tags: ['Popular', 'GF'] },
            { name: 'Sous Vide Duck Curry', description: 'Slow-cooked tender duck breast in aromatic red curry with pineapple, lychee & Thai basil.', price: '$28', tags: ['Popular', 'GF'] },
            { name: 'Mango Sweet Sticky Rice', description: 'Warm sweet coconut sticky rice paired with ripe fresh mango slices.', price: '$10', tags: ['VG', 'GF'] },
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
      menuNote: 'Representative evening wine bar menu. Wine flights & seasonal small plates rotate frequently.',
      menu: [
        {
          title: 'Boards & Small Plates',
          items: [
            { name: 'Artisan Cheese & Charcuterie Board', description: 'Curated local & European cheeses, prosciutto, honeycomb, fig jam, olives & warm baguette.', price: '$24', tags: ['Popular'] },
            { name: 'Whipped Goat Cheese & Roasted Fig Flatbread', description: 'Crisp hearth-baked flatbread with caramelized onion, chèvre, arugula & balsamic reduction.', price: '$17', tags: ['Popular', 'V'] },
            { name: 'Warm Marinated Olives & Marcona Almonds', description: 'Citrus-herb warmed Castelvetrano olives with roasted rosemary almonds.', price: '$11', tags: ['VG', 'GF'] },
          ],
        },
        {
          title: 'Wine Flights',
          items: [
            { name: 'Desert Red or Crisp White Flight (3 Pours)', description: 'Sommelier-selected trio of regional and old-world varietals.', price: '$18', tags: ['Popular'] },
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
      menuNote: 'Representative cafe & creperie menu. Seasonal hours may vary in winter.',
      menu: [
        {
          title: 'Fresh Pastries & Crêpes',
          items: [
            { name: 'Warm New Orleans–Style Beignets (3)', description: 'Pillowy fried choux pastries buried in snowy powdered sugar, served warm.', price: '$8.50', tags: ['Popular', 'V'] },
            { name: 'Nutella, Banana & Strawberry Crêpe', description: 'Delicate French crêpe folded around warm hazelnut chocolate, fresh berries & whipped cream.', price: '$12.50', tags: ['Popular', 'V'] },
            { name: 'Savory Ham, Gruyère & Egg Crêpe', description: 'Buckwheat-style crêpe filled with smoked ham, melted Swiss Gruyère & Dijon herbs.', price: '$14.00', tags: ['Popular'] },
            { name: 'Buttery Almond or Chocolate Croissant', description: 'Flaky laminated French pastry baked golden each morning.', price: '$5.50', tags: ['V'] },
          ],
        },
        {
          title: 'Cafe Sandwiches, Toasts & Drinks',
          items: [
            { name: 'Classic Croque Monsieur', description: 'Toasted brioche layered with Parisian ham, nutty Gruyère & velvety béchamel sauce.', price: '$14.50', tags: ['Popular'] },
            { name: 'Smoked Salmon & Herbed Ricotta Toast', description: 'Artisan country bread topped with whipped ricotta, cold-smoked salmon, capers & dill.', price: '$15.00' },
            { name: 'Pour-Over Coffee, Espresso & Italian Soda', description: 'Hand-poured single-origin coffee, cappuccinos, old-school shakes & creamy Italian sodas.', price: '$5.50', tags: ['V'] },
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
      menuNote: 'Representative menu featuring favorites from both neighboring Center St cafes.',
      menu: [
        {
          title: 'Dos Más Coffee & Bites',
          items: [
            { name: 'Iced Horchata Espresso Latte', description: 'House cinnamon rice-milk horchata poured over double espresso.', price: '$6.25', tags: ['Popular', 'V'] },
            { name: 'Café de Olla Spice Latte', description: 'Warm piloncillo brown sugar, Ceylon cinnamon & bright espresso.', price: '$5.75', tags: ['Popular', 'V'] },
          ],
        },
        {
          title: 'Desert & Tropics Bowls & Juices',
          items: [
            { name: 'Moab Tropics Acai Bowl', description: 'Organic acai topped with fresh mango, kiwi, berries, granola & local honey.', price: '$13.50', tags: ['Popular', 'V', 'GF'] },
            { name: 'Red Rock Recovery Smoothie', description: 'Strawberry, banana, tart cherry, vanilla plant protein & coconut water.', price: '$9.50', tags: ['VG', 'GF'] },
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
      menuNote: 'Representative lunch & dinner menu.',
      menu: [
        {
          title: 'Pub Shares & Starters',
          items: [
            { name: 'Jumbo Pretzel & Charcuterie Board', description: 'Warm salted Bavarian pretzel with beer cheese, mustard, cured meats & pickles.', price: '$16', tags: ['Popular'] },
            { name: 'Spinach & Artichoke Dip', description: 'Creamy bubbling four-cheese dip served with crisp tortilla chips & pita.', price: '$13', tags: ['V'] },
          ],
        },
        {
          title: 'Comfort Classics & Steaks',
          items: [
            { name: 'Dewey’s Housemade Meatloaf', description: 'Slow-roasted seared meatloaf crowned with sautéed mushrooms, brown gravy & blue cheese crumbles.', price: '$22', tags: ['Popular'] },
            { name: 'Ritz-Crusted Pulled Pork Mac & Cheese', description: 'Velvety three-cheese macaroni baked under buttery Ritz crumbs with smoky pulled pork.', price: '$19', tags: ['Popular'] },
            { name: '10 oz New York Strip Steak', description: 'Charbroiled strip finished with herb butter, garlic mash & seasonal veggies.', price: '$34', tags: ['GF'] },
            { name: 'Crispy Haddock Fish & Chips', description: 'Golden fried haddock fillets with seasoned fries, slaw & house tartar.', price: '$20' },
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
      menuNote: 'Representative bakery & brunch menu. Fresh pastries baked continuously each morning.',
      menu: [
        {
          title: 'French Patisserie & Pastries',
          items: [
            { name: 'Almond / Chocolate / Butter Croissant', description: 'Crisp golden layers of French-butter laminated pastry baked fresh every morning.', price: '$5.25', tags: ['Popular', 'V'] },
            { name: 'French Macarons & Napoleons', description: 'Delicate pistachio, raspberry, vanilla & espresso macarons, eclairs & fruit tarts.', price: '$4.00+', tags: ['Popular', 'V'] },
          ],
        },
        {
          title: 'Brunch & Croissant Sandwiches',
          items: [
            { name: 'Norwegian Smoked Salmon Toast', description: 'Artisan toast topped with herbed cream cheese, silky smoked salmon, capers & roasted potatoes.', price: '$16', tags: ['Popular'] },
            { name: 'Cranberry Chicken Croissant', description: 'House-made cranberry walnut chicken salad nestled inside a warm butter croissant.', price: '$14.50', tags: ['Popular'] },
            { name: 'Moroccan Spiced Omelet & Quiche', description: 'Fluffy spiced three-egg omelet or savory daily French quiche with side greens.', price: '$15', tags: ['V'] },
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
      menuNote: 'Representative daytime menu.',
      menu: [
        {
          title: 'Toasted Ciabatta Paninis',
          items: [
            { name: 'Italiano Breakfast Panini', description: 'Fluffy egg, fresh mozzarella, baby spinach, Roma tomato, basil pesto & balsamic glaze on ciabatta.', price: '$11.50', tags: ['Popular', 'V'] },
            { name: 'Caprese Ciabatta Panini', description: 'Fresh mozzarella, vine tomatoes, sweet basil pesto & aged balsamic pressed crisp.', price: '$12.50', tags: ['V'] },
            { name: 'Roasted Turkey & Pepper Panini', description: 'Sliced turkey breast, fire-roasted red peppers, melted mozzarella & herb aioli.', price: '$13.50', tags: ['Popular'] },
          ],
        },
        {
          title: 'Smoothies & Italian Espresso',
          items: [
            { name: 'The Avomazing Smoothie', description: 'Creamy avocado, banana, almond milk & Utah wildflower honey blended silky.', price: '$8.50', tags: ['Popular', 'V', 'GF'] },
            { name: 'Cappuccino / Cortado / Caramel Macchiato', description: 'Rich Italian-roast espresso pulled fresh with velvety steamed milk.', price: '$5.25', tags: ['V'] },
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
      menuNote: 'Representative menu. Complimentary chips & house salsa served with dine-in.',
      menu: [
        {
          title: 'Appetizers & Favorites',
          items: [
            { name: 'Choriqueso Dip', description: 'Bubbling melted white queso topped with spicy Mexican chorizo & warm tortillas.', price: '$11', tags: ['Popular'] },
            { name: 'Sizzling Tapatio Fajitas', description: 'Steak, grilled chicken & shrimp over sizzling peppers & onions with guac, rice & beans.', price: '$24', tags: ['Popular'] },
            { name: 'Pollo a la Crema', description: 'Tender chicken strips simmered in savory garlic-parmesan sour cream sauce with mushrooms.', price: '$20', tags: ['Popular'] },
            { name: 'Enchiladas Verdes & Carne Asada', description: 'Classic combo plates served piping hot with Spanish rice & refried beans.', price: '$19', tags: ['GF'] },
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
      menuNote: '21+ tavern pub grub menu. Cold beer, cocktails & live music select nights.',
      menu: [
        {
          title: 'Tavern Baskets & Late-Night Bites',
          items: [
            { name: 'Woody’s Tavern Cheeseburger', description: 'Juicy flattop pub burger with melted American cheese, grilled onions & crispy fries.', price: '$13', tags: ['Popular'] },
            { name: 'Basket of Spicy Wings', description: 'Crisp bone-in wings tossed in classic buffalo or BBQ with ranch & celery.', price: '$14', tags: ['Spicy'] },
            { name: 'Loaded Tavern Nachos & Tots', description: 'Golden tots or chips smothered in queso, jalapeños & salsa—built for sharing.', price: '$11', tags: ['V'] },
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
      menuNote: 'Representative breakfast, brunch & lunch menu.',
      menu: [
        {
          title: 'Waffles & Sweet Griddle Classics',
          items: [
            { name: 'Cactus Jack’s Chicken & Waffles', description: 'Crispy buttermilk fried chicken tenders perched on a golden Belgian waffle with warm maple butter & hot honey.', price: '$17.50', tags: ['Popular'] },
            { name: 'Cornflake-Crusted French Toast', description: 'Thick brioche dipped in vanilla custard, rolled in crunchy cornflakes & crowned with berries and whipped cream.', price: '$14.50', tags: ['Popular', 'V'] },
            { name: 'Berry Blast Belgian Waffle', description: 'Crisp fluffy waffle piled high with fresh strawberries, blueberries & powdered sugar.', price: '$13.50', tags: ['V'] },
          ],
        },
        {
          title: 'Savory Breakfast, Bowls & Drinks',
          items: [
            { name: 'Southwest Chicken Bowl', description: 'Seasoned grilled chicken, roasted corn, black beans, avocado, cheddar & chipotle crema over crispy potatoes or rice.', price: '$16.00', tags: ['Popular', 'GF'] },
            { name: 'Canyon Veggie Omelet', description: 'Fluffy three-egg omelet stuffed with spinach, mushrooms, bell peppers, tomatoes & melted jack + hash browns.', price: '$15.00', tags: ['V', 'GF'] },
            { name: 'Steak & Eggs Skillet', description: 'Seared sirloin steak strips with two farm eggs, seasoned breakfast potatoes & warm toast.', price: '$21.00', tags: ['Popular'] },
            { name: 'Prickly Pear / Classic Mimosa', description: 'Chilled sparkling wine with fresh-squeezed orange juice or desert prickly pear nectar.', price: '$9.50', tags: ['Popular'] },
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
      menuNote: 'Representative fast-casual Mexican menu. Salsa bar included!',
      menu: [
        {
          title: 'Giant Burritos & Loaded Fries',
          items: [
            { name: 'California Carne Asada Burrito', description: 'Chargrilled steak, crisp french fries, guacamole, sour cream & melted cheese in a giant tortilla.', price: '$13.50', tags: ['Popular'] },
            { name: 'Super Carne Asada Fries', description: 'Mountain of golden fries topped with carne asada, cheddar-jack, guac & sour cream.', price: '$14.50', tags: ['Popular'] },
            { name: 'All-Day Bacon Breakfast Burrito', description: 'Scrambled eggs, crispy bacon, potatoes & melted cheddar served from 7 AM to 2 AM.', price: '$10.50', tags: ['Popular'] },
            { name: 'Rolled Tacos (5) with Guacamole', description: 'Crisp shredded beef taquitos smothered in guacamole & shredded cheese.', price: '$11.50' },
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
      menuNote: 'Representative coffee bar menu.',
      menu: [
        {
          title: 'Specialty Coffee & Morning Bites',
          items: [
            { name: 'Single-Origin Pour Over / Cortado', description: 'Directly traded specialty roast brewed to order with bright tasting notes.', price: '$5.25', tags: ['Popular', 'VG'] },
            { name: 'Cinnamon Honey Oat Latte', description: 'Double espresso, local wildflower honey, Ceylon cinnamon & steamed oat milk.', price: '$6.25', tags: ['Popular', 'V'] },
            { name: 'Adventure Breakfast Burrito & Pastries', description: 'Warm egg, green chile & cheese burrito or flaky morning pastry.', price: '$9.50', tags: ['V'] },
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
      menuNote: 'Available in 8" personal, 12" traditional & 16" family sizes; cauliflower GF crust available.',
      menu: [
        {
          title: 'Signature Pizzas (12" / 16")',
          items: [
            { name: 'The Jalapeño Popper', description: 'Cream cheese base, smoky bacon, roasted jalapeños, mozzarella & sweet raspberry chili drizzle.', price: '$21 / $28', tags: ['Popular', 'Spicy'] },
            { name: 'The Volcano', description: 'Pepperoni, spicy Italian sausage, jalapeños, red pepper flakes & hot honey finish.', price: '$22 / $29', tags: ['Popular', 'Spicy'] },
            { name: 'The Godfather', description: 'Classic red sauce piled with pepperoni, salami, Italian sausage, ham & mozzarella.', price: '$22 / $29' },
            { name: 'Spinach & Artichoke Dip Pizza', description: 'Creamy garlic spinach-artichoke base, marinated hearts, tomatoes & parmesan.', price: '$20 / $27', tags: ['V'] },
          ],
        },
        {
          title: 'Wings & Twists',
          items: [
            { name: 'Garlic Bread Twists / Cinnamon Twists', description: 'Warm braided dough brushed with garlic parmesan butter or sweet cinnamon icing.', price: '$8.50', tags: ['Popular', 'V'] },
            { name: 'Mango Habanero / Garlic Parm Wings', description: 'Crisp oven-roasted bone-in or boneless wings with ranch.', price: '$14' },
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
      menuNote: 'Representative all-day American grill menu.',
      menu: [
        {
          title: 'Big Breakfasts',
          items: [
            { name: 'Canyon Country Skillet', description: 'Sizzling breakfast potatoes, diced ham, sausage, peppers, cheddar & two eggs + toast.', price: '$15.50', tags: ['Popular'] },
            { name: 'Buttermilk Pancake & Bacon Stack', description: 'Three golden fluffy pancakes with thick-cut bacon & two eggs any style.', price: '$14.00', tags: ['Popular'] },
          ],
        },
        {
          title: 'Burgers & Dinner Plates',
          items: [
            { name: 'Moab Grill Bacon Cheeseburger', description: 'Half-pound charbroiled patty, applewood bacon, sharp cheddar & seasoned fries.', price: '$16.50', tags: ['Popular'] },
            { name: 'Charbroiled Ribeye & Baked Potato', description: '12 oz hand-cut ribeye steak served with house salad, veggies & loaded potato.', price: '$32.00', tags: ['GF'] },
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
      menuNote: 'Representative menu. Spice levels customizable from mild to Indian-hot.',
      menu: [
        {
          title: 'Appetizers & Tandoor',
          items: [
            { name: 'Crispy Samosas / Samosa Chaat', description: 'Spiced potato & pea pastries topped with tangy tamarind, mint chutney & chickpeas.', price: '$9', tags: ['Popular', 'V'] },
            { name: 'Gobi Manchurian', description: 'Crispy cauliflower florets tossed in sweet-spicy garlic ginger Indo-Chinese glaze.', price: '$13', tags: ['Popular', 'VG', 'Spicy'] },
            { name: 'Clay-Oven Tandoori Chicken', description: 'Yogurt-and-spice marinated chicken roasted smoky in a traditional tandoor.', price: '$21', tags: ['GF'] },
          ],
        },
        {
          title: 'Curries, Naan & Lassi',
          items: [
            { name: 'Chicken Tikka Masala / Butter Chicken', description: 'Tender tandoori chicken simmered in creamy spiced tomato-fenugreek gravy + basmati rice.', price: '$20', tags: ['Popular', 'GF'] },
            { name: 'Palak Paneer / Chana Masala', description: 'Velvety spiced spinach with house paneer cheese, or hearty chickpea masala.', price: '$18', tags: ['V', 'GF'] },
            { name: 'Fresh Garlic Butter Naan & Mango Lassi', description: 'Blistered clay-oven flatbread brushed with roasted garlic & chilled sweet mango yogurt drink.', price: '$5 / $6', tags: ['Popular', 'V'] },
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
      menuNote: 'Representative drive-thru espresso bar menu.',
      menu: [
        {
          title: 'Drive-Thru Drinks & Quick Bites',
          items: [
            { name: 'Wicked Caramel Breve / Mocha', description: 'Rich espresso pulled over velvety half-and-half with salted caramel or dark chocolate.', price: '$5.75', tags: ['Popular', 'V'] },
            { name: 'Desert Lotus Plant Energy Cooler', description: 'Sparkling iced botanical energy mixed with prickly pear, peach, or blue raspberry.', price: '$5.50', tags: ['Popular', 'VG'] },
            { name: 'Warm Bacon & Egg Burrito / Bagel', description: 'Fast hot trail-ready breakfast handed straight through the window.', price: '$8.50' },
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
      menuNote: 'Representative neighborhood Mexican kitchen menu.',
      menu: [
        {
          title: 'Homemade Mexican Classics',
          items: [
            { name: 'Chilaquiles Rojos o Verdes', description: 'Crisp house tortilla chips simmered in red or green salsa with two eggs, queso fresco & crema.', price: '$14', tags: ['Popular', 'V', 'GF'] },
            { name: 'Birria Quesatacos & Consommé', description: 'Three crisp griddled tacos stuffed with spiced braised beef & melted cheese + rich dipping broth.', price: '$16', tags: ['Popular', 'GF'] },
            { name: 'Carne Asada & Al Pastor Street Tacos', description: 'Served on fresh warm corn tortillas with cilantro, onion, radish & house salsas.', price: '$13.50', tags: ['GF'] },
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
      menuNote: 'Representative Spanish Valley ranch cookhouse menu; prime rib nights and seasonal hours may vary.',
      menu: [
        {
          title: 'Ranch Steaks & Prime Rib',
          items: [
            { name: 'Slow-Roasted Cowboy Prime Rib', description: 'Generous herb-crusted cut served with warm au jus, creamy horseradish, baked potato & rolls.', price: '$32', tags: ['Popular', 'GF'] },
            { name: 'Branding Iron Hand-Cut Ribeye (14 oz)', description: 'Charbroiled Utah beef ribeye finished with garlic butter + choice of potato & ranch beans.', price: '$34', tags: ['Popular', 'GF'] },
            { name: 'Country Chicken-Fried Steak', description: 'Crisp golden hand-breaded steak smothered in peppered country gravy with mashed potatoes.', price: '$21', tags: ['Popular'] },
          ],
        },
        {
          title: 'Burgers, BBQ & Homemade Pie',
          items: [
            { name: 'Spanish Valley BBQ Pork Ribs', description: 'Fall-off-the-bone hickory-glazed ribs with coleslaw, ranch beans & cornbread.', price: '$24' },
            { name: 'Trail Boss Bacon Cheeseburger', description: 'Half-pound grilled chuck patty, sharp cheddar, thick-cut bacon & crispy steak fries.', price: '$16' },
            { name: 'Susie’s Homemade Berry or Peach Pie', description: 'Warm flaky-crust house pie topped with a scoop of vanilla bean ice cream.', price: '$8', tags: ['Popular', 'V'] },
          ],
        },
      ],
    },
  ];

  // Append all newly discovered Moab & Spanish Valley restaurants to ns.RESTAURANTS
  ns.RESTAURANTS = [...(ns.RESTAURANTS || []), ...ns.MORE_RESTAURANTS];
})(window.MoabMap);
