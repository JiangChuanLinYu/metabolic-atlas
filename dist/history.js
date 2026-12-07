const historyView = $('history-view');
const historyDialog = $('history-dialog');
const historyImage = $('history-slide-image');
let historyTopic;
let historySlideIndex = 0;
let historyTopicButton;

function showHistoryView(open) {
 const restoreFocus = !historyView.hidden && open === false;
 if (!open && historyDialog.open) historyDialog.close();
 historyView.hidden = !open;
 $('atlas-workspace').hidden = open;
 document.body.classList.toggle('history-mode', open);
 $('cell').value = open ? 'history' : state.cell;
 if (open) $('history-title').focus();
 if (restoreFocus) $('history-open').focus();
}

function openHistory() {
 if (location.hash !== '#history') history.pushState(null, '', '#history');
 showHistoryView(true);
}

function closeHistory() {
 if (location.hash === '#history') history.replaceState(null, '', location.pathname + location.search);
 showHistoryView(false);
}

function renderHistorySlide() {
 const slide = historyTopic.slides[historySlideIndex];
 historyImage.alt = slide.title;
 historyImage.src = slide.image;
 $('history-slide-link').href = slide.image;
 $('history-slide-source').textContent = `${slide.source} · 第 ${slide.page} 页 · ${slide.title}`;
 $('history-slide-count').textContent = `${historySlideIndex + 1} / ${historyTopic.slides.length}`;
 $('history-slide-prev').disabled = historySlideIndex === 0;
 $('history-slide-next').disabled = historySlideIndex === historyTopic.slides.length - 1;
 $('history-slide-scroll').scrollTop = 0;
}

function stepHistorySlide(change) {
 const next = historySlideIndex + change;
 if (next < 0 || next >= historyTopic.slides.length) return;
 historySlideIndex = next;
 renderHistorySlide();
}

function renderHistoryCatalog() {
 for (const category of historyCatalog) {
  const section = document.createElement('details');
  section.className = 'history-category';
  const summary = document.createElement('summary');
  summary.textContent = category.name;
  section.append(summary);

  for (const topic of category.topics) {
   const button = document.createElement('button');
   button.className = 'history-topic';
   button.type = 'button';
   const title = document.createElement('strong');
   title.textContent = topic.title;
   const description = document.createElement('span');
   description.textContent = topic.summary;
   button.append(title, description);
   button.onclick = () => {
    historyTopic = topic;
    historySlideIndex = 0;
    historyTopicButton = button;
    $('history-topic-title').textContent = topic.title;
    $('history-topic-summary').textContent = topic.summary;
    renderHistorySlide();
    historyDialog.showModal();
   };
   section.append(button);
  }
  $('history-categories').append(section);
 }
}

$('history-open').onclick = openHistory;
$('history-back').onclick = closeHistory;
$('history-slide-prev').onclick = () => stepHistorySlide(-1);
$('history-slide-next').onclick = () => stepHistorySlide(1);
historyDialog.addEventListener('keydown', event => {
 if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
  event.preventDefault();
  stepHistorySlide(event.key === 'ArrowLeft' ? -1 : 1);
 }
});
historyDialog.addEventListener('close', () => {
 if (!historyView.hidden) historyTopicButton.focus();
});
window.addEventListener('popstate', () => showHistoryView(location.hash === '#history'));
renderHistoryCatalog();
if (location.hash === '#history') showHistoryView(true);
