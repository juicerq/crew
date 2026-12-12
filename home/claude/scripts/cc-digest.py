#!/usr/bin/env python3
import json
import sys


def text_of(content):
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        out = []
        for b in content:
            if not isinstance(b, dict):
                continue
            if b.get("type") == "text":
                out.append(b.get("text", ""))
        return "\n".join(out)
    return ""


def digest(path):
    title = None
    last_prompt = None
    user_msgs = []
    last_assistant_text = ""
    files = {}
    pending = {}
    todos = []
    first_ts = None
    last_ts = None

    for line in open(path, "rb"):
        try:
            d = json.loads(line)
        except ValueError:
            continue
        t = d.get("type")
        ts = d.get("timestamp")
        if ts:
            first_ts = first_ts or ts
            last_ts = ts
        if t == "ai-title":
            title = d.get("aiTitle") or title
        elif t == "last-prompt":
            last_prompt = d.get("lastPrompt") or last_prompt
        elif t == "user":
            content = d.get("message", {}).get("content")
            for block in content if isinstance(content, list) else []:
                if not isinstance(block, dict) or block.get("type") != "tool_result":
                    continue
                fp = pending.pop(block.get("tool_use_id"), None)
                if fp and not block.get("is_error"):
                    files[fp] = files.get(fp, 0) + 1
            if d.get("isMeta") or d.get("isCompactSummary") or d.get("promptSource") in ("system", "harness"):
                continue
            txt = text_of(content).strip()
            if txt and not txt.startswith("<"):
                user_msgs.append(txt)
        elif t == "assistant":
            m = d.get("message", {})
            for b in m.get("content", []) if isinstance(m.get("content"), list) else []:
                if not isinstance(b, dict):
                    continue
                if b.get("type") == "text" and b.get("text", "").strip():
                    last_assistant_text = b["text"].strip()
                elif b.get("type") == "tool_use":
                    name = b.get("name")
                    inp = b.get("input", {})
                    if name in ("Edit", "Write", "NotebookEdit"):
                        fp = inp.get("file_path") or inp.get("notebook_path")
                        if fp and b.get("id"):
                            pending[b["id"]] = fp
                    if name in ("TodoWrite",) and isinstance(inp.get("todos"), list):
                        todos = inp["todos"]

    print(f"# {title or '(sem título)'}")
    print(f"Período: {(first_ts or '?')[:16]} → {(last_ts or '?')[:16]}")
    print()
    print("## Primeira mensagem de entrada")
    print((user_msgs[0] if user_msgs else "(nenhuma)")[:600])
    print()
    print("## Últimas mensagens de entrada (até 5)")
    for u in user_msgs[-5:]:
        print(f"- {u[:300]}")
    print()
    print("## Último prompt registrado")
    print((last_prompt or "(nenhum)")[:600])
    print()
    print("## Edições confirmadas por ferramenta")
    for fp, n in sorted(files.items(), key=lambda x: -x[1])[:25]:
        print(f"- {n}x {fp}")
    if not files:
        print("(nenhuma edição confirmada)")
    print()
    if todos:
        print("## Estado do TODO no fim")
        for td in todos:
            st = td.get("status", "?")
            print(f"- [{st}] {td.get('content', '')[:160]}")
        print()
    print("## Última fala do assistente")
    print(last_assistant_text[:1200] or "(nenhuma)")


if __name__ == "__main__":
    digest(sys.argv[1])
