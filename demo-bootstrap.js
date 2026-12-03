'use strict';

(() => {
  const nativeFetch = window.fetch.bind(window);
  const apiRoot = new URL('./api/', location.href);
  const ready = async () => {
    if (!navigator.serviceWorker) throw new Error('请通过 HTTPS 或本地 HTTP 服务打开演示版。');
    await navigator.serviceWorker.register('./worker.js', {updateViaCache:'none'});
    await navigator.serviceWorker.ready;
    if (navigator.serviceWorker.controller) return;
    await new Promise(resolve => {
      navigator.serviceWorker.addEventListener('controllerchange', resolve, {once:true});
      if (navigator.serviceWorker.controller) resolve();
    });
  };
  const controlled = ready();
  controlled.catch(error => {
    const update = () => { const message = document.querySelector('#loginError'); if (message) message.textContent = error.message; };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', update, {once:true});
    else update();
  });
  window.fetch = async (input, options) => {
    const url = new URL(input instanceof Request ? input.url : input, location.href);
    if (url.href.startsWith(apiRoot.href)) await controlled;
    const response = await nativeFetch(input, options);
    if (url.href === new URL('me', apiRoot).href && response.status === 401) location.replace('./index.html');
    return response;
  };
  document.addEventListener('click', async event => {
    const anchor = event.target.closest('a[href]');
    if (!anchor || !anchor.href.startsWith(apiRoot.href)) return;
    event.preventDefault();
    try {
      const response = await fetch(anchor.href);
      if (!response.ok) throw new Error((await response.json()).error || '下载失败。');
      const header = response.headers.get('Content-Disposition') || '';
      const encoded = header.match(/filename\*=UTF-8''([^;]+)/)?.[1];
      const download = document.createElement('a');
      download.href = URL.createObjectURL(await response.blob());
      download.download = encoded ? decodeURIComponent(encoded) : anchor.download;
      download.click();
      setTimeout(() => URL.revokeObjectURL(download.href), 30000);
    } catch (error) {
      alert(error.message);
    }
  });
})();
