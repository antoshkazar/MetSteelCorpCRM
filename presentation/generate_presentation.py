"""
Auto-generate the AI-Challenge presentation using python-pptx.

Outputs: solution-presentation.pptx in the same folder.
Content is sourced from project documentation; adjust constants below as needed.
"""

from pathlib import Path
from typing import List, Tuple

from pptx import Presentation
from pptx.util import Inches, Pt

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "solution-presentation.pptx"

# Basic metadata
PROJECT_NAME = "DoneByAi — Автоматизация сталеплавильного завода"
TEAM_NAME = "Команда Codex"
OWNER_VALUE = [
    "Снизить простои печей и накладки в расписании смен",
    "Использовать эвристику для компактного размещения на складе",
    "Эффективно грузить машины, уменьшая недогруз и лишние рейсы",
]

ARCHITECTURE_POINTS = [
    "Фронтенд: React + Vite + MUI, React Query, Three.js (3D загрузка)",
    "Бэкенд: NestJS + TypeORM (PostgreSQL), Swagger/OpenAPI",
    "Данные: Postgres (плавки, болванки, склады, логистика, заказы)",
    "Эвристики: 3D размещение на складе, подсказки погрузки машин, проверка пересечений рейсов",
]

# Summaries derived from docs/10-user-stories-and-coverage.md
IMPLEMENTED = [
    "Планирование плавок с учётом сплава/печи, факт-тайминги",
    "Жизненный цикл болванок и размещение на складе с историей перемещений",
    "Логистика: парк машин, рейсы, эвристика погрузки, 3D-визуализация, проверка пересечений",
    "Заказы: привязка болванок/рейсов, статусы, оплата",
    "Админ-справочники с CRUD и импорт/экспорт; управление пользователями/ролями",
]
PARTIAL = [
    "Аналитика план/факт по сплавам (данные есть, дашборда нет)",
    "Визуальные подсказки перегруза ячеек (валидация есть, постоянной подсветки нет)",
    "Таймлайн/помощник перебалансировки смен",
    "Тюнинг эвристик (слайдеры на фронте, без сохранения на бэке)",
]
NOT_DONE = [
    "Дашборды/оповещения/симуляции для владельца",
    "Заметки по безопасности, чек-листы ТО, печать этикеток/AR",
    "Симуляция последовательности отправок, трекинг-ссылки",
    "Аудит-конфиг для справочников",
]

KEY_SCREENS = [
    "План смены и генерация болванок",
    "Рекомендации размещения на складе + применение координат",
    "Рейсы логистики: проверка пересечений, 3D загрузка, редактирование болванок",
    "Заказы: привязка болванок/рейсов, статусы и оплата",
]

AI_USAGE = [
    "Cursor/ChatGPT применялись для бэкенд/фронтенд кода, эвристик, документации",
    "Промпты сохранены в истории .cursor по требованию AI-Challenge",
    "Итеративная доработка 3D-визуализации и истории размещений",
]

REPRESENTATIVE_PROMPTS = [
    "make UI for POST /api/logistics/trips/:tripId/billets: ... ВСЕ должно делаться через UI",
    "сделай 3д визуализацию болванок в грузовике ...",
    "какой функционал мы еще не реализовали, который требуется по постановке?",
    "сделай проверку наложений на существующие рейсы автомобиля при создании рейсы",
    "Prompt 22 — Final documentation: API, DB, user stories mapping...",
]


def add_title_slide(prs: Presentation):
    slide = prs.slides.add_slide(prs.slide_layouts[0])
    slide.shapes.title.text = PROJECT_NAME
    slide.placeholders[1].text = TEAM_NAME


def add_bullet_slide(prs: Presentation, title: str, bullets: List[str]):
    slide = prs.slides.add_slide(prs.slide_layouts[1])
    slide.shapes.title.text = title
    body = slide.placeholders[1].text_frame
    body.clear()
    for item in bullets:
      p = body.add_paragraph()
      p.text = item
      p.level = 0


def add_two_column_slide(prs: Presentation, title: str, cols: List[Tuple[str, List[str]]]):
    slide = prs.slides.add_slide(prs.slide_layouts[1])
    slide.shapes.title.text = title
    tf = slide.placeholders[1].text_frame
    tf.clear()
    for heading, items in cols:
        h = tf.add_paragraph()
        h.text = heading
        h.level = 0
        h.font.bold = True
        for item in items:
            p = tf.add_paragraph()
            p.text = item
            p.level = 1


def build_presentation():
    prs = Presentation()

    add_title_slide(prs)
    add_bullet_slide(prs, "Task & business value", OWNER_VALUE)
    add_bullet_slide(prs, "Architecture overview", ARCHITECTURE_POINTS)
    add_two_column_slide(
        prs,
        "Requirements coverage",
        [
            ("Implemented", IMPLEMENTED),
            ("Partially implemented", PARTIAL),
            ("Not implemented", NOT_DONE),
        ],
    )
    add_bullet_slide(prs, "Key screens & flows", KEY_SCREENS)
    add_two_column_slide(
        prs,
        "AI tools usage",
        [
            ("How AI was used", AI_USAGE),
            ("Representative prompts", REPRESENTATIVE_PROMPTS),
        ],
    )

    prs.save(OUTPUT)
    print(f"Presentation generated: {OUTPUT}")


if __name__ == "__main__":
    build_presentation()
