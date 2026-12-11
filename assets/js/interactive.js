(() => {
  const prompt = document.querySelector('#resourcePrompt');
  const status = document.querySelector('#copyStatus');
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = '已复制，可以粘贴给智能体。';
    } catch {
      prompt.focus();
      prompt.select();
      status.textContent = '浏览器未允许自动复制，已选中提示词，请手动复制。';
    }
  }
  document.querySelector('#copyTeachingPrompt').addEventListener('click', () => copy(prompt.value));
  document.querySelector('#copyResourceLink').addEventListener('click', () => copy(document.querySelector('.resource-heading .btn-primary').href));
  document.querySelector('#loadPreview')?.addEventListener('click', event => {
    const button = event.currentTarget;
    const iframe = document.createElement('iframe');
    iframe.title = button.dataset.title + ' 在线交互演示';
    iframe.src = button.dataset.url;
    iframe.referrerPolicy = 'no-referrer';
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-pointer-lock');
    iframe.allowFullscreen = true;
    document.querySelector('#previewMount').replaceChildren(iframe);
    button.disabled = true;
    button.textContent = '已请求加载，可在下方体验';
  });
})();
