const choices = Array.from(document.querySelectorAll('.choice'));
const cards = choices.map(choice => document.querySelector(choice.hash));

function showExperience(index) {
  choices.forEach((choice, position) => {
    const isActive = position === index;
    choice.classList.toggle('selected', isActive);
    if (isActive) {
      choice.setAttribute('aria-current', 'true');
    } else {
      choice.removeAttribute('aria-current');
    }
    cards[position].hidden = !isActive;
  });
}

function showLinkedExperience() {
  const linkedIndex = choices.findIndex(choice => choice.hash === location.hash);
  if (linkedIndex >= 0) {
    showExperience(linkedIndex);
  }
}

choices.forEach((choice, index) => {
  choice.addEventListener('click', () => showExperience(index));
});
window.addEventListener('hashchange', showLinkedExperience);
showExperience(0);
showLinkedExperience();
