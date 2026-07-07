def normalize_transfer_event(raw: dict) -> dict:
    return {
        "tx_hash": raw.get("hash") or raw.get("tx_hash"),
        "from_address": raw.get("from"),
        "to_address": raw.get("to"),
        "token_symbol": raw.get("asset") or raw.get("token_symbol"),
        "amount": float(raw.get("value", 0)),
        "raw_payload": raw,
    }
