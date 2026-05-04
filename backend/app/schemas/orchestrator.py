from typing import Any, Literal

from pydantic import BaseModel, Field


class OrchestratorToolCall(BaseModel):
    callId: str
    name: str
    args: dict[str, Any] = Field(default_factory=dict)
    result: Any | None = None
    success: bool | None = None
    status: Literal["calling", "done", "error"] = "calling"
    expanded: bool = False


class OrchestratorChatMessage(BaseModel):
    id: str
    role: Literal["user", "assistant", "system", "error"]
    content: str
    timestamp: str
    toolCalls: list[OrchestratorToolCall] = Field(default_factory=list)


class OrchestratorSessionSummary(BaseModel):
    id: str
    title: str
    created_at: str
    updated_at: str
    message_count: int = 0


class OrchestratorSessionDetail(OrchestratorSessionSummary):
    messages: list[OrchestratorChatMessage] = Field(default_factory=list)


_ProviderLiteral = Literal["anthropic", "openrouter", "gemini", "nvidia_nim"]


class ModelOption(BaseModel):
    value: str
    label: str


class ProviderOption(BaseModel):
    value: _ProviderLiteral
    label: str


class OrchestratorSettingsRead(BaseModel):
    provider: _ProviderLiteral
    model: str
    has_api_key: bool
    masked_api_key: str = ""
    available_providers: list[ProviderOption] = Field(default_factory=list)
    available_models: dict[str, list[ModelOption]] = Field(default_factory=dict)


class OrchestratorSettingsUpdate(BaseModel):
    provider: _ProviderLiteral
    model: str = Field(min_length=1)
    api_key: str | None = None
