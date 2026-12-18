document.addEventListener('click', function(event) {
  const button = event.target.closest('.tay-shot-choices button');
  if (!button) return;
  const group = button.parentElement;
  const photo = group.previousElementSibling;
  if (!photo || photo.tagName !== 'IMG' || button.getAttribute('aria-pressed')==='true') return;
  photo.src = button.dataset.src;
  photo.alt = button.dataset.alt;
  group.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
});
