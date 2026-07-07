def redact_destination(destination: str) -> str:
    if "@" in destination:
        name, domain = destination.split("@", 1)
        return f"{name[:2]}***@{domain}"
    return destination[:4] + "***"


def queue_notification(channel: str, destination: str, message: str) -> dict:
    return {
        "id": "notification_demo",
        "channel": channel,
        "destination": redact_destination(destination),
        "message_preview": message[:120],
        "status": "queued",
    }
