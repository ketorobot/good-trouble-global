import { documents, issues, recordIds } from './case-file.mjs';

const get = id => document.getElementById(id);
const links = [...document.querySelectorAll('.issue-nav [data-issue]')];
const amended = new Set();
let activeIssue;
let pending;

function exhibit(id) {
  const record = documents[id];
  get('source-title').textContent = record.title;
  get('source-author').textContent = record.author;
  get('source-date').textContent = record.date;
  get('source-text').textContent = record.text;
  get('source-page-number').textContent = record.page;
  get('source-dialog').showModal();
}

function cite(id, full = false) {
  const record = documents[id];
  const button = document.createElement('button');
  button.type = 'button';
  button.className = full ? 'record-link' : 'cite';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-label', 'Read ' + record.title + ', ' + record.page);
  const title = document.createElement('span');
  title.textContent = record.title;
  const page = document.createElement('small');
  page.textContent = record.page;
  button.append(title, ' ', page);
  button.addEventListener('click', () => exhibit(id));
  return button;
}

function citations(target, ids) {
  target.replaceChildren(...ids.map(id => cite(id)));
}

function current() {
  const issue = issues[activeIssue];
  const added = amended.has(activeIssue);
  return { issue, added, view: added ? issue.updated : issue.initial, ids: recordIds(activeIssue, added) };
}

function cancelQuestion() {
  pending?.abort();
  pending = null;
  get('ask-button').disabled = false;
  get('answer').hidden = true;
  get('answer-text').textContent = '';
  get('answer-cites').replaceChildren();
  get('answer-status').textContent = '';
}

// Pair each summary with the exhibit that actually supports it. A missing
// fact is a prompt to add the record, never a citation to an absent exhibit.
const facts = {
  treatment: [
    ['Feb 6', 'PT referral', 'referral'],
    ['42 days', 'Unexplained'],
    ['Mar 20', 'First PT visit', 'evaluation']
  ],
  wages: [
    ['40 hours', 'Missed work', 'employer'],
    ['$24/hr', 'Regular pay', 'employer'],
    ['$960', 'Scheduled', 'employer']
  ],
  deposition: [
    ['Unit 14', 'Truck', 'collision'],
    ['Unknown', 'Tablet activity'],
    ['8:17 am', 'Call logged', 'collision']
  ]
};
const newFacts = {
  treatment: [null, ['Feb 7', 'Vega called', 'scheduling'], null],
  wages: [null, ['$384', 'Paid leave', 'payroll'], ['$576', 'Unpaid', 'payroll']],
  deposition: [null, ['8:16:42', 'Unit activity', 'dispatch'], null]
};
function showFacts(added) {
  const list = get('case-facts');
  list.replaceChildren(...facts[activeIssue].map((original, i) => {
    const changed = added && newFacts[activeIssue][i];
    const [value, label, record] = changed || original;
    const item = document.createElement('li');
    const detail = document.createElement(record ? 'button' : 'span');
    if (record) {
      detail.type = 'button';
      detail.setAttribute('aria-haspopup', 'dialog');
      const doc = documents[record];
      detail.setAttribute('aria-label', value + ', ' + label + '. Read ' + doc.title + ', ' + doc.page);
      detail.addEventListener('click', () => exhibit(record));
    }
    const number = document.createElement('strong');
    number.textContent = value;
    detail.append(number, label);
    if (changed) item.className = 'changed';
    item.append(detail);
    return item;
  }));
}

