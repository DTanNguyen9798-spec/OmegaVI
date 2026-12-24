// Phong chu cua chinh may chu minh (assets/phong), nap sau: tep nay async va <link> chen bang ma nen trang khong dung lai cho phong.
// Chua co phong thi chu hien bang phong cua may, co roi tu doi (font-display: swap). Duong dan tinh theo tep nay nen trang o dau cung goi dung
document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: (document.currentScript?.src || '').replace(/[^/]*$/, '') + 'assets/phong/phong.css' }));
