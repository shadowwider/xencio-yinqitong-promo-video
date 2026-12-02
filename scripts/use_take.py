"""选用某一版配音：audio/<TAG>/voice.wav + timeline.json -> public/voice.wav + src/timeline.json
  python3 scripts/use_take.py concierge     # 或 techagent
"""
import os, shutil, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tag = sys.argv[1]
shutil.copy(os.path.join(ROOT, 'audio', tag, 'voice.wav'), os.path.join(ROOT, 'public', 'voice.wav'))
shutil.copy(os.path.join(ROOT, 'audio', tag, 'timeline.json'), os.path.join(ROOT, 'src', 'timeline.json'))
print('using', tag)
