// ===== Static content: positions, skills, tests, foods, guidance =====
window.POSITIONS = [
  ['gk', 'Goalkeeper', 'GK', ['Shot stopping', 'Reflexes', 'Footwork', 'Distribution', 'Positioning', 'One-on-one situations']],
  ['cb', 'Centre-back', 'CB', ['Defensive positioning', 'Interceptions', 'Aerial ability', 'Tackling technique', 'Passing under pressure', 'Recovery runs']],
  ['lb', 'Left-back', 'LB', ['Defensive one-on-ones', 'Overlapping runs', 'Crossing', 'Recovery speed', 'Defensive positioning']],
  ['rb', 'Right-back', 'RB', ['Defensive one-on-ones', 'Overlapping runs', 'Crossing', 'Recovery speed', 'Defensive positioning']],
  ['dm', 'Defensive midfielder', 'DM', ['Interceptions', 'Defensive positioning', 'Breaking opposition lines', 'Press resistance', 'Tactical awareness']],
  ['cm', 'Central midfielder', 'CM', ['Scanning', 'Passing', 'Receiving under pressure', 'Turning', 'Ball retention', 'Transition play']],
  ['am', 'Attacking midfielder', 'AM', ['Creativity', 'Through balls', 'Turning in tight spaces', 'Shooting', 'Finding pockets of space']],
  ['lw', 'Left winger', 'LW', ['Acceleration', 'One-on-one dribbling', 'Crossing', 'Cutting inside', 'Finishing', 'Change of direction']],
  ['rw', 'Right winger', 'RW', ['Acceleration', 'One-on-one dribbling', 'Crossing', 'Cutting inside', 'Finishing', 'Change of direction']],
  ['st', 'Striker', 'ST', ['Finishing', 'Movement', 'First touch', 'Positioning', 'Heading', 'Shooting under pressure']]
].map(([id, name, short, focus]) => ({ id, name, short, focus }));
window.posName = id => (POSITIONS.find(p => p.id === id) || {}).name || '—';
window.SKILLS = {
  physical: ['Sprint speed', 'Acceleration', 'Endurance', 'Strength', 'Jumping', 'Agility'],
  technical: ['Passing', 'Shooting', 'First touch', 'Dribbling', 'Crossing', 'Ball control'],
  tactical: ['Positioning', 'Decision-making', 'Awareness', 'Movement', 'Game understanding'],
  mental: ['Confidence', 'Concentration', 'Motivation', 'Consistency']
};
window.TESTS = [
  { id: 'sprint10', name: '10 m sprint', unit: 's', lower: true, cat: 'physical' }, { id: 'sprint30', name: '30 m sprint', unit: 's', lower: true, cat: 'physical' },
  { id: 'cmj', name: 'Countermovement jump', unit: 'cm', cat: 'physical' }, { id: 'agility505', name: '5-0-5 agility', unit: 's', lower: true, cat: 'physical' },
  { id: 'yoyo', name: 'Yo-Yo IR1 distance', unit: 'm', cat: 'physical' }, { id: 'pushups', name: 'Push-ups in 1 min', unit: 'reps', cat: 'physical' },
  { id: 'juggle', name: 'Juggling (best run)', unit: 'touches', cat: 'technical' }, { id: 'passacc', name: 'Passing test accuracy', unit: '%', cat: 'technical' },
  { id: 'shotacc', name: 'Shots on target (out of 10)', unit: '/10', cat: 'technical' }
];
window.GOALS = [['speed', 'Get faster'], ['technique', 'Improve technique'], ['finishing', 'Score more'], ['fitness', 'Better fitness'], ['strength', 'Get stronger'], ['tactical', 'Understand the game'], ['confidence', 'Build confidence'], ['consistency', 'Be more consistent']];
window.EQUIP = [['ball', 'Ball'], ['cones', 'Cones'], ['goal', 'Goal'], ['wall', 'Wall / rebounder'], ['partner', 'Training partner'], ['mannequins', 'Mannequins'], ['gym', 'Gym access']];
window.AGE = [['u13', 'Under 13'], ['13-15', '13–15'], ['16-17', '16–17'], ['18+', '18 or over']];
window.LEVELS = [['recreational', 'Recreational'], ['grassroots', 'Grassroots / Sunday league'], ['school', 'School / county'], ['academy', 'Academy / development'], ['semi-pro', 'Semi-professional'], ['pro', 'Professional']];

