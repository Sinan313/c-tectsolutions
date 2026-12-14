// Loaded in <head> so the saved or system theme applies before the page is drawn.
(function () {
    const root = document.documentElement;
    let saved;
    try { saved = localStorage.getItem('ctech-theme'); } catch (e) { /* storage unavailable */ }
    root.dataset.theme = saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

    document.addEventListener('DOMContentLoaded', () => {
        const button = document.getElementById('themeToggle');
        const label = () => { button.textContent = root.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode'; };
        button.addEventListener('click', () => {
            root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
            try { localStorage.setItem('ctech-theme', root.dataset.theme); } catch (e) { /* keep for this visit */ }
            label();
        });
        label();
    });
})();
