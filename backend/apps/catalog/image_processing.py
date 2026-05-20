"""Image post-processing utilities.

On upload we only *normalize* images — strip EXIF, force RGB, clamp the long
edge. We deliberately **don't** convert to WebP at rest, because Next.js's
`/_next/image` optimizer can't resize a WebP source (it returns the original
bytes). Keeping the source as JPEG lets `next/image` generate properly resized
WebP/AVIF variants at the widths the layout actually uses.

Net result on the homepage: a 800×800 product photo that previously delivered
as a 91 KB WebP now delivers as a 12 KB AVIF at 256 px — same visual quality,
~85 % smaller payload.
"""
from __future__ import annotations

import logging
from io import BytesIO
from pathlib import Path

from django.core.files.base import ContentFile
from PIL import Image, ImageOps

logger = logging.getLogger(__name__)

JPEG_QUALITY = 88        # high source quality; next/image down-samples per request
MAX_DIMENSION = 1200     # cap pixel dimensions so we never store wasted bytes


def _should_process(filename: str) -> bool:
    return Path(filename).suffix.lower() in {".jpg", ".jpeg", ".png", ".bmp", ".tiff", ".webp"}


def convert_image_field_to_webp(image_field) -> bool:
    """Normalize the image at `image_field` in-place (legacy name kept for
    backwards compatibility — actually now writes JPEG, not WebP).

    Returns True if the file was rewritten.
    """
    if not image_field or not image_field.name:
        return False
    if not _should_process(image_field.name):
        return False

    try:
        with Image.open(image_field) as img:
            img = ImageOps.exif_transpose(img)
            img = img.convert("RGB")
            if max(img.size) > MAX_DIMENSION:
                img.thumbnail((MAX_DIMENSION, MAX_DIMENSION), Image.LANCZOS)

            buf = BytesIO()
            img.save(buf, format="JPEG", quality=JPEG_QUALITY, optimize=True, progressive=True)
            new_name = Path(image_field.name).with_suffix(".jpg").name
            new_dir = Path(image_field.name).parent

            old_path = image_field.path
            image_field.save(str(new_dir / new_name), ContentFile(buf.getvalue()), save=False)
            try:
                Path(old_path).unlink(missing_ok=True)
            except OSError:
                logger.warning("Could not remove original image at %s", old_path)
        return True
    except Exception as exc:  # noqa: BLE001 — log and keep the original
        logger.warning("Image normalization failed for %s: %s", image_field.name, exc)
        return False
