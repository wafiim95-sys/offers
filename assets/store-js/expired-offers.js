
const today = new Date('2026-11-29T23:59:59+03:00');
document.querySelectorAll('.card[data-end]').forEach(c => {
  const end = new Date(c.dataset.end + 'T23:59:59+03:00');
  if (end < new Date()) c.style.display = 'none';
});
