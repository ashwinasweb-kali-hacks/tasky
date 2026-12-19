# Run from the folder that holds client_secret.json (keep that file out of git).
# pip install google-auth-oauthlib
# The scopes cover upload (pipeline) and daily analytics (monitor).
from google_auth_oauthlib.flow import InstalledAppFlow

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]

flow = InstalledAppFlow.from_client_secrets_file("client_secret.json", scopes=SCOPES)
creds = flow.run_local_server(port=0, access_type="offline", prompt="consent")
print("CLIENT_ID:", creds.client_id)
print("CLIENT_SECRET:", creds.client_secret)
print("REFRESH_TOKEN:", creds.refresh_token)
