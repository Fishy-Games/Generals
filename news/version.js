// Shows the version small in the main menu. It is the number of the newest post in news.json.
// A menu without a number still works, so if the file can't be read the place stays empty
try {
  const [newest] = await fetch('news/news.json').then(r => r.json());
  document.querySelector('#version').textContent = `Version ${newest.version}`;
} catch (e) {
  console.warn('No version in the menu:', e.message);
}
