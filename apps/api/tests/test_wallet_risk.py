from app.modules.wallets.risk import (
    RiskInput,
    classify_risk_level,
    score_wallet_risk,
    validate_evm_address,
)


def test_validate_evm_address_accepts_read_only_evm_addresses() -> None:
    assert validate_evm_address("0x52908400098527886E0F7030069857D2E4169EE7")
    assert validate_evm_address("0xde709f2102306220921060314715629080e2fb77")


def test_validate_evm_address_rejects_private_keys_and_bad_addresses() -> None:
    assert not validate_evm_address("0x123")
    assert not validate_evm_address("not-an-address")
    assert not validate_evm_address("0x" + "a" * 64)


def test_score_wallet_risk_caps_score_and_explains_reasons() -> None:
    result = score_wallet_risk(
        RiskInput(
            largest_token_percent=82,
            large_outgoing_transfer_count_24h=4,
            suspicious_token_count=2,
            failed_transaction_count_24h=5,
            rpc_latency_ms=2600,
            activity_spike_multiplier=3.8,
        )
    )

    assert result.score == 100
    assert result.level == "critical"
    assert "82 percent of value is concentrated in one token." in result.reasons
    assert "4 large outgoing transfers happened in the last 24 hours." in result.reasons
    assert "RPC latency is above 2 seconds." in result.reasons


def test_classify_risk_level_boundaries() -> None:
    assert classify_risk_level(30) == "low"
    assert classify_risk_level(31) == "medium"
    assert classify_risk_level(61) == "high"
    assert classify_risk_level(81) == "critical"
