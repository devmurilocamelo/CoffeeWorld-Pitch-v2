import asyncio, json, os, sys

async def main():
    import edge_tts
    with open(sys.argv[1], encoding="utf-8") as f:
        lines = json.load(f)
    out = sys.argv[2]
    os.makedirs(out, exist_ok=True)
    for ln in lines:
        mp3 = os.path.join(out, f"{ln['id']}.mp3")
        comm = edge_tts.Communicate(ln["text"], ln.get("voice","pt-BR-FranciscaNeural"), rate=ln.get("rate","-5%"))
        await comm.save(mp3)
        print(f"  {ln['id']}: {ln['text'][:50]}")
    print(f"Done: {len(lines)} lines")

asyncio.run(main())
