  // 滑块：把当前值同步到 output
  document.querySelectorAll('.slider').forEach((slider) => {
    const out = document.getElementById(slider.dataset.output);
    const sync = () => { if (out) out.textContent = slider.value; };
    slider.addEventListener('input', sync);
    sync();
  });

  // 数字输入：加减按钮在 min / max 之间步进
  document.querySelectorAll('.number').forEach((wrap) => {
    const input = wrap.querySelector('.number__input');
    wrap.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const min = Number(input.min || 0);
        const max = Number(input.max || 99);
        const next = Number(input.value || 0) + Number(btn.dataset.step);
        input.value = String(Math.min(max, Math.max(min, next)));
      });
    });
  });

  // 多选下拉：aria-pressed 表示选中，回显已选数量
  const ms = document.querySelector('.ms');

  if (ms) {
    const options = [...ms.querySelectorAll('.ms__option')];
    const count = ms.querySelector('.ms__count');

    const sync = () => {
      const picked = options.filter((btn) => btn.getAttribute('aria-pressed') === 'true').length;
      if (count) count.textContent = picked ? `已选 ${picked}` : '未选择';
    };

    options.forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('aria-pressed') !== 'true'));
        sync();
      });
    });

    sync();
  }

  // 标签输入：回车确认、退格删除最后一个、关闭按钮移除
  const tagInput = document.getElementById('tag-input');

  if (tagInput) {
    const field = tagInput.querySelector('.tag-input__field');

    const addTag = (text) => {
      const value = text.trim();
      if (!value) return;
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.append(value);
      const close = document.createElement('button');
      close.className = 'tag__close';
      close.type = 'button';
      close.setAttribute('aria-label', `移除标签 ${value}`);
      close.innerHTML = '<span class="icon icon-i-x" aria-hidden="true"></span>';
      tag.append(close);
      tagInput.insertBefore(tag, field);
    };

    field.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ',') {
        event.preventDefault();
        addTag(field.value);
        field.value = '';
      } else if (event.key === 'Backspace' && !field.value) {
        const tags = tagInput.querySelectorAll('.tag');
        if (tags.length) tags[tags.length - 1].remove();
      }
    });

    tagInput.addEventListener('click', (event) => {
      const close = event.target.closest('.tag__close');
      if (close) close.closest('.tag').remove();
    });
  }

  // 上传：展示已选文件名，拖拽时高亮
  const upload = document.getElementById('upload');

  if (upload) {
    const input = document.getElementById('upload-input');
    const list = document.getElementById('upload-files');

    const showFiles = (files) => {
      list.innerHTML = '';
      [...files].forEach((file) => {
        const row = document.createElement('span');
        row.className = 'upload__file';
        row.innerHTML = '<span class="icon icon-i-file" aria-hidden="true"></span>';
        const validType = ['image/png', 'image/jpeg'].includes(file.type);
        const validSize = file.size <= 10 * 1024 * 1024;
        const result = !validType ? '格式不支持，请选择 PNG 或 JPG' : !validSize ? '文件超过 10 MB' : '已选择（示例，不会上传）';
        row.append(`${file.name} · ${Math.max(1, Math.round(file.size / 1024))} KB · ${result}`);
        list.append(row);
      });
    };

    input.addEventListener('change', () => showFiles(input.files));
    upload.addEventListener('dragover', (event) => {
      event.preventDefault();
      upload.classList.add('is-drag');
    });
    upload.addEventListener('dragleave', () => upload.classList.remove('is-drag'));
    upload.addEventListener('drop', (event) => {
      event.preventDefault();
      upload.classList.remove('is-drag');
      showFiles(event.dataTransfer.files);
    });
  }

  // 抽屉：右侧滑出，Esc 与遮罩点击关闭由原生 dialog 兜底
  const drawer = document.getElementById('drawer');
  const drawerOpen = document.getElementById('drawer-open');

  if (drawer && drawerOpen) {
    drawerOpen.addEventListener('click', () => drawer.showModal());
    ['drawer-close', 'drawer-cancel', 'drawer-save'].forEach((id) => {
      document.getElementById(id).addEventListener('click', () => drawer.close());
    });
    drawer.addEventListener('click', (event) => {
      if (event.target === drawer) drawer.close();
    });
  }

