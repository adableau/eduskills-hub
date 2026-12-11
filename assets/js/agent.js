(() => {
  const prompt = document.querySelector('#entryPrompt');
  const status = document.querySelector('#entryStatus');
  async function copy(text, fullPrompt) {
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = '已复制，可以粘贴给智能体。';
    } catch {
      if (fullPrompt) { prompt.focus(); prompt.select(); }
      status.textContent = fullPrompt ? '已选中提示词，请手动复制。' : '请手动复制仓库链接：https://github.com/adableau/eduskills-hub';
    }
  }
  document.querySelector('#copyEntryPrompt').addEventListener('click', () => copy(prompt.value, true));
  document.querySelector('#copyRepoLink').addEventListener('click', () => copy('https://github.com/adableau/eduskills-hub', false));
})();
