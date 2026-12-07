const examples=[
 {kind:'Example voicemail',quote:'“Hi, it’s Milo’s dad. He’s booked for Friday morning. Could we move him to the afternoon? If not, we’ll keep his usual time. Thanks!”',title:'Who calls Milo back?',intro:'Pull the request and the missing detail onto a callback slip for the front desk.',first:'Make a callback slip',review:'Milo • Already booked Friday morning. Keep that time while staff check Friday afternoon and call his dad back.',second:'Keep for front desk',alternative:'Ask the groomer first',done:'On the sample front-desk list. Staff still need to check availability and call Milo’s dad.',hold:'Set aside for the groomer. His original time is still in place.'},
 {kind:'Example shift note',quote:'“Poppy’s dad called. His sister might pick her up instead. I said we’d check with him first.”',title:'What does the next shift need?',intro:'Turn a loose note into one clear follow-up for the person taking over.',first:'Make a handoff note',review:'Poppy • Pickup change requested. Confirm the pickup person with her dad before handing Poppy over.',second:'Keep for next shift',alternative:'Hold for owner',done:'On the sample handoff list. The pickup change still needs confirmation.',hold:'Held for the owner to review. The pickup person is still unconfirmed.'},
 {kind:'Example pickup question',quote:'“Hi, I’m close by. Is Luna ready, or should I finish my errands?”',title:'Is Luna ready to go?',intro:'The front desk has the question. The groomer has the answer.',first:'Review the pickup question',review:'Choose the groomer’s update to preview what staff could say to Luna’s family.',second:'Groomer says ready',alternative:'Still finishing',done:'Sample reply: “Luna’s all finished. You can head over whenever you’re ready.”',hold:'Sample reply: “Luna’s still on the table. Go ahead with your errands. We’ll text when she’s ready.”'},
 {kind:'At the grooming table',quote:'“Luna’s all done. Let’s tell his family.”',title:'Ready for pickup?',intro:'The groomer marks Luna ready. Her usual pickup text is already written.',first:'Mark Luna ready',review:'Staff can use the wording below or give it a personal touch.',second:'Approve sample text',alternative:'Hold for now',hold:'Sample staff note · Luna is ready. Her pickup text is on hold.'}];
const el = id => document.getElementById(id);
const FAMILY_ASKS = 2, GROOMER_TEXTS = 3;
const defaultText = 'Hi! Luna is all finished and ready for pickup. See you soon!';
const tabs = ['call','handoff','pickup','pickup'];
const reviewHeadings = ['Review the callback slip','Review the handoff note','Review the pickup question','Review the pickup text'];
let mode, stage;

function show(index) {
  mode = index;
  stage = 0;
  const example = examples[mode];
  for (const button of document.querySelectorAll('.switch button')) {
    button.setAttribute('aria-pressed', String(button.id === tabs[mode]));
  }
  el('sample-portrait').hidden = tabs[mode] === 'pickup';
  el('case-luna').hidden = tabs[mode] !== 'pickup';
  el('sample-portrait').dataset.art = mode === 0 ? 'spaniel' : 'terrier';
  el('kind').textContent = example.kind;
  el('quote').textContent = example.quote;
  el('heading').textContent = example.title;
  el('copy').textContent = example.intro;
  el('action').textContent = example.first;
  el('action').disabled = false;
  el('other').hidden = true;
  el('status').textContent = '';
  el('message-field').hidden = true;
  el('pickup-message').value = defaultText;
  el('switch-pickup').hidden = tabs[mode] !== 'pickup';
  el('try-book').hidden = mode !== 0;
  el('switch-pickup').textContent = mode === GROOMER_TEXTS ? 'What if the family texts first?' : 'Try the groomer’s pickup text';
}

