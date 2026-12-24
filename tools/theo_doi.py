"""Phiên cloud còn sống không, và bấm cho nó chạy lại. Chỉ dùng thư viện sẵn của Python.

  python theo_doi.py xem <thư mục repo>        in JSON tình trạng cloud
  python theo_doi.py chay-lai <thư mục repo>   gọi lịch cloud chạy ngay, in JSON {loi, phien, link}

"chay-lai" đọc địa chỉ và khoá từ biến môi trường ROUTINE_FIRE_URL, ROUTINE_FIRE_TOKEN, không nhận
qua dòng lệnh, không in ra. Tài liệu: https://platform.claude.com/docs/en/api/claude-code/routines-fire
"""
import datetime as dt
import json, os, re, subprocess, sys, urllib.error, urllib.request

NHANH_TT = "origin/claude/trang-thai"
CO = "docs/cloud/tam-dung"
HAN_PHUT = 25         # im lâu hơn thì coi là mất tín hiệu (luật: báo ít nhất 10 phút một lần)
HAN_COMMIT_PHUT = 25  # commit mới hơn thì có thể còn phiên đang làm
AN = 0x08000000 if os.name == "nt" else 0  # không bật cửa sổ đen
URL_DUNG = re.compile(r"https://api\.anthropic\.com/v1/claude_code/routines/trig_[A-Za-z0-9]+/fire")


def git(repo, *lenh):
    r = subprocess.run(["git", "-C", repo, *lenh], capture_output=True, timeout=60, creationflags=AN,
                       env={**os.environ, "GIT_TERMINAL_PROMPT": "0"})
    if r.returncode:
        raise RuntimeError(r.stderr.decode("utf-8", "replace").strip() or f"git {lenh[0]} lỗi")
    return r.stdout.decode("utf-8", "replace").strip()


def doc_phien(repo):
    """Mỗi phiên một file JSON; mới nhất trước. File hỏng thì bỏ qua."""
    ra = []
    for tep in git(repo, "ls-tree", "--name-only", NHANH_TT).splitlines():
        if not tep.endswith(".json"):
            continue
        try:
            t = json.loads(git(repo, "show", f"{NHANH_TT}:{tep}"))
            luc = dt.datetime.fromisoformat(t["luc"].replace("Z", "+00:00"))
            if luc.tzinfo is None:
                luc = luc.replace(tzinfo=dt.timezone.utc)
            ra.append({"phien": str(t["phien"]), "tinh_trang": str(t["tinh_trang"]), "viec": str(t["viec"]), "luc": luc})
        except (ValueError, KeyError, TypeError, AttributeError):
            continue
    return sorted(ra, key=lambda p: p["luc"], reverse=True)


def commit_moi_nhat(repo):
    """Giờ commit mới nhất trên các nhánh cloud, không tính nhánh trạng thái."""
    ds = git(repo, "for-each-ref", "--format=%(committerdate:unix) %(refname:short)",
             "refs/remotes/origin/claude", "refs/remotes/origin/cloud").splitlines()
    gio = [int(d.split()[0]) for d in ds if d.split()[1] != NHANH_TT]
    return dt.datetime.fromtimestamp(max(gio), dt.timezone.utc) if gio else None


def ket_luan(tam_dung, phien, commit, nay):
    """tam-dung | dang-chay | co-the-dang-chay | mat-tin-hieu | da-dung | chua-ro"""
    def phut(luc):
        return (nay - luc).total_seconds() / 60
    # "xong" là xong một việc, phiên vẫn còn; chỉ "dung" mới là phiên đã nghỉ.
    if any(p["tinh_trang"] != "dung" and phut(p["luc"]) <= HAN_PHUT for p in phien):
        return "tam-dung" if tam_dung else "dang-chay"
    if tam_dung:
        return "tam-dung"
    moi = phien[0] if phien else None
    if commit and phut(commit) <= HAN_COMMIT_PHUT and not (moi and moi["tinh_trang"] == "dung" and moi["luc"] >= commit):
        return "co-the-dang-chay"
    if not moi:
        return "chua-ro"
    return "da-dung" if moi["tinh_trang"] == "dung" else "mat-tin-hieu"


