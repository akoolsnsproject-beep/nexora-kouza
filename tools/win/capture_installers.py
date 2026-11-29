# -*- coding: utf-8 -*-
"""Windows のインストーラー画面を自動で撮る（講座用）。

- Python / VS Code / VOICEVOX の新しい版が出たときだけ動く（--force で必ず動く）。
- インストーラーを開き、各画面を撮ったら「キャンセル」で閉じる。インストールはしない。
- 撮った画面に赤枠とラベルを付け、ユーザー名が出る所はモザイクにして、
  docs/img/shots/ に同じ名前で上書きする。版は tools/watch/checks.json の installers に記録。
- ダウンロードしたインストーラーは最後に消す。

使い方:  python tools\\win\\capture_installers.py [--force] [--only python,vscode,voicevox]
"""
import argparse, json, os, re, sys, tempfile, time, traceback, urllib.request, subprocess

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from annot import make  # noqa: E402
import ctypes  # noqa: E402
try:
    ctypes.windll.shcore.SetProcessDpiAwareness(2)
except Exception:
    pass
from PIL import ImageGrab, Image  # noqa: E402
from pywinauto import Desktop  # noqa: E402

SHOTS = os.path.join(ROOT, 'docs', 'img', 'shots')
CHECKS = os.path.join(ROOT, 'tools', 'watch', 'checks.json')
LOG = []
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) nexora-kouza-watch'}


def log(*a):
    s = ' '.join(str(x) for x in a)
    print(s, flush=True)
    LOG.append(s)


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()


def download(url, name):
    d = tempfile.mkdtemp(prefix='nxk_')
    p = os.path.join(d, name)
    with open(p, 'wb') as f:
        f.write(get(url))
    return p


# ---------- latest versions ----------
def latest_python():
    html = get('https://www.python.org/downloads/windows/').decode('utf-8', 'ignore')
    m = re.search(r'https://www\.python\.org/ftp/python/(\d+\.\d+\.\d+)/python-\1-amd64\.exe', html)
    if not m:
        return None, None  # standalone installer が無くなった
    return m.group(1), m.group(0)


def latest_vscode():
    j = json.loads(get('https://update.code.visualstudio.com/api/update/win32-x64-user/stable/latest'))
    return j['productVersion'], j['url']


def latest_voicevox():
    j = json.loads(get('https://api.github.com/repos/VOICEVOX/voicevox/releases/latest'))
    v = j['tag_name']
    return v, f'https://github.com/VOICEVOX/voicevox/releases/download/{v}/VOICEVOX.Web.Setup.{v}.exe'


# ---------- window helpers ----------
def wait_window(title_re, timeout=90):
    t0 = time.time()
    while time.time() - t0 < timeout:
        for w in Desktop(backend='uia').windows():
            try:
                if re.search(title_re, w.window_text()) and w.is_visible():
                    return w
            except Exception:
                pass
        time.sleep(1)
    raise RuntimeError('window not found: ' + title_re)


def grab(win):
    win.set_focus()
    time.sleep(0.8)
    r = win.rectangle()
    img = ImageGrab.grab(bbox=(r.left, r.top, r.right, r.bottom), all_screens=True)
    return img, r


def rel(ctrl, wr):
    r = ctrl.rectangle()
    return [r.left - wr.left, r.top - wr.top, r.right - wr.left, r.bottom - wr.top]


def find(win, title_re=None, control_type=None):
    for c in win.descendants(control_type=control_type) if control_type else win.descendants():
        try:
            t = c.window_text()
        except Exception:
            continue
        if title_re is None or re.search(title_re, t or ''):
            return c
    return None


def click(win, title_re, control_type='Button'):
    c = find(win, title_re, control_type)
    if not c:
        raise RuntimeError('control not found: ' + title_re)
    try:
        c.invoke()
    except Exception:
        c.click_input()
    time.sleep(1.2)
    return c


def save(img, key, boxes, mos=()):
    src = os.path.join(tempfile.gettempdir(), key + '_raw.png')
    img.save(src)
    out = os.path.join(SHOTS, key + '.jpg')
    # 窓全体を使う（切り抜きなし）。小さい窓は拡大される
    make(src, out, crop=[0, 0, img.width, img.height], boxes=boxes, mos=mos)
    os.remove(src)
    log('  saved', key)


def text_ink_right(img, box):
    """box の中で文字がある一番右の x を返す（ユーザー名のモザイク位置を決めるため）"""
    x0, y0, x1, y1 = [int(v) for v in box]
    g = img.convert('L').crop((x0, y0, x1, y1))
    w, h = g.size
    px = g.load()
    right = 0
    for x in range(w):
        for y in range(h):
            if px[x, y] < 110:
                right = x
                break
    return x0 + right


