import hashlib
import math


def deterministic_embedding(text: str, dimensions: int = 32) -> list[float]:
    digest = hashlib.sha256(text.encode("utf-8")).digest()
    values = [((digest[index % len(digest)] / 255) * 2) - 1 for index in range(dimensions)]
    magnitude = math.sqrt(sum(value * value for value in values)) or 1
    return [round(value / magnitude, 6) for value in values]