// Foods: approximate values per 100 g from USDA FoodData Central (SR Legacy). Brands vary — check packaging.
window.FOODS = [
  ['Banana', 89, 1.1, 22.8, .3, 2.6, 118, 'medium'], ['Apple', 52, .3, 13.8, .2, 2.4, 182, 'medium'], ['Orange', 47, .9, 11.8, .1, 2.4, 131, 'medium'], ['Blueberries', 57, .7, 14.5, .3, 2.4, 80, 'handful'],
  ['Oats, rolled (dry)', 379, 13.2, 67.7, 6.5, 10.1, 40, 'bowl'], ['White rice, cooked', 130, 2.7, 28.2, .3, .4, 180, 'portion'], ['Brown rice, cooked', 123, 2.7, 25.6, 1, 1.6, 180, 'portion'],
  ['Pasta, cooked', 158, 5.8, 30.9, .9, 1.8, 180, 'portion'], ['Wholemeal bread', 247, 13, 41.3, 3.4, 6.8, 36, 'slice'], ['White bread', 266, 7.6, 50.6, 3.3, 2.4, 30, 'slice'],
  ['Potato, baked', 93, 2.5, 21.2, .1, 2.2, 173, 'medium'], ['Sweet potato, baked', 90, 2, 20.7, .2, 3.3, 150, 'medium'],
  ['Chicken breast, roasted', 165, 31, 0, 3.6, 0, 120, 'fillet'], ['Salmon, cooked', 206, 22.1, 0, 12.4, 0, 120, 'fillet'], ['Tuna, canned in water', 116, 25.5, 0, .8, 0, 100, 'tin (drained)'],
  ['Egg, boiled', 155, 12.6, 1.1, 10.6, 0, 50, 'egg'], ['Lentils, boiled', 116, 9, 20.1, .4, 7.9, 150, 'portion'], ['Chickpeas, boiled', 164, 8.9, 27.4, 2.6, 7.6, 150, 'portion'],
  ['Baked beans', 94, 4.8, 21.1, .4, 4.1, 200, 'half tin'], ['Milk, whole', 61, 3.2, 4.8, 3.3, 0, 250, 'glass'], ['Milk, semi-skimmed', 50, 3.3, 4.8, 2, 0, 250, 'glass'],
  ['Greek yoghurt, plain 0%', 59, 10.2, 3.6, .4, 0, 170, 'pot'], ['Cheddar cheese', 403, 24.9, 1.3, 33.1, 0, 30, 'slice'], ['Peanut butter', 588, 25.1, 19.6, 50.4, 6, 16, 'tbsp'],
  ['Almonds', 579, 21.2, 21.6, 49.9, 12.5, 28, 'handful'], ['Broccoli', 34, 2.8, 6.6, .4, 2.6, 90, 'portion'], ['Carrots', 41, .9, 9.6, .2, 2.8, 60, 'medium'], ['Spinach', 23, 2.9, 3.6, .4, 2.2, 30, 'handful'],
  ['Avocado', 160, 2, 8.5, 14.7, 6.7, 70, 'half'], ['Olive oil', 884, 0, 0, 100, 0, 10, 'tbsp'], ['Honey', 304, .3, 82.4, 0, .2, 21, 'tbsp'], ['Orange juice', 45, .7, 10.4, .2, .2, 250, 'glass']
].map(([name, kcal, p, c, f, fib, portion, unit], i) => ({ id: 'f' + i, name, kcal, p, c, f, fib, portion, unit, src: 'USDA FoodData Central (approx.)' }));

