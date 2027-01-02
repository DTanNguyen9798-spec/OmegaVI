// DEV: mo man che sau khi moi tep giao dien moi da chay (cac tep nghe DOMContentLoaded chay truoc setTimeout nay)
document.addEventListener('DOMContentLoaded', () => setTimeout(() => document.documentElement.classList.add('dev-xong'), 0));
