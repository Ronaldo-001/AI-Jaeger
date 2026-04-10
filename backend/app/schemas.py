from typing import Any, Dict, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, SecretStr


ProviderName = Literal["openai", "anthropic"]


class GenerationRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    provider: ProviderName = "openai"
    model: str
    base_url: Optional[str] = Field(None, alias="baseUrl")
    api_key: SecretStr = Field(..., alias="apiKey")
    prompt: str
    temperature: float = Field(1.0, ge=0.0, le=2.0)
    max_tokens: int = Field(512, alias="maxTokens", ge=1, le=8192)


class GenerationResponse(BaseModel):
    text: str
    provider: ProviderName
    model: str
    usage: Optional[Dict[str, Any]] = None

