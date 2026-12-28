// Stage name (as it appears in the Talent sheet) -> web photo.
// web/ holds 600px WebP copies. Name every file after the stage name, never a legal name.
// Add a line here when a new performer gets a photo card.
window.OD_TALENT_PHOTOS = {
  'lil miss firefly':  'lil-miss-firefly',
  'choon tan':         'choon-tan',
  'bridget the midget':'bridget-the-midget',
  'felix da smurf':    'felix-da-smurf',
  'bulldogg steven':   'bulldogg-steven',
  'lil johnny':        'lil-johnny',
  'zach morris':       'zach-morris',
  'mini durango king': 'mini-durango-king',
  'lil maria':         'lil-maria',
  'isaiah vijil':      'isaiah-vijil',
  'sadie lynn':        'sadie-lynn',
  'benny bacardi':     'benny-bacardi',
  'mc teo':            'mc-teo',
  'hotlanta hannah':   'hotlanta-hannah',
  'michael massett':   'michael-massett',
  'bad boy brian':     'bad-boy-brian',
  'rowdy ruff rich':   'rowdy-ruff-rich',
  'tiny tania':        'tiny-tania',
  'leif manson':       'leif-manson',
  'gabriel pimentel':  'gabriel-pimentel',
  'little star':       'little-star',
  'pocket rocket':     'pocket-rocket',
  'magic mike':        'magic-mike',
  'scotty g':          'scotty-g',
  'mighty mike murga': 'mighty-mike-murga',
  'kat the midget':    'kat-the-midget',
  'pint size pablo':   'pint-size-pablo',
};
window.odTalentPhoto = function (name) {
  var key = (name || '').toLowerCase().replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
  var file = window.OD_TALENT_PHOTOS[key];
  return file ? 'assets/talent/web/' + file + '.webp' : null;
};
