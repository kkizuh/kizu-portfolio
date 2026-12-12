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


const demo = document.getElementById('demo');
const replicaCount = document.getElementById('replica-count');
const demoEvent = document.getElementById('demo-event');
const pods = demo.querySelectorAll('[data-pod]');
demo.hidden = false;

function updateCluster(message) {
  const replacing = demo.querySelectorAll('[aria-disabled="true"]').length;
  replicaCount.textContent = (pods.length - replacing) + ' / ' + pods.length + ' ready';
  demoEvent.textContent = replacing === pods.length ? 'No ready endpoints. Service unavailable.' : message;
}

pods.forEach(button => {
  const id = button.dataset.pod;
  const rack = document.getElementById('rack-' + id);
  const route = document.getElementById('route-' + id);
  rack.addEventListener('click', () => button.click());
  rack.addEventListener('pointerenter', () => button.classList.add('pointed'));
  rack.addEventListener('pointerleave', () => button.classList.remove('pointed'));

  function setReplacing(replacing) {
    if (replacing) button.setAttribute('aria-disabled', 'true');
    else button.removeAttribute('aria-disabled');
    rack.classList.toggle('offline', replacing);
    route.classList.toggle('offline', replacing);
    button.querySelector('span').textContent = replacing ? 'Replacing' : 'Ready';
    updateCluster('nginx-' + id + (replacing ? ' deleted. Scheduling a replacement…' : ' replacement is ready.'));
  }

  button.addEventListener('click', () => {
    if (button.hasAttribute('aria-disabled')) return;
    setReplacing(true);
    window.setTimeout(() => setReplacing(false), 4000);
  });
});

const terminal = document.getElementById('terminal');
const terminalInput = document.getElementById('terminal-input');
const terminalOutput = document.getElementById('terminal-output');
const commands = new Map([
  ['help', 'Commands: whoami, experience, projects, stack, contact, clear'],
  ['whoami', 'Kristian Kogotkov · Cloud Operations Engineer'],
  ['experience', 'T1 Cloud · Mar 2024 to Oct 2025\nJunior Support → Technical Support → Senior Shift Engineer'],
  ['projects', 'WSL2 kernel tracing, Ceph storage, K3s networking, Patroni HA (in progress), FastAPI deployment'],
  ['stack', 'Production: OpenStack, Ceph, VMware, Linux, Grafana, Zabbix, Bash and Python'],
  ['contact', 'Email: kizuhara.dev@gmail.com\nTelegram: @rootkiz'],
  ['clear', '']
]);
terminal.hidden = false;

function runPortfolioCommand(input) {
  const key = input.trim().toLowerCase();
  if (!key) return;
  const output = commands.get(key) ?? 'Unknown command. Type help for available commands.';
  terminalOutput.textContent = key === 'clear' ? '' : '$ ' + key + '\n' + output;
  terminalInput.value = '';
}

document.getElementById('terminal-form').addEventListener('submit', event => {
  event.preventDefault();
  runPortfolioCommand(terminalInput.value);
});
terminal.querySelectorAll('[data-command]').forEach(button => {
  button.addEventListener('click', () => runPortfolioCommand(button.dataset.command));
});

const commandMenu = document.getElementById('command-menu');
const openCommand = document.getElementById('open-command');
if (/Mac|iPhone|iPad/.test(navigator.platform)) {
  openCommand.querySelector('kbd').textContent = '⌘ K';
}
openCommand.hidden = false;
openCommand.addEventListener('click', () => commandMenu.showModal());
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (commandMenu.open) commandMenu.close();
    else commandMenu.showModal();
  }
});
commandMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => commandMenu.close());
});
