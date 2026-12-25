"""Chạy: python -m unittest tools/theo_doi_test.py (không gọi mạng, không gọi lịch thật)."""
import datetime as dt, email.message, io, json, os, subprocess, sys, tempfile, unittest, urllib.error

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import theo_doi as td

NAY = dt.datetime.now(dt.timezone.utc)
URL = "https://api.anthropic.com/v1/claude_code/routines/trig_01Thu/fire"


def truoc(phut):
    return NAY - dt.timedelta(minutes=phut)


def p(tt, phut):
    return {"phien": "a", "tinh_trang": tt, "viec": "x", "luc": truoc(phut)}


class KetLuan(unittest.TestCase):
    def thu(self, mong, phien, commit=None, co=False):
        self.assertEqual(td.ket_luan(co, phien, commit and truoc(commit), NAY), mong)

    def test_cac_truong_hop(self):
        self.thu("dang-chay", [p("dang-lam", 10)])
        self.thu("dang-chay", [p("xong", 10)])
        self.thu("dang-chay", [p("dung", 1), p("dang-lam", 20)])  # phiên kia nhường, phiên này còn làm
        self.thu("dang-chay", [p("dang-lam", 24)])
        self.thu("mat-tin-hieu", [p("dang-lam", 26)])
        self.thu("mat-tin-hieu", [p("dang-lam", 61)], commit=26)
        self.thu("co-the-dang-chay", [p("dang-lam", 61)], commit=5)
        self.thu("da-dung", [p("dung", 5)], commit=6)
        self.thu("co-the-dang-chay", [p("dung", 30)], commit=5)
        self.thu("tam-dung", [p("dung", 5)], co=True)
        self.thu("tam-dung", [p("dang-lam", 5)], co=True)
        self.thu("chua-ro", [])


class Goi(unittest.TestCase):
    def test_thanh_cong(self):
        thay = []

        def mo(yc, timeout):
            thay.append(yc)
            return io.BytesIO(json.dumps({"claude_code_session_id": "session_1", "claude_code_session_url": "l"}).encode())
        self.assertEqual(td.goi(URL, "k", mo), {"loi": "", "phien": "session_1", "link": "l"})
        self.assertEqual((len(thay), thay[0].get_method(), thay[0].get_header("Authorization")), (1, "POST", "Bearer k"))

    def test_loi(self):
        for ma in (302, 400, 401, 429, 500):
            def mo(yc, timeout):
                raise urllib.error.HTTPError(URL, ma, "", email.message.Message(), None)
            self.assertTrue(td.goi(URL, "bimat", mo)["loi"])

        def dut(yc, timeout):
            raise TimeoutError
        self.assertIn("Không rõ", td.goi(URL, "k", dut)["loi"])

    def test_sai_dia_chi_thi_khong_gui_khoa(self):
        def mo(*a, **k):
            self.fail("đã gửi")
        for u in ("", "http://api.anthropic.com/v1/claude_code/routines/trig_1/fire", URL + "?x", "https://a.b/" + URL):
            self.assertTrue(td.goi(u, "k", mo)["loi"])
        self.assertTrue(td.goi(URL, "", mo)["loi"])


class RepoThat(unittest.TestCase):
    """Chạy trên một repo git tạm, có remote."""
    def git(self, *a):
        moi = {**os.environ, **{f"GIT_{x}_{y}": v for x in ("AUTHOR", "COMMITTER") for y, v in (("NAME", "t"), ("EMAIL", "t@t"))}}
        subprocess.run(["git", "-C", self.lam, *a], check=True, capture_output=True, env=moi)

    def ghi(self, ten, chu):
        d = os.path.join(self.lam, ten)
        os.makedirs(os.path.dirname(d), exist_ok=True)
        with open(d, "w", encoding="utf-8") as f:
            f.write(chu)
        self.git("add", "-A")
        self.git("commit", "-qm", ten)

    def test_doc_va_chan(self):
        with tempfile.TemporaryDirectory() as tm:
            self.lam = os.path.join(tm, "lam")
            subprocess.run(["git", "init", "-q", "--bare", "-b", "main", tm + "/goc.git"], check=True)
            subprocess.run(["git", "clone", "-q", tm + "/goc.git", self.lam], check=True, capture_output=True)
            self.git("checkout", "-qb", "main")
            self.ghi("docs/cloud/LUAT.md", "x")
            self.git("push", "-q", "origin", "main")
            self.assertEqual(td.xem(self.lam)["ket_luan"], "chua-ro")
            self.git("checkout", "-q", "--orphan", "claude/trang-thai")
            self.git("rm", "-rqf", ".")
            self.ghi("hong.json", "{")
            t = {"phien": "ca", "tinh_trang": "dang-lam", "viec": "việc", "luc": truoc(5).strftime("%Y-%m-%dT%H:%M:%SZ")}
            self.ghi("ca.json", json.dumps(t))
            self.git("push", "-q", "origin", "claude/trang-thai")
            x = td.xem(self.lam)
            self.assertEqual((x["ket_luan"], len(x["phien"])), ("dang-chay", 1))
            goi = []
            self.assertTrue(td.chay_lai(self.lam, URL, "k", lambda *a, **k: goi.append(1))["loi"])
            self.git("checkout", "-q", "main")
            self.ghi(td.CO, "x")
            self.git("push", "-q", "origin", "main")
            self.assertEqual(td.xem(self.lam)["ket_luan"], "tam-dung")
            self.assertIn("tạm dừng", td.chay_lai(self.lam, URL, "k", lambda *a, **k: goi.append(1))["loi"])
            self.assertEqual(goi, [])


if __name__ == "__main__":
    unittest.main()
