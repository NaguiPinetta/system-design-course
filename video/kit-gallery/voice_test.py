"""Try how the cloned voice says the course's abbreviations (TASK-14). Two seeds per line, Whisper-checked."""
import os, sys
from pathlib import Path
sys.path.insert(0, str(Path.home() / "{workspace}/system-design-course/video/kit/bin"))
os.environ["PROJ"] = str(Path(__file__).parent)
import narrate, torch, torchaudio as ta
LINES = ["An Ay Pee Eye is a promise between two programs.", "It reads PDFs and Ay Pee Eyes.",
         "Tee See Pee checks every packet, and You Dee Pee does not.", "First, the Dee En Ess lookup finds the IP address.",
         "REST, Are Pee See and gee Are Pee See are three styles.", "The CAP theorem, and pass-elk, describe the choice."]
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
narrate.gpu_lock()
m = ChatterboxMultilingualTTS.from_pretrained(device="mps", t3_model="v3")
out = Path(__file__).parent / "voice-test"
for i, line in enumerate(LINES):
    for seed in (0, 1):
        torch.manual_seed(5000 + seed)
        wav = narrate.trim(m.generate(line, language_id="en", audio_prompt_path=str(narrate.REF), cfg_weight=0.3).cpu())
        p = out / f"r{i}-{seed}.wav"; ta.save(str(p), wav, narrate.SR); torch.mps.empty_cache()
        print(f"{line}\n   seed{seed}: {' '.join(w['w'] for w in narrate.hear(p))}", flush=True)
