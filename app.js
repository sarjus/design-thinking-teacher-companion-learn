'use strict';

const chapterNames = [
  'Design thinking fundamentals', 'Product innovation and social impact', 'Human-centred design',
  'Sustainable product innovation', 'Technology readiness', 'Innovation and business models',
  'Empathize', 'Define', 'Ideation and feasibility', 'Proof of concept', 'Detailed product design',
  'Alpha and Beta prototyping', 'Pilot build and implementation',
];
const chapters = window.RESOURCES;
const view = document.querySelector('#view');
const chapterLinks = document.querySelector('#chapter-links');
const chapterSelect = document.querySelector('#chapter-select');
const query = document.querySelector('#query');
const clearSearch = document.querySelector('#clear-search');
const status = document.querySelector('#results-status');
const downloadDirectory = 'downloads/';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function chapterHash(number) {
  return '#chapter-' + number;
}

function readLocation() {
  const match = location.hash.match(/^#chapter-(\d+)(?:-sheet-(\d+))?$/);
  const chapter = chapters.find(item => item.number === Number(match?.[1]));
  return { chapter: chapter || chapters[0], sheet: Number(match?.[2]) };
}

chapterLinks.innerHTML = chapters.map(chapter => {
  const shortTitle = escapeHtml(chapterNames[chapter.number - 1]);
  return '<a class="chapter-link" href="' + chapterHash(chapter.number) + '" data-chapter="' +
    chapter.number + '" title="' + escapeHtml(chapter.title) + '"><span>' +
    String(chapter.number).padStart(2, '0') + '</span><span>' + shortTitle + '</span></a>';
}).join('');
chapterSelect.innerHTML = chapters.map(chapter => '<option value="' + chapter.number + '">' +
  chapter.number + '. ' + escapeHtml(chapterNames[chapter.number - 1]) + '</option>').join('');

function download(file, text, label) {
  return '<a class="button outline" href="' + downloadDirectory + escapeHtml(file) +
    '" download aria-label="' + escapeHtml(label) + '">' + text + '</a>';
}

function activity(chapter, sheet, showChapter, openSheet) {
  const key = chapter.number + '.' + sheet.number;
  const id = chapterHash(chapter.number).slice(1) + '-sheet-' + sheet.number;
  const meta = showChapter ? 'Chapter ' + chapter.number + ' · Sheet ' + key : 'Sheet ' + key;
  const fields = sheet.example.map(([name, answer]) => '<dt>' + escapeHtml(name) +
    '</dt><dd>' + escapeHtml(answer) + '</dd>').join('');
  return '<li class="activity" id="' + id + '"><div class="activity-head"><div class="activity-info">' +
    '<p class="activity-meta">' + meta + ' · Textbook p. ' + sheet.page + '</p><h4>' + escapeHtml(sheet.title) +
    '</h4></div>' + download(sheet.file, 'Blank sheet <span class="filetype">PDF</span>',
      'Download blank sheet ' + key + ', ' + sheet.title + ' (PDF)') +
    '</div><details class="example"' + (openSheet === sheet.number ? ' open' : '') +
    '><summary aria-label="Worked example for ' + escapeHtml(sheet.title) + '">Worked example</summary>' +
    '<div class="example-content"><p class="scenario">Classroom scenario · ' + escapeHtml(chapter.scenario) +
    '</p><dl>' + fields + '</dl><a class="text-link" href="' + downloadDirectory + escapeHtml(sheet.exampleFile) +
    '" download aria-label="Download the worked example for ' + escapeHtml(sheet.title) +
    ' (PDF)">Download worked example PDF</a></div></details></li>';
}

function showLibrary(moveFocus = false) {
  const { chapter, sheet } = readLocation();
  const search = query.value.trim().toLowerCase();
  clearSearch.hidden = !query.value;
  chapterSelect.value = chapter.number;
  for (const link of chapterLinks.querySelectorAll('a')) {
    if (!search && Number(link.dataset.chapter) === chapter.number) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  }

  if (search) {
    const terms = search.split(/\s+/);
    const matches = chapters.flatMap(item => item.sheets.filter(entry => {
      const key = item.number + '.' + entry.number;
      const searchable = [entry.title, item.title, item.scenario, chapterNames[item.number - 1],
        'chapter ' + item.number, 'sheet ' + key].join(' ').toLowerCase();
      return terms.every(term => searchable.includes(term));
    }).map(entry => activity(item, entry, true)));
    const count = matches.length;
    const title = count === 1 ? '1 matching activity' : count + ' matching activities';
    status.textContent = title;
    view.innerHTML = '<div class="chapter-header"><h3>' + title + '</h3><p>' +
      (count ? 'Results across all chapters' : 'Try a chapter number, activity title or topic.') +
      '</p></div><ol class="activity-list">' + matches.join('') + '</ol>';
    return;
  }

  status.textContent = '';
  view.innerHTML = '<div class="chapter-header"><p class="eyebrow">Chapter ' + chapter.number +
    '</p><h3 id="active-heading" tabindex="-1">' + escapeHtml(chapter.title) + '</h3><p>' +
    chapter.sheets.length + ' activities · Example scenario: ' + escapeHtml(chapter.scenario) +
    '</p><div class="chapter-packs">' +
    download(chapter.file, 'Chapter blank sheets <span class="filetype">PDF</span>',
      'Download all blank activity sheets for Chapter ' + chapter.number + ' (PDF)') +
    download(chapter.exampleFile, 'Chapter worked examples <span class="filetype">PDF</span>',
      'Download all worked examples for Chapter ' + chapter.number + ' (PDF)') +
    '</div></div><ol class="activity-list">' + chapter.sheets.map(item => activity(chapter, item, false, sheet)).join('') +
    '</ol>';
  if (sheet) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } else if (moveFocus) {
    document.getElementById('active-heading').focus({ preventScroll: true });
    document.getElementById('library').scrollIntoView();
  }
}

function selectChapter(number) {
  query.value = '';
  const hash = chapterHash(number);
  if (location.hash === hash) {
    showLibrary(true);
  } else {
    location.hash = hash;
  }
}

chapterLinks.addEventListener('click', event => {
  const link = event.target.closest('[data-chapter]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  selectChapter(Number(link.dataset.chapter));
});
chapterSelect.addEventListener('change', () => selectChapter(Number(chapterSelect.value)));
window.addEventListener('hashchange', () => {
  if (location.hash.startsWith('#chapter-')) {
    query.value = '';
    showLibrary(true);
  }
});
document.querySelector('#search-form').addEventListener('submit', event => event.preventDefault());
query.addEventListener('input', () => showLibrary());
clearSearch.addEventListener('click', () => {
  query.value = '';
  showLibrary();
  query.focus();
});
showLibrary();