function finish(hold) {
  stage = 2;
  if (mode === GROOMER_TEXTS) {
    el('heading').textContent = 'What the next shift sees';
    el('copy').textContent = hold ? 'Luna’s family still needs a pickup text.' : 'Luna is ready. Staff reviewed the pickup text.';
  }
  let outcome = examples[mode].done;
  if (mode === GROOMER_TEXTS) outcome = 'Approved sample · “' + el('pickup-message').value.trim() + '”';
  el('status').textContent = hold ? examples[mode].hold : outcome;
  if (mode === 1) el('handoff-poppy').dataset.state = hold ? 'owner' : 'waiting';
  if (mode === 1) el('handoff-poppy').textContent = hold ? 'Owner review requested. The pickup person still needs confirmation from Dad.' : 'Next shift will confirm the pickup person with Dad before Poppy goes home.';
  el('message-field').hidden = true;
  el('action').disabled = false;
  el('action').textContent = 'Try again';
  el('other').hidden = true;
  el('action').focus();
}
el('call').onclick = () => show(0);
el('handoff').onclick = () => show(1);
el('pickup').onclick = () => show(GROOMER_TEXTS);
el('switch-pickup').onclick = () => {
  show(mode === GROOMER_TEXTS ? FAMILY_ASKS : GROOMER_TEXTS);
  el('action').focus();
};
el('pickup-message').oninput = () => { el('action').disabled = !el('pickup-message').value.trim(); };
el('action').onclick = () => {
  if (stage === 2) return show(mode);
  if (stage === 1) return finish(false);
  stage = 1;
  const example = examples[mode];
  el('heading').textContent = reviewHeadings[mode];
  el('copy').textContent = example.review;
  el('message-field').hidden = mode !== GROOMER_TEXTS;
  el('action').textContent = example.second;
  el('other').textContent = example.alternative;
  el('other').hidden = false;
};
el('other').onclick = () => finish(true);
function openLinkedExample() {
  const linked = { '#pickup': GROOMER_TEXTS, '#grooming-board': GROOMER_TEXTS, '#handoff': 1, '#call': 0, '#front-desk': 1 };
  show(linked[location.hash] ?? 1);
  const panel = document.getElementById(location.hash.slice(1));
  if (panel?.matches('details')) {
    let section = panel;
    while (section) {section.open = true; section = section.parentElement?.closest('details');}
    requestAnimationFrame(() => panel.scrollIntoView({ block: 'start' }));
  }
}
openLinkedExample();
window.addEventListener('hashchange', openLinkedExample);
const groomingStates = {
  working: { status: 'With the groomer', choices: ['longer','ready'] },
  longer: { status: 'Needs more time', choices: ['check','ready'], text: name => name + ' is still with the groomer. We’ll text when it’s time for pickup.' },
  check: { status: 'Staff check again at 10:45', choices: ['ready'], text: name => name + ' needs a little more time. We’ll check again at 10:45 and give you an update.' },
  ready: { status: 'Ready for pickup · text to review', choices: ['reviewed','working'], text: name => 'Hi! ' + name + ' is all finished and ready for pickup.' },
  reviewed: { status: 'Ready for pickup · text reviewed', choices: ['working'], text: name => 'Hi! ' + name + ' is all finished and ready for pickup.' }
};
function updateDog(card, state) {
  const next = groomingStates[state];
  card.querySelector('.groom-status').textContent = next.status;
  card.querySelector('.draft-preview').hidden = !next.text;
  card.querySelector('q').textContent = next.text ? next.text(card.dataset.dog) : '';
  for (const choice of card.querySelectorAll('[data-next]')) {
    choice.hidden = !next.choices.includes(choice.dataset.next);
  }
}
for (const [name, visit] of [['Mabel','Full groom · arrived first'], ['Otis','Bath · arrived second']]) {
  const card = el('dog-card').content.firstElementChild.cloneNode(true);
  card.dataset.dog = name;
  card.querySelector('.board-mug').dataset.art = name === 'Mabel' ? 'poodle' : 'hound';
  card.setAttribute('aria-label', name + '’s grooming card');
  card.querySelector('h3').textContent = name;
  card.querySelector('.visit').textContent = visit;
  card.addEventListener('click', event => {
    const choice = event.target.closest('[data-next]');
    if (!choice || choice.hidden) return;
    updateDog(card, choice.dataset.next);
    card.querySelector('.groom-status').focus({ preventScroll: true });
  });
  updateDog(card, 'working');
  el('day-dogs').append(card);
}
el('reset-board').onclick = () => {
  for (const card of el('day-dogs').children) updateDog(card, 'working');
};
document.querySelectorAll('[data-choice]').forEach(button => {
  button.onclick = () => {
    const teddy = button.dataset.choice === 'Teddy';
    el('choice').textContent = teddy
      ? 'Teddy looks like a fit. Staff would confirm the bath can fit and call to offer the opening.'
      : 'Keep Olive on the list. She needs a longer visit and her family can only come after 3.';
  };
});
document.querySelectorAll(".shop-example").forEach(panel => {
  panel.addEventListener("click", event => {
    const choice = event.target.closest("button[data-note]");
    if (!choice) return;
    panel.querySelector("[role=status]").textContent = choice.dataset.note;
    if (choice.dataset.entry) el('handoff-maisie').textContent = choice.dataset.entry;
    for (const button of panel.querySelectorAll("button")) button.setAttribute("aria-pressed", String(button === choice));
  });
});
const originalMilo = 'Friday at 9 a.m.';
function updateMove(message, handoff, awaitingFamily, decision = 'waiting') {
  el('handoff-milo').dataset.state = decision;
  el('move-result').textContent = message;
  el('handoff-milo').textContent = handoff;
  el('family-choice').hidden = !awaitingFamily;
  el('reset-move').hidden = false;
}
el('short-slot').onclick = () => {
  updateMove('Friday’s gap is 30 minutes too short for Milo. His 9 a.m. appointment stays in the book.',
    'Friday at 9 a.m. The afternoon gap is too short for this visit.', false);
};
el('long-slot').onclick = () => {
  updateMove('A cancellation opened 90 minutes next Thursday. Check that the groomer can take Milo before offering it.',
    'Thursday has a 90-minute opening. Staff need the groomer’s go-ahead. Keep Friday at 9.', false);
  el('move-slots').hidden = true;
  el('groomer-choice').hidden = false;
  el('fit-yes').focus();
};
el('fit-yes').onclick = () => {
  el('groomer-choice').hidden = true;
  updateMove('Sample text: “We have Thursday at 1. Would that work for Milo? I’ve kept your Friday morning for now.”',
    'Groomer confirmed Thursday at 1 works. Awaiting Dad’s answer. Keep Friday at 9.', true);
  el('family-yes').focus();
};
el('fit-wait').onclick = () => {
  el('groomer-choice').hidden = true;
  updateMove('Keep Friday at 9. The next person on the desk can check Thursday with the groomer before calling Dad.',
    'Keep Friday at 9. Ask the groomer whether Thursday at 1 fits before offering it.', false);
  el('reset-move').focus();
};
el('family-yes').onclick = () => {
  el('milo-slot').textContent = 'Next Thursday at 1 p.m.';
  updateMove('Dad confirmed. The sample book shows one appointment for Milo. His old Friday morning is available.',
    'Dad confirmed next Thursday at 1. Friday at 9 is available.', false, 'handled');
  el('reset-move').focus();
};
el('family-no').onclick = () => {
  updateMove('Dad will keep Friday morning. Thursday is free for someone else.',
    'Dad confirmed Friday at 9 a.m. Thursday was declined.', false, 'handled');
  el('reset-move').focus();
};
el('reset-move').onclick = () => {
  el('handoff-milo').dataset.state = 'waiting';
  el('milo-slot').textContent = originalMilo;
  el('move-slots').hidden = false;
  el('move-result').textContent = '';
  el('handoff-milo').textContent = 'Friday at 9 a.m. Dad asked about an afternoon.';
  el('family-choice').hidden = true;
  el('groomer-choice').hidden = true;
  el('reset-move').hidden = true;
  el('short-slot').focus();
};
for (const choice of document.querySelectorAll('[data-cover]')) {
  choice.onclick = () => {
    const covered = choice.dataset.cover === 'yes';
    el('biscuit-next').textContent = covered ? 'Call to offer the 11 a.m. bath with the covering groomer. Wait for the family to say yes.' : 'Call to find a new bath time. The 11 a.m. opening has no one available to do the bath.';
    el('handoff-cover').textContent = covered ? 'Biscuit can be offered 11 with cover. Fern needs a longer slot on another day. Both families still need a call.' : 'No cover. Staff need to find new times for both families.';
    for (const button of document.querySelectorAll('[data-cover]')) button.setAttribute('aria-pressed', String(button === choice));
    el('cover-list').hidden = false;
  };
}

