from pydantic import BaseModel, Field


class WalletConnectionChallengeRequest(BaseModel):
    address: str
    connector: str = Field(pattern="^(browser_wallet|wallet_connect)$")


class WalletConnectionVerifyRequest(BaseModel):
    address: str
    chain: str = Field(default="ethereum", pattern="^(ethereum|polygon|base)$")
    label: str = Field(min_length=1, max_length=160)
    connector: str = Field(pattern="^(browser_wallet|wallet_connect)$")
    message: str = Field(min_length=1)
    signature: str = Field(min_length=1)


class WalletCreate(BaseModel):
    address: str
    chain: str = Field(default="ethereum", pattern="^(ethereum|polygon|base)$")
    label: str = Field(min_length=1, max_length=160)


class WalletUpdate(BaseModel):
    label: str | None = Field(default=None, min_length=1, max_length=160)
