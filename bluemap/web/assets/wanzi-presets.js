(() => {
  const app = document.getElementById('app');
  const link = document.createElement('a');
  link.className = 'simple-button';
  link.href = 'https://mc.p3l.me/#resource-packs';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.title = '在游戏中切换「默认」和「轻材质」预设，不影响网页地图。';
  link.innerHTML = '<span class="label">客户端资源包预设说明</span><span aria-hidden="true">↗</span>';

  // BlueMap 5.7 rebuilds the main menu when it opens or returns from a submenu.
  function addPresetLink() {
    if (link.isConnected) return;
    const divider = app.querySelector('.side-menu > .content > div > hr');
    if (divider?.previousElementSibling?.querySelector('.submenu-icon')) divider.before(link);
  }

  new MutationObserver(addPresetLink).observe(app, { childList: true, subtree: true });
  addPresetLink();
})();