function refreshRecap() {
  if (el('recap').hidden) return;
  const groups = {handled: [], waiting: [], owner: []};
  for (const row of document.querySelectorAll('.shift-list li')) {
    const note = row.querySelector('span');
    const dog = row.querySelector('strong').textContent;
    groups[note.dataset.state || 'waiting'].push(dog + ' — ' + note.textContent);
  }
  const empty = {handled:'No completed changes in this example yet.',waiting:'Nothing waiting.',owner:'Nothing needs you right now.'};
  for (const [key, notes] of Object.entries(groups)) {
    const target = el('recap-' + key);
    target.replaceChildren();
    if (!notes.length) { target.textContent = empty[key]; continue; }
    const list = document.createElement('ul');
    for (const note of notes) {
      const item = document.createElement('li');
      item.textContent = note;
      list.append(item);
    }
    target.append(list);
  }
}
el('toggle-recap').onclick = () => {
  const opening = el('recap').hidden;
  el('recap').hidden = !opening;
  el('toggle-recap').setAttribute('aria-expanded',String(opening));
  el('toggle-recap').textContent = opening ? 'Hide the owner recap' : 'Show the owner recap';
  refreshRecap();
};
new MutationObserver(refreshRecap).observe(document.querySelector('.shift-list'), {
  subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['data-state']
});