function render(resetQuestion) {
  const { issue, added, view, ids } = current();
  cancelQuestion();
  for (const link of links) {
    if (link.dataset.issue === activeIssue) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  get('issue-question').textContent = issue.question;
  showFacts(added);
  document.querySelector('.case-review').classList.toggle('supplemented', added);
  get('draft-edition').textContent = added ? 'Revised draft · For attorney review' : 'First draft · For attorney review';
  get('draft-link').textContent = added ? 'Read revised draft ↓' : 'Read draft ↓';
  get('finding-title').textContent = view.finding;
  get('finding-summary').textContent = view.summary;
  citations(get('finding-cites'), view.cite);
  const toggle = get('change-record');
  toggle.textContent = added ? 'Remove ' + documents[issue.supplement].title.replace(/^[A-Z](?=[a-z])/, first => first.toLowerCase()) : issue.addLabel;
  get('edition-label').textContent = added ? 'Added · ' + documents[issue.supplement].title : 'Original file · ' + ids.length + ' records';
  get('draft-title').textContent = issue.draftLabel;
  const paragraphs = view.draft.map(item => {
    const paragraph = document.createElement('p');
    paragraph.textContent = item.text;
    const evidence = document.createElement('span');
    evidence.className = 'citations inline-cites';
    citations(evidence, item.refs);
    paragraph.append(' ', evidence);
    return paragraph;
  });
  get('draft-text').replaceChildren(...paragraphs);
  get('next-point').textContent = view.next;
  get('record-count').textContent = ids.length + ' records';
  get('records').replaceChildren(...ids.map(id => cite(id, true)));
  if (resetQuestion) get('case-question').value = issue.ask;
  get('workspace').hidden = false;
  get('case-excerpt').hidden = true;
}

function urlFor(issue, added) {
  const url = new URL(location.href);
  url.hash = '';
  url.searchParams.set('issue', issue);
  if (added) url.searchParams.set('record', 'added');
  else url.searchParams.delete('record');
  return url;
}

function readLocation() {
  const params = new URLSearchParams(location.search);
  const requested = params.get('issue');
  activeIssue = Object.hasOwn(issues, requested) ? requested : 'treatment';
  if (params.get('record') === 'added') amended.add(activeIssue);
  else amended.delete(activeIssue);
  render(true);
}

for (const link of links) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    if (activeIssue === link.dataset.issue) return;
    activeIssue = link.dataset.issue;
    history.pushState(null, '', urlFor(activeIssue, amended.has(activeIssue)));
    render(true);
    get('workspace-status').textContent = issues[activeIssue].question;
  });
}
get('change-record').addEventListener('click', () => {
  if (amended.has(activeIssue)) amended.delete(activeIssue);
  else amended.add(activeIssue);
  history.pushState(null, '', urlFor(activeIssue, amended.has(activeIssue)));
  render(false);
  const review = document.querySelector('.case-review');
  if (review.getBoundingClientRect().top < document.querySelector('.site-header').getBoundingClientRect().bottom) {
    review.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  get('workspace-status').textContent = get('edition-label').textContent + '. ' + current().view.finding;
});
// A jump to the draft or the question form must not clear a typed question.
window.addEventListener('popstate', () => {
  const url = new URL(location.href);
  const requested = url.searchParams.get('issue');
  const issue = Object.hasOwn(issues, requested) ? requested : 'treatment';
  if (issue !== activeIssue || (url.searchParams.get('record') === 'added') !== amended.has(issue)) readLocation();
});
get('close-source').addEventListener('click', () => get('source-dialog').close());
get('source-dialog').addEventListener('click', event => {
  if (event.target === get('source-dialog')) {
    const bounds = event.target.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) event.target.close();
  }
});

get('save-draft').addEventListener('click', () => {
  const { issue, added, view, ids } = current();
  const reference = id => documents[id].title + ', ' + documents[id].page;
  const lines = [
    'VEGA v. ALDER FREIGHT', issue.draftLabel, 'Fictional case demo | For attorney review',
    added ? 'File with supplemental record' : 'Original file', '',
    ...view.draft.flatMap(item => [item.text, 'Sources: ' + item.refs.map(reference).join(' / '), '']),
    'Still to establish', view.next, '', 'Exhibits in this view',
    ...ids.map(id => reference(id) + ' | ' + documents[id].date), '',
    urlFor(activeIssue, added).href
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Vega-' + activeIssue + (added ? '-supplemented' : '-original') + '.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  get('workspace-status').textContent = 'Draft downloaded with exhibit references.';
});

get('ask-form').addEventListener('submit', async event => {
  event.preventDefault();
  const question = get('case-question').value.trim();
  if (!question || pending) return;
  const controller = new AbortController();
  pending = controller;
  const timer = setTimeout(() => controller.abort(), 26000);
  get('ask-button').disabled = true;
  get('answer').hidden = true;
  get('answer-status').textContent = 'Reading the records…';
  try {
    const response = await fetch('/api/pi-question', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ issue: activeIssue, supplemented: amended.has(activeIssue), question }),
      signal: controller.signal
    });
    if (!response.ok) {
      const limit = response.status === 429;
      throw new Error(limit ? 'The sample case has reached its question limit for now. You can still read the records and the sample drafts.' : 'It couldn’t return an answer. Try again in a moment. You can still read the records and the sample draft.');
    }
    const result = await response.json();
    if (pending !== controller) return;
    if (typeof result.answer !== 'string' || !Array.isArray(result.sources) || !result.sources.every(id => current().ids.includes(id))) throw new Error('The answer came back garbled. Please try again.');
    get('answer-text').textContent = result.answer;
    citations(get('answer-cites'), result.sources);
    get('answer').hidden = false;
    get('answer-status').textContent = 'Answer ready.';
  } catch (error) {
    if (pending === controller) get('answer-status').textContent = error.name === 'AbortError' ? 'That took too long. Please try again.' : error.message;
  } finally {
    clearTimeout(timer);
    if (pending === controller) {
      pending = null;
      get('ask-button').disabled = false;
    }
  }
});

readLocation();