window.MOTIVATION = [
  'Progress is rarely a straight line. Logging today still counts.', 'Pick one thing to do well today — just one.', 'Effort and focus are things you control. Results follow over time, not overnight.',
  'Small improvements, done often, add up.', 'A bad session is information, not a verdict.', 'Rest is part of training. Recovering well is a skill.', 'Be the teammate you\'d want next to you.',
  'You don\'t have to feel confident to act with intent.', 'Ask one question to a coach this week.', 'Compare yourself with last month\'s you, not with others.', 'Get the basics right: sleep, food, water, effort.',
  'Mistakes mean you were trying something. Reset and go again.', 'Nobody improves at everything at once. Choose your focus.'
];
window.CHALLENGES = ['Log 3 training sessions this week', 'Do 3 recovery check-ins this week', 'Try one drill you haven\'t done before', 'Practise with your weaker foot for 10 minutes, twice', 'Write one confidence journal entry', 'Drink water with every meal for 5 days', 'Complete your weekly reflection on Sunday', 'Scan before every pass in your next session'];

window.EDU = [
  { t: 'Sleep', i: 'moon', b: 'Sleep is when much of your recovery happens. Teenagers generally need more sleep than adults (often 8–10 hours). Keep regular bed and wake times and put screens away before bed.', r: ['r10', 'o1'] },
  { t: 'Hydration', i: 'drop', b: 'Sweat rates vary a lot between players. Drink regularly through the day, before training and after. Pale-yellow urine is a simple practical guide.', r: ['r14'] },
  { t: 'Fuel for recovery', i: 'fork', b: 'After hard sessions, a meal or snack with carbohydrate and protein helps refuel and repair. Under-fuelling harms growth, health and performance.', r: ['r12', 'r13', 'r19'] },
  { t: 'Rest days', i: 'heart', b: 'Planned rest lets your body adapt. Young players especially benefit from at least one or two rest days a week and time away from a single sport.', r: ['r17'] },
  { t: 'Mobility & warm-up', i: 'cone', b: 'A structured warm-up such as the FIFA 11+ reduced injuries in a large youth trial. Hamstring strength work (Nordics) has also been shown to help.', r: ['r15', 'r16'] },
  { t: 'Training load', i: 'progress', b: 'Avoid sudden big jumps in how much or how hard you train compared with recent weeks. Build gradually and listen to how your body feels.', r: ['r11', 'r17'] }
];
window.MEALPLANS = {
  pre: { t: 'Pre-training', when: '2–4 hours before', ideas: ['Pasta with tomato sauce and chicken', 'Rice bowl with lean protein and veg', 'Porridge with banana and honey (morning sessions)', 'Small snack 30–60 min before if hungry: banana or toast with honey'], note: 'Carbohydrate-focused, moderate protein, lower fat and fibre close to training so it sits comfortably.', r: ['r12'] },
  post: { t: 'Post-training', when: 'Within about 1–2 hours', ideas: ['Chicken wrap and a glass of milk', 'Greek yoghurt with oats and berries', 'Eggs on wholemeal toast with fruit', 'Jacket potato with tuna or beans'], note: 'Combine carbohydrate to refuel with protein to support repair, plus fluids.', r: ['r12', 'r13'] },
  match: { t: 'Match day', when: 'Main meal 3–4 hours before kick-off', ideas: ['Familiar, carbohydrate-rich meal you know agrees with you', 'Top up with a light snack 1–2 hours before', 'Half-time: water; a small carbohydrate source if needed', 'After: a proper recovery meal, not just a snack'], note: 'Nothing new on match day. Practise your match-day routine in training first.', r: ['r13'] },
  recovery: { t: 'Recovery days', when: 'Rest days and the day after matches', ideas: ['Regular meals with protein at each one', 'Plenty of fruit and vegetables', 'Wholegrains and potatoes', 'Keep drinking through the day'], note: 'Rest days still need proper fuelling — especially for growing players.', r: ['r19', 'r13'] },
  everyday: { t: 'Balanced everyday', when: 'Every day', ideas: ['Base meals on starchy carbohydrates', 'Protein at breakfast, lunch and dinner', 'At least 5 portions of fruit and veg', 'Dairy or alternatives for calcium'], note: 'Consistency matters more than perfection. Individual needs vary — a registered dietitian can personalise this.', r: ['r12'] }
};