const danceButton = el('play-dance');
const dancer = el('dancer');
const stillPose = dancer.getAttribute('src');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let danceBlob, danceUrl, danceTimer;
let automaticPlayed = false, danceVisible = false, automaticDelay;
const triedCases = new Set();
function stopDance() {
  clearTimeout(danceTimer);
  dancer.src = stillPose;
  if (danceUrl) URL.revokeObjectURL(danceUrl);
  danceUrl = undefined;
  danceButton.disabled = false;
  danceButton.textContent = motion.matches ? "Show Luna’s dance pose" : "Play Luna’s dance";
}
function syncMotion() {
  stopDance();
  el('dance-hint').textContent = motion.matches ? 'A still pose for reduced motion.' : 'A three-second Macarena.';
}
async function loadDance() {
  if (danceBlob) return danceBlob;
  const source = danceButton.dataset.dance;
  if (source.startsWith('data:')) {
    const raw = atob(source.slice(source.indexOf(',') + 1));
    danceBlob = new Blob([Uint8Array.from(raw, char => char.charCodeAt(0))], {type:'image/gif'});
  } else {
    const response = await fetch(source);
    if (!response.ok) throw Error('dance unavailable');
    danceBlob = await response.blob();
  }
  return danceBlob;
}
async function playDance(automatic = false) {
  clearTimeout(automaticDelay);
  automaticPlayed = true;
  if (motion.matches) {
    dancer.src = stillPose;
    el('dance-hint').textContent = 'Luna, mid-Macarena.';
    return;
  }
  if (danceUrl) { stopDance(); return; }
  danceButton.disabled = true;
  try {
    const clip = await loadDance();
    if (motion.matches) { syncMotion(); return; }
    if (automatic && (!danceVisible || document.hidden)) { stopDance(); return; }
    danceUrl = URL.createObjectURL(clip);
    dancer.src = danceUrl;
    danceButton.disabled = false;
    danceButton.textContent = 'Stop dance';
    danceTimer = setTimeout(() => {
      stopDance();
      danceButton.textContent = "Replay Luna’s dance";
    }, 3100);
  } catch {
    stopDance();
    el('dance-hint').textContent = 'The dance clip could not load. You can try again.';
  }
}
danceButton.onclick = () => playDance(false);
function considerCameo() {
  clearTimeout(automaticDelay);
  if (automaticPlayed || motion.matches || !danceVisible || document.hidden || triedCases.size < 2) return;
  automaticDelay = setTimeout(() => playDance(true), 450);
}
document.querySelector('main').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button === danceButton) return;
  const section = button.closest('details[id]');
  if (section && !button.classList.contains('switch-case')) triedCases.add(section.id);
  if (button.closest('.work') && stage === 2) triedCases.add(tabs[mode]);
  considerCameo();
});
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    danceVisible = entry.intersectionRatio >= 0.65;
    considerCameo();
  }, { threshold: [0,0.65] }).observe(el('dance-stage'));
}
document.addEventListener('visibilitychange',considerCameo);
motion.addEventListener('change',syncMotion);
syncMotion();

