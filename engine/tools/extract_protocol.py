#!/usr/bin/env python3
"""只读提取黑白传奇 Egret 客户端协议注册表。

输入: deploy/web/www/web/js/{main,lib,socket}.min_*.js (不修改)
输出: client-lab/analysis/{beautified/,classes/,protocol-registry.json,protocol-registry.md}
方法: esbuild 格式化(若可用); 按 __reflect 切分类; 正则提取
      jDIWJt 系统枚举 / YrTisc 注册 / MxGiq 发送点 / post_*/g_* 处理器读写序列。
注意: 静态提取, 不等于运行时已注册 (Mgr 构造时才注册, 部分按需实例化)。
"""
import collections
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]          # HeiBaiChuanQi/
JS = ROOT / "deploy/web/www/web/js"
OUT = ROOT / "client-lab/analysis"
FILES = {
    "main": JS / "main.min_jocw9Tu2.js",
    "lib": JS / "lib.min_jocw9Tu2.js",
    "socket": JS / "socket.min_afab9be.js",
}
ESBUILD = ROOT / "app/web/node_modules/.bin/esbuild"

READS = ["readByte", "readUnsignedByte", "readShort", "readUnsignedShort",
         "readInt", "readUnsignedInt", "readFloat", "readDouble", "readBoolean",
         "readUTF", "readString", "readNumber", "readInts"]
WRITES = ["writeByte", "writeShort", "writeUnsignedShort", "writeInt",
          "writeUnsignedInt", "writeFloat", "writeDouble", "writeBoolean",
          "writeUTF", "writeString", "writeNumber", "writeInts", "writeCmd"]


def brace_body(s, start):
    """从 start 处第一个 { 起做括号匹配, 跳过字符串/模板字面量。"""
    i = s.find("{", start)
    if i < 0:
        return ""
    depth, j, n = 0, i, len(s)
    while j < n:
        c = s[j]
        if c in "\"'`":
            q = c
            j += 1
            while j < n:
                if s[j] == "\\":
                    j += 2
                    continue
                if s[j] == q:
                    break
                j += 1
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return s[i:j + 1]
        j += 1
    return s[i:]


def field_seq(body, names):
    pat = re.compile(r"\.(" + "|".join(names) + r")\s*\(")
    return [m.group(1) for m in pat.finditer(body)]