def xem(repo, nay=None):
    nay = nay or dt.datetime.now(dt.timezone.utc)
    git(repo, "fetch", "--quiet", "--prune", "origin")
    tam_dung = bool(git(repo, "ls-tree", "--name-only", "origin/main", CO))
    try:
        phien = doc_phien(repo)
    except RuntimeError:
        phien = []  # dự án chưa có nhánh trạng thái
    commit = commit_moi_nhat(repo)
    return {"ket_luan": ket_luan(tam_dung, phien, commit, nay), "tam_dung": tam_dung,
            "commit_cuoi": commit.isoformat() if commit else None,
            "phien": [{**p, "luc": p["luc"].isoformat(), "im_phut": round((nay - p["luc"]).total_seconds() / 60)}
                      for p in phien[:5]]}


class KhongChuyenHuong(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):  # không mang khoá sang địa chỉ khác
        return None


def goi(url, khoa, mo=None):
    """Mỗi lần gọi thành công mở MỘT phiên mới, nên không tự gọi lại khi lỗi."""
    if not URL_DUNG.fullmatch(url):
        return {"loi": "Địa chỉ gọi lịch không đúng dạng. Chép lại Fire URL ở claude.ai/code/routines."}
    if not khoa:
        return {"loi": "Chưa có khoá gọi lịch."}
    yc = urllib.request.Request(url, data=b"{}", method="POST", headers={
        "Authorization": f"Bearer {khoa}", "anthropic-version": "2023-06-01", "Content-Type": "application/json"})
    mo = mo or urllib.request.build_opener(KhongChuyenHuong).open
    try:
        with mo(yc, timeout=30) as r:
            d = json.loads(r.read())
        return {"loi": "", "phien": d["claude_code_session_id"], "link": d["claude_code_session_url"]}
    except urllib.error.HTTPError as e:
        cau = {400: "Lịch đang bị tắt trên web, hoặc lời gọi sai. Bật lại ở claude.ai/code/routines.",
               401: "Khoá sai hoặc đã bị thay. Tạo khoá mới ở claude.ai/code/routines.",
               403: "Tài khoản không được dùng cách gọi này.", 404: "Lịch này không còn. Tạo lại lịch.",
               429: f"Bấm quá nhiều lần trong một giờ. Chờ {e.headers.get('Retry-After', '?')} giây."}
        return {"loi": cau.get(e.code, f"Máy chủ Claude báo lỗi {e.code}. Xem trên web đã có phiên mới chưa rồi hãy bấm lại.")}
    except (OSError, ValueError, KeyError):
        return {"loi": "Không rõ đã gọi được chưa. Xem trên web đã có phiên mới chưa rồi hãy bấm lại."}


def chay_lai(repo, url, khoa, mo=None):
    kl = xem(repo)["ket_luan"]
    if kl == "tam-dung":
        return {"loi": "Dự án đang tạm dừng. Bấm Cho chạy tiếp trước."}
    if kl in ("dang-chay", "co-the-dang-chay"):
        return {"loi": "Đang có phiên làm, không mở thêm."}
    return goi(url, khoa, mo)


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in ("xem", "chay-lai"):
        sys.exit(__doc__)
    sys.stdout.reconfigure(encoding="utf-8")
    try:
        if sys.argv[1] == "xem":
            kq = xem(sys.argv[2])
        else:
            kq = chay_lai(sys.argv[2], os.environ.get("ROUTINE_FIRE_URL", ""), os.environ.get("ROUTINE_FIRE_TOKEN", ""))
    except (RuntimeError, OSError, subprocess.TimeoutExpired) as e:
        kq = {"loi": f"Không đọc được từ GitHub: {e}"}
    print(json.dumps(kq, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
