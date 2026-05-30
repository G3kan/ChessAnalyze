from app.services.ollama_client import ollama_client


class BaseAgent:
    def __init__(self, prompt_file: str, default_model: str = "llama3"):
        self.prompt_file = prompt_file
        self.default_model = default_model

    def _load_prompt(self) -> str:
        try:
            with open(self.prompt_file, "r") as f:
                return f.read().strip()
        except FileNotFoundError:
            return ""

    def _fill_template(self, template: str, **kwargs) -> str:
        for key, value in kwargs.items():
            placeholder = "{" + key + "}"
            template = template.replace(placeholder, str(value))
        return template

    async def analyze(
        self, model: str | None = None, language: str = "Türkçe", **context
    ) -> dict:
        template = self._load_prompt()
        prompt = self._fill_template(template, language=language, **context)
        model = model or self.default_model

        messages = [
            {"role": "system", "content": prompt},
            {"role": "user", "content": "Analiz et."},
        ]

        response = await ollama_client.chat(model, messages)
        content = response.get("message", {}).get("content", "")
        return {"response": content, "model": model, "language": language}
