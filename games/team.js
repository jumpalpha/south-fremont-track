// Everything team-specific for Field Day lives here.
window.GM_TEAM = {
  key: 'sf_field_day_v2', best: 'sf_field_day_best', tag: 'Seven events under the lights.',
  led: ['GO COUGARS', 'SOUTH FREMONT', 'RUN FAST', 'JUMP FAR', 'THROW FARTHER', 'RAISE THE BAR'],
  tint: 'red', skinBase: [217, 160, 98], skins: ['#ecc793', '#d9a062', '#b06e3a', '#8e8f99'], toneName: 'Fur color', looks: ['Cougar with a headband', 'Cougar with a bow'],
  suits: [
    { n: 'Cougar Red', need: 0, c: '#b5122f' }, { n: 'Night Black', need: 3, c: '#23242b' }, { n: 'Silver Claw', need: 8, c: '#dcdfe6' }, { n: 'First Snow', need: 15, c: '#f4f8ff', t: '#e6eefc' },
    { n: 'Gold Rush', need: 25, c: '#ffc226', t: '#ffd95e' }, { n: 'Canyon', need: 40, c: '#e2641c', t: '#ff9a52' }, { n: 'Cougar Legend', need: 60, c: '#4a0714', t: '#ff6478' }
  ],
  // rivals for each meet, best first: name, look, uniform, fur color
  meets: [
    { n: 'Practice Meet', r: [['Pounce', 'a', '#e9a52b', 0], ['Maple', 'b', '#f1f3f8', 2], ['Scout', 'a', '#7c808c', 1]] },
    { n: 'Home Invite', r: [['Turbo', 'a', '#f1f3f8', 2], ['Echo', 'b', '#e9a52b', 3], ['Rook', 'a', '#7c808c', 0]] },
    { n: 'District Meet', r: [['Nova', 'b', '#e9a52b', 2], ['Basin', 'a', '#7c808c', 3], ['Pepper', 'b', '#f1f3f8', 0]] },
    { n: 'State Meet', r: [['Flint', 'a', '#7c808c', 3], ['Frost', 'b', '#f1f3f8', 0], ['Ace', 'a', '#e9a52b', 2]] },
    { n: 'Legends Night', r: [['Zenith', 'a', '#ffcf3f', 3], ['Vega', 'b', '#f1f3f8', 2], ['Boulder', 'a', '#5d616d', 0]] }
  ]
};
