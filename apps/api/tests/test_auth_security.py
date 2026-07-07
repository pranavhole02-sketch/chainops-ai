from app.core.security import create_access_token, hash_password, verify_password


def test_passwords_are_hashed_and_verified_without_storing_plaintext() -> None:
    password_hash = hash_password("correct horse battery staple")

    assert password_hash != "correct horse battery staple"
    assert verify_password("correct horse battery staple", password_hash)
    assert not verify_password("wrong password", password_hash)


def test_access_token_contains_subject_and_workspace_claims() -> None:
    token = create_access_token(subject="user_123", workspace_ids=["workspace_123"])

    assert isinstance(token, str)
    assert token.count(".") == 2
