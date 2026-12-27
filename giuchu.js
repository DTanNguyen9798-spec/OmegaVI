// Trang phu ve lai ca khoi sau moi lenh: giu chu dang go do o cac form co data-giu. Chi DEV (lehoi.js khai de phat).
// Goi ngay truoc khi thay innerHTML, nhan ham do lai. xong: form vua gui xong, hay vua bo, thi khong do lai.
// Chi giu o da doi so voi luc ve, o khac lay so moi cua may chu. Khong giu mat khau. Form tam khong hien (mo phieu khac, doi the) thi cho toi khi hien lai
const giuKho = new Map();
function giuChu(xong) {
  const cac = () => [...document.querySelectorAll('form[data-giu]')], dem = f => { const n = {}; return [...f.elements].filter(o => o.name).map(o => [`${o.name}/${n[o.name] = (n[o.name] ?? 0) + 1}`, o]); };
  const doi = o => o.type === 'password' || o.type === 'hidden' ? false : o.type === 'file' ? o.files.length > 0 : o.type === 'checkbox' || o.type === 'radio' ? o.checked !== o.defaultChecked
    : o.options ? o.selectedIndex !== Math.max(0, [...o.options].findIndex(x => x.defaultSelected)) : o.value !== o.defaultValue;
  for (const f of cac()) { const l = f === xong ? [] : dem(f).filter(([, o]) => doi(o)); if (l.length) giuKho.set(f.dataset.giu, l); else giuKho.delete(f.dataset.giu); }
  return () => {
    for (const f of cac()) {
      const l = giuKho.get(f.dataset.giu), moi = new Map(dem(f)); if (!l) continue;
      for (const [k, cu] of l) {
        const o = moi.get(k); if (!o || o === cu || o.disabled) continue;
        if (cu.type === 'file') { o.replaceWith(cu); cu.dispatchEvent(new Event('change', { bubbles: true })); } // tep khong gan lai duoc: dua chinh o cu vao
        else if (cu.type === 'checkbox' || cu.type === 'radio') o.checked = cu.checked;
        else if (!o.options || [...o.options].some(x => x.value === cu.value)) o.value = cu.value;
      }
      f.closest('details')?.setAttribute('open', '');
    }
  };
}
