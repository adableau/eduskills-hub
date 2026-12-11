(() => {
const $ = selector => document.querySelector(selector);
$('#themeToggle').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('eduskills-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});
if (localStorage.getItem('eduskills-theme') === 'dark') document.body.classList.add('dark');
const menuToggle = $('#menuToggle');
menuToggle.addEventListener('click', () => {
  const expanded = $('.main-nav').classList.toggle('nav-open');
  menuToggle.setAttribute('aria-expanded', String(expanded));
});
document.querySelectorAll('.main-nav a').forEach(link => {
  link.addEventListener('click', () => {
    $('.main-nav').classList.remove('nav-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});
$('#year').textContent = new Date().getFullYear();

})();
