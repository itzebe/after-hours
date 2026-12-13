import asyncio, json, subprocess
from pathlib import Path
import edge_tts

SEGMENTS = [
    ("01-hook", "Wall Street closes at 4pm. But the same stock now trades 24/7 on Solana — as an xStock, a Backpack Security, or an Ondo token. They all track the same share, and they do not trade at the same price. This is After Hours."),
    ("02-market", "Nineteen companies. Thirty-five Solana venues. Priced live from CoinGecko, and measured against the last US close. Today, the same Meta exposure is cheaper on Backpack than on xStocks. After Hours finds the fairest liquid version before you sign."),
    ("03-nvidia", "This is Nvidia. Three tokens, three prices, one real market. The chart shows the token price against the last close; the gap is the premium. xStocks has more depth. Backpack is a little cheaper. Ondo is a little higher. Select a venue and the buy panel follows."),
    ("04-buy", "Fifty dollars of USDC. Jupiter returns a live route, the effective price, and the price impact. The wallet signs. After Hours never holds the funds. The token lands in your wallet, and you can sell it the same way. For mobile wallets, WalletConnect is built in."),
    ("05-portfolio", "Connect a wallet and the portfolio values every tokenized stock you hold in your display currency, shows its premium, and tells you which issuer and contract you actually hold. Read-only. No seed phrase."),
    ("06-close", "CoinGecko supplies the prices, the history, and the currency rates. Solana supplies the tokens, the wallet, and the settlement. After Hours is the comparison layer that turns that into one clear answer. Wall Street closes. You don't."),
]

async def main():
    durations = {}
    for name, text in SEGMENTS:
        communicate = edge_tts.Communicate(text, "en-US-AvaNeural", rate="+0%")
        await communicate.save(f"{name}.mp3", f"{name}.srt")
        out = subprocess.check_output([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", f"{name}.mp3"
        ]).decode().strip()
        durations[name] = round(float(out), 3)
    Path("durations.json").write_text(json.dumps(durations, indent=2) + "\n")
    print(json.dumps(durations, indent=2))
    print("total", round(sum(durations.values()), 2), "seconds")

asyncio.run(main())
