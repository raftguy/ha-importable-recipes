"""Photo upload endpoint for the panel (POST multipart, field 'file')."""

from __future__ import annotations

from http import HTTPStatus

from aiohttp import web
from homeassistant.components.http import HomeAssistantView

from .const import PHOTO_MAX_BYTES, PHOTO_URL, UPLOAD_URL
from .store import _PHOTO_NAME, RecipeError


class PhotoView(HomeAssistantView):
    """Fork: serve recipe photos. Only server-made names, only from the photos folder, never sniffed as anything else.

    No auth, like the static path it replaces: an <img> cannot send a token, and names are random 128-bit ids.
    """

    url = PHOTO_URL + "/{name}"
    name = "api:recipes:photos"
    requires_auth = False

    def __init__(self, photo_dir) -> None:
        self._dir = photo_dir

    async def get(self, request: web.Request, name: str) -> web.StreamResponse:
        if not _PHOTO_NAME.match(name):
            return web.Response(status=HTTPStatus.NOT_FOUND)
        path = self._dir / name  # FileResponse answers 404 if it is gone
        kind = {"jpg": "image/jpeg", "png": "image/png", "webp": "image/webp", "gif": "image/gif"}[name.rsplit(".", 1)[1]]
        return web.FileResponse(
            path,
            headers={
                "Content-Type": kind,
                "X-Content-Type-Options": "nosniff",
                "Content-Security-Policy": "default-src 'none'; sandbox",
                "Cache-Control": "public, max-age=31536000, immutable",
            },
        )


class PhotoUploadView(HomeAssistantView):
    url = UPLOAD_URL
    name = "api:recipes:photo"
    requires_auth = True

    async def post(self, request: web.Request) -> web.Response:
        from . import get_data

        hass = request.app["hass"]
        request._client_max_size = PHOTO_MAX_BYTES + 1024 * 1024
        try:
            reader = await request.multipart()
            part = await reader.next()
            while part is not None and part.name != "file":
                part = await reader.next()
            if part is None:
                raise RecipeError("No file in the upload")
            content = await part.read(decode=False)
            name = await get_data(hass).store.async_store_photo(bytes(content))
        except RecipeError as err:
            return self.json_message(str(err), HTTPStatus.BAD_REQUEST)
        return self.json({"photo": name})
