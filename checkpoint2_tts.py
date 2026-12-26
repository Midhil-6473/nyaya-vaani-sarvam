import base64, json, os, urllib.request

text = ("మీ కేసు తదుపరి విచారణ జనవరి పదిహేనున జరుగుతుంది. "
        "మీరు ఆ రోజు ఉదయం పది గంటలకు కోర్టుకు హాజరు కావాలి, "
        "మీ గుర్తింపు కార్డు తీసుకురావాలి.")
# Meaning: Your next hearing is on Jan 15. Come to court at 10 AM that day and bring your ID card.

req = urllib.request.Request(
    "https://api.sarvam.ai/text-to-speech",
    data=json.dumps({
        "text": text,
        "language_code": "te-IN",
        "model": "bulbul:v3",
        "speaker": "priya",
        "output_audio_codec": "wav",
    }).encode(),
    headers={
        "api-subscription-key": os.environ["SARVAM_API_KEY"],
        "Content-Type": "application/json",
    },
)
with urllib.request.urlopen(req) as resp:
    data = json.load(resp)
with open("nyaya_vaani_demo.wav", "wb") as f:
    f.write(base64.b64decode(data["audios"][0]))
print("Saved nyaya_vaani_demo.wav")
