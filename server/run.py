import os

import uvicorn


def _as_bool(value: str | None, default: bool = False) -> bool:
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def main() -> None:
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "8000"))

    ssl_certfile = os.getenv("SSL_CERTFILE", "").strip()
    ssl_keyfile = os.getenv("SSL_KEYFILE", "").strip()

    has_ssl_files = bool(ssl_certfile and ssl_keyfile)
    ssl_enabled = _as_bool(os.getenv("SSL_ENABLED"), default=has_ssl_files)

    if ssl_enabled and not has_ssl_files:
        raise RuntimeError("SSL_ENABLED is true but SSL_CERTFILE/SSL_KEYFILE are not both set")

    uvicorn.run(
        "server.main:app",
        host=host,
        port=port,
        ssl_certfile=ssl_certfile if ssl_enabled else None,
        ssl_keyfile=ssl_keyfile if ssl_enabled else None,
    )


if __name__ == "__main__":
    main()
