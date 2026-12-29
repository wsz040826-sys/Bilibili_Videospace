// 工作台设置弹窗：视频页与空白页共用同一份结构、回填和读取逻辑。
var BiliWsSettingsUI = (() => {
  function modalHtml() {
    return `
    <div class="modal-back" id="modalBack">
      <div class="modal" id="modal">
        <div class="modal-head"><span>工作台设置</span><span class="modal-close" id="modalClose">×</span></div>
        <div class="modal-body">
          <details class="settings-group" open>
            <summary>外观与标签宽度</summary>
            <div class="field"><label>左侧文字</label><input type="text" id="mBrand" maxlength="24"></div>
            <div class="field"><label>标签宽度模式</label><select id="mMode"><option value="auto">按标题自适应（含最小/最大宽度）</option><option value="fixed">固定宽度</option></select></div>
            <div class="field"><label>按标题自适应模式：单个标签最小宽度（px）</label><input type="number" id="mAutoMin" min="30" max="600" step="1"></div>
            <div class="field"><label>按标题自适应模式：单个标签最大宽度（px）</label><input type="number" id="mAutoMax" min="60" max="600" step="10"></div>
            <div class="field"><label>固定宽度模式：每个标签最小宽度（px）</label><input type="number" id="mFixedMin" min="30" max="600" step="1"></div>
            <div class="field"><label>固定宽度模式：每个标签最大宽度（px）</label><input type="number" id="mFixedW" min="60" max="600" step="10"></div>
            <div class="field"><label>标签栏颜色</label><div class="row-inline"><select id="mBarTheme"><option value="page">跟随当前页面设置</option><option value="system">跟随浏览器深浅色</option><option value="fixed">固定颜色</option></select><input type="color" id="mBarColor" title="固定颜色（仅“固定颜色”模式生效）"></div></div>
            <div class="field"><label><input type="checkbox" id="mHideFs"> B站“网页全屏”时隐藏工作台标签栏</label></div>
          </details>
          <details class="settings-group" open>
            <summary>标签行为与最近关闭</summary>
            <div class="field"><label>浏览器原生打开（工作台不拦截）</label><select id="mNativeMod"><option value="ctrl">Ctrl / Cmd + 点击</option><option value="shift">Shift + 点击</option><option value="alt">Alt + 点击（Chrome 会吞掉）</option><option value="none">不设置</option></select></div>
            <div class="field"><label><input type="checkbox" id="mKeepNative"> 在动态 / 首页 / 搜索页 Ctrl+点击时保持浏览器原生标签页（不自动收进工作台）</label><div class="hint">默认关闭：这些页面上 Ctrl+点击打开的视频仍会收进工作台。</div></div>
            <div class="field"><label>在工作台新开虚拟标签（不切过去）</label><select id="mNewMod"><option value="shift">Shift + 点击</option><option value="ctrl">Ctrl / Cmd + 点击</option><option value="alt">Alt + 点击（Chrome 会吞掉）</option><option value="none">不设置</option></select></div>
            <div class="field"><label>同时收进多个视频时</label><select id="mAbsorb"><option value="last">切换到最后一个打开的视频</option><option value="first">保持第一个打开的视频</option></select></div>
            <div class="field"><label>关闭全部虚拟标签后</label><select id="mAfterCloseAll"><option value="empty">显示空工作台界面</option><option value="closeTab">关闭本标签页</option></select></div>
            <div class="field"><label><input type="checkbox" id="mAutoRestore"> 下次启动工作台时自动恢复上次未关闭的虚拟标签页</label></div>
            <div class="field"><label>最近关闭容量（条，批量关闭算一条）</label><input type="number" id="mClosedLimit" min="1" max="200" step="1"></div>
          </details>
          <details class="settings-group" open>
            <summary>快捷键与垂直标签页</summary>
            <div class="field"><label>关闭当前虚拟标签（快捷键）</label><input type="text" id="mCloseShortcut" placeholder="Alt+W"></div>
            <div class="field"><label>恢复刚关闭的虚拟标签（快捷键）</label><input type="text" id="mRestoreShortcut" placeholder="Alt+T"></div>
            <div class="field"><label>垂直标签页（快捷键）</label><input type="text" id="mDrawerShortcut" placeholder="Alt+Q"></div>
            <div class="field"><label><input type="checkbox" id="mDrawerCover"> 垂直标签页显示封面缩略图</label><div class="hint">用 B 站 CDN 的 160×96 缩略图，几十个标签也只占几 MB。</div></div>
          </details>
          <details class="settings-group">
            <summary>调试</summary>
            <div class="field"><label><input type="checkbox" id="mDebug"> debug 模式（标签栏出现“日志”）</label></div>
          </details>
        </div>
        <div class="modal-foot">
          <button class="primary" id="mSave">保存</button>
          <button id="mCancel">取消</button>
          <span id="mSaved" style="color:#2e9e44;display:none">已保存</span>
        </div>
      </div>
    </div>`;
  }

  function field(root, id) {
    return root.getElementById ? root.getElementById(id) : root.querySelector('#' + id);
  }

  function fill(root, settings) {
    const set = (id, value) => {
      const el = field(root, id);
      if (el) el.value = value;
    };
    const check = (id, value) => {
      const el = field(root, id);
      if (el) el.checked = !!value;
    };
    set('mBrand', settings.brandText || '');
    set('mMode', settings.tabWidthMode === 'fixed' ? 'fixed' : 'auto');
    set('mAutoMin', settings.tabWidthAutoMin || 65);
    set('mAutoMax', settings.tabWidthAutoMax || 220);
    set('mFixedMin', settings.tabWidthFixedMin || 65);
    set('mFixedW', settings.tabWidthFixed || 140);
    set('mBarTheme', settings.barTheme || 'page');
    set('mBarColor', settings.barColor || '#18191c');
    check('mHideFs', settings.hideInWebFullscreen !== false);
    set('mNativeMod', settings.nativeTabModifier || 'ctrl');
    check('mKeepNative', settings.keepNativeOnOtherPages);
    set('mNewMod', settings.newTabModifier || 'shift');
    set('mAbsorb', settings.absorbSwitch === 'last' ? 'last' : 'first');
    set('mAfterCloseAll', settings.afterCloseAll === 'closeTab' ? 'closeTab' : 'empty');
    check('mAutoRestore', settings.autoRestoreTabs);
    set('mClosedLimit', settings.closedLimit || 20);
    set('mCloseShortcut', settings.closeShortcut || 'Alt+W');
    set('mRestoreShortcut', settings.restoreShortcut || 'Alt+T');
    set('mDrawerShortcut', settings.drawerShortcut || 'Alt+Q');
    check('mDrawerCover', settings.drawerCover !== false);
    check('mDebug', settings.debug);
  }

  function read(root) {
    const val = (id) => {
      const el = field(root, id);
      return el ? el.value : '';
    };
    const checked = (id) => {
      const el = field(root, id);
      return !!(el && el.checked);
    };
    const autoMax = Math.min(600, Math.max(60, Number(val('mAutoMax')) || 220));
    const fixedMax = Math.min(600, Math.max(60, Number(val('mFixedW')) || 140));
    return {
      brandText: String(val('mBrand') || '').trim(),
      tabWidthMode: val('mMode') === 'fixed' ? 'fixed' : 'auto',
      tabWidthAutoMin: Math.min(autoMax, Math.max(30, Number(val('mAutoMin')) || 65)),
      tabWidthAutoMax: autoMax,
      tabWidthFixedMin: Math.min(fixedMax, Math.max(30, Number(val('mFixedMin')) || 65)),
      tabWidthFixed: fixedMax,
      barTheme: ['page', 'system', 'fixed'].includes(val('mBarTheme')) ? val('mBarTheme') : 'page',
      barColor: /^#[0-9a-f]{6}$/i.test(val('mBarColor')) ? val('mBarColor') : '#18191c',
      hideInWebFullscreen: checked('mHideFs'),
      nativeTabModifier: val('mNativeMod') || 'ctrl',
      keepNativeOnOtherPages: checked('mKeepNative'),
      newTabModifier: val('mNewMod') || 'shift',
      absorbSwitch: val('mAbsorb') === 'last' ? 'last' : 'first',
      afterCloseAll: val('mAfterCloseAll') === 'closeTab' ? 'closeTab' : 'empty',
      autoRestoreTabs: checked('mAutoRestore'),
      closedLimit: Math.min(200, Math.max(1, Math.round(Number(val('mClosedLimit')) || 20))),
      closeShortcut: String(val('mCloseShortcut') || '').trim() || 'Alt+W',
      restoreShortcut: String(val('mRestoreShortcut') || '').trim() || 'Alt+T',
      drawerShortcut: String(val('mDrawerShortcut') || '').trim() || 'Alt+Q',
      drawerCover: checked('mDrawerCover'),
      debug: checked('mDebug'),
    };
  }

  return { modalHtml, fill, read };
})();
