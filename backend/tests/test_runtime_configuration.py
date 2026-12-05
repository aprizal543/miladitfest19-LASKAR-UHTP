from pathlib import Path

import pytest
from pydantic import SecretStr

from app.core.config import Settings


def test_runtime_dotenv_fields_are_recognized_and_secret_typed(tmp_path):
    env_file = tmp_path / "runtime.env"
    env_file.write_text(
        "DATABASE_TARGET=testing\nGEMINI_API_KEY=synthetic-gemini-key\n",
        encoding="utf-8",
    )

    settings = Settings(_env_file=env_file)

    assert settings.database_target == "testing"
    assert isinstance(settings.gemini_api_key, SecretStr)
    assert "synthetic-gemini-key" not in repr(settings)


@pytest.mark.parametrize(
    "relative_path",
    [Path("backend/.env.example"), Path("auth-service/.env.example")],
)
def test_env_examples_have_no_duplicate_assignment_names(relative_path):
    env_example = Path(__file__).parents[2] / relative_path
    names = [
        line.split("=", maxsplit=1)[0]
        for line in env_example.read_text(encoding="utf-8").splitlines()
        if "=" in line and not line.lstrip().startswith("#")
    ]

    assert len(names) == len(set(names)), sorted(
        name for name in set(names) if names.count(name) > 1
    )