def cancel_inno(win):
    try:
        click(win, r'キャンセル|Cancel')
        time.sleep(1)
        for w in Desktop(backend='uia').windows():
            try:
                if re.search(r'セットアップ終了|Exit Setup', w.window_text()):
                    click(w, r'はい|Yes')
            except Exception:
                pass
    except Exception as e:
        log('  cancel failed', e)


# ---------- installers ----------
def cap_python(url, ver):
    exe = download(url, url.rsplit('/', 1)[-1])
    p = subprocess.Popen([exe])
    try:
        win = wait_window(r'Python .*Setup')
        time.sleep(2)
        cb = find(win, r'Add python\.exe to PATH', 'CheckBox')
        if cb and cb.get_toggle_state() == 0:
            cb.toggle()
            time.sleep(0.5)
        img, wr = grab(win)
        inst = find(win, r'Install Now')
        boxes = []
        mos = []
        if cb:
            boxes.append(rel(cb, wr) + ['① 必ずチェック', 'r'])
        if inst:
            b = rel(inst, wr)
            # ボタンの上の行（Install Now）だけ枠。下の行のパスはユーザー名が入るのでモザイク
            boxes.append([b[0], b[1], b[0] + (b[2] - b[0]) // 2, b[1] + (b[3] - b[1]) * 4 // 10, '② Install Now', 'r'])
            mos.append([b[0], b[1] + (b[3] - b[1]) * 4 // 10, b[2], b[3]])
        save(img, 'W_PY_INST', boxes, mos)
        click(win, r'^Cancel$|キャンセル')
        time.sleep(1)
        for w in Desktop(backend='uia').windows():
            try:
                if re.search(r'Python .*Setup', w.window_text()):
                    y = find(w, r'^(Yes|はい)')
                    if y:
                        y.invoke()
            except Exception:
                pass
    finally:
        time.sleep(2)
        try:
            p.kill()
        except Exception:
            pass
        cleanup(exe)


def cap_vscode(url, ver):
    exe = download(url, 'VSCodeUserSetup.exe')
    p = subprocess.Popen([exe])
    new_pages = []
    try:
        win = wait_window(r'Visual Studio Code.*(セットアップ|Setup)')
        time.sleep(2)
        agree = find(win, r'同意する|I accept', 'RadioButton')
        agree.select() if hasattr(agree, 'select') else agree.click_input()
        time.sleep(0.5)
        img, wr = grab(win)
        nxt = find(win, r'次へ|Next', 'Button')
        save(img, 'W_VS1', [rel(agree, wr) + ['① 同意する', 'r'], rel(nxt, wr) + ['② 次へ', 't']])
        known = r'インストール先|スタートメニュー|Destination|Start Menu'
        for _ in range(10):
            click(win, r'次へ|Next')
            win = wait_window(r'Visual Studio Code.*(セットアップ|Setup)')
            body = ' '.join(c.window_text() for c in win.descendants() if c.window_text())
            ins = find(win, r'^インストール|^Install', 'Button')
            nxt = find(win, r'次へ|Next', 'Button')
            if ins and (not nxt or not nxt.is_enabled() or not nxt.is_visible()):
                img, wr = grab(win)
                memo = find(win, None, 'Edit') or find(win, None, 'Document')
                mos = [rel(memo, wr)] if memo else []
                save(img, 'W_VS5', [rel(ins, wr) + ['インストール', 't']], mos)
                break
            img, wr = grab(win)
            if re.search(r'追加タスク|Additional Tasks', body):
                item = find(win, r'PATH')
                bx = [rel(item, wr) + ['① チェックが入っていればOK', 'r']] if item else []
                save(img, 'W_VS3', bx + [rel(nxt, wr) + ['② 次へ', 't']])
            elif re.search(r'Copilot', body):
                save(img, 'W_VS4', [rel(nxt, wr) + ['そのまま次へ', 't']])
            elif not re.search(known, body):
                k = f'W_VS_NEW{len(new_pages) + 1}'
                save(img, k, [rel(nxt, wr) + ['次へ', 't']])
                new_pages.append(k)
        cancel_inno(win)
    finally:
        time.sleep(2)
        try:
            p.kill()
        except Exception:
            pass
        cleanup(exe)
    if new_pages:
        log('  ★ VS Code に新しい画面があります:', ', '.join(new_pages), '（講座の説明に足す必要あり）')
    return new_pages


def cap_voicevox(url, ver):
    exe = download(url, url.rsplit('/', 1)[-1])
    p = subprocess.Popen([exe])
    try:
        win = wait_window(r'VOICEVOX.*(セットアップ|Setup)')
        time.sleep(2)
        img, wr = grab(win)
        me = find(win, r'現在のユーザー|Only for me|current user', 'RadioButton')
        nxt = find(win, r'次へ|Next', 'Button')
        mos = []
        if me:
            b = rel(me, wr)
            right = text_ink_right(img, b)
            h = b[3] - b[1]
            # 「（ユーザー名）」のところだけモザイク
            n = len(os.environ.get('USERNAME', 'xxxx')) + 2
            mos.append([max(b[0], right - int(h * 0.95 * n)), b[1], right + 4, b[3]])
        save(img, 'W_VV1', ([rel(me, wr) + ['そのままでOK', 'b']] if me else []) + [rel(nxt, wr) + ['次へ', 't']], mos)
        click(win, r'次へ|Next')
        win = wait_window(r'VOICEVOX.*(セットアップ|Setup)')
        img, wr = grab(win)
        ins = find(win, r'インストール|Install', 'Button')
        path = find(win, None, 'Edit')
        save(img, 'W_VV2', [rel(ins, wr) + ['インストール', 't']], [rel(path, wr)] if path else [])
        click(win, r'キャンセル|Cancel')
        time.sleep(1)
        for w in Desktop(backend='uia').windows():
            try:
                if re.search(r'VOICEVOX', w.window_text()):
                    y = find(w, r'^(はい|Yes)')
                    if y:
                        y.invoke()
            except Exception:
                pass
    finally:
        time.sleep(2)
        try:
            p.kill()
        except Exception:
            pass
        cleanup(exe)


def cleanup(path):
    for _ in range(10):
        try:
            os.remove(path)
            os.rmdir(os.path.dirname(path))
            return
        except Exception:
            time.sleep(2)


def screen_locked():
    import ctypes
    h = ctypes.windll.user32.OpenInputDesktop(0, False, 0x0100)
    if not h:
        return True
    ctypes.windll.user32.CloseDesktop(h)
    return False


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--force', action='store_true')
    a.add_argument('--only', default='python,vscode,voicevox')
    o = a.parse_args()
    if screen_locked():
        print('画面がロック中なので、今回は撮らずに終わります（次の実行でもう一度）')
        return
    ck = json.load(open(CHECKS, encoding='utf-8'))
    inst = ck['installers']
    jobs = {
        'python': ('python_win', latest_python, cap_python),
        'vscode': ('vscode_win', latest_vscode, cap_vscode),
        'voicevox': ('voicevox_win', latest_voicevox, cap_voicevox),
    }
    changed = []
    alerts = []
    for name in o.only.split(','):
        key, latest, cap = jobs[name]
        try:
            ver, url = latest()
        except Exception as e:
            log(name, 'version check failed:', e)
            continue
        if ver is None:
            alerts.append('Python の standalone installer が python.org から無くなりました。講座のPythonの手順（Add python.exe to PATH）を、インストールマネージャーの手順に書きかえる必要があります。')
            continue
        seen = inst.get(key, {}).get('seen')
        log(f'{name}: latest={ver} seen={seen}')
        if ver == seen and not o.force:
            continue
        try:
            r = cap(url, ver)
            if r:
                alerts.append(f'VS Code のインストーラーに新しい画面が出ました: {r}')
            inst.setdefault(key, {})['seen'] = ver
            inst[key]['captured'] = time.strftime('%Y-%m-%d')
            changed.append(f'{name} {ver}')
        except Exception:
            log(name, 'capture failed:\n' + traceback.format_exc())
            alerts.append(f'{name} のインストーラー画面を自動で撮れませんでした（画面の作りが変わった可能性）。')
    with open(CHECKS, 'w', encoding='utf-8') as f:
        json.dump(ck, f, ensure_ascii=False, indent=1)
    if not changed and not alerts:
        return
    rep = {'date': time.strftime('%Y-%m-%d %H:%M'), 'changed': changed, 'alerts': alerts, 'log': LOG[-80:]}
    with open(os.path.join(ROOT, 'tools', 'watch', 'last_windows_run.json'), 'w', encoding='utf-8') as f:
        json.dump(rep, f, ensure_ascii=False, indent=1)
    log('changed:', changed, 'alerts:', alerts)


if __name__ == '__main__':
    main()