def main():
    texts = {k: p.read_text(errors="ignore") for k, p in FILES.items()}

    # 1) 格式化 (esbuild; 失败则原样拷贝并注明)
    (OUT / "beautified").mkdir(parents=True, exist_ok=True)
    beautified = {}
    for name, path in FILES.items():
        dst = OUT / "beautified" / f"{name}.beauty.js"
        ok = False
        if ESBUILD.exists():
            r = subprocess.run([str(ESBUILD), str(path), f"--outfile={dst}"],
                               capture_output=True, text=True)
            ok = r.returncode == 0 and dst.exists()
        if not ok:
            dst.write_text(texts[name])
        beautified[name] = {"method": "esbuild" if ok else "copy-original",
                            "bytes": dst.stat().st_size,
                            "lines": dst.read_text(errors="ignore").count("\n") + 1}

    # 2) 系统枚举 jDIWJt
    sys_enum = {}
    for m in re.finditer(r"t\[t\.(\w+)\s*=\s*(\d+)\]\s*=\s*\"\1\"", texts["main"]):
        # 只取 jDIWJt 段附近的 (该段含 Login=255); 用 Login 锚点窗口过滤
        pass
    anchor = texts["main"].find('t[t.Login = 255] = "Login"')
    seg = texts["main"][max(0, anchor - 3000):anchor + 100]
    for name, val in re.findall(r"t\[t\.(\w+)\s*=\s*(\d+)\]", seg):
        sys_enum[name] = int(val)
    sys_by_id = {v: k for k, v in sys_enum.items()}

    # 3) *Protocol 枚举 (如 AchievementProtocol.SC_X = 1 的 TS 枚举编译形态)
    proto_enums = {}
    # TS 枚举编译形态: t[t.SC_X = 1] = "SC_X", ... } (i = t.GuildProtocol || (t.GuildProtocol = {}))
    main_s = texts["main"]
    assigns = [(m.start(), m.group(1), int(m.group(2)))
               for m in re.finditer(r"t\[t\.(\w+)\s*=\s*(\d+)\]\s*=\s*\"\1\"", main_s)]
    for term in re.finditer(r"\(\w+ = t\.(\w+Protocol) \|\| \(t\.\1 = \{\}\)\)", main_s):
        block = [a for a in assigns if a[0] < term.start()]
        picked = []
        expect_end = term.start()
        for pos, key, val in reversed(block):
            if expect_end - pos > 400:   # 与上一条不连续 => 已越过本枚举块
                break
            picked.append((key, val))
            expect_end = pos
        proto_enums[term.group(1)] = dict(reversed(picked))

    # 4) 按 __reflect 切分类 (main+lib)
    classes = []          # {file, name, start, end}
    class_dir = OUT / "classes"
    class_dir.mkdir(parents=True, exist_ok=True)
    for fname in ("main", "lib"):
        s = texts[fname]
        marks = [(m.start(), m.group(1))
                 for m in re.finditer(r'__reflect\([^)]*?"([\w.]+)"\)', s)]
        prev = 0
        for pos, cname in marks:
            end = s.find(")", pos) + 1
            classes.append({"file": fname, "name": cname, "start": prev, "end": end})
            prev = end
    # 写类文件 (同名加后缀)
    seen = collections.Counter()
    for c in classes:
        seen[c["name"]] += 1
        suffix = "" if seen[c["name"]] == 1 else f"__{seen[c['name']]}"
        fn = f"{c['file']}__{c['name'].replace('.', '_')}{suffix}.js"
        (class_dir / fn).write_text(texts[c["file"]][c["start"]:c["end"]])
        c["segment_file"] = f"classes/{fn}"

    def class_at(fname, pos):
        cand = None
        for c in classes:
            if c["file"] == fname and c["start"] <= pos < c["end"]:
                cand = c
        return cand["name"] if cand else None

    # 每类 sysId
    class_sys = {}
    for c in classes:
        seg = texts[c["file"]][c["start"]:c["end"]]
        m = re.search(r"sysId\s*=\s*t\.jDIWJt\.(\w+)", seg)
        if m and m.group(1) in sys_enum:
            class_sys[c["name"]] = sys_enum[m.group(1)]
        else:
            m2 = re.search(r"sysId\s*=\s*(\d+)", seg)
            if m2:
                class_sys[c["name"]] = int(m2.group(1))

    # 5) 注册表 YrTisc(msg, handler)
    registrations, unresolved_reg = [], []
    for fname in ("main", "lib"):
        s = texts[fname]
        for m in re.finditer(r"YrTisc\(\s*([^,]+?)\s*,\s*(?:\w+\.)?(\w+)\s*\)", s):
            raw, handler = m.group(1).strip(), m.group(2)
            cls = class_at(fname, m.start())
            sys_id = class_sys.get(cls)
            msg = None
            if raw.isdigit():
                msg = int(raw)
            else:
                pm = re.match(r"t\.(\w+Protocol)\.(\w+)$", raw)
                if pm:
                    msg = proto_enums.get(pm.group(1), {}).get(pm.group(2))
            rec = {"file": fname, "offset": m.start(), "class": cls,
                   "sys": sys_id, "sysName": sys_by_id.get(sys_id),
                   "msg": msg, "msgRaw": raw, "handler": handler}
            (registrations if msg is not None and sys_id is not None
             else unresolved_reg).append(rec)

    # 6) 发送点: 方法内 MxGiq(N) / getBytesTwo(a,b) / writeCmd(a,b) / sendBaseProto(N)
    send_sites = []
    for fname in ("main", "lib"):
        s = texts[fname]
        for m in re.finditer(r"prototype\.(\w+)\s*=\s*function", s):
            body = brace_body(s, m.start())
            if not body or len(body) > 20000:
                continue
            cls = class_at(fname, m.start())
            sys_id = class_sys.get(cls)
            for sm in re.finditer(r"\.MxGiq\(\s*([^)]*?)\s*\)", body):
                raw = sm.group(1).strip()
                msg = int(raw) if raw.isdigit() else None
                if msg is None:
                    pm = re.match(r"t\.(\w+Protocol)\.(\w+)$", raw)
                    if pm:
                        msg = proto_enums.get(pm.group(1), {}).get(pm.group(2))
                if raw == "":      # lib 底层 MxGiq() 无参造包, 非业务发送点
                    continue
                send_sites.append({
                    "file": fname, "offset": m.start(), "class": cls,
                    "method": m.group(1), "sys": sys_id,
                    "sysName": sys_by_id.get(sys_id), "msg": msg, "msgRaw": raw,
                    "writes": field_seq(body, WRITES)})
            for sm in re.finditer(r"\.(?:getBytesTwo|writeCmd)\(\s*(\d+)\s*,\s*(\d+)\s*\)", body):
                send_sites.append({
                    "file": fname, "offset": m.start(), "class": cls,
                    "method": m.group(1), "sys": int(sm.group(1)),
                    "sysName": sys_by_id.get(int(sm.group(1))),
                    "msg": int(sm.group(2)), "msgRaw": sm.group(2),
                    "writes": field_seq(body, WRITES)})

    # 7) 处理器读序列 (已注册 handler 的方法体)
    handlers = []
    handler_names = {r["handler"] for r in registrations + unresolved_reg}
    for fname in ("main", "lib"):
        s = texts[fname]
        for m in re.finditer(r"prototype\.(\w+)\s*=\s*function", s):
            if m.group(1) in handler_names:
                body = brace_body(s, m.start())
                handlers.append({"file": fname, "offset": m.start(),
                                 "class": class_at(fname, m.start()),
                                 "method": m.group(1),
                                 "reads": field_seq(body, READS),
                                 "bodyBytes": len(body)})

    reg_pairs = {(r["sys"], r["msg"]) for r in registrations}
    send_pairs = {(r["sys"], r["msg"]) for r in send_sites
                  if r["sys"] is not None and r["msg"] is not None}
    summary = {
        "beautified": beautified,
        "classesSplit": len(classes),
        "sysEnumCount": len(sys_enum),
        "protoEnumClasses": {k: len(v) for k, v in proto_enums.items()},
        "registrationsResolved": len(registrations),
        "registrationsUniquePairs": len(reg_pairs),
        "registrationsUnresolved": len(unresolved_reg),
        "sendSites": len(send_sites),
        "sendUniquePairs": len(send_pairs),
        "sendUnresolved": sum(1 for r in send_sites if r["msg"] is None or r["sys"] is None),
        "handlerBodiesFound": len(handlers),
        "classSysIdCount": len(class_sys),
    }
    registry = {"summary": summary, "sysEnum": sys_enum,
                "protoEnums": proto_enums, "classSysId": class_sys,
                "registrations": registrations,
                "unresolvedRegistrations": unresolved_reg,
                "sendSites": send_sites, "handlers": handlers}
    (OUT / "protocol-registry.json").write_text(
        json.dumps(registry, ensure_ascii=False, indent=1))

    # markdown 速览
    lines = ["# 协议注册表提取速览 (静态, 自动生成)", "",
             f"- 系统枚举 jDIWJt: {len(sys_enum)} 个",
             f"- YrTisc 注册: 解析 {len(registrations)} 条 / 唯一 (sys,msg) {len(reg_pairs)} 对 / 未解析 {len(unresolved_reg)} 条",
             f"- 发送点 MxGiq/writeCmd: {len(send_sites)} 处 / 唯一 (sys,msg) {len(send_pairs)} 对 / 未解析 {summary['sendUnresolved']} 处",
             f"- 处理器方法体定位: {len(handlers)} 个",
             f"- 按类拆分: {len(classes)} 段", "",
             "## 系统枚举", "",
             "| sys | 名称 | 注册数 | 发送唯一msg数 |", "|---|---|---|---|"]
    reg_by_sys = collections.Counter(r["sys"] for r in registrations)
    send_by_sys = collections.defaultdict(set)
    for a, b in send_pairs:
        send_by_sys[a].add(b)
    for name, val in sorted(sys_enum.items(), key=lambda x: x[1]):
        lines.append(f"| {val} | {name} | {reg_by_sys.get(val,0)} | {len(send_by_sys.get(val,()))} |")
    lines += ["", "明细见 protocol-registry.json (含类名/方法/偏移/读写字段序列)。"]
    (OUT / "protocol-registry.md").write_text("\n".join(lines) + "\n")
    print(json.dumps(summary, ensure_ascii=False, indent=1))
    print("sysEnum:", sys_enum)


if __name__ == "__main__":
    main()
